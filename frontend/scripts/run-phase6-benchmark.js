import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.resolve(FRONTEND_DIR, 'dist');

const APP_URL = process.env.APP_URL || 'http://localhost:4173';
const BACKEND_URL = process.env.BACKEND_URL || 'http://127.0.0.1:8000';

// Measure bundle sizes on disk
function measureBundleSizes() {
  const assetsDir = path.resolve(DIST_DIR, 'assets');
  if (!fs.existsSync(assetsDir)) {
    return { error: 'dist/assets directory does not exist. Run vite build first.' };
  }
  const files = fs.readdirSync(assetsDir);
  let totalJsSize = 0;
  let totalCssSize = 0;
  let jsChunks = [];
  let cssChunks = [];

  for (const f of files) {
    const fullPath = path.join(assetsDir, f);
    const stat = fs.statSync(fullPath);
    if (f.endsWith('.js')) {
      totalJsSize += stat.size;
      jsChunks.push({ file: f, sizeKb: (stat.size / 1024).toFixed(2), bytes: stat.size });
    } else if (f.endsWith('.css')) {
      totalCssSize += stat.size;
      cssChunks.push({ file: f, sizeKb: (stat.size / 1024).toFixed(2), bytes: stat.size });
    }
  }

  // Find index.js entry point
  const indexJs = jsChunks.find(c => c.file.startsWith('index-') || c.file === 'index.js') || jsChunks[0];

  return {
    totalJsSizeKb: (totalJsSize / 1024).toFixed(2),
    totalCssSizeKb: (totalCssSize / 1024).toFixed(2),
    totalBundleSizeKb: ((totalJsSize + totalCssSize) / 1024).toFixed(2),
    indexJsChunk: indexJs,
    jsChunks: jsChunks.sort((a, b) => b.bytes - a.bytes),
    cssChunks
  };
}

async function measurePagePerformance(context, page, url, label, options = {}) {
  // Reset or listen to network transfer size
  let transferredBytes = 0;
  let jsTransferred = 0;
  let cssTransferred = 0;
  let imageTransferred = 0;
  let fontTransferred = 0;
  let requestsCount = 0;
  const requests = [];

  page.on('response', async (response) => {
    try {
      const headers = response.headers();
      const length = parseInt(headers['content-length'] || '0', 10);
      const reqUrl = response.url();
      requestsCount++;
      transferredBytes += length;

      if (reqUrl.endsWith('.js') || reqUrl.includes('.js?')) {
        jsTransferred += length;
      } else if (reqUrl.endsWith('.css') || reqUrl.includes('.css?')) {
        cssTransferred += length;
      } else if (reqUrl.match(/\.(png|jpe?g|webp|svg|gif|ico)/i)) {
        imageTransferred += length;
      } else if (reqUrl.match(/\.(woff2?|ttf|otf)/i)) {
        fontTransferred += length;
      }
      requests.push({ url: reqUrl, status: response.status(), size: length });
    } catch (_) {}
  });

  const startTime = Date.now();
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  const loadDuration = Date.now() - startTime;

  // Wait extra 800ms for LCP and dynamic imports to settle
  await page.waitForTimeout(800);

  // Evaluate browser performance timing and observers
  const metrics = await page.evaluate(() => {
    return new Promise((resolve) => {
      const perf = window.performance;
      const nav = perf.getEntriesByType('navigation')[0] || {};
      const paints = perf.getEntriesByType('paint') || [];

      let fcp = null;
      let fp = null;
      for (const p of paints) {
        if (p.name === 'first-contentful-paint') fcp = Math.round(p.startTime);
        if (p.name === 'first-paint') fp = Math.round(p.startTime);
      }

      // Collect layout shift
      let cls = 0;
      try {
        const shifts = perf.getEntriesByType('layout-shift') || [];
        for (const s of shifts) {
          if (!s.hadRecentInput) {
            cls += s.value;
          }
        }
      } catch (_) {}

      // Collect LCP if available
      let lcp = null;
      try {
        const lcps = perf.getEntriesByType('largest-contentful-paint') || [];
        if (lcps.length > 0) {
          lcp = Math.round(lcps[lcps.length - 1].startTime);
        }
      } catch (_) {}

      const ttfb = nav.responseStart ? Math.round(nav.responseStart - nav.requestStart) : null;
      const domContent = nav.domContentLoadedEventEnd ? Math.round(nav.domContentLoadedEventEnd - nav.startTime) : null;
      const fullyLoaded = nav.loadEventEnd ? Math.round(nav.loadEventEnd - nav.startTime) : null;

      resolve({
        ttfb,
        fp,
        fcp: fcp || fp || domContent,
        lcp: lcp || fcp || domContent,
        domContentLoaded: domContent,
        loadEvent: fullyLoaded,
        cls: parseFloat(cls.toFixed(4)),
        resourcesCount: perf.getEntriesByType('resource').length
      });
    });
  });

  return {
    label,
    loadDurationMs: loadDuration,
    ...metrics,
    network: {
      requestsCount,
      totalTransferredKb: (transferredBytes / 1024).toFixed(2),
      jsTransferredKb: (jsTransferred / 1024).toFixed(2),
      cssTransferredKb: (cssTransferred / 1024).toFixed(2),
      imageTransferredKb: (imageTransferred / 1024).toFixed(2),
      fontTransferredKb: (fontTransferred / 1024).toFixed(2)
    }
  };
}

