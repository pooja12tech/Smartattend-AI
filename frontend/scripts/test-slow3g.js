import { chromium } from 'playwright';
import fs from 'fs';

async function testSlow3G() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const browser = await chromium.launch({
    headless: true,
    executablePath: fs.existsSync(chromePath) ? chromePath : undefined,
    args: ['--ignore-certificate-errors', '--no-sandbox']
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true
    });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);

    // Emulate Slow 3G: 400 kbps download, 400 kbps upload, 400ms latency
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: (400 * 1024) / 8,
      uploadThroughput: (400 * 1024) / 8,
      latency: 400
    });
    // 4x CPU throttling
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    const startTime = Date.now();
    await page.goto('http://localhost:4173', { waitUntil: 'load', timeout: 30000 });
    const loadTime = Date.now() - startTime;
    await page.waitForTimeout(800);

    const metrics = await page.evaluate(() => {
      const perf = window.performance;
      const nav = perf.getEntriesByType('navigation')[0] || {};
      const paints = perf.getEntriesByType('paint') || [];
      let fcp = null;
      for (const p of paints) {
        if (p.name === 'first-contentful-paint') fcp = Math.round(p.startTime);
      }
      return {
        fcp,
        domContentLoaded: nav.domContentLoadedEventEnd ? Math.round(nav.domContentLoadedEventEnd - nav.startTime) : null
      };
    });

    console.log(`Slow 3G Results: Load Time = ${loadTime}ms, FCP = ${metrics.fcp}ms, DOMContentLoaded = ${metrics.domContentLoaded}ms`);
  } finally {
    await browser.close();
  }
}

testSlow3G().catch(console.error);
