/**
 * Hostinger Business Hosting / cPanel Node.js Startup Entrypoint (CommonJS)
 *
 * Point cPanel "Application startup file" or Hostinger Node.js Entry Point to:
 *   app.cjs
 *
 * Make sure you have run `npm install && npm run build` before starting.
 */
'use strict';

const fs = require('fs');
const path = require('path');

if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'production';
}

const serverBundle = path.join(__dirname, 'dist', 'server.cjs');

if (!fs.existsSync(serverBundle)) {
  console.error(
    '[WIJNA] Missing production build at dist/server.cjs. Run "npm run build" before starting the application.'
  );
  process.exit(1);
}

require(serverBundle);