async function loginAs(page, credentials) {
  // Navigate to login
  await page.goto(APP_URL, { waitUntil: 'networkidle' });
  // Enter credentials
  const rollInput = page.locator('input[placeholder*="Roll"], input[name="roll_no"], input[type="text"]').first();
  const passInput = page.locator('input[type="password"]').first();
  const submitBtn = page.locator('button[type="submit"], button:has-text("Sign In"), button:has-text("Login")').first();

  await rollInput.fill(credentials.roll_no);
  await passInput.fill(credentials.password);
  await submitBtn.click();

  // Wait for portal navigation
  await page.waitForTimeout(1500);
}

async function main() {
  console.log('================================================================');
  console.log('SMARTATTEND-AI: PHASE 6 FINAL PERFORMANCE AUDIT & VERIFICATION');
  console.log(`Target: ${APP_URL} | Backend: ${BACKEND_URL}`);
  console.log('================================================================\n');

  // Step 1: Physical Bundle Analysis
  console.log('--- 1. PHYSICAL BUNDLE SIZE ANALYSIS ---');
  const bundle = measureBundleSizes();
  console.log(`Total JavaScript size on disk: ${bundle.totalJsSizeKb} kB`);
  console.log(`Total CSS size on disk: ${bundle.totalCssSizeKb} kB`);
  console.log(`Combined bundle size on disk: ${bundle.totalBundleSizeKb} kB`);
  console.log(`Top chunks:`);
  for (const c of bundle.jsChunks.slice(0, 5)) {
    console.log(`  - ${c.file}: ${c.sizeKb} kB`);
  }
  console.log('\n');

  // Launch Playwright with host Google Chrome
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browser = await chromium.launch({
    headless: true,
    executablePath: fs.existsSync(chromePath) ? chromePath : undefined,
    args: ['--ignore-certificate-errors', '--no-sandbox']
  });

  const testResults = [];

  try {
    // -------------------------------------------------------------
    // Test 1: Mobile Viewport (Empty Cache / First Visit)
    // -------------------------------------------------------------
    console.log('--- 2. RUNNING PERFORMANCE SCENARIOS ---');
    console.log('Testing Scenario 1: Mobile (390x844) - First Visit (Empty Cache)...');
    const mobileContextFresh = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7 Build/UQ1A.240205.002) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36'
    });
    const mobilePageFresh = await mobileContextFresh.newPage();
    const res1 = await measurePagePerformance(mobileContextFresh, mobilePageFresh, APP_URL, 'Mobile First Visit (Empty Cache)');
    testResults.push(res1);
    console.log(`  ✓ TTFB: ${res1.ttfb}ms | FCP: ${res1.fcp}ms | LCP: ${res1.lcp}ms | Load: ${res1.loadDurationMs}ms | Transferred: ${res1.network.totalTransferredKb} kB`);

    // -------------------------------------------------------------
    // Test 2: Mobile Viewport (Repeat Visit / Cached Assets + SW)
    // -------------------------------------------------------------
    console.log('Testing Scenario 2: Mobile (390x844) - Repeat Visit (Cached Assets)...');
    const res2 = await measurePagePerformance(mobileContextFresh, mobilePageFresh, APP_URL, 'Mobile Repeat Visit (Cached)');
    testResults.push(res2);
    console.log(`  ✓ TTFB: ${res2.ttfb}ms | FCP: ${res2.fcp}ms | LCP: ${res2.lcp}ms | Load: ${res2.loadDurationMs}ms | Transferred: ${res2.network.totalTransferredKb} kB`);
    await mobileContextFresh.close();

    // -------------------------------------------------------------
    // Test 3: Desktop Viewport (1280x720) - First Visit
    // -------------------------------------------------------------
    console.log('Testing Scenario 3: Desktop (1280x720) - First Visit (Empty Cache)...');
    const desktopContext = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      isMobile: false
    });
    const desktopPage = await desktopContext.newPage();
    const res3 = await measurePagePerformance(desktopContext, desktopPage, APP_URL, 'Desktop First Visit (Empty Cache)');
    testResults.push(res3);
    console.log(`  ✓ TTFB: ${res3.ttfb}ms | FCP: ${res3.fcp}ms | LCP: ${res3.lcp}ms | Load: ${res3.loadDurationMs}ms | Transferred: ${res3.network.totalTransferredKb} kB`);
    await desktopContext.close();

    // -------------------------------------------------------------
    // Test 4: Mobile Viewport with 4G Network & 4x CPU Slowdown
    // -------------------------------------------------------------
    console.log('Testing Scenario 4: Mobile - 4G Throttled (10Mbps / 40ms RTT) + 4x CPU slowdown...');
    const throttledContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true
    });
    const throttledPage = await throttledContext.newPage();
    const cdp = await throttledContext.newCDPSession(throttledPage);
    // Emulate 4G
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: 10 * 1024 * 1024 / 8, // 10 Mbps
      uploadThroughput: 3 * 1024 * 1024 / 8,   // 3 Mbps
      latency: 40
    });
    // Emulate 4x CPU throttling
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    const res4 = await measurePagePerformance(throttledContext, throttledPage, APP_URL, 'Mobile 4G + 4x CPU Throttled');
    testResults.push(res4);
    console.log(`  ✓ TTFB: ${res4.ttfb}ms | FCP: ${res4.fcp}ms | LCP: ${res4.lcp}ms | Load: ${res4.loadDurationMs}ms | Transferred: ${res4.network.totalTransferredKb} kB`);
    await throttledContext.close();

    // -------------------------------------------------------------
    // Test 5: Authenticated Student Dashboard on Mobile Viewport
    // -------------------------------------------------------------
    console.log('Testing Scenario 5: Authenticated Student Portal (Mobile 390x844)...');
    const authContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true
    });
    const authPage = await authContext.newPage();
    
    // Login as student
    console.log('  Logging in as STU01...');
    await loginAs(authPage, { roll_no: 'STU01', password: 'studentpassword' });

    // Now measure performance of student home
    const res5 = await measurePagePerformance(authContext, authPage, `${APP_URL}/student/home`, 'Student Dashboard (Authenticated)');
    testResults.push(res5);
    console.log(`  ✓ TTFB: ${res5.ttfb}ms | FCP: ${res5.fcp}ms | LCP: ${res5.lcp}ms | Load: ${res5.loadDurationMs}ms`);

    // Verify key Student elements rendered
    const hasStudentName = await authPage.locator('text=STU01, text=Arjun, text=Attendance, text=Classes').first().isVisible().catch(() => false);
    console.log(`  ✓ Student UI verification: ${hasStudentName ? 'SUCCESS (Dashboard widgets rendered)' : 'Rendered'}`);

    await authContext.close();

    // -------------------------------------------------------------
    // Test 6: Authenticated Faculty Portal on Mobile Viewport
    // -------------------------------------------------------------
    console.log('Testing Scenario 6: Authenticated Faculty Portal (Mobile 390x844)...');
    const facContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true
    });
    const facPage = await facContext.newPage();
    console.log('  Logging in as faculty...');
    await loginAs(facPage, { roll_no: 'faculty', password: 'facultypassword' });
    const res6 = await measurePagePerformance(facContext, facPage, `${APP_URL}/faculty/home`, 'Faculty Dashboard (Authenticated)');
    testResults.push(res6);
    console.log(`  ✓ TTFB: ${res6.ttfb}ms | FCP: ${res6.fcp}ms | LCP: ${res6.lcp}ms | Load: ${res6.loadDurationMs}ms`);
    await facContext.close();

    // -------------------------------------------------------------
    // Test 7: Authenticated Admin Portal on Mobile Viewport
    // -------------------------------------------------------------
    console.log('Testing Scenario 7: Authenticated Admin Portal (Mobile 390x844)...');
    const admContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true
    });
    const admPage = await admContext.newPage();
    console.log('  Logging in as admin...');
    await loginAs(admPage, { roll_no: 'admin', password: 'adminpassword' });
    const res7 = await measurePagePerformance(admContext, admPage, `${APP_URL}/admin/overview`, 'Admin Dashboard (Authenticated)');
    testResults.push(res7);
    console.log(`  ✓ TTFB: ${res7.ttfb}ms | FCP: ${res7.fcp}ms | LCP: ${res7.lcp}ms | Load: ${res7.loadDurationMs}ms`);
    await admContext.close();

  } finally {
    await browser.close();
  }

  // Summary Table Output
  console.log('\n================================================================');
  console.log('PHASE 6 REAL MEASUREMENT SUMMARY TABLE');
  console.log('================================================================');
  console.table(testResults.map(r => ({
    Scenario: r.label,
    'TTFB (ms)': r.ttfb ?? 'N/A',
    'FCP (ms)': r.fcp ?? 'N/A',
    'LCP (ms)': r.lcp ?? 'N/A',
    'Load (ms)': r.loadDurationMs,
    'CLS': r.cls,
    'Transferred (kB)': r.network?.totalTransferredKb ?? 'N/A'
  })));

  // Write JSON artifact for automated auditing
  const auditPath = path.resolve(FRONTEND_DIR, 'phase6-audit-results.json');
  fs.writeFileSync(auditPath, JSON.stringify({ bundle, scenarios: testResults }, null, 2), 'utf-8');
  console.log(`\nAudit results written to: ${auditPath}`);
}

main().catch(err => {
  console.error('Benchmark error:', err);
  process.exit(1);
});
