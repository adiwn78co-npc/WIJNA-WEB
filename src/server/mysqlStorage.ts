import fs from 'fs';
import path from 'path';
import mysql, { Pool, RowDataPacket } from 'mysql2/promise';

export interface StorageDiagnostics {
  mode: 'mysql' | 'local-json';
  mysqlConfigured: boolean;
  mysqlConnected: boolean;
  mysqlHost: string | null;
  mysqlDatabase: string | null;
  lastError: string | null;
  cachedKeysCount: number;
  pendingWritesCount: number;
  dataDir: string;
  uploadsDir: string;
  nodeVersion: string;
}

interface KvRow extends RowDataPacket {
  store_key: string;
  payload: string;
}

interface ParsedMysqlConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  ssl: boolean;
}

function parseMysqlConfig(): ParsedMysqlConfig | null {
  const databaseUrl = String(process.env.DATABASE_URL || '').trim();
  if (databaseUrl && /^mysql2?:\/\//i.test(databaseUrl)) {
    try {
      const parsed = new URL(databaseUrl);
      const database = parsed.pathname.replace(/^\/+/, '');
      if (parsed.hostname && parsed.username && database) {
        return {
          host: parsed.hostname,
          port: Number(parsed.port || 3306),
          user: decodeURIComponent(parsed.username),
          password: decodeURIComponent(parsed.password || ''),
          database,
          ssl:
            String(process.env.MYSQL_SSL || '').toLowerCase() === 'true' ||
            parsed.searchParams.get('ssl') === 'true',
        };
      }
    } catch (err) {
      console.error('[Storage] Invalid DATABASE_URL format:', err);
    }
  }

  const host = String(process.env.MYSQL_HOST || process.env.DB_HOST || '').trim();
  const user = String(process.env.MYSQL_USER || process.env.DB_USER || '').trim();
  const password = String(process.env.MYSQL_PASSWORD ?? process.env.DB_PASSWORD ?? '');
  const database = String(process.env.MYSQL_DATABASE || process.env.DB_NAME || '').trim();
  const port = Number(process.env.MYSQL_PORT || process.env.DB_PORT || 3306);
  const ssl = String(process.env.MYSQL_SSL || process.env.DB_SSL || '').toLowerCase() === 'true';

  if (!host || !user || !database) {
    return null;
  }

  return {
    host,
    port: Number.isFinite(port) && port > 0 ? port : 3306,
    user,
    password,
    database,
    ssl,
  };
}

function isLoopbackHost(host: string): boolean {
  const normalized = host.trim().toLowerCase().replace(/^\[|\]$/g, '');
  return normalized === '127.0.0.1' || normalized === 'localhost' || normalized === '::1';
}

export class PersistentStorageEngine {
  private pool: Pool | null = null;
  private mysqlConfig: ParsedMysqlConfig | null = null;
  private mysqlConnected = false;
  private lastError: string | null = null;
  private cache = new Map<string, string>();
  private writeChains = new Map<string, Promise<void>>();
  private pendingWrites = 0;
  private readonly dataDir: string;
  private readonly uploadsDir: string;

