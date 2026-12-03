-- WIJNA CMS Production MySQL Schema (Hostinger Business Hosting / MySQL 8 / MariaDB 10.6+)
-- Note: The Node.js server automatically executes these CREATE TABLE IF NOT EXISTS statements
-- on startup when MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, and MYSQL_DATABASE are configured.
-- You may also import this file manually via Hostinger phpMyAdmin if preferred.

CREATE TABLE IF NOT EXISTS wijna_kv_store (
  store_key VARCHAR(120) NOT NULL PRIMARY KEY,
  payload LONGTEXT NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wijna_inquiries (
  id VARCHAR(120) NOT NULL PRIMARY KEY,
  category_key VARCHAR(64) NOT NULL,
  category_title VARCHAR(160) NOT NULL,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(190) NOT NULL,
  organization VARCHAR(190) DEFAULT '',
  phone VARCHAR(64) DEFAULT '',
  location VARCHAR(160) DEFAULT '',
  message TEXT,
  details_json LONGTEXT,
  recipient_email VARCHAR(190) DEFAULT '',
  email_sent TINYINT(1) DEFAULT 0,
  email_provider VARCHAR(32) DEFAULT 'queued',
  status VARCHAR(32) DEFAULT 'new',
  admin_notes TEXT,
  created_at VARCHAR(48) NOT NULL,
  updated_at VARCHAR(48) DEFAULT NULL,
  INDEX idx_wijna_inq_status (status),
  INDEX idx_wijna_inq_category (category_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wijna_admin_users (
  uid VARCHAR(120) NOT NULL PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  username VARCHAR(120) DEFAULT NULL,
  display_name VARCHAR(160) NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'editor',
  password_hash TEXT DEFAULT NULL,
  created_at VARCHAR(48) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS wijna_audit_logs (
  id VARCHAR(120) NOT NULL PRIMARY KEY,
  actor_name VARCHAR(160) NOT NULL,
  actor_role VARCHAR(32) NOT NULL,
  action VARCHAR(160) NOT NULL,
  target VARCHAR(190) NOT NULL,
  summary TEXT,
  publishing_status VARCHAR(32) DEFAULT 'system',
  created_at VARCHAR(48) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
