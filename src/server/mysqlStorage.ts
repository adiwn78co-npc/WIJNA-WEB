import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import mysql, { Pool, RowDataPacket } from 'mysql2/promise';
import {
  AppliedMigrationRecord,
  runSafeMysqlMigrations,
  TOTAL_RELATIONAL_TABLES,
} from './mysqlMigrations';

export class DatabaseUnavailableError extends Error {
  public readonly status = 503;
  public readonly code = 'DB_UNAVAILABLE';
  constructor(message?: string) {
    super(
      message ||
        'MySQL database is currently unavailable. Your changes were not saved—please keep your form open and try again once MySQL reconnects.'
    );
    this.name = 'DatabaseUnavailableError';
  }
}

export class DatabaseWriteError extends Error {
  public readonly status = 503;
  public readonly code = 'DB_WRITE_FAILED';
  constructor(message?: string) {
    super(
      message ||
        'Failed to commit changes to MySQL. Your edits were not saved—please keep this form open and retry.'
    );
    this.name = 'DatabaseWriteError';
  }
}

export interface StorageDiagnostics {
  mode: 'mysql' | 'mysql-unavailable' | 'dev-local';
  strictMysqlMode: boolean;
  mysqlConfigured: boolean;
  mysqlConnected: boolean;
  mysqlHost: string | null;
  mysqlDatabase: string | null;
  lastError: string | null;
  cachedKeysCount: number;
  pendingWritesCount: number;
  appliedMigrationsCount: number;
  appliedMigrations: AppliedMigrationRecord[];
  relationalTablesCount: number;
  lastSuccessfulSyncAt: string | null;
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
  sslRejectUnauthorized: boolean;
  socketPath?: string;
}

interface RequestWriteTracker {
  writes: Array<{
    key: string;
    hadPrevious: boolean;
    previousValue: string | undefined;
    promise: Promise<void>;
  }>;
}

const TRANSIENT_MYSQL_CODES = new Set([
  'PROTOCOL_CONNECTION_LOST',
  'ECONNRESET',
  'ETIMEDOUT',
  'EPIPE',
  'ECONNREFUSED',
  'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR',
  'ER_SERVER_SHUTDOWN',
]);

const SITE_SETTINGS_CATEGORY_MAP: Record<string, string> = {
  homepage: 'homepage',
  homepage_draft: 'homepage',
  website_identity: 'branding',
  impact_thematic: 'impact',
  featured_stories_config: 'stories',
  community_voices_config: 'community_voices',
  impact_projects_section: 'projects',
  footer_settings: 'footer',
  footer_explore_menus: 'footer',
  footer_contacts: 'footer',
  organization_locations: 'footer',
  footer_bundle_draft: 'footer',
  volunteer_stats: 'volunteers',
  volunteer_section_settings: 'volunteers',
  our_team_settings: 'team',
  partners_bundle: 'partners',
  policies_bundle: 'policies',
  institutional_work_bundle: 'institutional_work',
  programs_bundle: 'programs',
};

function parseMysqlConfig(): ParsedMysqlConfig | null {
  const sslRejectUnauthorized =
    String(process.env.MYSQL_SSL_REJECT_UNAUTHORIZED || 'true').toLowerCase() !== 'false';
  const socketPath = String(process.env.MYSQL_SOCKET || process.env.DB_SOCKET || '').trim() || undefined;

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
          sslRejectUnauthorized,
          socketPath,
        };
      }
    } catch {
      console.error('[Storage] Invalid DATABASE_URL format.');
    }
  }

  const host = String(process.env.MYSQL_HOST || process.env.DB_HOST || '').trim();
  const user = String(process.env.MYSQL_USER || process.env.DB_USER || '').trim();
  const password = String(process.env.MYSQL_PASSWORD ?? process.env.DB_PASSWORD ?? '');
  const database = String(process.env.MYSQL_DATABASE || process.env.DB_NAME || '').trim();
  const port = Number(process.env.MYSQL_PORT || process.env.DB_PORT || 3306);
  const ssl = String(process.env.MYSQL_SSL || process.env.DB_SSL || '').toLowerCase() === 'true';

  if ((!host && !socketPath) || !user || !database) {
    return null;
  }

  return {
    host: host || 'localhost',
    port: Number.isFinite(port) && port > 0 ? port : 3306,
    user,
    password,
    database,
    ssl,
    sslRejectUnauthorized,
    socketPath,
  };
}