  constructor(dataDir: string, uploadsDir: string) {
    this.dataDir = path.resolve(dataDir);
    this.uploadsDir = path.resolve(uploadsDir);
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  public keyFromFilePath(filePath: string): string {
    return path.basename(filePath, '.json').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  }

  public async init(seedFiles: Array<{ filePath: string; defaultValue: unknown }>): Promise<void> {
    this.mysqlConfig = parseMysqlConfig();
    const defaultDataDir = path.resolve(process.cwd(), 'server_data');

    // 1. Preload existing local JSON files into memory cache first (falling back to bundled server_data if custom STORAGE_DATA_DIR is fresh)
    for (const entry of seedFiles) {
      const key = this.keyFromFilePath(entry.filePath);
      const bundledFallbackPath = path.join(defaultDataDir, path.basename(entry.filePath));
      const sourcePath = fs.existsSync(entry.filePath)
        ? entry.filePath
        : fs.existsSync(bundledFallbackPath)
          ? bundledFallbackPath
          : null;
      if (sourcePath) {
        try {
          const raw = fs.readFileSync(sourcePath, 'utf-8');
          JSON.parse(raw);
          this.cache.set(key, raw);
        } catch (err) {
          console.log(`[Storage] Skipping invalid local file ${sourcePath}, using default seed.`);
        }
      }
    }

    // 2. If MySQL is configured (Hostinger Production), connect, create tables, and hydrate/seed
    if (this.mysqlConfig) {
      const loopback = isLoopbackHost(this.mysqlConfig.host);
      const connectTimeout = process.env.NODE_ENV !== 'production' && loopback ? 1500 : 10000;
      try {
        this.pool = mysql.createPool({
          host: this.mysqlConfig.host,
          port: this.mysqlConfig.port,
          user: this.mysqlConfig.user,
          password: this.mysqlConfig.password,
          database: this.mysqlConfig.database,
          waitForConnections: true,
          connectionLimit: 10,
          queueLimit: 0,
          enableKeepAlive: true,
          keepAliveInitialDelay: 10000,
          connectTimeout,
          charset: 'utf8mb4',
          ...(this.mysqlConfig.ssl ? { ssl: { rejectUnauthorized: true } } : {}),
        });

        await this.pool.query('SELECT 1');
        await this.ensureSchema();
        this.mysqlConnected = true;
        this.lastError = null;
        console.log(
          `[Storage] Connected to MySQL database "${this.mysqlConfig.database}" at ${this.mysqlConfig.host}:${this.mysqlConfig.port}`
        );

        // Pull all persisted rows from MySQL (MySQL is source of truth in production)
        const [rows] = await this.pool.query<KvRow[]>(
          'SELECT store_key, payload FROM wijna_kv_store'
        );
        const remoteKeys = new Set<string>();
        for (const row of rows) {
          if (row.store_key && typeof row.payload === 'string') {
            remoteKeys.add(row.store_key);
            this.cache.set(row.store_key, row.payload);
            const mirrorPath = path.join(this.dataDir, `${row.store_key}.json`);
            this.writeAtomicLocal(mirrorPath, row.payload);
          }
        }

        // Seed any missing CMS collections into MySQL on first deployment
        for (const entry of seedFiles) {
          const key = this.keyFromFilePath(entry.filePath);
          if (!remoteKeys.has(key)) {
            const payload =
              this.cache.get(key) ?? JSON.stringify(entry.defaultValue, null, 2);
            this.cache.set(key, payload);
            this.writeAtomicLocal(entry.filePath, payload);
            await this.persistKeyToMysql(key, payload);
          }
        }
      } catch (err: any) {
        this.mysqlConnected = false;
        const rawErrMsg = err?.message || String(err);
        if (this.pool) {
          await this.pool.end().catch(() => {});
          this.pool = null;
        }
        const isExpectedPreviewFallback =
          process.env.NODE_ENV !== 'production' &&
          loopback &&
          (err?.code === 'ECONNREFUSED' || err?.code === 'ENOTFOUND' || err?.code === 'ETIMEDOUT');
        this.lastError = isExpectedPreviewFallback
          ? `MySQL (${this.mysqlConfig.host}:${this.mysqlConfig.port}) is not running in this preview environment; local JSON fallback is active.`
          : rawErrMsg;
        console.log(
          `[Storage] MySQL (${this.mysqlConfig.host}:${this.mysqlConfig.port}) unavailable (${err?.code || rawErrMsg}) — using local persistent JSON storage.`
        );
      }
    }

    // 3. Ensure every seed file exists locally
    for (const entry of seedFiles) {
      const key = this.keyFromFilePath(entry.filePath);
      if (!this.cache.has(key)) {
        const serialized = JSON.stringify(entry.defaultValue, null, 2);
        this.cache.set(key, serialized);
        this.writeAtomicLocal(entry.filePath, serialized);
      } else if (!fs.existsSync(entry.filePath)) {
        this.writeAtomicLocal(entry.filePath, this.cache.get(key)!);
      }
    }
  }

  private async ensureSchema(): Promise<void> {
    if (!this.pool) return;

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS wijna_kv_store (
        store_key VARCHAR(120) NOT NULL PRIMARY KEY,
        payload LONGTEXT NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await this.pool.query(`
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
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS wijna_admin_users (
        uid VARCHAR(120) NOT NULL PRIMARY KEY,
        email VARCHAR(190) NOT NULL UNIQUE,
        username VARCHAR(120) DEFAULT NULL,
        display_name VARCHAR(160) NOT NULL,
        role VARCHAR(32) NOT NULL DEFAULT 'editor',
        password_hash TEXT DEFAULT NULL,
        created_at VARCHAR(48) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS wijna_audit_logs (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        actor_name VARCHAR(160) NOT NULL,
        actor_role VARCHAR(32) NOT NULL,
        action VARCHAR(160) NOT NULL,
        target VARCHAR(190) NOT NULL,
        summary TEXT,
        publishing_status VARCHAR(32) DEFAULT 'system',
        created_at VARCHAR(48) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  private writeAtomicLocal(filePath: string, serialized: string): void {
    try {
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
      fs.writeFileSync(tmpPath, serialized, 'utf-8');
      fs.renameSync(tmpPath, filePath);
    } catch (err) {
      console.error(`[Storage] Failed atomic local write for ${filePath}:`, err);
    }
  }

  public readJson<T>(filePath: string, defaultValue: T): T {
    const key = this.keyFromFilePath(filePath);
    const cached = this.cache.get(key);
    if (cached !== undefined) {
      try {
        return JSON.parse(cached) as T;
      } catch {
        // Fall through to disk
      }
    }
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8');
        const parsed = JSON.parse(raw) as T;
        this.cache.set(key, raw);
        return parsed;
      }
    } catch (err) {
      console.error(`[Storage] Error reading ${filePath}:`, err);
    }
    return defaultValue;
  }

  public writeJson<T>(filePath: string, data: T): void {
    const key = this.keyFromFilePath(filePath);
    const serialized = JSON.stringify(data, null, 2);
    this.cache.set(key, serialized);
    this.writeAtomicLocal(filePath, serialized);

    if (this.pool && this.mysqlConnected) {
      this.enqueueMysqlWrite(key, serialized, data);
    }
  }

  private enqueueMysqlWrite(key: string, serialized: string, rawData: unknown): void {
    const previous = this.writeChains.get(key) || Promise.resolve();
    this.pendingWrites += 1;

    const next = previous
      .catch(() => {})
      .then(async () => {
        try {
          await this.persistKeyToMysql(key, serialized);
          await this.syncRelationalMirror(key, rawData);
        } catch (err: any) {
          this.lastError = err?.message || String(err);
          console.error(`[Storage] MySQL write failed for key "${key}":`, this.lastError);
        } finally {
          this.pendingWrites = Math.max(0, this.pendingWrites - 1);
        }
      });

    this.writeChains.set(key, next);
  }

  private async persistKeyToMysql(key: string, serialized: string): Promise<void> {
    if (!this.pool) return;
    await this.pool.execute(
      `INSERT INTO wijna_kv_store (store_key, payload)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE payload = VALUES(payload), updated_at = CURRENT_TIMESTAMP`,
      [key, serialized]
    );
  }

  private async syncRelationalMirror(key: string, data: unknown): Promise<void> {
    if (!this.pool || !Array.isArray(data)) return;

    if (key === 'inquiries') {
      const conn = await this.pool.getConnection();
      try {
        await conn.beginTransaction();
        await conn.query('DELETE FROM wijna_inquiries');
        for (const item of data as any[]) {
          if (!item?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_inquiries
              (id, category_key, category_title, name, email, organization, phone, location, message, details_json, recipient_email, email_sent, email_provider, status, admin_notes, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              String(item.id).slice(0, 120),
              String(item.categoryKey || 'general').slice(0, 64),
              String(item.categoryTitle || '').slice(0, 160),
              String(item.name || '').slice(0, 160),
              String(item.email || '').slice(0, 190),
              String(item.organization || '').slice(0, 190),
              String(item.phone || '').slice(0, 64),
              String(item.location || '').slice(0, 160),
              String(item.message || ''),
              JSON.stringify(item.details || {}),
              String(item.recipientEmail || '').slice(0, 190),
              item.emailSent ? 1 : 0,
              String(item.emailProvider || 'queued').slice(0, 32),
              String(item.status || 'new').slice(0, 32),
              String(item.adminNotes || ''),
              String(item.createdAt || new Date().toISOString()).slice(0, 48),
              item.updatedAt ? String(item.updatedAt).slice(0, 48) : null,
            ]
          );
        }
        await conn.commit();
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
    } else if (key === 'admins') {
      const conn = await this.pool.getConnection();
      try {
        await conn.beginTransaction();
        await conn.query('DELETE FROM wijna_admin_users');
        for (const acc of data as any[]) {
          if (!acc?.uid || !acc?.email) continue;
          await conn.execute(
            `INSERT INTO wijna_admin_users
              (uid, email, username, display_name, role, password_hash, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              String(acc.uid).slice(0, 120),
              String(acc.email).slice(0, 190),
              acc.username ? String(acc.username).slice(0, 120) : null,
              String(acc.displayName || acc.email).slice(0, 160),
              String(acc.role || 'editor').slice(0, 32),
              acc.passwordHash ? String(acc.passwordHash) : null,
              String(acc.createdAt || new Date().toISOString()).slice(0, 48),
            ]
          );
        }
        await conn.commit();
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
    } else if (key === 'audit_logs') {
      const recent = (data as any[]).slice(0, 500);
      const conn = await this.pool.getConnection();
      try {
        await conn.beginTransaction();
        await conn.query('DELETE FROM wijna_audit_logs');
        for (const log of recent) {
          if (!log?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_audit_logs
              (id, actor_name, actor_role, action, target, summary, publishing_status, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              String(log.id).slice(0, 120),
              String(log.actorName || 'Administrator').slice(0, 160),
              String(log.actorRole || 'admin').slice(0, 32),
              String(log.action || '').slice(0, 160),
              String(log.target || '').slice(0, 190),
              String(log.summary || ''),
              String(log.publishingStatus || 'system').slice(0, 32),
              String(log.createdAt || new Date().toISOString()).slice(0, 48),
            ]
          );
        }
        await conn.commit();
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
    }
  }

  public async flush(): Promise<void> {
    await Promise.allSettled(Array.from(this.writeChains.values()));
  }

  public async shutdown(): Promise<void> {
    await this.flush();
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
      this.mysqlConnected = false;
    }
  }

  public getDiagnostics(): StorageDiagnostics {
    return {
      mode: this.mysqlConnected ? 'mysql' : 'local-json',
      mysqlConfigured: Boolean(this.mysqlConfig),
      mysqlConnected: this.mysqlConnected,
      mysqlHost: this.mysqlConfig?.host || null,
      mysqlDatabase: this.mysqlConfig?.database || null,
      lastError: this.lastError,
      cachedKeysCount: this.cache.size,
      pendingWritesCount: this.pendingWrites,
      dataDir: this.dataDir,
      uploadsDir: this.uploadsDir,
      nodeVersion: process.version,
    };
  }
}
