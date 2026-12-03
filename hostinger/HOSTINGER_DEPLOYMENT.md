# WIJNA — Hostinger Node.js & cPanel Deployment Guide

## 1. Requirements
- **Node.js**: 22.x (LTS)
- **Database**: Hostinger MySQL (MariaDB 10.6+ / MySQL 8)
- **Entry File**: `server.js` (primary ESM entry point; legacy `app.cjs` also supported)
- **Build Command**: `npm run build`
- **Start Command**: `node server.js` (or `npm start`)
- **Output Directory**: Leave empty / `none` (Express serves `dist/` directly)

## 2. Create MySQL Database in Hostinger hPanel / cPanel
1. Create a MySQL Database and MySQL User with **All Privileges** on that database.
2. Note down `MYSQL_HOST` (usually `127.0.0.1` or `localhost`), `MYSQL_DATABASE`, `MYSQL_USER`, and `MYSQL_PASSWORD`.
3. Tables are created and missing keys seeded automatically on first server boot without overwriting existing production records (or you may import `hostinger/schema.sql` via phpMyAdmin).

## 3. Configure `.env` (or Hostinger Environment Variables)
Copy `.env.example` to `.env` in your application root (or set variables in Hostinger hPanel Environment Variables):
- `NODE_ENV=production`
- `APP_URL=https://yourdomain.org`
- `MYSQL_HOST=127.0.0.1`
- `MYSQL_PORT=3306`
- `MYSQL_DATABASE=your_hostinger_db`
- `MYSQL_USER=your_hostinger_user`
- `MYSQL_PASSWORD=your_hostinger_password`
- `MYSQL_SSL=false` *(set `true` if your managed MySQL requires TLS)*
- `STORAGE_UPLOADS_DIR=/home/<your-user>/wijna_storage/uploads` *(strongly recommended outside the Git deploy directory so uploaded media persists across redeploys)*
- `STORAGE_DATA_DIR=/home/<your-user>/wijna_storage/data` *(optional local mirror outside the deploy folder)*
- `WIJNA_ADMIN_PASSWORD=<strong-password>` *(optional; otherwise set via First-Run Setup inside `/#/admin`)*
- `INQUIRY_RECIPIENT_EMAIL=info@wijna.org`
- `SMTP_HOST`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` *(Hostinger email SMTP credentials, e.g. `smtp.hostinger.com`)*

## 4. Install, Build & Start
```bash
npm install
npm run build
npm start
```
- In **Hostinger Node.js Web Apps** (Git auto-deploy):
  - **Node.js Version**: `22`
  - **Root Directory**: `/` (repository root)
  - **Build Command**: `npm run build`
  - **Output Directory**: *(leave blank / none)*
  - **Entry File**: `server.js`
  - **Start Command**: `node server.js` (or `npm start`)

## 5. Optional: Firebase Google Sign-In on Your Custom Domain
If you also want Google Sign-In and Firestore Cloud Sync on your Hostinger domain:
1. Open **Firebase Console -> Authentication -> Settings -> Authorized domains**.
2. Add your Hostinger production domain (e.g., `wijna.org` and `www.wijna.org`).

## 6. Post-Deployment Verification
- Check `https://yourdomain.org/api/health` -> verify `"status": "ok"`, `"storageMode": "mysql"`, and `"mysqlConnected": true`.
- Open `https://yourdomain.org/#/admin` -> sign in and open **System Governance -> Cloud Sync & Backup** to verify live MySQL connection and persistent upload paths.