function isLoopbackHost(host: string): boolean {
  const normalized = host.trim().toLowerCase().replace(/^\[|\]$/g, '');
  return normalized === '127.0.0.1' || normalized === 'localhost' || normalized === '::1';
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class PersistentStorageEngine {
  private pool: Pool | null = null;
  private mysqlConfig: ParsedMysqlConfig | null = null;
  private strictMysqlMode = false;
  private mysqlConnected = false;
  private lastError: string | null = null;
  private lastSuccessfulSyncAt: string | null = null;
  private appliedMigrations: AppliedMigrationRecord[] = [];
  private cache = new Map<string, string>();
  private writeChains = new Map<string, Promise<void>>();
  private pendingWrites = 0;
  private reconnectTimer: ReturnType<typeof setInterval> | null = null;
  private reconnecting = false;
  private seedFilesRef: Array<{ filePath: string; defaultValue: unknown }> = [];
  private readonly requestContext = new AsyncLocalStorage<RequestWriteTracker>();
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

  public isStrictMysqlRequired(): boolean {
    return this.strictMysqlMode;
  }

  public isMysqlAvailable(): boolean {
    return Boolean(this.pool && this.mysqlConnected);
  }

  public runWithRequestScope<T>(fn: () => T): T {
    return this.requestContext.run({ writes: [] }, fn);
  }

  public async commitRequestWrites(): Promise<void> {
    const tracker = this.requestContext.getStore();
    if (!tracker || tracker.writes.length === 0) return;

    const batch = tracker.writes.splice(0, tracker.writes.length);
    const errors: Error[] = [];

    for (const entry of batch) {
      try {
        await entry.promise;
      } catch (err: any) {
        // Roll back in-memory cache so memory never diverges from authoritative MySQL
        if (entry.hadPrevious && entry.previousValue !== undefined) {
          this.cache.set(entry.key, entry.previousValue);
        } else {
          this.cache.delete(entry.key);
        }
        errors.push(err instanceof Error ? err : new Error(String(err)));
      }
    }

    if (errors.length > 0) {
      throw new DatabaseWriteError(errors[0].message);
    }
  }

  private createMysqlPool(config: ParsedMysqlConfig, connectTimeout: number): Pool {
    return mysql.createPool({
      ...(config.socketPath
        ? { socketPath: config.socketPath }
        : { host: config.host, port: config.port }),
      user: config.user,
      password: config.password,
      database: config.database,
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 5,
      idleTimeout: 60000,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
      connectTimeout,
      charset: 'utf8mb4',
      ...(config.ssl ? { ssl: { rejectUnauthorized: config.sslRejectUnauthorized } } : {}),
    });
  }

  private async connectAndHydrateMysql(
    seedFiles: Array<{ filePath: string; defaultValue: unknown }>,
    connectTimeout: number
  ): Promise<void> {
    if (!this.mysqlConfig) return;

    const pool = this.createMysqlPool(this.mysqlConfig, connectTimeout);
    try {
      await pool.query('SELECT 1');
      this.pool = pool;
      this.appliedMigrations = await runSafeMysqlMigrations(pool);
      this.mysqlConnected = true;
      this.lastError = null;
      this.lastSuccessfulSyncAt = new Date().toISOString();
      console.log(
        `[Storage] Connected to authoritative MySQL database "${this.mysqlConfig.database}" at ${
          this.mysqlConfig.socketPath || `${this.mysqlConfig.host}:${this.mysqlConfig.port}`
        } (${this.appliedMigrations.length} schema migrations verified)`
      );

      // Pull all persisted rows from MySQL (MySQL is the sole authoritative source of truth)
      const [rows] = await this.pool.query<KvRow[]>('SELECT store_key, payload FROM wijna_kv_store');
      const remoteKeys = new Set<string>();
      for (const row of rows) {
        if (row.store_key && typeof row.payload === 'string') {
          remoteKeys.add(row.store_key);
          this.cache.set(row.store_key, row.payload);
        }
      }

      // One-time safe migration: ONLY seed keys that do not yet exist in MySQL
      // Never overwrites existing MySQL rows or resets populated tables
      const appRoot = path.resolve(process.env.WIJNA_APP_ROOT || process.cwd());
      const defaultDataDir = path.resolve(appRoot, 'server_data');

      for (const entry of seedFiles) {
        const key = this.keyFromFilePath(entry.filePath);
        if (!remoteKeys.has(key)) {
          let initialPayload: string | null = null;
          const bundledFallbackPath = path.join(defaultDataDir, path.basename(entry.filePath));
          const migrationSource = fs.existsSync(entry.filePath)
            ? entry.filePath
            : fs.existsSync(bundledFallbackPath)
              ? bundledFallbackPath
              : null;

          if (migrationSource) {
            try {
              const raw = fs.readFileSync(migrationSource, 'utf-8');
              JSON.parse(raw);
              initialPayload = raw;
            } catch {
              initialPayload = null;
            }
          }

          const payload = initialPayload ?? JSON.stringify(entry.defaultValue, null, 2);
          this.cache.set(key, payload);
          await this.persistKeyToMysql(key, payload);
          try {
            await this.syncNormalizedTables(key, JSON.parse(payload));
          } catch (syncErr: any) {
            console.warn(`[Storage] Initial normalized sync warning for "${key}":`, syncErr?.message || syncErr);
          }
        }
      }

      // Ensure normalized relational tables are populated non-destructively from existing KV records
      for (const key of remoteKeys) {
        const raw = this.cache.get(key);
        if (!raw) continue;
        try {
          await this.syncNormalizedTables(key, JSON.parse(raw));
        } catch (syncErr: any) {
          console.warn(`[Storage] Relational backfill warning for "${key}":`, syncErr?.message || syncErr);
        }
      }
    } catch (err) {
      await pool.end().catch(() => {});
      if (this.pool === pool) {
        this.pool = null;
      }
      throw err;
    }
  }

  private scheduleReconnectIfNeeded(): void {
    if (this.reconnectTimer || !this.mysqlConfig) {
      return;
    }
    this.reconnectTimer = setInterval(async () => {
      if (this.mysqlConnected || this.reconnecting || !this.mysqlConfig) {
        if (this.mysqlConnected && this.reconnectTimer) {
          clearInterval(this.reconnectTimer);
          this.reconnectTimer = null;
        }
        return;
      }
      this.reconnecting = true;
      try {
        await this.connectAndHydrateMysql(this.seedFilesRef, 8000);
        if (this.reconnectTimer) {
          clearInterval(this.reconnectTimer);
          this.reconnectTimer = null;
        }
      } catch (err: any) {
        this.lastError = err?.message || String(err);
      } finally {
        this.reconnecting = false;
      }
    }, 15000);
    this.reconnectTimer.unref();
  }

  public async init(seedFiles: Array<{ filePath: string; defaultValue: unknown }>): Promise<void> {
    this.seedFilesRef = seedFiles;
    this.mysqlConfig = parseMysqlConfig();
    const isProd = process.env.NODE_ENV === 'production';
    const explicitStrict = String(process.env.STRICT_MYSQL || '').toLowerCase() === 'true';
    const explicitAllowDevLocal =
      !isProd &&
      !explicitStrict &&
      !this.mysqlConfig;

    // Strict MySQL is mandatory in production, when STRICT_MYSQL=true, or whenever MySQL env vars are configured
    this.strictMysqlMode = !explicitAllowDevLocal;

    if (this.mysqlConfig) {
      const loopback = isLoopbackHost(this.mysqlConfig.host);
      const connectTimeout = !isProd && loopback ? 2500 : 10000;
      const maxAttempts = isProd ? 3 : 1;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          await this.connectAndHydrateMysql(seedFiles, connectTimeout);
          return;
        } catch (err: any) {
          this.mysqlConnected = false;
          const rawErrMsg = err?.message || String(err);
          if (attempt < maxAttempts) {
            console.warn(
              `[Storage] MySQL connection attempt ${attempt}/${maxAttempts} failed (${err?.code || rawErrMsg}); retrying...`
            );
            await sleep(attempt * 1500);
            continue;
          }

          this.lastError = rawErrMsg;
          console.error(
            `[Storage] CRITICAL: MySQL (${this.mysqlConfig.host}:${this.mysqlConfig.port}) unavailable (${err?.code || rawErrMsg}). Strict MySQL mode active — JSON database fallback is DISABLED; mutating API requests will return HTTP 503 until MySQL reconnects.`
          );
          this.scheduleReconnectIfNeeded();
          return;
        }
      }
    }

    if (this.strictMysqlMode) {
      this.mysqlConnected = false;
      this.lastError =
        'MySQL connection environment variables (MYSQL_HOST, MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD or DATABASE_URL) are not configured in production.';
      console.error(`[Storage] CRITICAL: ${this.lastError} JSON database fallback is disabled.`);
      return;
    }

    // Explicit unconfigured local preview mode ONLY (non-production without MySQL env vars)
    const appRoot = path.resolve(process.env.WIJNA_APP_ROOT || process.cwd());
    const defaultDataDir = path.resolve(appRoot, 'server_data');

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
        } catch {
          // Ignore malformed local seed
        }
      }
      if (!this.cache.has(key)) {
        const serialized = JSON.stringify(entry.defaultValue, null, 2);
        this.cache.set(key, serialized);
        this.writeAtomicLocal(entry.filePath, serialized);
      } else if (!fs.existsSync(entry.filePath)) {
        this.writeAtomicLocal(entry.filePath, this.cache.get(key)!);
      }
    }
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

  public hasKey(filePath: string): boolean {
    const key = this.keyFromFilePath(filePath);
    if (this.cache.has(key)) return true;
    if (!this.strictMysqlMode && fs.existsSync(filePath)) return true;
    return false;
  }

  public readJson<T>(filePath: string, defaultValue: T): T {
    const key = this.keyFromFilePath(filePath);
    const cached = this.cache.get(key);
    if (cached !== undefined) {
      try {
        return JSON.parse(cached) as T;
      } catch {
        // Fall through
      }
    }
    if (!this.strictMysqlMode) {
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
    }
    return defaultValue;
  }

  public writeJson<T>(filePath: string, data: T): void {
    const key = this.keyFromFilePath(filePath);

    if (this.strictMysqlMode && (!this.pool || !this.mysqlConnected)) {
      throw new DatabaseUnavailableError(
        this.lastError
          ? `MySQL database is unavailable (${this.lastError}). Your changes were not saved—please retry once MySQL is online.`
          : undefined
      );
    }

    const hadPrevious = this.cache.has(key);
    const previousValue = this.cache.get(key);
    const serialized = JSON.stringify(data, null, 2);
    this.cache.set(key, serialized);

    if (this.pool && this.mysqlConnected) {
      const writePromise = this.enqueueMysqlWrite(key, serialized, data);
      const tracker = this.requestContext.getStore();
      if (tracker) {
        tracker.writes.push({ key, hadPrevious, previousValue, promise: writePromise });
      }
      return;
    }

    // Only reachable in non-strict unconfigured local development preview
    this.writeAtomicLocal(filePath, serialized);
  }

  public deleteKey(filePath: string): void {
    const key = this.keyFromFilePath(filePath);

    if (this.strictMysqlMode && (!this.pool || !this.mysqlConnected)) {
      throw new DatabaseUnavailableError();
    }

    const hadPrevious = this.cache.has(key);
    const previousValue = this.cache.get(key);
    this.cache.delete(key);

    if (this.pool && this.mysqlConnected) {
      const deletePromise = this.enqueueMysqlDelete(key);
      const tracker = this.requestContext.getStore();
      if (tracker) {
        tracker.writes.push({ key, hadPrevious, previousValue, promise: deletePromise });
      }
      return;
    }

    if (!this.strictMysqlMode && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch {
        // Ignore in dev preview
      }
    }
  }

  private enqueueMysqlWrite(key: string, serialized: string, rawData: unknown): Promise<void> {
    const previous = this.writeChains.get(key) || Promise.resolve();
    this.pendingWrites += 1;

    const next = previous
      .catch(() => {})
      .then(async () => {
        try {
          await this.persistKeyToMysqlWithRetry(key, serialized);
          await this.syncNormalizedTables(key, rawData);
          this.lastSuccessfulSyncAt = new Date().toISOString();
          this.lastError = null;
        } catch (err: any) {
          this.lastError = err?.message || String(err);
          console.error(`[Storage] MySQL write failed for key "${key}":`, this.lastError);
          if (err?.code && TRANSIENT_MYSQL_CODES.has(err.code)) {
            this.mysqlConnected = false;
            this.scheduleReconnectIfNeeded();
          }
          throw err;
        } finally {
          this.pendingWrites = Math.max(0, this.pendingWrites - 1);
        }
      });

    this.writeChains.set(key, next);
    return next;
  }

  private enqueueMysqlDelete(key: string): Promise<void> {
    const previous = this.writeChains.get(key) || Promise.resolve();
    this.pendingWrites += 1;

    const next = previous
      .catch(() => {})
      .then(async () => {
        try {
          if (!this.pool) throw new DatabaseUnavailableError();
          await this.pool.execute('DELETE FROM wijna_kv_store WHERE store_key = ?', [key]);
          if (SITE_SETTINGS_CATEGORY_MAP[key]) {
            await this.pool.execute('DELETE FROM wijna_site_settings WHERE setting_key = ?', [key]);
          }
          this.lastSuccessfulSyncAt = new Date().toISOString();
        } catch (err: any) {
          this.lastError = err?.message || String(err);
          if (err?.code && TRANSIENT_MYSQL_CODES.has(err.code)) {
            this.mysqlConnected = false;
            this.scheduleReconnectIfNeeded();
          }
          throw err;
        } finally {
          this.pendingWrites = Math.max(0, this.pendingWrites - 1);
        }
      });

    this.writeChains.set(key, next);
    return next;
  }

  private async persistKeyToMysqlWithRetry(key: string, serialized: string): Promise<void> {
    try {
      await this.persistKeyToMysql(key, serialized);
    } catch (err: any) {
      if (err?.code && TRANSIENT_MYSQL_CODES.has(err.code)) {
        await sleep(500);
        await this.persistKeyToMysql(key, serialized);
        return;
      }
      throw err;
    }
  }

  private async persistKeyToMysql(key: string, serialized: string): Promise<void> {
    if (!this.pool) throw new DatabaseUnavailableError();
    await this.pool.execute(
      `INSERT INTO wijna_kv_store (store_key, payload)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE payload = VALUES(payload), updated_at = CURRENT_TIMESTAMP`,
      [key, serialized]
    );
  }

  /**
   * Synchronizes every CMS domain into its normalized relational MySQL table using
   * parameterized UPSERTs inside a transaction (never executes destructive table-wide DELETE FROM).
   */
  private async syncNormalizedTables(key: string, data: unknown): Promise<void> {
    if (!this.pool) return;

    // 1. Site Settings & Complex Bundles -> wijna_site_settings
    if (SITE_SETTINGS_CATEGORY_MAP[key]) {
      await this.pool.execute(
        `INSERT INTO wijna_site_settings (setting_key, category, payload_json)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE category = VALUES(category), payload_json = VALUES(payload_json), updated_at = CURRENT_TIMESTAMP`,
        [key, SITE_SETTINGS_CATEGORY_MAP[key], JSON.stringify(data)]
      );
      return;
    }

    // 2. Maintenance Settings -> wijna_maintenance_settings
    if (key === 'maintenance_config' && data && typeof data === 'object' && !Array.isArray(data)) {
      const m = data as Record<string, any>;
      await this.pool.execute(
        `INSERT INTO wijna_maintenance_settings
          (id, enabled, title_en, title_id, description_en, description_id, additional_info_en, additional_info_id, estimated_completion_en, estimated_completion_id, show_estimated_completion, footer_text, illustration_style, illustration_url, illustration_alt, retry_after_seconds, updated_at)
         VALUES ('global', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           enabled = VALUES(enabled),
           title_en = VALUES(title_en),
           title_id = VALUES(title_id),
           description_en = VALUES(description_en),
           description_id = VALUES(description_id),
           additional_info_en = VALUES(additional_info_en),
           additional_info_id = VALUES(additional_info_id),
           estimated_completion_en = VALUES(estimated_completion_en),
           estimated_completion_id = VALUES(estimated_completion_id),
           show_estimated_completion = VALUES(show_estimated_completion),
           footer_text = VALUES(footer_text),
           illustration_style = VALUES(illustration_style),
           illustration_url = VALUES(illustration_url),
           illustration_alt = VALUES(illustration_alt),
           retry_after_seconds = VALUES(retry_after_seconds),
           updated_at = VALUES(updated_at)`,
        [
          m.enabled ? 1 : 0,
          String(m.title_en || '').slice(0, 255),
          String(m.title_id || '').slice(0, 255),
          String(m.description_en || ''),
          String(m.description_id || ''),
          String(m.additional_info_en || ''),
          String(m.additional_info_id || ''),
          String(m.estimated_completion_en || '').slice(0, 190),
          String(m.estimated_completion_id || '').slice(0, 190),
          m.show_estimated_completion ? 1 : 0,
          String(m.footer_text || 'Wahana Wijnamurni Indonesia (WIJNA)').slice(0, 255),
          String(m.illustration_style || 'default_svg').slice(0, 32),
          String(m.illustration_url || '').slice(0, 512),
          String(m.illustration_alt || '').slice(0, 255),
          Number(m.retry_after_seconds || 3600),
          String(m.updated_at || new Date().toISOString()).slice(0, 48),
        ]
      );
      return;
    }

    // 3. Bilingual Translations -> wijna_translations
    if (key === 'bilingual_translations' && data && typeof data === 'object' && !Array.isArray(data)) {
      const bundle = data as {
        ui?: { en?: Record<string, string>; id?: Record<string, string> };
        cms?: Record<string, Record<string, Record<string, string>>>;
      };
      const conn = await this.pool.getConnection();
      try {
        await conn.beginTransaction();
        for (const lang of ['en', 'id'] as const) {
          const uiMap = bundle.ui?.[lang];
          if (uiMap && typeof uiMap === 'object') {
            for (const [entryKey, val] of Object.entries(uiMap)) {
              if (typeof val !== 'string') continue;
              await conn.execute(
                `INSERT INTO wijna_translations (scope, module_key, entry_key, lang, content_value)
                 VALUES ('ui', 'global', ?, ?, ?)
                 ON DUPLICATE KEY UPDATE content_value = VALUES(content_value), updated_at = CURRENT_TIMESTAMP`,
                [entryKey.slice(0, 160), lang, val]
              );
            }
          }
        }
        if (bundle.cms && typeof bundle.cms === 'object') {
          for (const [moduleKey, langMap] of Object.entries(bundle.cms)) {
            if (!langMap || typeof langMap !== 'object') continue;
            for (const [lang, entries] of Object.entries(langMap)) {
              if (!entries || typeof entries !== 'object') continue;
              for (const [entryKey, val] of Object.entries(entries)) {
                if (typeof val !== 'string') continue;
                await conn.execute(
                  `INSERT INTO wijna_translations (scope, module_key, entry_key, lang, content_value)
                   VALUES ('cms', ?, ?, ?, ?)
                   ON DUPLICATE KEY UPDATE content_value = VALUES(content_value), updated_at = CURRENT_TIMESTAMP`,
                  [moduleKey.slice(0, 100), entryKey.slice(0, 160), lang.slice(0, 8), val]
                );
              }
            }
          }
        }
        await conn.commit();
      } catch (err) {
        await conn.rollback();
        throw err;
      } finally {
        conn.release();
      }
      return;
    }

    // 4. Admin Sessions -> wijna_admin_sessions (stores SHA-256 token hash only)
    if (key === 'sessions' && data && typeof data === 'object' && !Array.isArray(data)) {
      const sessionsObj = data as Record<string, any>;
      const conn = await this.pool.getConnection();
      try {
        await conn.beginTransaction();
        const nowMs = Date.now();
        await conn.execute('DELETE FROM wijna_admin_sessions WHERE expires_at_ms < ?', [nowMs]);
        for (const [token, rec] of Object.entries(sessionsObj)) {
          if (!token || !rec || typeof rec !== 'object') continue;
          const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
          const createdAtMs = Number(rec.createdAt || nowMs);
          const expiresAtMs = createdAtMs + 7 * 24 * 60 * 60 * 1000;
          await conn.execute(
            `INSERT INTO wijna_admin_sessions
              (token_hash, token_prefix, username, display_name, email, role, created_at_ms, expires_at_ms)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               username = VALUES(username),
               display_name = VALUES(display_name),
               email = VALUES(email),
               role = VALUES(role),
               expires_at_ms = VALUES(expires_at_ms)`,
            [
              tokenHash,
              token.slice(0, 16),
              String(rec.username || '').slice(0, 120),
              String(rec.displayName || '').slice(0, 160),
              String(rec.email || '').slice(0, 190),
              String(rec.role || 'editor').slice(0, 32),
              createdAtMs,
              expiresAtMs,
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
      return;
    }

    if (!Array.isArray(data) || data.length === 0) return;

    const conn = await this.pool.getConnection();
    try {
      await conn.beginTransaction();

      if (key === 'media') {
        for (let idx = 0; idx < data.length; idx++) {
          const item = data[idx] as any;
          if (!item?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_media
              (id, file_name, file_path, mime_type, size_bytes, width, height, alt_text, caption, language, category, associated_content_json, display_order, publishing_status, uploaded_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               file_name = VALUES(file_name),
               file_path = VALUES(file_path),
               mime_type = VALUES(mime_type),
               size_bytes = VALUES(size_bytes),
               width = VALUES(width),
               height = VALUES(height),
               alt_text = VALUES(alt_text),
               caption = VALUES(caption),
               language = VALUES(language),
               category = VALUES(category),
               associated_content_json = VALUES(associated_content_json),
               display_order = VALUES(display_order),
               publishing_status = VALUES(publishing_status)`,
            [
              String(item.id).slice(0, 120),
              String(item.name || 'media').slice(0, 255),
              String(item.url || '').slice(0, 512),
              String(item.mimeType || 'image/webp').slice(0, 100),
              Number(item.sizeBytes || 0),
              item.width ? Number(item.width) : null,
              item.height ? Number(item.height) : null,
              String(item.altText || '').slice(0, 255),
              String(item.caption || ''),
              String(item.language || 'shared').slice(0, 16),
              String(item.category || 'Community Photography').slice(0, 100),
              JSON.stringify(item.usedIn || []),
              Number(item.displayOrder ?? idx),
              String(item.publishingStatus || 'published').slice(0, 32),
              String(item.uploadedAt || new Date().toISOString()).slice(0, 48),
            ]
          );
        }
      } else if (key === 'labels') {
        for (let idx = 0; idx < data.length; idx++) {
          const l = data[idx] as any;
          if (!l?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_story_labels (id, slug, name, description, color, display_order)
             VALUES (?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               slug = VALUES(slug), name = VALUES(name), description = VALUES(description),
               color = VALUES(color), display_order = VALUES(display_order)`,
            [
              String(l.id).slice(0, 120),
              String(l.slug || l.id).slice(0, 140),
              String(l.name || '').slice(0, 160),
              String(l.description || ''),
              String(l.color || '').slice(0, 32),
              idx,
            ]
          );
        }
      } else if (key === 'pages') {
        for (const p of data as any[]) {
          if (!p?.id || !p?.slug) continue;
          await conn.execute(
            `INSERT INTO wijna_pages
              (id, slug, title, subtitle, category, label_id, project_id, featured_image_url, status, blocks_json, seo_json, metadata_json, published_at, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               slug = VALUES(slug), title = VALUES(title), subtitle = VALUES(subtitle),
               category = VALUES(category), label_id = VALUES(label_id), project_id = VALUES(project_id),
               featured_image_url = VALUES(featured_image_url), status = VALUES(status),
               blocks_json = VALUES(blocks_json), seo_json = VALUES(seo_json),
               metadata_json = VALUES(metadata_json), published_at = VALUES(published_at)`,
            [
              String(p.id).slice(0, 120),
              String(p.slug).slice(0, 190),
              String(p.title || '').slice(0, 255),
              String(p.excerpt || p.subtitle || ''),
              String(p.category || '').slice(0, 120),
              p.labelId ? String(p.labelId).slice(0, 120) : null,
              p.projectId ? String(p.projectId).slice(0, 120) : null,
              String(p.featuredImage || '').slice(0, 512),
              String(p.status || 'published').slice(0, 32),
              JSON.stringify(p.blocks || []),
              JSON.stringify(p.seo || {}),
              JSON.stringify({
                author: p.author,
                location: p.location,
                tags: p.tags,
                date: p.date,
              }),
              p.publishedAt ? String(p.publishedAt).slice(0, 48) : null,
              String(p.createdAt || p.publishedAt || new Date().toISOString()).slice(0, 48),
            ]
          );
        }
      } else if (key === 'stories') {
        for (let idx = 0; idx < data.length; idx++) {
          const s = data[idx] as any;
          if (!s?.id || !s?.slug) continue;
          await conn.execute(
            `INSERT INTO wijna_stories
              (id, slug, title, short_summary, full_content, category, theme, story_type, location, author, author_role, featured_image_url, image_alt, pull_quotes_json, gallery_json, inline_images_json, status, is_featured, display_order, publication_date, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               slug = VALUES(slug), title = VALUES(title), short_summary = VALUES(short_summary),
               full_content = VALUES(full_content), category = VALUES(category), theme = VALUES(theme),
               story_type = VALUES(story_type), location = VALUES(location), author = VALUES(author),
               author_role = VALUES(author_role), featured_image_url = VALUES(featured_image_url),
               image_alt = VALUES(image_alt), pull_quotes_json = VALUES(pull_quotes_json),
               gallery_json = VALUES(gallery_json), inline_images_json = VALUES(inline_images_json),
               status = VALUES(status), is_featured = VALUES(is_featured),
               display_order = VALUES(display_order), publication_date = VALUES(publication_date)`,
            [
              String(s.id).slice(0, 120),
              String(s.slug).slice(0, 190),
              String(s.title || '').slice(0, 255),
              String(s.short_summary || ''),
              String(s.full_content || ''),
              String(s.category || '').slice(0, 120),
              String(s.theme || '').slice(0, 120),
              String(s.story_type || 'impact').slice(0, 64),
              String(s.location || '').slice(0, 190),
              String(s.author || '').slice(0, 160),
              String(s.author_role || '').slice(0, 160),
              String(s.featured_image_url || '').slice(0, 512),
              String(s.image_alt || '').slice(0, 255),
              JSON.stringify(s.pull_quotes || []),
              JSON.stringify(s.gallery_images || []),
              JSON.stringify(s.inline_images || []),
              String(s.status || 'published').slice(0, 32),
              s.is_featured ? 1 : 0,
              Number(s.display_order ?? idx),
              String(s.publication_date || '').slice(0, 48),
              String(s.created_at || new Date().toISOString()).slice(0, 48),
            ]
          );
        }
      } else if (key === 'community_voices') {
        for (let idx = 0; idx < data.length; idx++) {
          const v = data[idx] as any;
          if (!v?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_community_voices
              (id, quote, attribution_name, location, role_label, photo_url, consent_type, identity_mode, status, display_order, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               quote = VALUES(quote), attribution_name = VALUES(attribution_name),
               location = VALUES(location), role_label = VALUES(role_label),
               photo_url = VALUES(photo_url), consent_type = VALUES(consent_type),
               identity_mode = VALUES(identity_mode), status = VALUES(status),
               display_order = VALUES(display_order)`,
            [
              String(v.id).slice(0, 120),
              String(v.quote_text || v.quote || ''),
              String(v.speaker_name || v.attribution_name || '').slice(0, 160),
              String(v.location || '').slice(0, 160),
              String(v.speaker_role || v.role_label || '').slice(0, 160),
              String(v.photo_url || '').slice(0, 512),
              String(v.consent_type || '').slice(0, 64),
              String(v.identity_display_mode || '').slice(0, 64),
              String(v.status || 'published').slice(0, 32),
              Number(v.display_order ?? idx),
              String(v.created_at || new Date().toISOString()).slice(0, 48),
            ]
          );
        }
      } else if (key === 'navigation_menus') {
        for (let idx = 0; idx < data.length; idx++) {
          const n = data[idx] as any;
          if (!n?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_navigation_menus
              (id, parent_id, label, destination_type, target_page_id, custom_url, is_active, display_order, metadata_json)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               parent_id = VALUES(parent_id), label = VALUES(label),
               destination_type = VALUES(destination_type), target_page_id = VALUES(target_page_id),
               custom_url = VALUES(custom_url), is_active = VALUES(is_active),
               display_order = VALUES(display_order), metadata_json = VALUES(metadata_json)`,
            [
              String(n.id).slice(0, 120),
              n.parent_id ? String(n.parent_id).slice(0, 120) : null,
              String(n.label || '').slice(0, 160),
              String(n.destination_type || 'internal_page').slice(0, 48),
              n.page_id ? String(n.page_id).slice(0, 160) : null,
              n.custom_url ? String(n.custom_url).slice(0, 512) : null,
              n.is_active === false ? 0 : 1,
              Number(n.display_order ?? idx),
              JSON.stringify({
                font_family: n.font_family,
                font_size: n.font_size,
                font_weight: n.font_weight,
                open_in_new_tab: n.open_in_new_tab,
              }),
            ]
          );
        }
      } else if (key === 'hero_sections') {
        for (let idx = 0; idx < data.length; idx++) {
          const h = data[idx] as any;
          if (!h?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_hero_sections
              (id, title, description, image_url, image_alt, focal_position, cta_buttons_json, is_active, display_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               title = VALUES(title), description = VALUES(description), image_url = VALUES(image_url),
               image_alt = VALUES(image_alt), focal_position = VALUES(focal_position),
               cta_buttons_json = VALUES(cta_buttons_json), is_active = VALUES(is_active),
               display_order = VALUES(display_order)`,
            [
              String(h.id).slice(0, 120),
              String(h.title || '').slice(0, 255),
              String(h.description || ''),
              String(h.image_url || '').slice(0, 512),
              String(h.image_alt || '').slice(0, 255),
              String(h.image_focal_position || 'center').slice(0, 48),
              JSON.stringify(h.cta_buttons || []),
              h.is_active === false ? 0 : 1,
              Number(h.display_order ?? idx),
            ]
          );
        }
      } else if (key === 'strategic_pillars') {
        for (let idx = 0; idx < data.length; idx++) {
          const sp = data[idx] as any;
          if (!sp?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_strategic_pillars
              (id, title, summary, category, image_url, is_active, display_order, metadata_json)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               title = VALUES(title), summary = VALUES(summary), category = VALUES(category),
               image_url = VALUES(image_url), is_active = VALUES(is_active),
               display_order = VALUES(display_order), metadata_json = VALUES(metadata_json)`,
            [
              String(sp.id).slice(0, 120),
              String(sp.title || '').slice(0, 255),
              String(sp.description || sp.summary || ''),
              String(sp.category || '').slice(0, 120),
              String(sp.image_url || '').slice(0, 512),
              sp.is_active === false ? 0 : 1,
              Number(sp.display_order ?? idx),
              JSON.stringify(sp),
            ]
          );
        }
      } else if (key === 'projects') {
        for (let idx = 0; idx < data.length; idx++) {
          const pr = data[idx] as any;
          if (!pr?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_projects
              (id, slug, title, summary, category, location, status, pillar_id, image_url, details_json, display_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               slug = VALUES(slug), title = VALUES(title), summary = VALUES(summary),
               category = VALUES(category), location = VALUES(location), status = VALUES(status),
               pillar_id = VALUES(pillar_id), image_url = VALUES(image_url),
               details_json = VALUES(details_json), display_order = VALUES(display_order)`,
            [
              String(pr.id).slice(0, 120),
              String(pr.slug || pr.id).slice(0, 190),
              String(pr.name || pr.title || '').slice(0, 255),
              String(pr.description || pr.summary || ''),
              String(pr.category || '').slice(0, 120),
              String(pr.location || '').slice(0, 190),
              String(pr.status || 'active').slice(0, 48),
              pr.pillarId ? String(pr.pillarId).slice(0, 120) : null,
              String(pr.imageUrl || pr.image_url || '').slice(0, 512),
              JSON.stringify(pr),
              idx,
            ]
          );
        }
      } else if (key === 'volunteers') {
        for (let idx = 0; idx < data.length; idx++) {
          const vol = data[idx] as any;
          if (!vol?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_volunteers
              (id, slug, name, country, placement_location, period, role_title, quote, story_summary, photo_url, status, display_order, metadata_json)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               slug = VALUES(slug), name = VALUES(name), country = VALUES(country),
               placement_location = VALUES(placement_location), period = VALUES(period),
               role_title = VALUES(role_title), quote = VALUES(quote),
               story_summary = VALUES(story_summary), photo_url = VALUES(photo_url),
               status = VALUES(status), display_order = VALUES(display_order),
               metadata_json = VALUES(metadata_json)`,
            [
              String(vol.id).slice(0, 120),
              String(vol.slug || vol.id).slice(0, 190),
              String(vol.name || '').slice(0, 160),
              String(vol.country || '').slice(0, 120),
              String(vol.placement_location || '').slice(0, 190),
              String(vol.period || '').slice(0, 120),
              String(vol.role || '').slice(0, 190),
              String(vol.quote || ''),
              String(vol.story_summary || ''),
              String(vol.photo_url || '').slice(0, 512),
              String(vol.status || 'published').slice(0, 32),
              Number(vol.display_order ?? idx),
              JSON.stringify(vol),
            ]
          );
        }
      } else if (key === 'our_team_members') {
        for (let idx = 0; idx < data.length; idx++) {
          const tm = data[idx] as any;
          if (!tm?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_team_members
              (id, name, role_title, member_group, bio, photo_url, status, display_order, metadata_json)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               name = VALUES(name), role_title = VALUES(role_title), member_group = VALUES(member_group),
               bio = VALUES(bio), photo_url = VALUES(photo_url), status = VALUES(status),
               display_order = VALUES(display_order), metadata_json = VALUES(metadata_json)`,
            [
              String(tm.id).slice(0, 120),
              String(tm.name || '').slice(0, 160),
              String(tm.role || '').slice(0, 190),
              String(tm.group || 'core_team').slice(0, 64),
              String(tm.bio || ''),
              String(tm.photo_url || '').slice(0, 512),
              String(tm.status || 'published').slice(0, 32),
              Number(tm.display_order ?? idx),
              JSON.stringify(tm),
            ]
          );
        }
      } else if (key === 'inquiries') {
        for (const item of data as any[]) {
          if (!item?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_inquiries
              (id, category_key, category_title, name, email, organization, phone, location, message, details_json, recipient_email, email_sent, email_provider, status, admin_notes, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               category_key = VALUES(category_key), category_title = VALUES(category_title),
               name = VALUES(name), email = VALUES(email), organization = VALUES(organization),
               phone = VALUES(phone), location = VALUES(location), message = VALUES(message),
               details_json = VALUES(details_json), recipient_email = VALUES(recipient_email),
               email_sent = VALUES(email_sent), email_provider = VALUES(email_provider),
               status = VALUES(status), admin_notes = VALUES(admin_notes), updated_at = VALUES(updated_at)`,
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
      } else if (key === 'admins') {
        for (const acc of data as any[]) {
          if (!acc?.uid || !acc?.email) continue;
          await conn.execute(
            `INSERT INTO wijna_admin_users
              (uid, email, username, display_name, role, password_hash, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               email = VALUES(email), username = VALUES(username),
               display_name = VALUES(display_name), role = VALUES(role),
               password_hash = VALUES(password_hash)`,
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
      } else if (key === 'audit_logs') {
        const recent = (data as any[]).slice(0, 500);
        for (const log of recent) {
          if (!log?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_audit_logs
              (id, actor_name, actor_role, action, target, summary, publishing_status, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               actor_name = VALUES(actor_name), actor_role = VALUES(actor_role),
               action = VALUES(action), target = VALUES(target),
               summary = VALUES(summary), publishing_status = VALUES(publishing_status)`,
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
      } else if (key === 'revisions') {
        const recent = (data as any[]).slice(0, 100);
        for (const rev of recent) {
          if (!rev?.id) continue;
          await conn.execute(
            `INSERT INTO wijna_revisions
              (id, entity_type, entity_id, label, actor_name, snapshot_json, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               label = VALUES(label), snapshot_json = VALUES(snapshot_json)`,
            [
              String(rev.id).slice(0, 120),
              String(rev.entityType || 'homepage').slice(0, 64),
              String(rev.entityId || 'global').slice(0, 120),
              String(rev.label || rev.summary || '').slice(0, 200),
              String(rev.actorName || 'Administrator').slice(0, 160),
              JSON.stringify(rev.snapshot || rev),
              String(rev.createdAt || new Date().toISOString()).slice(0, 48),
            ]
          );
        }
      }

      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }

  public async healthCheck(): Promise<{ ok: boolean; latencyMs: number | null }> {
    if (!this.pool || !this.mysqlConnected) {
      return { ok: false, latencyMs: null };
    }
    const start = Date.now();
    try {
      await this.pool.query('SELECT 1');
      return { ok: true, latencyMs: Date.now() - start };
    } catch (err: any) {
      this.mysqlConnected = false;
      this.lastError = err?.message || String(err);
      this.scheduleReconnectIfNeeded();
      return { ok: false, latencyMs: null };
    }
  }

  public async flush(): Promise<void> {
    await Promise.allSettled(Array.from(this.writeChains.values()));
  }

  public async shutdown(): Promise<void> {
    if (this.reconnectTimer) {
      clearInterval(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    await this.flush();
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
      this.mysqlConnected = false;
    }
  }

  public getDiagnostics(): StorageDiagnostics {
    const mode: StorageDiagnostics['mode'] = this.mysqlConnected
      ? 'mysql'
      : this.strictMysqlMode
        ? 'mysql-unavailable'
        : 'dev-local';
    return {
      mode,
      strictMysqlMode: this.strictMysqlMode,
      mysqlConfigured: Boolean(this.mysqlConfig),
      mysqlConnected: this.mysqlConnected,
      mysqlHost: this.mysqlConfig?.socketPath || this.mysqlConfig?.host || null,
      mysqlDatabase: this.mysqlConfig?.database || null,
      lastError: this.lastError,
      cachedKeysCount: this.cache.size,
      pendingWritesCount: this.pendingWrites,
      appliedMigrationsCount: this.appliedMigrations.length,
      appliedMigrations: this.appliedMigrations,
      relationalTablesCount: TOTAL_RELATIONAL_TABLES,
      lastSuccessfulSyncAt: this.lastSuccessfulSyncAt,
      dataDir: this.dataDir,
      uploadsDir: this.uploadsDir,
      nodeVersion: process.version,
    };
  }
}
