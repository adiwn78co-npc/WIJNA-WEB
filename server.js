/**
 * WIJNA Production Server Entrypoint (ES Module — Node.js 20/22)
 *
 * Compatible with Hostinger Node.js Web Apps, cPanel, VPS, and Docker:
 *   Entry file:    server.js
 *   Build command: npm run build
 *   Start command: node server.js
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const APP_ROOT = path.dirname(__filename);

// Anchor working directory and environment so dist/, public/, .env, and server_data/
// resolve consistently even if the hosting platform invokes `node /abs/path/server.js`
process.env.WIJNA_APP_ROOT = APP_ROOT;
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'production';
}

try {
  if (path.resolve(process.cwd()) !== APP_ROOT) {
    process.chdir(APP_ROOT);
  }
} catch (err) {
  console.warn('[WIJNA] Unable to change working directory to app root:', err?.message || err);
}

const serverBundle = path.join(APP_ROOT, 'dist', 'server.cjs');
const frontendIndex = path.join(APP_ROOT, 'dist', 'index.html');

if (!fs.existsSync(serverBundle)) {
  console.error(
    '[WIJNA] Missing compiled backend bundle at dist/server.cjs.\n' +
      '        Please configure the hosting Build command to: npm run build\n' +
      '        (which generates dist/index.html and dist/server.cjs).'
  );
  process.exit(1);
}

if (!fs.existsSync(frontendIndex)) {
  console.warn(
    '[WIJNA] Warning: dist/index.html is missing. Run "npm run build" so the frontend bundle is generated.'
  );
}

const require = createRequire(import.meta.url);
require(serverBundle);
