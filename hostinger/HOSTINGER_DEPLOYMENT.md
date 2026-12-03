# WIJNA — Hostinger Business Hosting / cPanel Deployment Guide

## 1. Requirements
- **Node.js**: 22.x (LTS)
- **Database**: Hostinger MySQL (MariaDB / MySQL 8)
- **Startup File**: `app.cjs` (or `dist/server.cjs`)

## 2. Create MySQL Database in Hostinger hPanel / cPanel
1. Create a MySQL Database and MySQL User with **All Privileges** on that database.
2. Note down `MYSQL_HOST` (usually `127.0.0.1` or `localhost`), `MYSQL_DATABASE`, `MYSQL_USER`, and `MYSQL_PASSWORD`.
3. Tables are created and seeded automatically on first server boot (or you may import `hostinger/schema.sql` via phpMyAdmin).

## 3. Configure `.env` (or Hostinger Environment Variables)
Copy `.env.example` to `.env` in your application root and fill in:
- `NODE_ENV=production`
- `APP_URL=https://yourdomain.org`
- `MYSQL_HOST=127.0.0.1`
- `MYSQL_PORT=3306`
- `MYSQL_DATABASE=your_hostinger_db`
- `MYSQL_USER=your_hostinger_user`
- `MYSQL_PASSWORD=your_hostinger_password`
- `STORAGE_UPLOADS_DIR=/home/<your-user>/wijna_storage/uploads` *(recommended outside the Git deploy directory so uploaded media persists across redeploys)*
- `STORAGE_DATA_DIR=/home/<your-user>/wijna_storage/data` *(optional local mirror outside the deploy folder)*
- `WIJNA_ADMIN_PASSWORD=<strong-password>` *(optional; otherwise set via First-Run Setup inside `/#/admin`)*
- `INQUIRY_RECIPIENT_EMAIL=info@wijna.org`
- `SMTP_HOST`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` *(Hostinger email SMTP credentials, e.g. `smtp.hostinger.com`)*

## 4. Install, Build & Start
```bash
npm install --include=dev
npm run build
npm start
```
- In cPanel / Hostinger Node.js App Selector:
  - **Node.js Version**: `22`
  - **Application Mode**: `Production`
  - **Application Startup File**: `app.cjs`
  - **Build Command** (if using Hostinger Git/Node auto-deploy): `npm install --include=dev && npm run build`

## 5. Optional: Firebase Google Sign-In on Your Custom Domain
If you also want Google Sign-In and Firestore Cloud Sync on your Hostinger domain:
1. Open **Firebase Console -> Authentication -> Settings -> Authorized domains**.
2. Add your Hostinger production domain (e.g., `wijna.org` and `www.wijna.org`).

## 6. Post-Deployment Verification
- Check `https://yourdomain.org/api/health` -> verify `"status": "ok"` and `"storageMode": "mysql"`.
- Open `https://yourdomain.org/#/admin` -> sign in and open **System Governance -> Cloud Sync & Backup** to verify live MySQL connection and persistent upload paths.
