import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';
import fs from 'fs';
import path from 'path';

const isHttps = process.env.HTTPS === 'true';
const certPath = path.resolve(__dirname, 'certs/localhost.pem');
const keyPath = path.resolve(__dirname, 'certs/localhost-key.pem');
const hasCustomCert = isHttps && fs.existsSync(certPath) && fs.existsSync(keyPath);

function pwaVersionPlugin() {
  const buildVersion = `b${Date.now().toString(36)}`;
  const devVersion = `dev-${Date.now().toString(36)}`;
  return {
    name: 'pwa-version-injector',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === '/sw.js') {
          const swPath = path.resolve(__dirname, 'public/sw.js');
          if (fs.existsSync(swPath)) {
            let content = fs.readFileSync(swPath, 'utf-8');
            content = content.replace(/__SW_BUILD_VERSION__/g, devVersion);
            res.setHeader('Content-Type', 'application/javascript');
            res.setHeader('Cache-Control', 'no-cache');
            return res.end(content);
          }
        }
        if (req.url && req.url.endsWith('.wasm')) {
          res.setHeader('Content-Type', 'application/wasm');
        }
        if (req.url && req.url.endsWith('.task')) {
          res.setHeader('Content-Type', 'application/octet-stream');
        }
        next();
      });
    },
    closeBundle() {
      const distSw = path.resolve(__dirname, 'dist/sw.js');
      if (fs.existsSync(distSw)) {
        let content = fs.readFileSync(distSw, 'utf-8');
        content = content.replace(/__SW_BUILD_VERSION__/g, buildVersion);
        fs.writeFileSync(distSw, content, 'utf-8');
        console.log(`[PWA] Injected build version ${buildVersion} into dist/sw.js`);
      }
    }
  };
}

export default defineConfig({
  plugins: [
    react(),
    ...(isHttps ? (hasCustomCert ? [] : [basicSsl()]) : []),
    pwaVersionPlugin()
  ],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules')) {
            if (id.includes('@mediapipe') || id.includes('tasks-vision')) {
              return 'vendor-mediapipe';
            }
            if (id.includes('html5-qrcode') || id.includes('qrcode.react')) {
              return 'vendor-qrcode';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-lucide';
            }
            if (id.includes('react') || id.includes('react-dom') || id.includes('scheduler')) {
              return 'vendor-react';
            }
          }
        }
      }
    }
  },
  server: {
    port: 5173,
    host: true,
    ...(hasCustomCert ? {
      https: {
        key: fs.readFileSync(keyPath),
        cert: fs.readFileSync(certPath),
      }
    } : {}),
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false,
      }
    }
  },
  preview: {
    port: 4173,
    host: true
  }
});
