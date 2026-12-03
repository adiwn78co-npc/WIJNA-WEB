/**
 * Hostinger Business Hosting / cPanel Node.js Startup Entrypoint (CommonJS)
 *
 * Legacy cPanel setups pointing to `app.cjs` remain supported alongside the
 * primary `server.js` entry point.
 * Make sure `npm run build` has run before starting.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const APP_ROOT = __dirname;
process.env.WIJNA_APP_ROOT = APP_ROOT;

if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'production';
}

try {
  if (path.resolve(process.cwd()) !== APP_ROOT) {
    process.chdir(APP_ROOT);
  }
} catch (err) {
  console.warn('[WIJNA] Unable to change working directory to app root:', err && err.message ? err.message : err);
}

const serverBundle = path.join(APP_ROOT, 'dist', 'server.cjs');

if (!fs.existsSync(serverBundle)) {
  console.error(
    '[WIJNA] Missing production build at dist/server.cjs. Run "npm run build" before starting the application.'
  );
  process.exit(1);
}

require(serverBundle);
