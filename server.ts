import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import zlib from 'zlib';
import sharp from 'sharp';
import nodemailer from 'nodemailer';
import {
  PersistentStorageEngine,
  DatabaseUnavailableError,
  DatabaseWriteError,
} from './src/server/mysqlStorage';

const APP_ROOT = path.resolve(process.env.WIJNA_APP_ROOT || process.cwd());
dotenv.config({ path: path.join(APP_ROOT, '.env') });
dotenv.config();

// Keep libvips memory usage low and predictable on shared/Business hosting (Hostinger LVE limits)
try {
  sharp.cache(false);
  sharp.concurrency(2);
} catch {
  // Ignore if sharp configuration is unavailable in restricted environments
}
import {
  DEFAULT_PARTNERS_BUNDLE,
  DEFAULT_POLICIES_BUNDLE,
  DEFAULT_INSTITUTIONAL_WORK_BUNDLE,
  DEFAULT_PROGRAMS_BUNDLE,
} from './src/data/defaultSiteContent';
import {
  PartnersCmsBundle,
  PoliciesCmsBundle,
  InstitutionalWorkCmsBundle,
  ProgramsCmsBundle,
  InquiryStatus,
} from './src/types/siteContent';
import { BilingualContentBundle, SupportedLanguage } from './src/types/i18n';
import { EMPTY_BILINGUAL_BUNDLE } from './src/data/bilingualDefaults';
import {
  DEFAULT_HOMEPAGE_CONTENT,
  DEFAULT_PAGES,
  DEFAULT_MEDIA,
  DEFAULT_STORY_LABELS,
  DEFAULT_PROJECTS,
  DEFAULT_ADMIN_ACCOUNTS,
  DEFAULT_AUDIT_LOGS,
  DEFAULT_REVISIONS,
  DEFAULT_NAVIGATION_MENUS,
  DEFAULT_HERO_SECTIONS,
  DEFAULT_WEBSITE_IDENTITY,
  DEFAULT_MAINTENANCE_CONFIG,
  DEFAULT_IMPACT_THEMATIC_BUNDLE,
  DEFAULT_STORIES,
  DEFAULT_FEATURED_STORIES_BUNDLE,
  DEFAULT_COMMUNITY_VOICES,
  DEFAULT_COMMUNITY_VOICES_SECTION,
  DEFAULT_COMMUNITY_VOICES_BUNDLE,
  DEFAULT_IMPACT_PROJECTS_SECTION,
  DEFAULT_STRATEGIC_PILLARS,
  DEFAULT_IMPACT_PROJECTS_CATALOG,
  DEFAULT_PROJECT_CATEGORIES,
  DEFAULT_FOOTER_SETTINGS,
  DEFAULT_FOOTER_EXPLORE_MENUS,
  DEFAULT_FOOTER_CONTACTS,
  DEFAULT_ORGANIZATION_LOCATIONS,
  DEFAULT_VOLUNTEER_SECTION_SETTINGS,
  DEFAULT_VOLUNTEER_STATS,
  DEFAULT_VOLUNTEERS,
  DEFAULT_OUR_TEAM_SETTINGS,
  DEFAULT_TEAM_MEMBERS,
  CORE_AVAILABLE_PAGES,
} from './src/data/defaultContent';
import {
  HomepageContent,
  CMSPage,
  MediaItem,
  NavItemConfig,
  NavigationMenuItem,
  AvailableInternalPage,
  MenuDestinationType,
  NavFontFamily,
  NavFontSize,
  NavFontWeight,
  HeroSectionRecord,
  HeroCtaButtonRecord,
  HeroCtaDestinationType,
  WebsiteIdentityRecord,
  MaintenanceModeConfig,
  ImpactThematicBundle,
  ThematicAreaRecord,
  DisplayedSdgRecord,
  ThematicSdgRelationRecord,
  ThematicDestinationType,
  StoryRecord,
  StoryGallerySlide,
  StoryInlineImage,
  StoryPullQuote,
  StoryStatus,
  FeaturedStoryItemRecord,
  FeaturedStoriesSectionConfig,
  FeaturedStoriesBundle,
  FeaturedCtaDestinationType,
  CommunityVoiceRecord,
  CommunityVoiceStatus,
  CommunityConsentType,
  IdentityDisplayMode,
  CommunityVoicesSectionConfig,
  CommunityVoicesBundle,
  StrategicPillarRecord,
  ImpactProjectsSectionRecord,
  ImpactProjectsBundle,
  ImpactProjectsCtaDestinationType,
  ImpactProjectsCtaTarget,
  ImpactProjectCatalogItem,
  FooterCtaDestinationType,
  FooterExploreDestinationType,
  FooterContactType,
  FooterSafeguardingDisplayScope,
  FooterSettingsRecord,
  FooterExploreMenuRecord,
  FooterContactRecord,
  OrganizationLocationRecord,
  FooterManagementBundle,
  VolunteerStatus,
  VolunteerCtaDestinationType,
  VolunteerRecord,
  VolunteerStatRecord,
  VolunteerSectionSettingsRecord,
  InternationalVolunteersBundle,
  VolunteerImageUploadResult,
  TeamMemberGroup,
  TeamMemberStatus,
  TeamPhotoFitMode,
  TeamMemberRecord,
  OurTeamSettingsRecord,
  OurTeamBundle,
  TeamMemberImageUploadResult,
  StoryLabel,
  CMSProject,
  AdminAccountRecord,
  AuditLogRecord,
  CmsRevisionRecord,
  AdminRole,
} from './src/types/cms';

const app = express();
const RAW_PORT = String(process.env.PORT || '3000').trim();
const PORT: number | string = /^\d+$/.test(RAW_PORT) ? Number(RAW_PORT) : RAW_PORT;

// Respect reverse proxy headers (Hostinger / cPanel / Cloud Run) and apply safe default headers
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// Built-in Brotli / Gzip compression for text, JSON, JS, CSS, SVG & HTML responses (saves 65-80% transfer bytes)
const COMPRESSIBLE_RE = /text\/|application\/(javascript|json|xml|xhtml\+xml)|image\/svg\+xml/i;
app.use((req, res, next) => {
  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const useBr = acceptEncoding.includes('br');
  const useGzip = !useBr && acceptEncoding.includes('gzip');
  if (!useBr && !useGzip) return next();

  const origWrite = res.write.bind(res);
  const origEnd = res.end.bind(res);
  const chunks: Buffer[] = [];
  let bypassed = false;

  const toBuffer = (chunk: unknown, enc?: unknown): Buffer => {
    if (Buffer.isBuffer(chunk)) return chunk;
    if (chunk instanceof Uint8Array) return Buffer.from(chunk);
    return Buffer.from(String(chunk), (typeof enc === 'string' ? enc : 'utf8') as BufferEncoding);
  };

  const shouldBypass = () => {
    if (res.getHeader('Content-Encoding')) return true;
    if (res.statusCode === 204 || res.statusCode === 304) return true;
    const ct = String(res.getHeader('Content-Type') || '');
    return !ct || !COMPRESSIBLE_RE.test(ct);
  };

  (res as any).write = (chunk: any, encoding?: any, cb?: any) => {
    if (bypassed) return origWrite(chunk, encoding, cb);
    if (chunks.length === 0 && shouldBypass()) {
      bypassed = true;
      return origWrite(chunk, encoding, cb);
    }
    if (chunk !== undefined && chunk !== null) {
      chunks.push(toBuffer(chunk, encoding));
    }
    if (typeof encoding === 'function') encoding();
    else if (typeof cb === 'function') cb();
    return true;
  };

  (res as any).end = (chunk?: any, encoding?: any, cb?: any) => {
    if (bypassed) return origEnd(chunk, encoding, cb);
    if (typeof chunk === 'function') {
      cb = chunk;
      chunk = undefined;
    } else if (typeof encoding === 'function') {
      cb = encoding;
      encoding = undefined;
    }
    if (chunks.length === 0 && shouldBypass()) {
      bypassed = true;
      return origEnd(chunk, encoding, cb);
    }
    if (chunk !== undefined && chunk !== null) {
      chunks.push(toBuffer(chunk, encoding));
    }
    const raw = Buffer.concat(chunks);
    if (raw.length < 1024 || shouldBypass()) {
      bypassed = true;
      return origEnd(raw, cb);
    }

    const done = (err: Error | null, compressed: Buffer) => {
      bypassed = true;
      if (err || compressed.length >= raw.length) {
        return origEnd(raw, cb);
      }
      res.setHeader('Content-Encoding', useBr ? 'br' : 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Length', String(compressed.length));
      return origEnd(compressed, cb);
    };

    if (useBr) {
      zlib.brotliCompress(
        raw,
        { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } },
        done
      );
    } else {
      zlib.gzip(raw, { level: 6 }, done);
    }
    return res;
  };

  next();
});

// Setup payload parsing (up to 50MB for image base64 uploads)
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Directories for persistent file storage (configurable via env vars for Hostinger zero-downtime redeploys)
const PUBLIC_DIR = path.resolve(APP_ROOT, 'public');
const DEFAULT_DATA_DIR = path.resolve(APP_ROOT, 'server_data');
const DEFAULT_UPLOADS_DIR = path.resolve(PUBLIC_DIR, 'uploads');

function resolveWritableDir(configured: string | undefined, fallback: string, label: string): string {
  const candidate = configured ? path.resolve(configured) : fallback;
  try {
    if (!fs.existsSync(candidate)) {
      fs.mkdirSync(candidate, { recursive: true });
    }
    fs.accessSync(candidate, fs.constants.W_OK);
    return candidate;
  } catch (err: any) {
    console.log(
      `[Storage] Configured ${label} "${candidate}" is not writable (${err?.code || err?.message}) — using fallback "${fallback}".`
    );
    if (!fs.existsSync(fallback)) {
      fs.mkdirSync(fallback, { recursive: true });
    }
    return fallback;
  }
}

const DATA_DIR = resolveWritableDir(process.env.STORAGE_DATA_DIR, DEFAULT_DATA_DIR, 'STORAGE_DATA_DIR');
const UPLOADS_DIR = resolveWritableDir(process.env.STORAGE_UPLOADS_DIR, DEFAULT_UPLOADS_DIR, 'STORAGE_UPLOADS_DIR');
const BRANDING_DIR = path.resolve(PUBLIC_DIR, 'branding');

const storageEngine = new PersistentStorageEngine(DATA_DIR, UPLOADS_DIR);

const uploadsStaticOptions = {
  maxAge: '7d',
  etag: true,
  setHeaders: (res: express.Response, filePath: string) => {
    if (/\.svg$/i.test(filePath)) {
      res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    }
  },
};

// Serve persistent uploads & branding statically BEFORE dist/ fallback
app.use('/uploads', express.static(UPLOADS_DIR, uploadsStaticOptions));
if (UPLOADS_DIR !== DEFAULT_UPLOADS_DIR && fs.existsSync(DEFAULT_UPLOADS_DIR)) {
  app.use('/uploads', express.static(DEFAULT_UPLOADS_DIR, uploadsStaticOptions));
}
if (fs.existsSync(BRANDING_DIR)) {
  app.use('/branding', express.static(BRANDING_DIR, { maxAge: '7d', etag: true }));
}

function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      return true;
    }
  }
  if (/^(fc|fd|fe80):/i.test(host)) {
    return true;
  }
  return false;
}

function resolveConfinedLocalAssetPath(rawUrl: string): string | null {
  const cleanUrl = String(rawUrl || '').split('?')[0].split('#')[0];
  if (!cleanUrl.startsWith('/')) return null;

  if (cleanUrl.startsWith('/uploads/')) {
    const rel = cleanUrl.slice('/uploads/'.length).replace(/^\/+/, '');
    const candidate = path.resolve(UPLOADS_DIR, rel);
    if (candidate.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(candidate)) {
      return candidate;
    }
  }

  const relPublic = cleanUrl.replace(/^\/+/, '');
  const candidatePublic = path.resolve(PUBLIC_DIR, relPublic);
  if (candidatePublic.startsWith(PUBLIC_DIR + path.sep) && fs.existsSync(candidatePublic)) {
    return candidatePublic;
  }
  return null;
}

async function readLocalOrSafeRemoteMedia(rawUrl: string): Promise<Buffer | null> {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/')) {
    const localPath = resolveConfinedLocalAssetPath(trimmed);
    if (localPath) {
      return fs.readFileSync(localPath);
    }
    return null;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || isPrivateOrLoopbackHost(parsed.hostname)) {
        return null;
      }
      const resp = await fetch(parsed.toString(), { signal: AbortSignal.timeout(10000) });
      if (resp.ok) {
        const arrBuf = await resp.arrayBuffer();
        return Buffer.from(arrBuf);
      }
    } catch {
      return null;
    }
  }
  return null;
}

// File paths
const HOMEPAGE_FILE = path.join(DATA_DIR, 'homepage.json');
const DRAFT_HOMEPAGE_FILE = path.join(DATA_DIR, 'homepage_draft.json');
const PAGES_FILE = path.join(DATA_DIR, 'pages.json');
const MEDIA_FILE = path.join(DATA_DIR, 'media.json');
const LABELS_FILE = path.join(DATA_DIR, 'labels.json');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const ADMINS_FILE = path.join(DATA_DIR, 'admins.json');
const REVISIONS_FILE = path.join(DATA_DIR, 'revisions.json');
const AUDIT_LOGS_FILE = path.join(DATA_DIR, 'audit_logs.json');
const NAVIGATION_MENUS_FILE = path.join(DATA_DIR, 'navigation_menus.json');
const HERO_SECTIONS_FILE = path.join(DATA_DIR, 'hero_sections.json');
const WEBSITE_IDENTITY_FILE = path.join(DATA_DIR, 'website_identity.json');
const IMPACT_THEMATIC_FILE = path.join(DATA_DIR, 'impact_thematic.json');
const STORIES_FILE = path.join(DATA_DIR, 'stories.json');
const FEATURED_STORIES_CONFIG_FILE = path.join(DATA_DIR, 'featured_stories_config.json');
const COMMUNITY_VOICES_FILE = path.join(DATA_DIR, 'community_voices.json');
const COMMUNITY_VOICES_CONFIG_FILE = path.join(DATA_DIR, 'community_voices_config.json');
const IMPACT_PROJECTS_SECTION_FILE = path.join(DATA_DIR, 'impact_projects_section.json');
const STRATEGIC_PILLARS_FILE = path.join(DATA_DIR, 'strategic_pillars.json');
const FOOTER_SETTINGS_FILE = path.join(DATA_DIR, 'footer_settings.json');
const FOOTER_EXPLORE_MENUS_FILE = path.join(DATA_DIR, 'footer_explore_menus.json');
const FOOTER_CONTACTS_FILE = path.join(DATA_DIR, 'footer_contacts.json');
const ORGANIZATION_LOCATIONS_FILE = path.join(DATA_DIR, 'organization_locations.json');
const FOOTER_BUNDLE_DRAFT_FILE = path.join(DATA_DIR, 'footer_bundle_draft.json');
const VOLUNTEERS_FILE = path.join(DATA_DIR, 'volunteers.json');
const VOLUNTEER_STATS_FILE = path.join(DATA_DIR, 'volunteer_stats.json');
const VOLUNTEER_SECTION_SETTINGS_FILE = path.join(DATA_DIR, 'volunteer_section_settings.json');
const OUR_TEAM_MEMBERS_FILE = path.join(DATA_DIR, 'our_team_members.json');
const OUR_TEAM_SETTINGS_FILE = path.join(DATA_DIR, 'our_team_settings.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const PARTNERS_BUNDLE_FILE = path.join(DATA_DIR, 'partners_bundle.json');
const POLICIES_BUNDLE_FILE = path.join(DATA_DIR, 'policies_bundle.json');
const INSTITUTIONAL_WORK_FILE = path.join(DATA_DIR, 'institutional_work_bundle.json');
const PROGRAMS_BUNDLE_FILE = path.join(DATA_DIR, 'programs_bundle.json');
const BILINGUAL_CONTENT_FILE = path.join(DATA_DIR, 'bilingual_translations.json');
const MAINTENANCE_CONFIG_FILE = path.join(DATA_DIR, 'maintenance_config.json');

// Helpers for persistent data read/write (MySQL in production + atomic local mirror)
function readJsonFile<T>(filePath: string, defaultValue: T): T {
  return storageEngine.readJson<T>(filePath, defaultValue);
}

function writeJsonFile<T>(filePath: string, data: T): void {
  storageEngine.writeJson<T>(filePath, data);
}

// Ensure homepage file has new thematicPillarsSection & testimoniesSection merged if older file exists
function normalizeHomepageContent(raw: HomepageContent): HomepageContent {
  return {
    ...DEFAULT_HOMEPAGE_CONTENT,
    ...raw,
    headerConfig: {
      ...DEFAULT_HOMEPAGE_CONTENT.headerConfig,
      ...(raw.headerConfig || {}),
    },
    thematicPillarsSection: raw.thematicPillarsSection || DEFAULT_HOMEPAGE_CONTENT.thematicPillarsSection,
    testimoniesSection: raw.testimoniesSection || DEFAULT_HOMEPAGE_CONTENT.testimoniesSection,
    footer: {
      ...DEFAULT_HOMEPAGE_CONTENT.footer,
      ...(raw.footer || {}),
      hotlineButtons:
        raw.footer?.hotlineButtons && raw.footer.hotlineButtons.length > 0
          ? raw.footer.hotlineButtons
          : DEFAULT_HOMEPAGE_CONTENT.footer.hotlineButtons,
    },
  };
}

// Active admin sessions in memory (hydrated in startServer after MySQL/storage init)
interface SessionRecord {
  token: string;
  username: string;
  displayName?: string;
  email?: string;
  role: AdminRole;
  createdAt: number;
}
let activeSessions: Record<string, SessionRecord> = {};

function appendAuditLog(entry: Omit<AuditLogRecord, 'id' | 'createdAt'>) {
  const logs = readJsonFile<AuditLogRecord[]>(AUDIT_LOGS_FILE, DEFAULT_AUDIT_LOGS);
  const newLog: AuditLogRecord = {
    id: 'audit-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6),
    ...entry,
    createdAt: new Date().toISOString(),
  };
  logs.unshift(newLog);
  writeJsonFile(AUDIT_LOGS_FILE, logs.slice(0, 250));
  return newLog;
}

function appendRevision(entry: Omit<CmsRevisionRecord, 'id' | 'createdAt'>) {
  const revisions = readJsonFile<CmsRevisionRecord[]>(REVISIONS_FILE, DEFAULT_REVISIONS);
  const newRev: CmsRevisionRecord = {
    id: 'rev-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6),
    ...entry,
    createdAt: new Date().toISOString(),
  };
  revisions.unshift(newRev);
  writeJsonFile(REVISIONS_FILE, revisions.slice(0, 100));
  return newRev;
}

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

interface StoredAdminAccount extends AdminAccountRecord {
  passwordHash?: string;
}

function generateSessionToken(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(24).toString('hex')}`;
}

function hashAdminPassword(plainPassword: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyScryptPassword(plainPassword: string, storedHash?: string): boolean {
  if (!storedHash || !storedHash.startsWith('scrypt:')) return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, salt, expectedHex] = parts;
  try {
    const derived = crypto.scryptSync(plainPassword, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function verifyEnvPassword(plainPassword: string): boolean {
  const envPass = String(process.env.WIJNA_ADMIN_PASSWORD || '');
  if (!envPass) return false;
  const a = Buffer.from(plainPassword, 'utf8');
  const b = Buffer.from(envPass, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function sanitizeAdminForClient(account: StoredAdminAccount): AdminAccountRecord {
  const { passwordHash: _omitted, ...safe } = account;
  return safe;
}

function getSessionFromReq(req: express.Request): SessionRecord | null {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;
  if (!token) return null;
  const session = activeSessions[token];
  if (!session) return null;
  if (Date.now() - session.createdAt > SESSION_TTL_MS) {
    delete activeSessions[token];
    writeJsonFile(SESSIONS_FILE, activeSessions);
    return null;
  }
  return session;
}

function authMiddleware(req: express.Request, res: express.Response, next: express.NextFunction) {
  const session = getSessionFromReq(req);
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized: Administrative access required.' });
  }
  next();
}

// Fail-closed write guard across all /api/* mutation endpoints (only explicit public allowlist bypasses)
const PUBLIC_API_WRITE_PATHS = new Set([
  '/api/auth/login',
  '/api/auth/logout',
  '/api/auth/setup-password',
  '/api/inquiries/send-email',
]);

app.use('/api', (req, res, next) => {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return next();
  }
  const fullPath = `/api${req.path}`;

  // Strict MySQL availability gate before processing any write (no silent JSON database fallback)
  if (
    fullPath !== '/api/auth/logout' &&
    storageEngine.isStrictMysqlRequired() &&
    !storageEngine.isMysqlAvailable()
  ) {
    return res.status(503).json({
      success: false,
      code: 'DB_UNAVAILABLE',
      error:
        'MySQL database is currently unavailable. Your changes have not been saved—please keep this form open and try again once MySQL reconnects.',
    });
  }

  // Wrap every mutating API request in an awaited MySQL commit scope so HTTP 200/201 is
  // NEVER returned before MySQL confirms persistence.
  return storageEngine.runWithRequestScope(() => {
    const origJson = res.json.bind(res);
    let commitIntercepted = false;
    (res as any).json = (body?: any) => {
      if (commitIntercepted || res.statusCode >= 400) {
        return origJson(body);
      }
      commitIntercepted = true;
      storageEngine
        .commitRequestWrites()
        .then(() => {
          origJson(body);
        })
        .catch((err: any) => {
          if (!res.headersSent) {
            res.status(503);
            origJson({
              success: false,
              code: err?.code || 'DB_WRITE_FAILED',
              error:
                err?.message ||
                'Failed to persist changes to MySQL. Your edits were not saved—please keep this form open and retry.',
            });
          }
        });
      return res;
    };

    if (PUBLIC_API_WRITE_PATHS.has(fullPath)) {
      return next();
    }
    return authMiddleware(req, res, next);
  });
});

// ==========================================
// API ROUTES
// ==========================================

// Health check (public, non-sensitive)
app.get('/api/health', async (_req, res) => {
  const dbCheck = await storageEngine.healthCheck();
  const diag = storageEngine.getDiagnostics();
  res.json({
    status: diag.strictMysqlMode && !diag.mysqlConnected ? 'degraded' : 'ok',
    storageMode: diag.mode,
    strictMysqlMode: diag.strictMysqlMode,
    mysqlConfigured: diag.mysqlConfigured,
    mysqlConnected: diag.mysqlConnected,
    dbLatencyMs: dbCheck.latencyMs,
    appliedMigrationsCount: diag.appliedMigrationsCount,
    relationalTablesCount: diag.relationalTablesCount,
    nodeVersion: diag.nodeVersion,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Strict Database Health Probe (returns HTTP 503 if MySQL is required and unavailable)
app.get('/api/health/db', async (_req, res) => {
  const dbCheck = await storageEngine.healthCheck();
  const diag = storageEngine.getDiagnostics();
  if (diag.strictMysqlMode && !diag.mysqlConnected) {
    return res.status(503).json({
      ok: false,
      code: 'DB_UNAVAILABLE',
      storageMode: diag.mode,
      mysqlConfigured: diag.mysqlConfigured,
      mysqlConnected: false,
      error: diag.lastError || 'MySQL database is not connected.',
      timestamp: new Date().toISOString(),
    });
  }
  return res.json({
    ok: true,
    storageMode: diag.mode,
    mysqlConnected: diag.mysqlConnected,
    dbLatencyMs: dbCheck.latencyMs,
    appliedMigrationsCount: diag.appliedMigrationsCount,
    relationalTablesCount: diag.relationalTablesCount,
    timestamp: new Date().toISOString(),
  });
});

// Admin-only detailed storage & deployment diagnostics
app.get('/api/system/storage-status', authMiddleware, (_req, res) => {
  const diag = storageEngine.getDiagnostics();
  res.json({
    ...diag,
    environment: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.round(process.uptime()),
    memoryMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
    timestamp: new Date().toISOString(),
  });
});

// ------------------------------------------
// AUTHENTICATION
// ------------------------------------------
app.get('/api/auth/status', (_req, res) => {
  const admins = readJsonFile<StoredAdminAccount[]>(ADMINS_FILE, DEFAULT_ADMIN_ACCOUNTS);
  const hasPasswordHash = admins.some((a) => Boolean(a.passwordHash));
  const hasEnvPassword = Boolean(String(process.env.WIJNA_ADMIN_PASSWORD || '').trim());
  res.json({
    hasConfiguredPassword: hasPasswordHash || hasEnvPassword,
    googleAuthEnabled: true,
    adminCount: admins.length,
  });
});

// First-run password initialization (only allowed when no password has been configured yet)
app.post('/api/auth/setup-password', (req, res) => {
  const admins = readJsonFile<StoredAdminAccount[]>(ADMINS_FILE, DEFAULT_ADMIN_ACCOUNTS);
  const hasPasswordHash = admins.some((a) => Boolean(a.passwordHash));
  const hasEnvPassword = Boolean(String(process.env.WIJNA_ADMIN_PASSWORD || '').trim());

  if (hasPasswordHash || hasEnvPassword) {
    return res.status(403).json({
      success: false,
      error: 'Administrator password is already configured. Please sign in or update it from System Settings.',
    });
  }

  const rawIdentifier = String(req.body?.username || 'admin').trim().toLowerCase();
  const rawPassword = String(req.body?.password || '');
  if (rawPassword.length < 8) {
    return res.status(400).json({
      success: false,
      error: 'Password must be at least 8 characters long.',
    });
  }

  const targetIdx = admins.findIndex(
    (a) =>
      (a.username && a.username.toLowerCase() === rawIdentifier) ||
      a.email.toLowerCase() === rawIdentifier
  );
  const idx = targetIdx !== -1 ? targetIdx : 0;
  if (!admins[idx]) {
    return res.status(404).json({ success: false, error: 'Primary administrator account not found.' });
  }

  admins[idx].passwordHash = hashAdminPassword(rawPassword);
  writeJsonFile(ADMINS_FILE, admins);

  const account = admins[idx];
  const token = generateSessionToken('wijna_tok');
  const session: SessionRecord = {
    token,
    username: account.username || account.email.split('@')[0],
    displayName: account.displayName,
    email: account.email,
    role: account.role,
    createdAt: Date.now(),
  };
  activeSessions[token] = session;
  writeJsonFile(SESSIONS_FILE, activeSessions);

  appendAuditLog({
    actorName: account.displayName,
    actorRole: account.role,
    action: 'Initialized Administrator Password',
    target: account.email,
    summary: `Configured initial password credential for ${account.email}.`,
    publishingStatus: 'system',
  });

  return res.json({
    success: true,
    token,
    user: {
      uid: account.uid,
      email: account.email,
      username: session.username,
      displayName: account.displayName,
      role: account.role,
    },
  });
});

app.post('/api/auth/change-password', authMiddleware, (req, res) => {
  const session = getSessionFromReq(req)!;
  const targetUid = String(req.body?.targetUid || '').trim();
  const newPassword = String(req.body?.newPassword || '');

  if (newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
  }

  const admins = readJsonFile<StoredAdminAccount[]>(ADMINS_FILE, DEFAULT_ADMIN_ACCOUNTS);
  let idx = -1;
  if (targetUid) {
    if (session.role !== 'super_admin') {
      return res.status(403).json({ error: 'Only Super Administrators can update another administrator password.' });
    }
    idx = admins.findIndex((a) => a.uid === targetUid);
  } else {
    idx = admins.findIndex(
      (a) =>
        a.email.toLowerCase() === String(session.email || '').toLowerCase() ||
        (a.username && a.username.toLowerCase() === session.username.toLowerCase())
    );
  }

  if (idx === -1) {
    return res.status(404).json({ error: 'Administrator account not found.' });
  }

  admins[idx].passwordHash = hashAdminPassword(newPassword);
  writeJsonFile(ADMINS_FILE, admins);

  appendAuditLog({
    actorName: session.displayName || session.username,
    actorRole: session.role,
    action: 'Updated Administrator Password',
    target: admins[idx].email,
    summary: `Password credential updated for ${admins[idx].email}.`,
    publishingStatus: 'system',
  });

  return res.json({ success: true, message: 'Password updated successfully.' });
});

// Per-IP authentication rate limiting (mitigates password/login brute-force attacks)
const AUTH_RATE_WINDOW_MS = 15 * 60 * 1000;
const AUTH_RATE_MAX_ATTEMPTS = 25;
const authAttemptTimestamps = new Map<string, number[]>();

function isAuthRateLimited(clientIp: string): boolean {
  const now = Date.now();
  const existing = (authAttemptTimestamps.get(clientIp) || []).filter(
    (ts) => now - ts < AUTH_RATE_WINDOW_MS
  );
  if (existing.length >= AUTH_RATE_MAX_ATTEMPTS) {
    authAttemptTimestamps.set(clientIp, existing);
    return true;
  }
  existing.push(now);
  authAttemptTimestamps.set(clientIp, existing);
  if (authAttemptTimestamps.size > 2000) {
    for (const [ip, list] of authAttemptTimestamps.entries()) {
      if (list.every((ts) => now - ts >= AUTH_RATE_WINDOW_MS)) {
        authAttemptTimestamps.delete(ip);
      }
    }
  }
  return false;
}

// Cryptographic Firebase ID Token verification using Google's official x509 public certificates
const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let cachedFirebaseCerts: Record<string, string> | null = null;
let cachedFirebaseCertsExpiry = 0;

function resolveFirebaseProjectId(): string {
  const fromEnv = String(process.env.FIREBASE_PROJECT_ID || '').trim();
  if (fromEnv) return fromEnv;
  try {
    const cfgPath = path.join(APP_ROOT, 'firebase-applet-config.json');
    if (fs.existsSync(cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
      if (parsed && typeof parsed.projectId === 'string' && parsed.projectId.trim()) {
        return parsed.projectId.trim();
      }
    }
  } catch {
    // Fallback below
  }
  return '';
}

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  if (cachedFirebaseCerts && Date.now() < cachedFirebaseCertsExpiry) {
    return cachedFirebaseCerts;
  }
  const resp = await fetch(FIREBASE_CERTS_URL, { signal: AbortSignal.timeout(8000) });
  if (!resp.ok) {
    throw new Error(`Failed to fetch Firebase public keys (HTTP ${resp.status})`);
  }
  const certs = (await resp.json()) as Record<string, string>;
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const ttlSec = maxAgeMatch ? Math.max(300, Math.min(86400, Number(maxAgeMatch[1]))) : 3600;
  cachedFirebaseCerts = certs;
  cachedFirebaseCertsExpiry = Date.now() + ttlSec * 1000;
  return certs;
}

interface VerifiedFirebaseClaims {
  uid: string;
  email: string;
  emailVerified: boolean;
  name?: string;
}

async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseClaims | null> {
  if (typeof idToken !== 'string') return null;
  const parts = idToken.split('.');
  if (parts.length !== 3) return null;

  const projectId = resolveFirebaseProjectId();
  if (!projectId) return null;

  try {
    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    const header = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8'));
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));

    if (header?.alg !== 'RS256' || typeof header?.kid !== 'string' || !header.kid) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof payload?.exp !== 'number' || payload.exp <= nowSec) return null;
    if (typeof payload?.iat !== 'number' || payload.iat > nowSec + 300) return null;
    if (payload?.aud !== projectId) return null;
    if (payload?.iss !== `https://securetoken.google.com/${projectId}`) return null;
    if (typeof payload?.sub !== 'string' || !payload.sub.trim() || payload.sub.length > 128) return null;
    if (typeof payload?.email !== 'string' || !payload.email.trim()) return null;

    let certs = await getFirebasePublicCerts();
    let certPem = certs[header.kid];
    if (!certPem) {
      // Force one refresh in case Google rotated keys
      cachedFirebaseCertsExpiry = 0;
      certs = await getFirebasePublicCerts();
      certPem = certs[header.kid];
    }
    if (!certPem) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${encodedHeader}.${encodedPayload}`);
    verifier.end();
    const signature = Buffer.from(encodedSignature, 'base64url');
    const validSig = verifier.verify(certPem, signature);
    if (!validSig) return null;

    return {
      uid: payload.sub,
      email: payload.email.trim().toLowerCase(),
      emailVerified: Boolean(payload.email_verified),
      name: typeof payload.name === 'string' ? payload.name : undefined,
    };
  } catch {
    return null;
  }
}

app.post('/api/auth/login', async (req, res) => {
  const clientIp =
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0].trim()
      : req.ip) || 'unknown';

  if (isAuthRateLimited(clientIp)) {
    return res.status(429).json({
      success: false,
      error: 'Too many authentication attempts. Please wait a few minutes and try again.',
    });
  }

  const { username, password, idToken, email, firebaseUid, displayName } = req.body || {};
  const admins = readJsonFile<StoredAdminAccount[]>(ADMINS_FILE, DEFAULT_ADMIN_ACCOUNTS);

  // Firebase Google Sign-In session exchange (requires cryptographically verified Firebase ID token)
  if (idToken || firebaseUid || (email && !password && !username)) {
    if (!idToken || typeof idToken !== 'string') {
      return res.status(401).json({
        success: false,
        error: 'Verified Google Sign-In token is required.',
      });
    }

    const verified = await verifyFirebaseIdToken(idToken);
    if (!verified || !verified.emailVerified) {
      return res.status(401).json({
        success: false,
        error: 'Google Sign-In verification failed or email is not verified.',
      });
    }

    const cleanEmail = verified.email;
    const matchedAdmin = admins.find((a) => a.email.toLowerCase() === cleanEmail);
    const isBootstrappedRoot = cleanEmail === 'youare31@gmail.com';

    if (!isBootstrappedRoot && !matchedAdmin) {
      return res.status(403).json({
        success: false,
        error: `Google account (${cleanEmail}) is not authorized in WIJNA Admin Users. Ask a Super Administrator to add this email first.`,
      });
    }

    const role: AdminRole = isBootstrappedRoot ? 'super_admin' : matchedAdmin!.role;
    const token = generateSessionToken('wijna_fb');
    const userDisplayName =
      matchedAdmin?.displayName || verified.name || String(displayName || cleanEmail);
    const session: SessionRecord = {
      token,
      username: matchedAdmin?.username || cleanEmail.split('@')[0],
      displayName: userDisplayName,
      email: cleanEmail,
      role,
      createdAt: Date.now(),
    };
    activeSessions[token] = session;
    writeJsonFile(SESSIONS_FILE, activeSessions);

    appendAuditLog({
      actorName: userDisplayName,
      actorRole: role,
      action: 'Admin Sign-In (Google)',
      target: 'Admin Dashboard',
      summary: `Authenticated via verified Google token (${cleanEmail}) as ${role}.`,
      publishingStatus: 'system',
    });

    return res.json({
      success: true,
      token,
      user: {
        uid: verified.uid,
        email: cleanEmail,
        username: session.username,
        displayName: userDisplayName,
        role,
      },
    });
  }

  // Standard username / email + password login (verified via scrypt hash or WIJNA_ADMIN_PASSWORD env var)
  const cleanUser = String(username || '').trim().toLowerCase();
  const plainPassword = String(password || '');
  const matchedAccount = admins.find(
    (a) =>
      (a.username && a.username.toLowerCase() === cleanUser) ||
      a.email.toLowerCase() === cleanUser
  );

  if (!matchedAccount || !plainPassword) {
    return res.status(401).json({
      success: false,
      error: 'Invalid credentials. Sign in with an authorized Google account or configured administrator password.',
    });
  }

  const passwordValid = matchedAccount.passwordHash
    ? verifyScryptPassword(plainPassword, matchedAccount.passwordHash)
    : verifyEnvPassword(plainPassword);

  if (!passwordValid) {
    return res.status(401).json({
      success: false,
      error: 'Invalid credentials. Sign in with an authorized Google account or configured administrator password.',
    });
  }

  const role: AdminRole = matchedAccount.role;
  const resolvedUsername = matchedAccount.username || matchedAccount.email.split('@')[0];
  const resolvedDisplayName = matchedAccount.displayName || resolvedUsername;
  const token = generateSessionToken('wijna_tok');
  const session: SessionRecord = {
    token,
    username: resolvedUsername,
    displayName: resolvedDisplayName,
    email: matchedAccount.email,
    role,
    createdAt: Date.now(),
  };
  activeSessions[token] = session;
  writeJsonFile(SESSIONS_FILE, activeSessions);

  appendAuditLog({
    actorName: resolvedDisplayName,
    actorRole: role,
    action: 'Administrator Login',
    target: 'Admin Dashboard',
    summary: `Logged in with role ${role}.`,
    publishingStatus: 'system',
  });

  return res.json({
    success: true,
    token,
    user: {
      uid: matchedAccount.uid,
      email: session.email,
      username: resolvedUsername,
      displayName: resolvedDisplayName,
      role,
    },
  });
});

app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;
  if (token && activeSessions[token]) {
    delete activeSessions[token];
    writeJsonFile(SESSIONS_FILE, activeSessions);
  }
  res.json({ success: true });
});

app.get('/api/auth/session', (req, res) => {
  const s = getSessionFromReq(req);
  if (s) {
    return res.json({
      authenticated: true,
      user: {
        username: s.username,
        displayName: s.displayName || s.username,
        email: s.email,
        role: s.role,
      },
    });
  }
  res.json({ authenticated: false });
});

// ------------------------------------------
// HOMEPAGE CONTENT MANAGEMENT
// ------------------------------------------

// GET Published Homepage (Public; unpublished draft preview requires admin session)
app.get('/api/homepage', (req, res) => {
  const isPreviewDraft = req.query.draft === 'true' && Boolean(getSessionFromReq(req));
  const fileToRead = isPreviewDraft ? DRAFT_HOMEPAGE_FILE : HOMEPAGE_FILE;
  const rawContent = readJsonFile<HomepageContent>(fileToRead, DEFAULT_HOMEPAGE_CONTENT);
  res.json(normalizeHomepageContent(rawContent));
});

// GET Draft Homepage (Admin CMS)
app.get('/api/homepage/draft', authMiddleware, (req, res) => {
  const rawContent = readJsonFile<HomepageContent>(DRAFT_HOMEPAGE_FILE, DEFAULT_HOMEPAGE_CONTENT);
  res.json(normalizeHomepageContent(rawContent));
});

// SAVE Draft Homepage (Admin CMS)
app.put('/api/homepage', authMiddleware, (req, res) => {
  const updatedContent: HomepageContent = req.body;
  if (!updatedContent || !updatedContent.heroSlides) {
    return res.status(400).json({ error: 'Invalid homepage content payload.' });
  }

  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : '';
  const session = activeSessions[token];

  updatedContent.meta = {
    ...updatedContent.meta,
    lastUpdated: new Date().toISOString(),
    isDraft: true,
  };

  writeJsonFile(DRAFT_HOMEPAGE_FILE, updatedContent);

  appendRevision({
    targetType: 'homepage',
    targetId: 'homepage_draft',
    versionLabel: `Draft v${updatedContent.meta?.version || 1} (${new Date().toLocaleTimeString()})`,
    snapshotJson: JSON.stringify(updatedContent),
    authorName: session?.displayName || session?.username || 'Administrator',
    status: 'draft',
  });

  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: 'Saved Homepage Draft',
    target: 'Homepage Content',
    summary: 'Saved working draft of homepage sections without modifying live public website.',
    publishingStatus: 'draft',
  });

  res.json({ success: true, message: 'Draft saved successfully.', content: updatedContent });
});

// PUBLISH Draft to Live
app.post('/api/homepage/publish', authMiddleware, (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : '';
  const session = activeSessions[token];

  if (session?.role === 'editor') {
    return res.status(403).json({ error: 'Editors can save drafts, but only Administrators or Super Administrators can publish to the live site.' });
  }

  let contentToPublish = req.body && req.body.heroSlides ? req.body : readJsonFile<HomepageContent>(DRAFT_HOMEPAGE_FILE, DEFAULT_HOMEPAGE_CONTENT);
  const nextVersion = (contentToPublish.meta?.version || 1) + 1;

  contentToPublish.meta = {
    ...contentToPublish.meta,
    lastUpdated: new Date().toISOString(),
    version: nextVersion,
    isDraft: false,
  };

  // Write to both published and draft
  writeJsonFile(HOMEPAGE_FILE, contentToPublish);
  writeJsonFile(DRAFT_HOMEPAGE_FILE, contentToPublish);

  appendRevision({
    targetType: 'homepage',
    targetId: 'homepage_published',
    versionLabel: `v${nextVersion} — Published Live Release`,
    snapshotJson: JSON.stringify(contentToPublish),
    authorName: session?.displayName || session?.username || 'Administrator',
    status: 'published',
  });

  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: 'Published Homepage to Live',
    target: `Homepage Content (v${nextVersion})`,
    summary: `Published homepage v${nextVersion} to the public website.`,
    publishingStatus: 'published',
  });

  res.json({ success: true, message: 'Homepage published to live website!', content: contentToPublish });
});

// UNPUBLISH Homepage Draft Status (marks draft as unpublished/staged)
app.post('/api/homepage/unpublish', authMiddleware, (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : '';
  const session = activeSessions[token];

  const draft = readJsonFile<HomepageContent>(DRAFT_HOMEPAGE_FILE, DEFAULT_HOMEPAGE_CONTENT);
  draft.meta = {
    ...draft.meta,
    isDraft: true,
    lastUpdated: new Date().toISOString(),
  };
  writeJsonFile(DRAFT_HOMEPAGE_FILE, draft);

  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: 'Unpublished Homepage to Draft Mode',
    target: 'Homepage Content',
    summary: 'Returned working homepage state to draft mode.',
    publishingStatus: 'unpublished',
  });

  res.json({ success: true, content: draft });
});

// RESET to Initial Defaults
app.post('/api/homepage/reset', authMiddleware, (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : '';
  const session = activeSessions[token];

  writeJsonFile(HOMEPAGE_FILE, DEFAULT_HOMEPAGE_CONTENT);
  writeJsonFile(DRAFT_HOMEPAGE_FILE, DEFAULT_HOMEPAGE_CONTENT);

  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'super_admin',
    action: 'Reset Homepage to Verified Seed Defaults',
    target: 'Homepage Content',
    summary: 'Restored all homepage sections to verified WIJNA default content.',
    publishingStatus: 'restored',
  });

  res.json({ success: true, message: 'Homepage reset to authentic seed defaults.', content: DEFAULT_HOMEPAGE_CONTENT });
});

// ------------------------------------------
// STORY LABELS TAXONOMY MANAGEMENT
// ------------------------------------------
app.get('/api/labels', (req, res) => {
  const labels = readJsonFile<StoryLabel[]>(LABELS_FILE, DEFAULT_STORY_LABELS);
  res.json(labels);
});

app.post('/api/labels', authMiddleware, (req, res) => {
  const { name, slug, description, color } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Label name is required.' });
  }

  const labels = readJsonFile<StoryLabel[]>(LABELS_FILE, DEFAULT_STORY_LABELS);
  const cleanSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  if (labels.some((l) => l.slug === cleanSlug)) {
    return res.status(400).json({ error: `Label with slug "${cleanSlug}" already exists.` });
  }

  const newLabel: StoryLabel = {
    id: 'label-' + Date.now().toString(36),
    name,
    slug: cleanSlug,
    description: description || '',
    color: color || '#1565C0',
    isArchived: false,
  };

  labels.push(newLabel);
  writeJsonFile(LABELS_FILE, labels);
  res.status(201).json({ success: true, message: 'Story label created.', label: newLabel });
});

app.put('/api/labels/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const { name, slug, description, color, isArchived } = req.body;
  const labels = readJsonFile<StoryLabel[]>(LABELS_FILE, DEFAULT_STORY_LABELS);
  const index = labels.findIndex((l) => l.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Label not found.' });
  }

  labels[index] = {
    ...labels[index],
    name: name !== undefined ? name : labels[index].name,
    slug: slug !== undefined ? slug : labels[index].slug,
    description: description !== undefined ? description : labels[index].description,
    color: color !== undefined ? color : labels[index].color,
    isArchived: isArchived !== undefined ? isArchived : labels[index].isArchived,
  };

  writeJsonFile(LABELS_FILE, labels);
  res.json({ success: true, message: 'Story label updated.', label: labels[index] });
});

app.delete('/api/labels/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const labels = readJsonFile<StoryLabel[]>(LABELS_FILE, DEFAULT_STORY_LABELS);
  const updatedLabels = labels.filter((l) => l.id !== id);

  if (updatedLabels.length === labels.length) {
    return res.status(404).json({ error: 'Label not found.' });
  }

  writeJsonFile(LABELS_FILE, updatedLabels);
  res.json({ success: true, message: 'Story label deleted.' });
});

// ------------------------------------------
// PROJECTS TAXONOMY MANAGEMENT
// ------------------------------------------
app.get('/api/projects', (req, res) => {
  const projects = readJsonFile<CMSProject[]>(PROJECTS_FILE, DEFAULT_PROJECTS);
  res.json(projects);
});

app.post('/api/projects', authMiddleware, (req, res) => {
  const projectData: Partial<CMSProject> = req.body;
  if (!projectData.title) {
    return res.status(400).json({ error: 'Project title is required.' });
  }

  const projects = readJsonFile<CMSProject[]>(PROJECTS_FILE, DEFAULT_PROJECTS);
  const cleanSlug = projectData.slug || projectData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  if (projects.some((p) => p.slug === cleanSlug)) {
    return res.status(400).json({ error: `Project with slug "${cleanSlug}" already exists.` });
  }

  const newProject: CMSProject = {
    id: 'proj-' + Date.now().toString(36),
    title: projectData.title,
    slug: cleanSlug,
    code: projectData.code || '',
    description: projectData.description || '',
    location: projectData.location || 'Indonesia',
    status: projectData.status || 'active',
    focusPillars: projectData.focusPillars || [],
    partnerName: projectData.partnerName || '',
    beneficiaries: projectData.beneficiaries || '',
    duration: projectData.duration || 'Ongoing',
    sdgs: projectData.sdgs || [],
  };

  projects.push(newProject);
  writeJsonFile(PROJECTS_FILE, projects);
  res.status(201).json({ success: true, message: 'Project created.', project: newProject });
});

app.put('/api/projects/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const projectData: Partial<CMSProject> = req.body;
  const projects = readJsonFile<CMSProject[]>(PROJECTS_FILE, DEFAULT_PROJECTS);
  const index = projects.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Project not found.' });
  }

  projects[index] = {
    ...projects[index],
    ...projectData,
  };

  writeJsonFile(PROJECTS_FILE, projects);
  res.json({ success: true, message: 'Project updated.', project: projects[index] });
});

app.delete('/api/projects/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const projects = readJsonFile<CMSProject[]>(PROJECTS_FILE, DEFAULT_PROJECTS);
  const updatedProjects = projects.filter((p) => p.id !== id);

  if (updatedProjects.length === projects.length) {
    return res.status(404).json({ error: 'Project not found.' });
  }

  writeJsonFile(PROJECTS_FILE, updatedProjects);
  res.json({ success: true, message: 'Project deleted.' });
});

// ------------------------------------------
// PAGES & STORIES MANAGEMENT
// ------------------------------------------

// GET all pages with rich filtering & sorting
app.get('/api/pages', (req, res) => {
  const allPages = readJsonFile<CMSPage[]>(PAGES_FILE, DEFAULT_PAGES);
  const { status, category, label, project, year, search, sort, placement } = req.query as Record<string, string | undefined>;

  let filtered = [...allPages];

  // Status filtering (default excludes archived unless explicitly requested)
  if (status && status !== 'all') {
    filtered = filtered.filter((p) => p.status === status);
  } else if (!status) {
    // Public default: only published
    filtered = filtered.filter((p) => p.status === 'published');
  }

  // Story label / Category filter
  if (label && label !== 'all') {
    filtered = filtered.filter((p) => {
      const pLabel = (p.labelName || p.category || '').toLowerCase();
      const pLabelId = (p.labelId || '').toLowerCase();
      const target = label.toLowerCase();
      return pLabel === target || pLabelId === target || pLabel.replace(/[^a-z0-9]+/g, '-') === target;
    });
  } else if (category && category !== 'all') {
    filtered = filtered.filter((p) => p.category === category);
  }

  // Project filter
  if (project && project !== 'all') {
    filtered = filtered.filter((p) => {
      const pId = (p.projectId || '').toLowerCase();
      const pName = (p.projectName || '').toLowerCase();
      const target = project.toLowerCase();
      return pId === target || pName.includes(target) || pName.replace(/[^a-z0-9]+/g, '-') === target;
    });
  }

  // Year filter
  if (year && year !== 'all') {
    filtered = filtered.filter((p) => {
      const isoYear = p.publishedDateISO ? p.publishedDateISO.substring(0, 4) : '';
      const displayYear = (p.date || '').match(/\b(20\d\d)\b/)?.[1] || '';
      return isoYear === year || displayYear === year;
    });
  }

  // Placement filter
  if (placement) {
    filtered = filtered.filter((p) => p.placements && p.placements.includes(placement as any));
  }

  // Search keyword query
  if (search && search.trim()) {
    const q = search.toLowerCase().trim();
    filtered = filtered.filter((p) => {
      return (
        p.title.toLowerCase().includes(q) ||
        (p.excerpt && p.excerpt.toLowerCase().includes(q)) ||
        (p.author && p.author.toLowerCase().includes(q)) ||
        (p.location && p.location.toLowerCase().includes(q)) ||
        (p.projectName && p.projectName.toLowerCase().includes(q)) ||
        (p.tags && p.tags.some((t) => t.toLowerCase().includes(q)))
      );
    });
  }

  // Sorting
  if (sort === 'oldest') {
    filtered.sort((a, b) => {
      const dateA = a.publishedDateISO || a.createdAt;
      const dateB = b.publishedDateISO || b.createdAt;
      return dateA.localeCompare(dateB);
    });
  } else if (sort === 'a-z') {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    // Default 'latest' (newest first)
    filtered.sort((a, b) => {
      const dateA = a.publishedDateISO || a.createdAt;
      const dateB = b.publishedDateISO || b.createdAt;
      return dateB.localeCompare(dateA);
    });
  }

  res.json(filtered);
});

// GET single page by ID or Slug
app.get('/api/pages/:idOrSlug', (req, res) => {
  const { idOrSlug } = req.params;
  const allPages = readJsonFile<CMSPage[]>(PAGES_FILE, DEFAULT_PAGES);
  const found = allPages.find((p) => p.id === idOrSlug || p.slug === idOrSlug);

  if (!found) {
    return res.status(404).json({ error: 'Story or page not found.' });
  }
  res.json(found);
});

// CREATE new story / page
app.post('/api/pages', authMiddleware, (req, res) => {
  const newPageData: Partial<CMSPage> = req.body;
  if (!newPageData.title) {
    return res.status(400).json({ error: 'Page title is required.' });
  }

  const allPages = readJsonFile<CMSPage[]>(PAGES_FILE, DEFAULT_PAGES);

  // Generate clean slug
  let slug = newPageData.slug
    ? newPageData.slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    : newPageData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  let finalSlug = slug;
  let counter = 1;
  while (allPages.some((p) => p.slug === finalSlug)) {
    finalSlug = `${slug}-${counter}`;
    counter++;
  }

  const nowISO = new Date().toISOString();
  const dateISO = newPageData.publishedDateISO || nowISO.split('T')[0];
  const formattedDate = newPageData.date || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  const newPage: CMSPage = {
    id: 'page-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6),
    title: newPageData.title,
    slug: finalSlug,
    category: newPageData.category || newPageData.labelName || 'Field Dispatch',
    labelId: newPageData.labelId,
    labelName: newPageData.labelName,
    projectId: newPageData.projectId,
    projectName: newPageData.projectName,
    excerpt: newPageData.excerpt || '',
    featuredImage: newPageData.featuredImage || 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=80&w=2070&auto=format&fit=crop',
    featuredImageAlt: newPageData.featuredImageAlt || newPageData.title,
    featuredImageCaption: newPageData.featuredImageCaption,
    featuredImageCredit: newPageData.featuredImageCredit,
    author: newPageData.author || 'WIJNA Editorial Desk',
    authorRole: newPageData.authorRole || 'Contributor',
    authorAvatarUrl: newPageData.authorAvatarUrl,
    authorBio: newPageData.authorBio,
    photographerName: newPageData.photographerName,
    photographerCredit: newPageData.photographerCredit,
    organization: newPageData.organization || 'Yayasan Wahana Wijnamurti Indonesia',
    location: newPageData.location || 'Indonesia',
    region: newPageData.region,
    country: newPageData.country || 'Indonesia',
    date: formattedDate,
    publishedDateISO: dateISO,
    readTimeMinutes: newPageData.readTimeMinutes || 4,
    status: newPageData.status || 'published',
    featured: newPageData.featured ?? false,
    placements: newPageData.placements || ['stories_drawer'],
    blocks: newPageData.blocks || [
      {
        id: 'b1',
        type: 'paragraph',
        content: 'Write the opening paragraph of this field dispatch or community story here...',
      },
    ],
    relatedPageIds: newPageData.relatedPageIds || [],
    relatedStorySlugs: newPageData.relatedStorySlugs || [],
    tags: newPageData.tags || [],
    externalReference: newPageData.externalReference || '',
    createdAt: nowISO,
    updatedAt: nowISO,
    publishedAt: newPageData.status === 'published' ? nowISO : undefined,
  };

  allPages.unshift(newPage);
  writeJsonFile(PAGES_FILE, allPages);

  res.status(201).json({ success: true, message: 'Story created successfully.', page: newPage });
});

// UPDATE existing page
app.put('/api/pages/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const updateData: Partial<CMSPage> = req.body;
  const allPages = readJsonFile<CMSPage[]>(PAGES_FILE, DEFAULT_PAGES);
  const index = allPages.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Page not found.' });
  }

  // Ensure slug uniqueness if changed
  if (updateData.slug && updateData.slug !== allPages[index].slug) {
    const cleanSlug = updateData.slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const isConflict = allPages.some((p, i) => i !== index && p.slug === cleanSlug);
    if (isConflict) {
      return res.status(400).json({ error: `Slug "${cleanSlug}" is already used by another story.` });
    }
    updateData.slug = cleanSlug;
  }

  const updatedPage: CMSPage = {
    ...allPages[index],
    ...updateData,
    updatedAt: new Date().toISOString(),
    publishedAt:
      updateData.status === 'published' && allPages[index].status !== 'published'
        ? new Date().toISOString()
        : allPages[index].publishedAt,
  };

  allPages[index] = updatedPage;
  writeJsonFile(PAGES_FILE, allPages);

  res.json({ success: true, message: 'Story updated successfully.', page: updatedPage });
});

// DUPLICATE story
app.post('/api/pages/:id/duplicate', authMiddleware, (req, res) => {
  const { id } = req.params;
  const allPages = readJsonFile<CMSPage[]>(PAGES_FILE, DEFAULT_PAGES);
  const target = allPages.find((p) => p.id === id);

  if (!target) {
    return res.status(404).json({ error: 'Original story not found.' });
  }

  const duplicatedTitle = `${target.title} (Copy)`;
  let baseSlug = target.slug + '-copy';
  let counter = 1;
  let finalSlug = baseSlug;
  while (allPages.some((p) => p.slug === finalSlug)) {
    finalSlug = `${baseSlug}-${counter}`;
    counter++;
  }

  const nowISO = new Date().toISOString();
  const duplicatedPage: CMSPage = {
    ...target,
    id: 'page-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6),
    title: duplicatedTitle,
    slug: finalSlug,
    status: 'draft',
    featured: false,
    createdAt: nowISO,
    updatedAt: nowISO,
    publishedAt: undefined,
  };

  allPages.unshift(duplicatedPage);
  writeJsonFile(PAGES_FILE, allPages);

  res.status(201).json({ success: true, message: 'Story duplicated as draft.', page: duplicatedPage });
});

// ARCHIVE story
app.post('/api/pages/:id/archive', authMiddleware, (req, res) => {
  const { id } = req.params;
  const allPages = readJsonFile<CMSPage[]>(PAGES_FILE, DEFAULT_PAGES);
  const index = allPages.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Story not found.' });
  }

  allPages[index].status = 'archived';
  allPages[index].updatedAt = new Date().toISOString();
  writeJsonFile(PAGES_FILE, allPages);

  res.json({ success: true, message: 'Story moved to archive.', page: allPages[index] });
});

// RESTORE archived story
app.post('/api/pages/:id/restore', authMiddleware, (req, res) => {
  const { id } = req.params;
  const allPages = readJsonFile<CMSPage[]>(PAGES_FILE, DEFAULT_PAGES);
  const index = allPages.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Story not found.' });
  }

  allPages[index].status = 'draft';
  allPages[index].updatedAt = new Date().toISOString();
  writeJsonFile(PAGES_FILE, allPages);

  res.json({ success: true, message: 'Story restored to draft status.', page: allPages[index] });
});

// PUBLISH story
app.post('/api/pages/:id/publish', authMiddleware, (req, res) => {
  const { id } = req.params;
  const allPages = readJsonFile<CMSPage[]>(PAGES_FILE, DEFAULT_PAGES);
  const index = allPages.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Story not found.' });
  }

  allPages[index].status = 'published';
  allPages[index].publishedAt = new Date().toISOString();
  allPages[index].updatedAt = new Date().toISOString();
  writeJsonFile(PAGES_FILE, allPages);

  res.json({ success: true, message: 'Story published.', page: allPages[index] });
});

// UNPUBLISH story (to draft)
app.post('/api/pages/:id/unpublish', authMiddleware, (req, res) => {
  const { id } = req.params;
  const allPages = readJsonFile<CMSPage[]>(PAGES_FILE, DEFAULT_PAGES);
  const index = allPages.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Story not found.' });
  }

  allPages[index].status = 'draft';
  allPages[index].updatedAt = new Date().toISOString();
  writeJsonFile(PAGES_FILE, allPages);

  res.json({ success: true, message: 'Story unpublished to draft status.', page: allPages[index] });
});

// DELETE page permanently
app.delete('/api/pages/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const allPages = readJsonFile<CMSPage[]>(PAGES_FILE, DEFAULT_PAGES);
  const targetPage = allPages.find((p) => p.id === id);

  if (!targetPage) {
    return res.status(404).json({ error: 'Story not found.' });
  }

  const updatedPages = allPages.filter((p) => p.id !== id);
  writeJsonFile(PAGES_FILE, updatedPages);

  res.json({
    success: true,
    message: `Story "${targetPage.title}" deleted permanently.`,
  });
});

// ------------------------------------------
// MEDIA LIBRARY
// ------------------------------------------

// GET all media
app.get('/api/media', (req, res) => {
  const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  res.json(mediaList);
});

// Helper to validate & optimize general Media Library uploads (auto WebP + SVG sanitization)
const MAX_MEDIA_UPLOAD_BYTES = 15 * 1024 * 1024;
const VALID_MEDIA_CATEGORIES = new Set<MediaItem['category']>([
  'Organization Branding',
  'Community Photography',
  'Program Documentation',
  'Volunteer Photography',
  'Stories & Testimonials',
  'Homepage Banners',
  'Publications & Documents',
]);

async function processAndSaveMediaUpload(
  rawName: string,
  dataBase64: string,
  rawMimeType?: string
): Promise<{
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  originalSizeBytes: number;
}> {
  const base64Clean = String(dataBase64).replace(/^data:[a-zA-Z0-9/+.-]+;base64,/, '');
  const inputBuffer = Buffer.from(base64Clean, 'base64');

  if (inputBuffer.length === 0) {
    throw new Error('File gambar kosong atau tidak valid.');
  }
  if (inputBuffer.length > MAX_MEDIA_UPLOAD_BYTES) {
    throw new Error('Ukuran file melebihi batas maksimal 15 MB.');
  }

  const ext = path.extname(String(rawName)).toLowerCase();
  const mime = String(rawMimeType || '').toLowerCase();
  const isSvg = mime === 'image/svg+xml' || ext === '.svg';

  const safeBase =
    path
      .basename(String(rawName), ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 60) || 'wijna-media';
  const uniqueSuffix = `${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;

  const resolvedUploadsRoot = path.resolve(UPLOADS_DIR);

  if (isSvg) {
    const svgText = inputBuffer.toString('utf8');
    if (/<script[\s>]|on\w+\s*=|javascript:|<foreignObject[\s>]/i.test(svgText)) {
      throw new Error('Konten SVG tidak aman dan ditolak demi keamanan.');
    }
    const finalName = `media-${safeBase}-${uniqueSuffix}.svg`;
    const destPath = path.resolve(resolvedUploadsRoot, finalName);
    if (!destPath.startsWith(resolvedUploadsRoot + path.sep)) {
      throw new Error('Invalid upload file path.');
    }
    fs.writeFileSync(destPath, inputBuffer);
    return {
      url: `/uploads/${finalName}`,
      mimeType: 'image/svg+xml',
      sizeBytes: inputBuffer.length,
      width: 0,
      height: 0,
      originalSizeBytes: inputBuffer.length,
    };
  }

  const meta = await sharp(inputBuffer).metadata();
  if (!meta.format || !['jpeg', 'png', 'webp', 'gif', 'avif', 'tiff'].includes(meta.format)) {
    throw new Error('Format file tidak didukung. Gunakan JPG, PNG, WEBP, GIF, atau SVG.');
  }

  const { data: optimizedBuffer, info } = await sharp(inputBuffer)
    .rotate()
    .resize({
      width: 1920,
      height: 1920,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: 82, effort: 4 })
    .toBuffer({ resolveWithObject: true });

  const finalName = `media-${safeBase}-${uniqueSuffix}.webp`;
  const destPath = path.resolve(resolvedUploadsRoot, finalName);
  if (!destPath.startsWith(resolvedUploadsRoot + path.sep)) {
    throw new Error('Invalid upload file path.');
  }
  fs.writeFileSync(destPath, optimizedBuffer);

  return {
    url: `/uploads/${finalName}`,
    mimeType: 'image/webp',
    sizeBytes: optimizedBuffer.length,
    width: info.width || 0,
    height: info.height || 0,
    originalSizeBytes: inputBuffer.length,
  };
}

// UPLOAD new media (auto-optimizes raster images to WebP and validates SVG safely)
app.post('/api/media/upload', authMiddleware, async (req, res) => {
  const { name, dataBase64, mimeType, altText, caption, category } = req.body;

  if (!name || !dataBase64) {
    return res.status(400).json({ error: 'File name and base64 data are required.' });
  }

  try {
    const saved = await processAndSaveMediaUpload(String(name), String(dataBase64), mimeType);
    const resolvedCategory: MediaItem['category'] = VALID_MEDIA_CATEGORIES.has(category)
      ? category
      : 'Community Photography';

    const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
    const newMedia: MediaItem = {
      id: 'media-' + Date.now().toString(36) + '-' + crypto.randomBytes(2).toString('hex'),
      name: String(name).slice(0, 140),
      url: saved.url,
      mimeType: saved.mimeType,
      sizeBytes: saved.sizeBytes,
      width: saved.width || undefined,
      height: saved.height || undefined,
      altText: String(altText || String(name).replace(/\.[^/.]+$/, '')).slice(0, 240),
      caption: String(caption || '').slice(0, 400),
      category: resolvedCategory,
      uploadedAt: new Date().toISOString(),
      usedIn: [],
    };

    mediaList.unshift(newMedia);
    writeJsonFile(MEDIA_FILE, mediaList);

    res.status(201).json({ success: true, message: 'Image uploaded & optimized successfully.', media: newMedia });
  } catch (err: any) {
    console.error('Failed to upload image:', err);
    res.status(400).json({ error: err?.message || 'Failed to process and store image upload.' });
  }
});

// UPDATE media metadata (Alt / Caption / Category) or replace image file with WebP optimization
app.put('/api/media/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { altText, caption, category, dataBase64, name, mimeType } = req.body;
  const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const item = mediaList.find((m) => m.id === id);

  if (!item) {
    return res.status(404).json({ error: 'Media not found.' });
  }

  if (altText !== undefined) item.altText = String(altText).slice(0, 240);
  if (caption !== undefined) item.caption = String(caption).slice(0, 400);
  if (category !== undefined && VALID_MEDIA_CATEGORIES.has(category)) item.category = category;

  // Support replacing existing media file while preserving its media ID
  if (dataBase64 && name) {
    try {
      const saved = await processAndSaveMediaUpload(String(name), String(dataBase64), mimeType);
      item.name = String(name).slice(0, 140);
      item.url = saved.url;
      item.mimeType = saved.mimeType;
      item.sizeBytes = saved.sizeBytes;
      if (saved.width) item.width = saved.width;
      if (saved.height) item.height = saved.height;
    } catch (err: any) {
      return res.status(400).json({ error: err?.message || 'Gagal memproses gambar pengganti.' });
    }
  }

  writeJsonFile(MEDIA_FILE, mediaList);
  res.json({ success: true, media: item });
});

// DELETE media (with strict uploads directory path confinement)
app.delete('/api/media/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const item = mediaList.find((m) => m.id === id);

  if (!item) {
    return res.status(404).json({ error: 'Media not found.' });
  }

  // Remove local file only if strictly confined inside UPLOADS_DIR
  if (item.url.startsWith('/uploads/')) {
    const rawRel = item.url.slice('/uploads/'.length);
    const uploadsRoot = path.resolve(UPLOADS_DIR);
    const resolvedPath = path.resolve(uploadsRoot, rawRel);
    if (
      resolvedPath.startsWith(uploadsRoot + path.sep) &&
      fs.existsSync(resolvedPath)
    ) {
      try {
        fs.unlinkSync(resolvedPath);
      } catch (err) {
        console.error('Error unlinking file:', err);
      }
    }
  }

  const updatedMedia = mediaList.filter((m) => m.id !== id);
  writeJsonFile(MEDIA_FILE, updatedMedia);
  res.json({ success: true, message: 'Media item deleted.' });
});

// ------------------------------------------
// NAVIGATION MANAGEMENT (RELATIONAL PARENT-CHILD)
// ------------------------------------------
const ALLOWED_DESTINATIONS: MenuDestinationType[] = ['internal_page', 'custom_url', 'dropdown_only'];
const ALLOWED_FONTS: NavFontFamily[] = ['plus-jakarta', 'newsreader', 'dm-sans', 'outfit', 'lora'];
const ALLOWED_FONT_SIZES: NavFontSize[] = ['12px', '13px', '14px', '15px', '16px', '18px'];
const ALLOWED_FONT_WEIGHTS: NavFontWeight[] = ['normal', 'medium', 'semibold', 'bold', 'extrabold'];

function normalizeAndSortNavigationMenus(rawItems: NavigationMenuItem[]): NavigationMenuItem[] {
  const validIds = new Set(rawItems.map((i) => i.id));
  const sanitized = rawItems.map((item) => {
    const cleanParentId =
      item.parent_id && item.parent_id !== item.id && validIds.has(item.parent_id)
        ? item.parent_id
        : null;
    const destType: MenuDestinationType = ALLOWED_DESTINATIONS.includes(item.destination_type)
      ? item.destination_type
      : 'internal_page';
    return {
      id: String(item.id),
      title: String(item.title || 'Menu').trim().slice(0, 80),
      parent_id: cleanParentId,
      destination_type: destType,
      page_id: destType === 'internal_page' ? (item.page_id ? String(item.page_id) : 'home') : null,
      custom_url: destType === 'custom_url' ? (item.custom_url ? String(item.custom_url).trim() : '') : null,
      open_in_new_tab: destType === 'custom_url' ? Boolean(item.open_in_new_tab) : false,
      menu_order: Number.isFinite(Number(item.menu_order)) ? Number(item.menu_order) : 999,
      font_family: ALLOWED_FONTS.includes(item.font_family) ? item.font_family : 'plus-jakarta',
      font_size: ALLOWED_FONT_SIZES.includes(item.font_size) ? item.font_size : '14px',
      font_weight: ALLOWED_FONT_WEIGHTS.includes(item.font_weight) ? item.font_weight : 'bold',
      is_active: item.is_active !== undefined ? Boolean(item.is_active) : true,
      created_at: item.created_at || new Date().toISOString(),
      updated_at: item.updated_at || new Date().toISOString(),
    };
  });

  const mainMenus = sanitized
    .filter((i) => i.parent_id === null)
    .sort((a, b) => a.menu_order - b.menu_order)
    .map((m, idx) => ({ ...m, menu_order: idx + 1 }));

  const mainIds = new Set(mainMenus.map((m) => m.id));
  const subMenus: NavigationMenuItem[] = [];

  for (const main of mainMenus) {
    const children = sanitized
      .filter((i) => i.parent_id === main.id)
      .sort((a, b) => a.menu_order - b.menu_order)
      .map((c, idx) => ({ ...c, menu_order: idx + 1 }));
    subMenus.push(...children);
  }

  // Promote any submenu whose parent wasn't a top-level menu so nothing is lost
  const stranded = sanitized.filter((i) => i.parent_id !== null && !mainIds.has(i.parent_id));
  for (const s of stranded) {
    mainMenus.push({
      ...s,
      parent_id: null,
      menu_order: mainMenus.length + 1,
    });
  }

  return [...mainMenus, ...subMenus];
}

function getActorFromRequest(req: express.Request): { name: string; role: AdminRole } {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : '';
  const session = token ? activeSessions[token] : undefined;
  return {
    name: session?.displayName || session?.username || 'WIJNA Administrator',
    role: session?.role || 'admin',
  };
}

// GET Available Internal Pages (Core Website Pages + Published Master Stories + Published Volunteer Stories)
app.get('/api/available-pages', (req, res) => {
  const masterStories = readJsonFile<StoryRecord[]>(STORIES_FILE, DEFAULT_STORIES);
  const allPages = readJsonFile<CMSPage[]>(PAGES_FILE, DEFAULT_PAGES);
  const allVolunteers = readJsonFile<VolunteerRecord[]>(VOLUNTEERS_FILE, DEFAULT_VOLUNTEERS);

  const storyEntriesMap = new Map<string, AvailableInternalPage>();

  for (const st of masterStories) {
    if (st.status === 'published' && st.slug) {
      const id = `story:${st.slug}`;
      storyEntriesMap.set(id, {
        id,
        title: st.title,
        path: `#/stories/${st.slug}`,
        group: 'Halaman Cerita & Artikel',
      });
    }
  }

  for (const p of allPages) {
    const isLegacyVolunteerPage =
      String(p.category || '').toLowerCase().includes('volunteer') ||
      String(p.labelName || '').toLowerCase().includes('volunteer');
    if (p.status === 'published' && p.slug && !isLegacyVolunteerPage) {
      const id = `story:${p.slug}`;
      if (!storyEntriesMap.has(id)) {
        storyEntriesMap.set(id, {
          id,
          title: p.title,
          path: `#/stories/${p.slug}`,
          group: 'Halaman Cerita & Artikel',
        });
      }
    }
  }

  const volunteerEntries: AvailableInternalPage[] = allVolunteers
    .filter((v) => v.status === 'published' && Boolean(v.slug))
    .sort((a, b) => a.display_order - b.display_order)
    .map((v) => ({
      id: `volunteer:${v.slug}`,
      title: `${v.name} (${v.country}) — ${v.story_title || v.role}`,
      path: `#/volunteers/${v.slug}`,
      group: 'Cerita Volunteer Internasional',
    }));

  res.json({
    pages: [
      ...CORE_AVAILABLE_PAGES,
      ...Array.from(storyEntriesMap.values()),
      ...volunteerEntries,
    ],
  });
});

// READ all navigation menu items (Parent & Submenus)
app.get('/api/navigation-menus', (req, res) => {
  const raw = readJsonFile<NavigationMenuItem[]>(NAVIGATION_MENUS_FILE, DEFAULT_NAVIGATION_MENUS);
  const items = normalizeAndSortNavigationMenus(raw);
  res.json({ items });
});

// CREATE new menu or submenu
app.post('/api/navigation-menus', (req, res) => {
  const body = req.body as Partial<NavigationMenuItem>;
  const title = String(body.title || '').trim();
  if (!title) {
    return res.status(400).json({ error: 'Nama / judul menu wajib diisi.' });
  }
  if (title.length > 80) {
    return res.status(400).json({ error: 'Nama menu maksimal 80 karakter.' });
  }

  const raw = readJsonFile<NavigationMenuItem[]>(NAVIGATION_MENUS_FILE, DEFAULT_NAVIGATION_MENUS);
  const currentItems = normalizeAndSortNavigationMenus(raw);

  const parentId = body.parent_id ? String(body.parent_id).trim() : null;
  if (parentId) {
    const parentMenu = currentItems.find((i) => i.id === parentId);
    if (!parentMenu) {
      return res.status(400).json({ error: 'Menu utama induk tidak ditemukan.' });
    }
    if (parentMenu.parent_id !== null) {
      return res.status(400).json({ error: 'Submenu hanya dapat ditempatkan di bawah Menu Utama.' });
    }
  }

  const destType: MenuDestinationType =
    body.destination_type && ALLOWED_DESTINATIONS.includes(body.destination_type)
      ? body.destination_type
      : 'internal_page';

  if (destType === 'internal_page' && !body.page_id) {
    return res.status(400).json({ error: 'Pilih halaman internal tujuan untuk menu ini.' });
  }
  if (destType === 'custom_url' && (!body.custom_url || !String(body.custom_url).trim())) {
    return res.status(400).json({ error: 'Masukkan alamat Custom Link / URL tujuan.' });
  }

  const siblings = currentItems.filter((i) => i.parent_id === parentId);
  const requestedOrder = Number(body.menu_order);
  const targetOrder =
    Number.isFinite(requestedOrder) && requestedOrder >= 1
      ? Math.min(requestedOrder, siblings.length + 1)
      : siblings.length + 1;

  // Shift siblings at or after targetOrder
  const adjustedExisting = currentItems.map((item) => {
    if (item.parent_id === parentId && item.menu_order >= targetOrder) {
      return { ...item, menu_order: item.menu_order + 1 };
    }
    return item;
  });

  const nowISO = new Date().toISOString();
  const newItem: NavigationMenuItem = {
    id: 'nav-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6),
    title,
    parent_id: parentId,
    destination_type: destType,
    page_id: destType === 'internal_page' ? String(body.page_id) : null,
    custom_url: destType === 'custom_url' ? String(body.custom_url).trim().slice(0, 500) : null,
    open_in_new_tab: destType === 'custom_url' ? Boolean(body.open_in_new_tab) : false,
    menu_order: targetOrder,
    font_family:
      body.font_family && ALLOWED_FONTS.includes(body.font_family)
        ? body.font_family
        : 'plus-jakarta',
    font_size:
      body.font_size && ALLOWED_FONT_SIZES.includes(body.font_size)
        ? body.font_size
        : parentId
          ? '12px'
          : '14px',
    font_weight:
      body.font_weight && ALLOWED_FONT_WEIGHTS.includes(body.font_weight)
        ? body.font_weight
        : 'bold',
    is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
    created_at: nowISO,
    updated_at: nowISO,
  };

  const finalItems = normalizeAndSortNavigationMenus([...adjustedExisting, newItem]);
  writeJsonFile(NAVIGATION_MENUS_FILE, finalItems);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: parentId ? 'Created Navigation Submenu' : 'Created Main Navigation Menu',
    target: newItem.title,
    summary: `Added ${parentId ? 'submenu' : 'main menu'} "${newItem.title}" (${destType}).`,
    publishingStatus: 'published',
  });

  const savedItem = finalItems.find((i) => i.id === newItem.id) || newItem;
  res.status(201).json({ success: true, item: savedItem, items: finalItems });
});

// BATCH REORDER / RE-PARENT navigation menus
app.put('/api/navigation-menus/reorder', (req, res) => {
  const { updates } = req.body as {
    updates?: Array<{ id: string; parent_id: string | null; menu_order: number }>;
  };
  if (!Array.isArray(updates)) {
    return res.status(400).json({ error: 'Data urutan menu tidak valid.' });
  }

  const raw = readJsonFile<NavigationMenuItem[]>(NAVIGATION_MENUS_FILE, DEFAULT_NAVIGATION_MENUS);
  const currentItems = normalizeAndSortNavigationMenus(raw);
  const updateMap = new Map(updates.map((u) => [u.id, u]));

  for (const u of updates) {
    if (u.parent_id === u.id) {
      return res.status(400).json({ error: 'Menu tidak dapat menjadi induk bagi dirinya sendiri.' });
    }
    if (u.parent_id !== null) {
      const hasChildren = currentItems.some((c) => c.parent_id === u.id);
      if (hasChildren) {
        return res.status(400).json({
          error:
            'Menu utama yang memiliki submenu tidak dapat diubah menjadi submenu. Pindahkan atau hapus submenunya terlebih dahulu.',
        });
      }
    }
  }

  const nowISO = new Date().toISOString();
  const merged = currentItems.map((item) => {
    const u = updateMap.get(item.id);
    if (!u) return item;
    return {
      ...item,
      parent_id: u.parent_id ?? null,
      menu_order: Number(u.menu_order) || item.menu_order,
      updated_at: nowISO,
    };
  });

  const finalItems = normalizeAndSortNavigationMenus(merged);
  writeJsonFile(NAVIGATION_MENUS_FILE, finalItems);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Reordered Navigation Menus',
    target: 'Navigation Bar',
    summary: 'Updated menu ordering and hierarchy.',
    publishingStatus: 'published',
  });

  res.json({ success: true, items: finalItems });
});

// BULK TYPOGRAPHY UPDATE (Font family, size, weight ONLY — no color mutation permitted)
app.put('/api/navigation-menus/typography', (req, res) => {
  const { scope, font_family, font_size, font_weight } = req.body as {
    scope?: 'all' | 'main' | 'submenu';
    font_family?: NavFontFamily;
    font_size?: NavFontSize;
    font_weight?: NavFontWeight;
  };

  const raw = readJsonFile<NavigationMenuItem[]>(NAVIGATION_MENUS_FILE, DEFAULT_NAVIGATION_MENUS);
  const currentItems = normalizeAndSortNavigationMenus(raw);
  const nowISO = new Date().toISOString();

  const updated = currentItems.map((item) => {
    const matchesScope =
      scope === 'all' ||
      !scope ||
      (scope === 'main' && item.parent_id === null) ||
      (scope === 'submenu' && item.parent_id !== null);

    if (!matchesScope) return item;

    return {
      ...item,
      font_family: font_family && ALLOWED_FONTS.includes(font_family) ? font_family : item.font_family,
      font_size: font_size && ALLOWED_FONT_SIZES.includes(font_size) ? font_size : item.font_size,
      font_weight:
        font_weight && ALLOWED_FONT_WEIGHTS.includes(font_weight) ? font_weight : item.font_weight,
      updated_at: nowISO,
    };
  });

  const finalItems = normalizeAndSortNavigationMenus(updated);
  writeJsonFile(NAVIGATION_MENUS_FILE, finalItems);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Updated Navigation Typography',
    target: `Navigation (${scope || 'all'})`,
    summary: `Applied typography settings (${font_family || 'unchanged'}, ${font_size || 'unchanged'}, ${font_weight || 'unchanged'}).`,
    publishingStatus: 'published',
  });

  res.json({ success: true, items: finalItems });
});

// UPDATE single menu or submenu
app.put('/api/navigation-menus/:id', (req, res) => {
  const { id } = req.params;
  const body = req.body as Partial<NavigationMenuItem>;

  const raw = readJsonFile<NavigationMenuItem[]>(NAVIGATION_MENUS_FILE, DEFAULT_NAVIGATION_MENUS);
  const currentItems = normalizeAndSortNavigationMenus(raw);
  const existing = currentItems.find((i) => i.id === id);

  if (!existing) {
    return res.status(404).json({ error: 'Menu tidak ditemukan.' });
  }

  const nextTitle = body.title !== undefined ? String(body.title).trim() : existing.title;
  if (!nextTitle) {
    return res.status(400).json({ error: 'Nama / judul menu tidak boleh kosong.' });
  }
  if (nextTitle.length > 80) {
    return res.status(400).json({ error: 'Nama menu maksimal 80 karakter.' });
  }

  const nextParentId =
    body.parent_id !== undefined ? (body.parent_id ? String(body.parent_id).trim() : null) : existing.parent_id;

  if (nextParentId === id) {
    return res.status(400).json({ error: 'Menu tidak dapat menjadi induk bagi dirinya sendiri.' });
  }

  if (nextParentId !== null) {
    const hasChildren = currentItems.some((c) => c.parent_id === id);
    if (hasChildren) {
      return res.status(400).json({
        error:
          'Menu utama yang memiliki submenu tidak dapat diubah menjadi submenu. Pindahkan atau hapus submenunya terlebih dahulu.',
      });
    }
    const targetParent = currentItems.find((p) => p.id === nextParentId);
    if (!targetParent) {
      return res.status(400).json({ error: 'Menu utama induk tidak ditemukan.' });
    }
    if (targetParent.parent_id !== null) {
      return res.status(400).json({ error: 'Submenu hanya dapat ditempatkan di bawah Menu Utama.' });
    }
  }

  const nextDestType: MenuDestinationType =
    body.destination_type && ALLOWED_DESTINATIONS.includes(body.destination_type)
      ? body.destination_type
      : existing.destination_type;

  const nextPageId =
    nextDestType === 'internal_page'
      ? body.page_id !== undefined
        ? String(body.page_id || '')
        : existing.page_id
      : null;

  const nextCustomUrl =
    nextDestType === 'custom_url'
      ? body.custom_url !== undefined
        ? String(body.custom_url || '').trim().slice(0, 500)
        : existing.custom_url
      : null;

  if (nextDestType === 'internal_page' && !nextPageId) {
    return res.status(400).json({ error: 'Pilih halaman internal tujuan untuk menu ini.' });
  }
  if (nextDestType === 'custom_url' && !nextCustomUrl) {
    return res.status(400).json({ error: 'Masukkan alamat Custom Link / URL tujuan.' });
  }

  // Handle sibling ordering cleanly if parent_id or menu_order changed
  const otherSiblingsInTarget = currentItems
    .filter((i) => i.id !== id && i.parent_id === nextParentId)
    .sort((a, b) => a.menu_order - b.menu_order);

  let desiredOrder =
    body.menu_order !== undefined && Number.isFinite(Number(body.menu_order))
      ? Math.max(1, Math.min(Number(body.menu_order), otherSiblingsInTarget.length + 1))
      : nextParentId !== existing.parent_id
        ? otherSiblingsInTarget.length + 1
        : existing.menu_order;

  desiredOrder = Math.max(1, Math.min(desiredOrder, otherSiblingsInTarget.length + 1));

  const nowISO = new Date().toISOString();
  const updatedTarget: NavigationMenuItem = {
    ...existing,
    title: nextTitle,
    parent_id: nextParentId,
    destination_type: nextDestType,
    page_id: nextPageId,
    custom_url: nextCustomUrl,
    open_in_new_tab:
      nextDestType === 'custom_url'
        ? body.open_in_new_tab !== undefined
          ? Boolean(body.open_in_new_tab)
          : existing.open_in_new_tab
        : false,
    menu_order: desiredOrder,
    font_family:
      body.font_family && ALLOWED_FONTS.includes(body.font_family)
        ? body.font_family
        : existing.font_family,
    font_size:
      body.font_size && ALLOWED_FONT_SIZES.includes(body.font_size)
        ? body.font_size
        : existing.font_size,
    font_weight:
      body.font_weight && ALLOWED_FONT_WEIGHTS.includes(body.font_weight)
        ? body.font_weight
        : existing.font_weight,
    is_active: body.is_active !== undefined ? Boolean(body.is_active) : existing.is_active,
    updated_at: nowISO,
  };

  // Splice updatedTarget into its target sibling list at desiredOrder - 1
  const reorderedTargetGroup = [...otherSiblingsInTarget];
  reorderedTargetGroup.splice(desiredOrder - 1, 0, updatedTarget);
  const reindexedTargetMap = new Map(
    reorderedTargetGroup.map((item, idx) => [item.id, { ...item, menu_order: idx + 1 }])
  );

  const mergedAll = currentItems.map((item) => {
    if (reindexedTargetMap.has(item.id)) {
      return reindexedTargetMap.get(item.id)!;
    }
    return item;
  });

  const finalItems = normalizeAndSortNavigationMenus(mergedAll);
  writeJsonFile(NAVIGATION_MENUS_FILE, finalItems);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Updated Navigation Menu',
    target: updatedTarget.title,
    summary: `Updated menu "${updatedTarget.title}" (${updatedTarget.is_active ? 'Active' : 'Inactive'}).`,
    publishingStatus: 'published',
  });

  const savedItem = finalItems.find((i) => i.id === id) || updatedTarget;
  res.json({ success: true, item: savedItem, items: finalItems });
});

// DELETE menu or submenu (cascades to child submenus if deleting a parent menu)
app.delete('/api/navigation-menus/:id', (req, res) => {
  const { id } = req.params;
  const raw = readJsonFile<NavigationMenuItem[]>(NAVIGATION_MENUS_FILE, DEFAULT_NAVIGATION_MENUS);
  const currentItems = normalizeAndSortNavigationMenus(raw);
  const target = currentItems.find((i) => i.id === id);

  if (!target) {
    return res.status(404).json({ error: 'Menu tidak ditemukan.' });
  }

  const deletedIds = currentItems
    .filter((i) => i.id === id || i.parent_id === id)
    .map((i) => i.id);

  const remaining = currentItems.filter((i) => i.id !== id && i.parent_id !== id);
  const finalItems = normalizeAndSortNavigationMenus(remaining);
  writeJsonFile(NAVIGATION_MENUS_FILE, finalItems);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Deleted Navigation Menu',
    target: target.title,
    summary: `Deleted menu "${target.title}"${deletedIds.length > 1 ? ` and ${deletedIds.length - 1} submenu(s)` : ''}.`,
    publishingStatus: 'published',
  });

  res.json({ success: true, deletedIds, items: finalItems });
});

// UPDATE top-right Header CTA button settings (Give Peace a Chance / unified Contact button)
app.put('/api/header-cta', authMiddleware, (req, res) => {
  const body = (req.body || {}) as {
    partnerButtonText?: string;
    partnerButtonTarget?: string;
    partnerButtonDestinationType?: 'internal_page' | 'custom_url';
    partnerButtonCustomUrl?: string;
    partnerButtonOpenInNewTab?: boolean;
    showPartnerButton?: boolean;
  };

  const buttonText = String(body.partnerButtonText ?? 'Give Peace a Chance')
    .trim()
    .slice(0, 60);
  if (!buttonText) {
    return res.status(400).json({ error: 'Teks tombol pojok atas wajib diisi.' });
  }

  const destType: 'internal_page' | 'custom_url' =
    body.partnerButtonDestinationType === 'custom_url' ? 'custom_url' : 'internal_page';

  const customUrl = String(body.partnerButtonCustomUrl || '').trim().slice(0, 500);
  if (destType === 'custom_url' && !customUrl) {
    return res.status(400).json({ error: 'Masukkan alamat Custom Link / URL untuk tombol pojok atas.' });
  }

  const targetPage =
    String(body.partnerButtonTarget || 'give-peace-a-chance')
      .trim()
      .slice(0, 120) || 'give-peace-a-chance';

  const showPartnerButton =
    body.showPartnerButton !== undefined ? Boolean(body.showPartnerButton) : true;
  const openInNewTab =
    destType === 'custom_url' ? Boolean(body.partnerButtonOpenInNewTab) : false;

  const updateHomepageHeaderCta = (filePath: string) => {
    const hp = normalizeHomepageContent(readJsonFile<HomepageContent>(filePath, DEFAULT_HOMEPAGE_CONTENT));
    hp.headerConfig = {
      ...DEFAULT_HOMEPAGE_CONTENT.headerConfig,
      ...(hp.headerConfig || {}),
      partnerButtonText: buttonText,
      partnerButtonTarget: targetPage,
      partnerButtonDestinationType: destType,
      partnerButtonCustomUrl: destType === 'custom_url' ? customUrl : '',
      partnerButtonOpenInNewTab: openInNewTab,
      showPartnerButton,
    };
    hp.meta = {
      ...hp.meta,
      lastUpdated: new Date().toISOString(),
    };
    writeJsonFile(filePath, hp);
    return hp.headerConfig;
  };

  const updatedHeaderConfig = updateHomepageHeaderCta(HOMEPAGE_FILE);
  if (storageEngine.hasKey(DRAFT_HOMEPAGE_FILE)) {
    updateHomepageHeaderCta(DRAFT_HOMEPAGE_FILE);
  }

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Updated Header Top-Right CTA Button',
    target: buttonText,
    summary: `Updated top-right header CTA button "${buttonText}" (${destType === 'custom_url' ? customUrl : targetPage}, ${showPartnerButton ? 'visible' : 'hidden'}).`,
    publishingStatus: 'published',
  });

  res.json({ success: true, headerConfig: updatedHeaderConfig });
});

// Legacy navigation compatibility
app.get('/api/navigation', (req, res) => {
  const homepage = readJsonFile<HomepageContent>(HOMEPAGE_FILE, DEFAULT_HOMEPAGE_CONTENT);
  res.json(homepage.navigation || DEFAULT_HOMEPAGE_CONTENT.navigation);
});

app.put('/api/navigation', authMiddleware, (req, res) => {
  const navItems: NavItemConfig[] = req.body;
  if (!Array.isArray(navItems)) {
    return res.status(400).json({ error: 'Invalid navigation payload.' });
  }

  const draftHomepage = readJsonFile<HomepageContent>(DRAFT_HOMEPAGE_FILE, DEFAULT_HOMEPAGE_CONTENT);
  draftHomepage.navigation = navItems;
  writeJsonFile(DRAFT_HOMEPAGE_FILE, draftHomepage);

  res.json({ success: true, message: 'Navigation updated in draft.', navigation: navItems });
});

// ------------------------------------------
// WEBSITE IDENTITY MANAGEMENT (SINGLE GLOBAL LOGO & MULTI-SIZE FAVICON)
// ------------------------------------------
const MAX_LOGO_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_FAVICON_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

function normalizeWebsiteIdentity(raw: Partial<WebsiteIdentityRecord> | null | undefined): WebsiteIdentityRecord {
  const src = raw || DEFAULT_WEBSITE_IDENTITY;
  return {
    id: 'global',
    site_name:
      String(src.site_name || DEFAULT_WEBSITE_IDENTITY.site_name).trim().slice(0, 140) ||
      DEFAULT_WEBSITE_IDENTITY.site_name,
    logo_url:
      src.logo_url !== undefined
        ? String(src.logo_url).trim().slice(0, 1000)
        : DEFAULT_WEBSITE_IDENTITY.logo_url,
    logo_original_name:
      src.logo_original_name !== undefined
        ? String(src.logo_original_name).trim().slice(0, 240)
        : DEFAULT_WEBSITE_IDENTITY.logo_original_name,
    logo_file_size: Math.max(0, Math.round(Number(src.logo_file_size) || 0)),
    logo_original_size: Math.max(0, Math.round(Number(src.logo_original_size) || 0)),
    logo_width: Math.max(0, Math.round(Number(src.logo_width) || 0)),
    logo_height: Math.max(0, Math.round(Number(src.logo_height) || 0)),
    logo_mime_type:
      src.logo_mime_type !== undefined
        ? String(src.logo_mime_type).trim().slice(0, 80)
        : DEFAULT_WEBSITE_IDENTITY.logo_mime_type,
    favicon_url:
      String(src.favicon_url || DEFAULT_WEBSITE_IDENTITY.favicon_url).trim().slice(0, 1000) ||
      DEFAULT_WEBSITE_IDENTITY.favicon_url,
    favicon_16_url:
      String(src.favicon_16_url || src.favicon_url || DEFAULT_WEBSITE_IDENTITY.favicon_16_url)
        .trim()
        .slice(0, 1000) || DEFAULT_WEBSITE_IDENTITY.favicon_16_url,
    favicon_32_url:
      String(src.favicon_32_url || src.favicon_url || DEFAULT_WEBSITE_IDENTITY.favicon_32_url)
        .trim()
        .slice(0, 1000) || DEFAULT_WEBSITE_IDENTITY.favicon_32_url,
    apple_touch_icon_url:
      String(
        src.apple_touch_icon_url || src.favicon_url || DEFAULT_WEBSITE_IDENTITY.apple_touch_icon_url
      )
        .trim()
        .slice(0, 1000) || DEFAULT_WEBSITE_IDENTITY.apple_touch_icon_url,
    shortcut_icon_192_url:
      String(
        src.shortcut_icon_192_url ||
          src.favicon_url ||
          DEFAULT_WEBSITE_IDENTITY.shortcut_icon_192_url
      )
        .trim()
        .slice(0, 1000) || DEFAULT_WEBSITE_IDENTITY.shortcut_icon_192_url,
    favicon_original_name:
      String(src.favicon_original_name || DEFAULT_WEBSITE_IDENTITY.favicon_original_name)
        .trim()
        .slice(0, 240) || DEFAULT_WEBSITE_IDENTITY.favicon_original_name,
    favicon_file_size: Math.max(0, Math.round(Number(src.favicon_file_size) || 0)),
    favicon_original_size: Math.max(0, Math.round(Number(src.favicon_original_size) || 0)),
    favicon_mime_type:
      String(src.favicon_mime_type || DEFAULT_WEBSITE_IDENTITY.favicon_mime_type)
        .trim()
        .slice(0, 80) || DEFAULT_WEBSITE_IDENTITY.favicon_mime_type,
    updated_at: src.updated_at || new Date().toISOString(),
  };
}

function sanitizeAndMinifySvg(rawSvgBuffer: Buffer): {
  cleanSvgBuffer: Buffer;
  width: number;
  height: number;
} {
  const rawText = rawSvgBuffer.toString('utf-8');
  if (!/<svg[\s>]/i.test(rawText)) {
    throw new Error('File SVG tidak memiliki elemen root <svg> yang valid.');
  }
  if (/<!ENTITY/i.test(rawText)) {
    throw new Error('File SVG mengandung deklarasi entitas XML yang tidak diizinkan.');
  }

  // Strip scripts, foreignObject, and inline event handlers while keeping vector graphics & alpha intact
  const cleaned = rawText
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(?:href|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();

  let width = 220;
  let height = 56;
  const viewBoxMatch = cleaned.match(/viewBox\s*=\s*["']\s*[-0-9.]+\s+[-0-9.]+\s+([0-9.]+)\s+([0-9.]+)\s*["']/i);
  if (viewBoxMatch) {
    width = Math.max(1, Math.round(Number(viewBoxMatch[1]) || 220));
    height = Math.max(1, Math.round(Number(viewBoxMatch[2]) || 56));
  } else {
    const wMatch = cleaned.match(/\bwidth\s*=\s*["']([0-9.]+)/i);
    const hMatch = cleaned.match(/\bheight\s*=\s*["']([0-9.]+)/i);
    if (wMatch) width = Math.max(1, Math.round(Number(wMatch[1]) || 220));
    if (hMatch) height = Math.max(1, Math.round(Number(hMatch[1]) || 56));
  }

  return {
    cleanSvgBuffer: Buffer.from(cleaned, 'utf-8'),
    width,
    height,
  };
}

function registerBrandingMediaItem(params: {
  name: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  altText: string;
  caption: string;
}) {
  const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  if (mediaList.some((m) => m.url === params.url)) {
    return;
  }
  const newItem: MediaItem = {
    id: 'media-brand-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 5),
    name: params.name,
    url: params.url,
    mimeType: params.mimeType,
    sizeBytes: params.sizeBytes,
    width: params.width,
    height: params.height,
    altText: params.altText,
    caption: params.caption,
    category: 'Organization Branding',
    uploadedAt: new Date().toISOString(),
    usedIn: [],
  };
  mediaList.unshift(newItem);
  writeJsonFile(MEDIA_FILE, mediaList);
}

async function optimizeLogoAsset(
  inputBuffer: Buffer,
  originalFileName: string,
  mimeHint: string,
  registerInLibrary = true
) {
  const ext = path.extname(originalFileName).toLowerCase();
  const cleanMime = String(mimeHint || '').toLowerCase();
  const isSvgCandidate =
    ext === '.svg' ||
    cleanMime === 'image/svg+xml' ||
    /<svg[\s>]/i.test(inputBuffer.subarray(0, 512).toString('utf-8'));

  const baseSlug =
    path
      .basename(originalFileName, ext || '.svg')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 50) || 'wijna-logo';

  if (isSvgCandidate) {
    const { cleanSvgBuffer, width, height } = sanitizeAndMinifySvg(inputBuffer);
    const outName = `logo-${Date.now()}-${baseSlug}.svg`;
    fs.writeFileSync(path.join(UPLOADS_DIR, outName), cleanSvgBuffer);
    const publicUrl = `/uploads/${outName}`;

    if (registerInLibrary) {
      registerBrandingMediaItem({
        name: originalFileName,
        url: publicUrl,
        mimeType: 'image/svg+xml',
        sizeBytes: cleanSvgBuffer.length,
        width,
        height,
        altText: 'WIJNA Website Logo (SVG)',
        caption: 'Optimized SVG Website Logo',
      });
    }

    return {
      logo_url: publicUrl,
      logo_original_name: originalFileName.slice(0, 240),
      logo_file_size: cleanSvgBuffer.length,
      logo_original_size: inputBuffer.length,
      logo_width: width,
      logo_height: height,
      logo_mime_type: 'image/svg+xml',
      format: 'svg',
    };
  }

  const metadata = await sharp(inputBuffer).metadata();
  if (!metadata.format || !['png', 'webp', 'jpeg'].includes(metadata.format)) {
    throw new Error('Format logo tidak didukung. Gunakan SVG, PNG, WEBP, atau JPG/JPEG.');
  }

  let { data: optimizedBuffer, info } = await sharp(inputBuffer)
    .rotate()
    .resize({
      width: 640,
      height: 180,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({
      quality: 86,
      alphaQuality: 96,
      effort: 4,
    })
    .toBuffer({ resolveWithObject: true });

  if (optimizedBuffer.length >= inputBuffer.length && inputBuffer.length > 16 * 1024) {
    const tighter = await sharp(inputBuffer)
      .rotate()
      .resize({
        width: 640,
        height: 180,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({
        quality: 76,
        alphaQuality: 92,
        effort: 5,
      })
      .toBuffer({ resolveWithObject: true });
    if (tighter.data.length < optimizedBuffer.length) {
      optimizedBuffer = tighter.data;
      info = tighter.info;
    }
  }

  const outName = `logo-${Date.now()}-${baseSlug}.webp`;
  fs.writeFileSync(path.join(UPLOADS_DIR, outName), optimizedBuffer);
  const publicUrl = `/uploads/${outName}`;

  if (registerInLibrary) {
    registerBrandingMediaItem({
      name: originalFileName,
      url: publicUrl,
      mimeType: 'image/webp',
      sizeBytes: optimizedBuffer.length,
      width: info.width,
      height: info.height,
      altText: 'WIJNA Website Logo (WebP)',
      caption: 'Optimized WebP Website Logo',
    });
  }

  return {
    logo_url: publicUrl,
    logo_original_name: originalFileName.slice(0, 240),
    logo_file_size: optimizedBuffer.length,
    logo_original_size: inputBuffer.length,
    logo_width: info.width,
    logo_height: info.height,
    logo_mime_type: 'image/webp',
    format: 'webp',
  };
}

function extractEmbeddedPngFromIco(icoBuffer: Buffer): Buffer | null {
  if (icoBuffer.length < 22) return null;
  // Direct PNG magic header
  if (
    icoBuffer[0] === 0x89 &&
    icoBuffer[1] === 0x50 &&
    icoBuffer[2] === 0x4e &&
    icoBuffer[3] === 0x47
  ) {
    return icoBuffer;
  }
  // ICO header: reserved=0, type=1, count>=1
  if (icoBuffer.readUInt16LE(0) !== 0 || icoBuffer.readUInt16LE(2) !== 1) {
    return null;
  }
  const count = icoBuffer.readUInt16LE(4);
  for (let i = 0; i < Math.min(count, 16); i++) {
    const entryOffset = 6 + i * 16;
    if (entryOffset + 16 > icoBuffer.length) break;
    const bytesInRes = icoBuffer.readUInt32LE(entryOffset + 8);
    const imageOffset = icoBuffer.readUInt32LE(entryOffset + 12);
    if (imageOffset + bytesInRes <= icoBuffer.length && bytesInRes > 8) {
      const slice = icoBuffer.subarray(imageOffset, imageOffset + bytesInRes);
      if (slice[0] === 0x89 && slice[1] === 0x50 && slice[2] === 0x4e && slice[3] === 0x47) {
        return slice;
      }
    }
  }
  return null;
}

async function generateMultiSizeFaviconPngs(rasterSource: Buffer, ts: number, baseSlug: string) {
  const transparentBg = { r: 0, g: 0, b: 0, alpha: 0 };
  const sizes = [16, 32, 64, 180, 192] as const;
  const generated: Record<number, { url: string; bytes: number }> = {};

  for (const sz of sizes) {
    const outBuf = await sharp(rasterSource)
      .rotate()
      .resize({
        width: sz,
        height: sz,
        fit: 'contain',
        background: transparentBg,
      })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toBuffer();

    const fileName = `favicon-${ts}-${baseSlug}-${sz}x${sz}.png`;
    fs.writeFileSync(path.join(UPLOADS_DIR, fileName), outBuf);
    generated[sz] = {
      url: `/uploads/${fileName}`,
      bytes: outBuf.length,
    };
  }

  return generated;
}

async function optimizeFaviconAsset(
  inputBuffer: Buffer,
  originalFileName: string,
  mimeHint: string,
  registerInLibrary = true
) {
  const ext = path.extname(originalFileName).toLowerCase();
  const cleanMime = String(mimeHint || '').toLowerCase();
  const ts = Date.now();
  const baseSlug =
    path
      .basename(originalFileName, ext || '.png')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 45) || 'wijna-icon';

  const isSvgCandidate =
    ext === '.svg' ||
    cleanMime === 'image/svg+xml' ||
    /<svg[\s>]/i.test(inputBuffer.subarray(0, 512).toString('utf-8'));

  if (isSvgCandidate) {
    const { cleanSvgBuffer, width, height } = sanitizeAndMinifySvg(inputBuffer);
    const svgFileName = `favicon-${ts}-${baseSlug}.svg`;
    fs.writeFileSync(path.join(UPLOADS_DIR, svgFileName), cleanSvgBuffer);
    const primaryUrl = `/uploads/${svgFileName}`;

    let multiUrls = {
      16: primaryUrl,
      32: primaryUrl,
      180: primaryUrl,
      192: primaryUrl,
    };
    try {
      const generated = await generateMultiSizeFaviconPngs(cleanSvgBuffer, ts, baseSlug);
      multiUrls = {
        16: generated[16].url,
        32: generated[32].url,
        180: generated[180].url,
        192: generated[192].url,
      };
    } catch {
      // Keep clean SVG fallback if custom SVG font/filter cannot be rasterized
    }

    if (registerInLibrary) {
      registerBrandingMediaItem({
        name: originalFileName,
        url: primaryUrl,
        mimeType: 'image/svg+xml',
        sizeBytes: cleanSvgBuffer.length,
        width,
        height,
        altText: 'WIJNA Website Icon / Favicon (SVG)',
        caption: 'Optimized SVG Favicon + Multi-Device Icons',
      });
    }

    return {
      favicon_url: primaryUrl,
      favicon_16_url: multiUrls[16],
      favicon_32_url: multiUrls[32],
      apple_touch_icon_url: multiUrls[180],
      shortcut_icon_192_url: multiUrls[192],
      favicon_original_name: originalFileName.slice(0, 240),
      favicon_file_size: cleanSvgBuffer.length,
      favicon_original_size: inputBuffer.length,
      favicon_mime_type: 'image/svg+xml',
      format: 'svg',
    };
  }

  const isIcoHeader =
    inputBuffer.length >= 6 &&
    inputBuffer.readUInt16LE(0) === 0 &&
    inputBuffer.readUInt16LE(2) === 1 &&
    inputBuffer.readUInt16LE(4) >= 1;

  if (ext === '.ico' || cleanMime === 'image/x-icon' || cleanMime === 'image/vnd.microsoft.icon' || isIcoHeader) {
    const embeddedPng = extractEmbeddedPngFromIco(inputBuffer);
    if (!isIcoHeader && !embeddedPng) {
      throw new Error('File ICO tidak valid atau rusak.');
    }

    const icoFileName = `favicon-${ts}-${baseSlug}.ico`;
    fs.writeFileSync(path.join(UPLOADS_DIR, icoFileName), inputBuffer);
    const icoUrl = `/uploads/${icoFileName}`;

    if (embeddedPng) {
      const generated = await generateMultiSizeFaviconPngs(embeddedPng, ts, baseSlug);
      if (registerInLibrary) {
        registerBrandingMediaItem({
          name: originalFileName,
          url: generated[64].url,
          mimeType: 'image/png',
          sizeBytes: generated[32].bytes,
          width: 64,
          height: 64,
          altText: 'WIJNA Website Icon / Favicon',
          caption: 'Multi-size Favicon generated from ICO',
        });
      }
      return {
        favicon_url: icoUrl,
        favicon_16_url: generated[16].url,
        favicon_32_url: generated[32].url,
        apple_touch_icon_url: generated[180].url,
        shortcut_icon_192_url: generated[192].url,
        favicon_original_name: originalFileName.slice(0, 240),
        favicon_file_size: generated[32].bytes,
        favicon_original_size: inputBuffer.length,
        favicon_mime_type: 'image/x-icon',
        format: 'ico',
      };
    }

    if (registerInLibrary) {
      registerBrandingMediaItem({
        name: originalFileName,
        url: icoUrl,
        mimeType: 'image/x-icon',
        sizeBytes: inputBuffer.length,
        width: 32,
        height: 32,
        altText: 'WIJNA Website Icon / Favicon (ICO)',
        caption: 'Browser Favicon (.ico)',
      });
    }

    return {
      favicon_url: icoUrl,
      favicon_16_url: icoUrl,
      favicon_32_url: icoUrl,
      apple_touch_icon_url: icoUrl,
      shortcut_icon_192_url: icoUrl,
      favicon_original_name: originalFileName.slice(0, 240),
      favicon_file_size: inputBuffer.length,
      favicon_original_size: inputBuffer.length,
      favicon_mime_type: 'image/x-icon',
      format: 'ico',
    };
  }

  // Otherwise validate as PNG (or raster image for PNG icon generation)
  const metadata = await sharp(inputBuffer).metadata();
  if (!metadata.format || !['png', 'webp', 'jpeg'].includes(metadata.format)) {
    throw new Error('Format Website Icon tidak didukung. Gunakan format PNG, ICO, atau SVG.');
  }
  if (
    ext &&
    !['.png', '.ico', '.svg'].includes(ext) &&
    !['image/png', 'image/x-icon', 'image/vnd.microsoft.icon', 'image/svg+xml'].includes(cleanMime)
  ) {
    throw new Error('Format Website Icon harus berupa PNG, ICO, atau SVG.');
  }

  const generated = await generateMultiSizeFaviconPngs(inputBuffer, ts, baseSlug);
  if (registerInLibrary) {
    registerBrandingMediaItem({
      name: originalFileName,
      url: generated[64].url,
      mimeType: 'image/png',
      sizeBytes: generated[64].bytes,
      width: 64,
      height: 64,
      altText: 'WIJNA Website Icon / Favicon (PNG)',
      caption: 'Optimized Multi-Size Website Icon (16px, 32px, 64px, 180px, 192px)',
    });
  }

  return {
    favicon_url: generated[64].url,
    favicon_16_url: generated[16].url,
    favicon_32_url: generated[32].url,
    apple_touch_icon_url: generated[180].url,
    shortcut_icon_192_url: generated[192].url,
    favicon_original_name: originalFileName.slice(0, 240),
    favicon_file_size: generated[32].bytes,
    favicon_original_size: inputBuffer.length,
    favicon_mime_type: 'image/png',
    format: 'png',
  };
}

// GET Active Global Website Identity (Public & Admin)
app.get('/api/website-identity', (req, res) => {
  const raw = readJsonFile<WebsiteIdentityRecord>(WEBSITE_IDENTITY_FILE, DEFAULT_WEBSITE_IDENTITY);
  const identity = normalizeWebsiteIdentity(raw);
  res.json({ identity });
});

// UPLOAD & OPTIMIZE WEBSITE LOGO (Staged for Preview before Save/Publish)
app.post('/api/website-identity/upload-logo', async (req, res) => {
  const { fileName, mimeType, dataBase64 } = req.body as {
    fileName?: string;
    mimeType?: string;
    dataBase64?: string;
  };

  if (!fileName || !dataBase64) {
    return res.status(400).json({ error: 'Nama file dan data logo wajib disertakan.' });
  }

  const ext = path.extname(String(fileName)).toLowerCase();
  const cleanMime = String(mimeType || '').toLowerCase();
  const allowedExts = ['.svg', '.png', '.webp', '.jpg', '.jpeg'];
  const allowedMimes = ['image/svg+xml', 'image/png', 'image/webp', 'image/jpeg', 'image/jpg'];

  if (!allowedExts.includes(ext) && !allowedMimes.includes(cleanMime)) {
    return res.status(400).json({
      error: 'Format logo tidak didukung. Gunakan format SVG (disarankan), PNG, WEBP, atau JPG/JPEG.',
    });
  }

  try {
    const base64Clean = String(dataBase64).replace(/^data:[a-zA-Z0-9/+.-]+;base64,/, '');
    const inputBuffer = Buffer.from(base64Clean, 'base64');

    if (inputBuffer.length === 0) {
      return res.status(400).json({ error: 'File logo kosong atau tidak valid.' });
    }
    if (inputBuffer.length > MAX_LOGO_UPLOAD_BYTES) {
      return res.status(400).json({
        error: 'Ukuran file logo melebihi batas maksimal 10 MB.',
      });
    }

    const optimized = await optimizeLogoAsset(inputBuffer, String(fileName), cleanMime, true);

    const actor = getActorFromRequest(req);
    appendAuditLog({
      actorName: actor.name,
      actorRole: actor.role,
      action: 'Uploaded & Optimized Website Logo',
      target: optimized.logo_original_name,
      summary: `Optimized logo "${fileName}" (${optimized.logo_original_size} B → ${optimized.logo_file_size} B, ${optimized.format.toUpperCase()}).`,
      publishingStatus: 'draft',
    });

    return res.status(201).json({ success: true, logo: optimized });
  } catch (err: any) {
    console.error('Website logo optimization error:', err);
    return res.status(400).json({
      error: err?.message || 'Gagal memproses dan mengoptimalkan file logo.',
    });
  }
});

// UPLOAD & OPTIMIZE WEBSITE ICON / FAVICON (Generates 16x16, 32x32, 180x180, 192x192)
app.post('/api/website-identity/upload-favicon', async (req, res) => {
  const { fileName, mimeType, dataBase64 } = req.body as {
    fileName?: string;
    mimeType?: string;
    dataBase64?: string;
  };

  if (!fileName || !dataBase64) {
    return res.status(400).json({ error: 'Nama file dan data Website Icon wajib disertakan.' });
  }

  const ext = path.extname(String(fileName)).toLowerCase();
  const cleanMime = String(mimeType || '').toLowerCase();
  const allowedExts = ['.png', '.ico', '.svg'];
  const allowedMimes = [
    'image/png',
    'image/x-icon',
    'image/vnd.microsoft.icon',
    'image/svg+xml',
  ];

  if (!allowedExts.includes(ext) && !allowedMimes.includes(cleanMime)) {
    return res.status(400).json({
      error: 'Format Website Icon tidak didukung. Gunakan format PNG, ICO, atau SVG.',
    });
  }

  try {
    const base64Clean = String(dataBase64).replace(/^data:[a-zA-Z0-9/+.-]+;base64,/, '');
    const inputBuffer = Buffer.from(base64Clean, 'base64');

    if (inputBuffer.length === 0) {
      return res.status(400).json({ error: 'File Website Icon kosong atau tidak valid.' });
    }
    if (inputBuffer.length > MAX_FAVICON_UPLOAD_BYTES) {
      return res.status(400).json({
        error: 'Ukuran file Website Icon melebihi batas maksimal 5 MB.',
      });
    }

    const optimized = await optimizeFaviconAsset(inputBuffer, String(fileName), cleanMime, true);

    const actor = getActorFromRequest(req);
    appendAuditLog({
      actorName: actor.name,
      actorRole: actor.role,
      action: 'Uploaded & Generated Multi-Size Favicon',
      target: optimized.favicon_original_name,
      summary: `Processed favicon "${fileName}" (${optimized.format.toUpperCase()}) with multi-device icon variants.`,
      publishingStatus: 'draft',
    });

    return res.status(201).json({ success: true, favicon: optimized });
  } catch (err: any) {
    console.error('Favicon optimization error:', err);
    return res.status(400).json({
      error: err?.message || 'Gagal memproses dan mengoptimalkan file Website Icon.',
    });
  }
});

// SELECT LOGO OR FAVICON FROM MEDIA LIBRARY (Automatically Optimizes Local/Remote Asset)
app.post('/api/website-identity/select-media', async (req, res) => {
  const { mediaId, target } = req.body as {
    mediaId?: string;
    target?: 'logo' | 'favicon';
  };

  if (!mediaId || (target !== 'logo' && target !== 'favicon')) {
    return res.status(400).json({ error: 'Parameter mediaId dan target (logo/favicon) wajib valid.' });
  }

  const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const found = mediaList.find((m) => m.id === mediaId);
  if (!found) {
    return res.status(404).json({ error: 'Item tidak ditemukan pada Media Library.' });
  }

  try {
    // Fast-path for built-in vector branding files in /public/branding/
    if (found.url.startsWith('/branding/')) {
      const localBrandPath = path.join(PUBLIC_DIR, found.url.replace(/^\/+/, ''));
      if (fs.existsSync(localBrandPath)) {
        const buf = fs.readFileSync(localBrandPath);
        if (target === 'logo') {
          return res.json({
            success: true,
            logo: {
              logo_url: found.url,
              logo_original_name: found.name,
              logo_file_size: buf.length,
              logo_original_size: buf.length,
              logo_width: found.width || 220,
              logo_height: found.height || 56,
              logo_mime_type: found.mimeType || 'image/svg+xml',
              format: 'svg',
            },
          });
        } else {
          const favOptimized = await optimizeFaviconAsset(buf, found.name, found.mimeType, false);
          return res.json({
            success: true,
            favicon: {
              ...favOptimized,
              favicon_url: found.url,
            },
          });
        }
      }
    }

    // Resolve buffer safely from persistent uploads, public assets, or validated external HTTPS URL
    const sourceBuffer = await readLocalOrSafeRemoteMedia(found.url);

    if (!sourceBuffer) {
      return res.status(400).json({
        error: 'File sumber dari Media Library tidak dapat dibaca untuk dioptimalkan.',
      });
    }

    if (target === 'logo') {
      // If already an optimized logo in /uploads/logo-*, reuse directly without duplicating
      if (found.url.startsWith('/uploads/logo-')) {
        return res.json({
          success: true,
          logo: {
            logo_url: found.url,
            logo_original_name: found.name,
            logo_file_size: sourceBuffer.length,
            logo_original_size: sourceBuffer.length,
            logo_width: found.width || 220,
            logo_height: found.height || 56,
            logo_mime_type: found.mimeType || 'image/webp',
            format: found.url.endsWith('.svg') ? 'svg' : 'webp',
          },
        });
      }
      const optimizedLogo = await optimizeLogoAsset(sourceBuffer, found.name, found.mimeType, false);
      return res.json({ success: true, logo: optimizedLogo });
    } else {
      const ext = path.extname(found.name).toLowerCase();
      const mime = String(found.mimeType || '').toLowerCase();
      if (
        !['.png', '.ico', '.svg'].includes(ext) &&
        !['image/png', 'image/x-icon', 'image/vnd.microsoft.icon', 'image/svg+xml'].includes(mime)
      ) {
        return res.status(400).json({
          error: 'Untuk Website Icon / Favicon, pilih aset berformat PNG, ICO, atau SVG dari Media Library.',
        });
      }
      const optimizedFavicon = await optimizeFaviconAsset(
        sourceBuffer,
        found.name,
        found.mimeType,
        false
      );
      return res.json({ success: true, favicon: optimizedFavicon });
    }
  } catch (err: any) {
    return res.status(400).json({
      error: err?.message || 'Gagal menyiapkan aset dari Media Library.',
    });
  }
});

// SAVE & PUBLISH GLOBAL WEBSITE IDENTITY (Single Active Configuration)
app.put('/api/website-identity', (req, res) => {
  const body = req.body as Partial<WebsiteIdentityRecord>;
  const existing = normalizeWebsiteIdentity(
    readJsonFile<WebsiteIdentityRecord>(WEBSITE_IDENTITY_FILE, DEFAULT_WEBSITE_IDENTITY)
  );

  // Strict Design-Lock Guard: ignore any unauthorized styling keys and enforce singleton id='global'
  const nextLogoUrl =
    body.logo_url !== undefined ? String(body.logo_url).trim().slice(0, 1000) : existing.logo_url;
  const nextFaviconUrl =
    body.favicon_url !== undefined && String(body.favicon_url).trim()
      ? String(body.favicon_url).trim().slice(0, 1000)
      : existing.favicon_url;

  const updatedIdentity: WebsiteIdentityRecord = normalizeWebsiteIdentity({
    id: 'global',
    site_name: existing.site_name,
    logo_url: nextLogoUrl,
    logo_original_name:
      nextLogoUrl === ''
        ? ''
        : body.logo_original_name !== undefined
          ? String(body.logo_original_name).trim().slice(0, 240)
          : existing.logo_original_name,
    logo_file_size:
      nextLogoUrl === ''
        ? 0
        : body.logo_file_size !== undefined
          ? Number(body.logo_file_size)
          : existing.logo_file_size,
    logo_original_size:
      nextLogoUrl === ''
        ? 0
        : body.logo_original_size !== undefined
          ? Number(body.logo_original_size)
          : existing.logo_original_size,
    logo_width:
      nextLogoUrl === ''
        ? 0
        : body.logo_width !== undefined
          ? Number(body.logo_width)
          : existing.logo_width,
    logo_height:
      nextLogoUrl === ''
        ? 0
        : body.logo_height !== undefined
          ? Number(body.logo_height)
          : existing.logo_height,
    logo_mime_type:
      nextLogoUrl === ''
        ? ''
        : body.logo_mime_type !== undefined
          ? String(body.logo_mime_type).trim().slice(0, 80)
          : existing.logo_mime_type,
    favicon_url: nextFaviconUrl,
    favicon_16_url:
      body.favicon_16_url !== undefined && String(body.favicon_16_url).trim()
        ? String(body.favicon_16_url).trim().slice(0, 1000)
        : nextFaviconUrl,
    favicon_32_url:
      body.favicon_32_url !== undefined && String(body.favicon_32_url).trim()
        ? String(body.favicon_32_url).trim().slice(0, 1000)
        : nextFaviconUrl,
    apple_touch_icon_url:
      body.apple_touch_icon_url !== undefined && String(body.apple_touch_icon_url).trim()
        ? String(body.apple_touch_icon_url).trim().slice(0, 1000)
        : nextFaviconUrl,
    shortcut_icon_192_url:
      body.shortcut_icon_192_url !== undefined && String(body.shortcut_icon_192_url).trim()
        ? String(body.shortcut_icon_192_url).trim().slice(0, 1000)
        : nextFaviconUrl,
    favicon_original_name:
      body.favicon_original_name !== undefined && String(body.favicon_original_name).trim()
        ? String(body.favicon_original_name).trim().slice(0, 240)
        : existing.favicon_original_name,
    favicon_file_size:
      body.favicon_file_size !== undefined
        ? Number(body.favicon_file_size)
        : existing.favicon_file_size,
    favicon_original_size:
      body.favicon_original_size !== undefined
        ? Number(body.favicon_original_size)
        : existing.favicon_original_size,
    favicon_mime_type:
      body.favicon_mime_type !== undefined && String(body.favicon_mime_type).trim()
        ? String(body.favicon_mime_type).trim().slice(0, 80)
        : existing.favicon_mime_type,
    updated_at: new Date().toISOString(),
  });

  writeJsonFile(WEBSITE_IDENTITY_FILE, updatedIdentity);

  // Keep published & draft homepage headerConfig.logoUrl synchronized
  for (const hpFile of [HOMEPAGE_FILE, DRAFT_HOMEPAGE_FILE]) {
    if (storageEngine.hasKey(hpFile)) {
      const hp = normalizeHomepageContent(
        readJsonFile<HomepageContent>(hpFile, DEFAULT_HOMEPAGE_CONTENT)
      );
      hp.headerConfig = {
        ...hp.headerConfig,
        logoUrl: updatedIdentity.logo_url,
      };
      writeJsonFile(hpFile, hp);
    }
  }

  // Update usedIn tracking in Media Library
  const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const syncedMedia = mediaList.map((m) => {
    const filteredUsedIn = (m.usedIn || []).filter((u) => u.type !== 'identity');
    if (updatedIdentity.logo_url && m.url === updatedIdentity.logo_url) {
      filteredUsedIn.push({ type: 'identity', title: 'Website Identity Logo', id: 'global' });
    }
    if (updatedIdentity.favicon_url && m.url === updatedIdentity.favicon_url) {
      filteredUsedIn.push({ type: 'identity', title: 'Website Favicon', id: 'global' });
    }
    return { ...m, usedIn: filteredUsedIn };
  });
  writeJsonFile(MEDIA_FILE, syncedMedia);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Published Website Identity',
    target: 'Website Identity (Global)',
    summary: `Published Website Logo (${updatedIdentity.logo_original_name || 'Default Emblem'}) and Favicon (${updatedIdentity.favicon_original_name}).`,
    publishingStatus: 'published',
  });

  res.json({ success: true, identity: updatedIdentity });
});

// ------------------------------------------
// HERO SECTION MANAGEMENT (CONTENT EDITABLE, DESIGN LOCKED + WEBP OPTIMIZATION)
// ------------------------------------------
const ALLOWED_HERO_FOCAL_PRESETS = new Set([
  'top-left',
  'top-center',
  'top-right',
  'center-left',
  'center',
  'center-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
]);
const ALLOWED_HERO_CTA_DESTS: HeroCtaDestinationType[] = ['internal_page', 'custom_url'];
const MAX_HERO_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

function sanitizeFocalPositionServer(rawFocal: unknown): string {
  const raw = String(rawFocal || 'center').trim().toLowerCase();
  if (ALLOWED_HERO_FOCAL_PRESETS.has(raw)) {
    return raw;
  }
  if (raw.startsWith('custom:')) {
    const parts = raw.replace('custom:', '').split(',');
    const rx = Math.round(Math.max(0, Math.min(100, Number(parts[0]) || 50)) / 5) * 5;
    const ry = Math.round(Math.max(0, Math.min(100, Number(parts[1]) || 50)) / 5) * 5;
    return `custom:${rx},${ry}`;
  }
  return 'center';
}

function sanitizeHeroCtaButtonsServer(
  rawButtons: unknown,
  heroId: string
): HeroCtaButtonRecord[] {
  if (!Array.isArray(rawButtons)) {
    return [];
  }
  return rawButtons
    .slice(0, 4)
    .map((rawBtn: any, idx: number) => {
      const destType: HeroCtaDestinationType = ALLOWED_HERO_CTA_DESTS.includes(rawBtn?.destination_type)
        ? rawBtn.destination_type
        : 'internal_page';
      const cleanId =
        rawBtn?.id && String(rawBtn.id).trim()
          ? String(rawBtn.id).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128)
          : `${heroId}-cta-${idx + 1}`;
      return {
        id: cleanId,
        hero_id: heroId,
        button_text: String(rawBtn?.button_text || 'Learn More').trim().slice(0, 60) || 'Learn More',
        destination_type: destType,
        page_id:
          destType === 'internal_page'
            ? String(rawBtn?.page_id || 'home').trim().slice(0, 160) || 'home'
            : null,
        custom_url:
          destType === 'custom_url'
            ? String(rawBtn?.custom_url || '').trim().slice(0, 500)
            : null,
        open_in_new_tab: destType === 'custom_url' ? Boolean(rawBtn?.open_in_new_tab) : false,
        display_order: Number.isFinite(Number(rawBtn?.display_order))
          ? Number(rawBtn.display_order)
          : idx + 1,
        is_active: rawBtn?.is_active !== undefined ? Boolean(rawBtn.is_active) : true,
      };
    })
    .sort((a, b) => a.display_order - b.display_order)
    .map((btn, idx) => ({ ...btn, display_order: idx + 1 }));
}

function normalizeAndSortHeroSections(rawItems: HeroSectionRecord[]): HeroSectionRecord[] {
  const source = Array.isArray(rawItems) && rawItems.length > 0 ? rawItems : DEFAULT_HERO_SECTIONS;
  const sorted = [...source].sort(
    (a, b) => (Number(a.display_order) || 999) - (Number(b.display_order) || 999)
  );

  return sorted.map((item, idx) => {
    const cleanId =
      String(item.id || `hero-slide-${idx + 1}`)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 128) || `hero-slide-${idx + 1}`;
    const nowISO = new Date().toISOString();
    return {
      id: cleanId,
      slide_number: String(idx + 1).padStart(2, '0'),
      title: String(item.title || 'Walking Together for Peace and Resilience').trim().slice(0, 180),
      description: String(
        item.description ||
          'Wahana Wijnamurti Indonesia works alongside communities and partners across Indonesia.'
      )
        .trim()
        .slice(0, 600),
      image_url: String(item.image_url || DEFAULT_HERO_SECTIONS[0].image_url).trim().slice(0, 1000),
      image_alt: String(item.image_alt || item.title || 'WIJNA Hero Image').trim().slice(0, 240),
      image_original_name: String(item.image_original_name || 'hero-image.webp').trim().slice(0, 240),
      image_size_original: Math.max(0, Math.round(Number(item.image_size_original) || 0)),
      image_size_optimized: Math.max(0, Math.round(Number(item.image_size_optimized) || 0)),
      image_width: Math.max(0, Math.round(Number(item.image_width) || 1920)),
      image_height: Math.max(0, Math.round(Number(item.image_height) || 1280)),
      image_focal_position: sanitizeFocalPositionServer(item.image_focal_position),
      display_order: idx + 1,
      is_active: item.is_active !== undefined ? Boolean(item.is_active) : true,
      cta_buttons: sanitizeHeroCtaButtonsServer(item.cta_buttons, cleanId),
      created_at: item.created_at || nowISO,
      updated_at: item.updated_at || nowISO,
    };
  });
}

// READ all Hero Sections (Public & Admin)
app.get('/api/hero-sections', (req, res) => {
  const raw = readJsonFile<HeroSectionRecord[]>(HERO_SECTIONS_FILE, DEFAULT_HERO_SECTIONS);
  const items = normalizeAndSortHeroSections(raw);
  res.json({ items });
});

// UPLOAD & AUTOMATICALLY OPTIMIZE HERO IMAGE TO WEBP
app.post('/api/hero-sections/upload-image', async (req, res) => {
  const { fileName, mimeType, dataBase64 } = req.body as {
    fileName?: string;
    mimeType?: string;
    dataBase64?: string;
  };

  if (!fileName || !dataBase64) {
    return res.status(400).json({ error: 'Nama file dan data gambar wajib disertakan.' });
  }

  const ext = path.extname(String(fileName)).toLowerCase();
  const cleanMime = String(mimeType || '').toLowerCase();
  const validExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
  const validMime = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(cleanMime);

  if (!validExt && !validMime) {
    return res.status(400).json({
      error: 'Format gambar tidak didukung. Gunakan format JPG/JPEG, PNG, atau WEBP.',
    });
  }

  try {
    const base64Clean = String(dataBase64).replace(/^data:[a-zA-Z0-9/+.-]+;base64,/, '');
    const inputBuffer = Buffer.from(base64Clean, 'base64');

    if (inputBuffer.length === 0) {
      return res.status(400).json({ error: 'File gambar kosong atau tidak valid.' });
    }
    if (inputBuffer.length > MAX_HERO_UPLOAD_BYTES) {
      return res.status(400).json({
        error: 'Ukuran file asli melebihi batas maksimal 15 MB. Silakan pilih file yang lebih kecil.',
      });
    }

    const metadata = await sharp(inputBuffer).metadata();
    if (!metadata.format || !['jpeg', 'png', 'webp'].includes(metadata.format)) {
      return res.status(400).json({
        error: 'File bukan gambar JPG/JPEG, PNG, atau WEBP yang valid.',
      });
    }

    // Optimize for fast web delivery: auto-orient, cap max Hero dimensions at 1920x1280 without enlarging, encode as WebP
    let { data: optimizedBuffer, info } = await sharp(inputBuffer)
      .rotate()
      .resize({
        width: 1920,
        height: 1280,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 80, effort: 4 })
      .toBuffer({ resolveWithObject: true });

    // Ensure WebP compression achieves compact size even if input was already tightly compressed
    if (optimizedBuffer.length >= inputBuffer.length && inputBuffer.length > 25 * 1024) {
      const tighter = await sharp(inputBuffer)
        .rotate()
        .resize({
          width: 1920,
          height: 1280,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 68, effort: 5 })
        .toBuffer({ resolveWithObject: true });
      if (tighter.data.length < optimizedBuffer.length) {
        optimizedBuffer = tighter.data;
        info = tighter.info;
      }
    }

    const baseSlug = path
      .basename(String(fileName), ext)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 60) || 'wijna-hero';

    const optimizedFileName = `hero-${Date.now()}-${baseSlug}.webp`;
    const outputFilePath = path.join(UPLOADS_DIR, optimizedFileName);
    fs.writeFileSync(outputFilePath, optimizedBuffer);
    const publicUrl = `/uploads/${optimizedFileName}`;

    // Register in Media Library so Hero uploads remain discoverable & reusable
    const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
    const newMedia: MediaItem = {
      id: 'media-' + Date.now().toString(36) + '-' + crypto.randomBytes(2).toString('hex'),
      name: String(fileName).slice(0, 140),
      url: publicUrl,
      mimeType: 'image/webp',
      sizeBytes: optimizedBuffer.length,
      width: info.width,
      height: info.height,
      altText: String(fileName).replace(/\.[^/.]+$/, '').slice(0, 240),
      category: 'Homepage Banners',
      uploadedAt: new Date().toISOString(),
      usedIn: [{ type: 'hero', title: 'Homepage Hero Slider', id: 'hero-slider' }],
    };
    mediaList.unshift(newMedia);
    writeJsonFile(MEDIA_FILE, mediaList);

    const actor = getActorFromRequest(req);
    appendAuditLog({
      actorName: actor.name,
      actorRole: actor.role,
      action: 'Uploaded & Optimized Hero Image',
      target: optimizedFileName,
      summary: `Optimized "${fileName}" (${Math.round(inputBuffer.length / 1024)} KB → ${Math.round(optimizedBuffer.length / 1024)} KB WEBP, ${info.width}×${info.height}px).`,
      publishingStatus: 'draft',
    });

    return res.status(201).json({
      success: true,
      image: {
        image_url: publicUrl,
        image_original_name: String(fileName).slice(0, 240),
        image_size_original: inputBuffer.length,
        image_size_optimized: optimizedBuffer.length,
        image_width: info.width,
        image_height: info.height,
        format: 'webp',
      },
      media: newMedia,
    });
  } catch (err: any) {
    console.error('Hero image optimization error:', err);
    return res.status(400).json({
      error: 'Gagal memvalidasi atau mengoptimalkan gambar. Pastikan file gambar tidak rusak.',
    });
  }
});

// SELECT EXISTING MEDIA LIBRARY IMAGE FOR HERO SLIDER (Optimizes to Hero WebP if needed)
app.post('/api/hero-sections/select-media', async (req, res) => {
  const { mediaId } = req.body as { mediaId?: string };
  if (!mediaId) {
    return res.status(400).json({ error: 'ID item Media Library wajib dipilih.' });
  }

  const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const found = mediaList.find((m) => m.id === mediaId);
  if (!found) {
    return res.status(404).json({ error: 'Gambar tidak ditemukan di Media Library.' });
  }

  try {
    const sourceBuffer = await readLocalOrSafeRemoteMedia(found.url);
    if (!sourceBuffer) {
      // Fallback: return existing URL directly if readable on client
      return res.json({
        success: true,
        image: {
          image_url: found.url,
          image_original_name: found.name,
          image_size_original: found.sizeBytes || 0,
          image_size_optimized: found.sizeBytes || 0,
          image_width: found.width || 1920,
          image_height: found.height || 1080,
          format: found.url.toLowerCase().endsWith('.svg') ? 'svg' : 'webp',
        },
      });
    }

    const meta = await sharp(sourceBuffer).metadata();
    if (meta.format && ['jpeg', 'png', 'webp', 'gif', 'avif', 'tiff'].includes(meta.format)) {
      const { data: optimizedBuffer, info } = await sharp(sourceBuffer)
        .rotate()
        .resize({
          width: 1920,
          height: 1280,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 80, effort: 4 })
        .toBuffer({ resolveWithObject: true });

      const baseSlug = found.name
        .replace(/\.[^/.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 50) || 'wijna-hero';
      const optimizedFileName = `hero-media-${Date.now()}-${baseSlug}.webp`;
      const outputFilePath = path.join(UPLOADS_DIR, optimizedFileName);
      fs.writeFileSync(outputFilePath, optimizedBuffer);

      return res.json({
        success: true,
        image: {
          image_url: `/uploads/${optimizedFileName}`,
          image_original_name: found.name,
          image_size_original: sourceBuffer.length,
          image_size_optimized: optimizedBuffer.length,
          image_width: info.width || 1920,
          image_height: info.height || 1080,
          format: 'webp',
        },
      });
    }

    return res.json({
      success: true,
      image: {
        image_url: found.url,
        image_original_name: found.name,
        image_size_original: sourceBuffer.length,
        image_size_optimized: sourceBuffer.length,
        image_width: found.width || 1920,
        image_height: found.height || 1080,
        format: 'webp',
      },
    });
  } catch (err: any) {
    console.error('Hero media selection error:', err);
    return res.status(400).json({
      error: 'Gagal memuat gambar dari Media Library untuk Hero Slider.',
    });
  }
});

// CREATE new Hero Section slide
app.post('/api/hero-sections', (req, res) => {
  const body = req.body as Partial<HeroSectionRecord>;
  const title = String(body.title || '').trim();
  const description = String(body.description || '').trim();

  if (!title) {
    return res.status(400).json({ error: 'Judul Hero wajib diisi.' });
  }
  if (title.length > 180) {
    return res.status(400).json({ error: 'Judul Hero maksimal 180 karakter.' });
  }
  if (!description) {
    return res.status(400).json({ error: 'Deskripsi Hero wajib diisi.' });
  }
  if (description.length > 600) {
    return res.status(400).json({ error: 'Deskripsi Hero maksimal 600 karakter.' });
  }

  const raw = readJsonFile<HeroSectionRecord[]>(HERO_SECTIONS_FILE, DEFAULT_HERO_SECTIONS);
  const currentItems = normalizeAndSortHeroSections(raw);

  if (currentItems.length >= 12) {
    return res.status(400).json({ error: 'Maksimal 12 slide Hero dapat ditambahkan.' });
  }

  const newId = 'hero-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
  const nowISO = new Date().toISOString();

  const defaultButtons: HeroCtaButtonRecord[] = [
    {
      id: `${newId}-cta-1`,
      hero_id: newId,
      button_text: 'Partner With Us',
      destination_type: 'internal_page',
      page_id: 'give-peace-a-chance',
      custom_url: null,
      open_in_new_tab: false,
      display_order: 1,
      is_active: true,
    },
    {
      id: `${newId}-cta-2`,
      hero_id: newId,
      button_text: 'Explore Our Work',
      destination_type: 'internal_page',
      page_id: 'our-work',
      custom_url: null,
      open_in_new_tab: false,
      display_order: 2,
      is_active: true,
    },
  ];

  const newHero: HeroSectionRecord = {
    id: newId,
    slide_number: String(currentItems.length + 1).padStart(2, '0'),
    title,
    description,
    image_url: String(body.image_url || DEFAULT_HERO_SECTIONS[0].image_url).trim(),
    image_alt: String(body.image_alt || title).trim().slice(0, 240),
    image_original_name: String(body.image_original_name || 'default-hero.webp').trim().slice(0, 240),
    image_size_original: Number(body.image_size_original) || 0,
    image_size_optimized: Number(body.image_size_optimized) || 0,
    image_width: Number(body.image_width) || 1920,
    image_height: Number(body.image_height) || 1280,
    image_focal_position: sanitizeFocalPositionServer(body.image_focal_position),
    display_order: currentItems.length + 1,
    is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
    cta_buttons: Array.isArray(body.cta_buttons)
      ? sanitizeHeroCtaButtonsServer(body.cta_buttons, newId)
      : defaultButtons,
    created_at: nowISO,
    updated_at: nowISO,
  };

  const finalItems = normalizeAndSortHeroSections([...currentItems, newHero]);
  writeJsonFile(HERO_SECTIONS_FILE, finalItems);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Created Hero Section Slide',
    target: newHero.title,
    summary: `Created Hero slide "${newHero.title}".`,
    publishingStatus: 'published',
  });

  const savedItem = finalItems.find((i) => i.id === newId) || newHero;
  res.status(201).json({ success: true, item: savedItem, items: finalItems });
});

// REORDER Hero Section slides
app.put('/api/hero-sections/reorder', (req, res) => {
  const { orderedIds } = req.body as { orderedIds?: string[] };
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
    return res.status(400).json({ error: 'Daftar urutan slide Hero tidak valid.' });
  }

  const raw = readJsonFile<HeroSectionRecord[]>(HERO_SECTIONS_FILE, DEFAULT_HERO_SECTIONS);
  const currentItems = normalizeAndSortHeroSections(raw);
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx + 1]));
  const nowISO = new Date().toISOString();

  const reordered = currentItems.map((item) => ({
    ...item,
    display_order: orderMap.get(item.id) ?? item.display_order + 100,
    updated_at: nowISO,
  }));

  const finalItems = normalizeAndSortHeroSections(reordered);
  writeJsonFile(HERO_SECTIONS_FILE, finalItems);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Reordered Hero Section Slides',
    target: 'Hero Section',
    summary: 'Updated display order of Hero Section slides.',
    publishingStatus: 'published',
  });

  res.json({ success: true, items: finalItems });
});

// UPDATE & PUBLISH Hero Section slide
app.put('/api/hero-sections/:id', (req, res) => {
  const { id } = req.params;
  const body = req.body as Partial<HeroSectionRecord>;

  const raw = readJsonFile<HeroSectionRecord[]>(HERO_SECTIONS_FILE, DEFAULT_HERO_SECTIONS);
  const currentItems = normalizeAndSortHeroSections(raw);
  const existing = currentItems.find((i) => i.id === id);

  if (!existing) {
    return res.status(404).json({ error: 'Konten Hero tidak ditemukan.' });
  }

  const nextTitle = body.title !== undefined ? String(body.title).trim() : existing.title;
  const nextDesc = body.description !== undefined ? String(body.description).trim() : existing.description;
  const nextAlt = body.image_alt !== undefined ? String(body.image_alt).trim() : existing.image_alt;
  const nextImageUrl = body.image_url !== undefined ? String(body.image_url).trim() : existing.image_url;

  if (!nextTitle) {
    return res.status(400).json({ error: 'Judul Hero tidak boleh kosong.' });
  }
  if (nextTitle.length > 180) {
    return res.status(400).json({ error: 'Judul Hero maksimal 180 karakter.' });
  }
  if (!nextDesc) {
    return res.status(400).json({ error: 'Deskripsi Hero tidak boleh kosong.' });
  }
  if (nextDesc.length > 600) {
    return res.status(400).json({ error: 'Deskripsi Hero maksimal 600 karakter.' });
  }
  if (!nextImageUrl) {
    return res.status(400).json({ error: 'Gambar utama Hero wajib tersedia.' });
  }
  if (!nextAlt) {
    return res.status(400).json({ error: 'Alt text gambar wajib diisi untuk aksesibilitas website.' });
  }

  const nextCtas =
    body.cta_buttons !== undefined
      ? sanitizeHeroCtaButtonsServer(body.cta_buttons, id)
      : existing.cta_buttons;

  for (const btn of nextCtas) {
    if (btn.is_active) {
      if (!btn.button_text.trim()) {
        return res.status(400).json({ error: 'Teks tombol CTA aktif tidak boleh kosong.' });
      }
      if (btn.destination_type === 'internal_page' && !btn.page_id) {
        return res.status(400).json({
          error: `Pilih halaman internal tujuan untuk tombol "${btn.button_text}".`,
        });
      }
      if (btn.destination_type === 'custom_url' && (!btn.custom_url || !btn.custom_url.trim())) {
        return res.status(400).json({
          error: `Masukkan Custom Link / URL untuk tombol "${btn.button_text}".`,
        });
      }
    }
  }

  const nowISO = new Date().toISOString();
  const updatedTarget: HeroSectionRecord = {
    ...existing,
    title: nextTitle,
    description: nextDesc,
    image_url: nextImageUrl.slice(0, 1000),
    image_alt: nextAlt.slice(0, 240),
    image_original_name:
      body.image_original_name !== undefined
        ? String(body.image_original_name).trim().slice(0, 240)
        : existing.image_original_name,
    image_size_original:
      body.image_size_original !== undefined
        ? Math.max(0, Math.round(Number(body.image_size_original) || 0))
        : existing.image_size_original,
    image_size_optimized:
      body.image_size_optimized !== undefined
        ? Math.max(0, Math.round(Number(body.image_size_optimized) || 0))
        : existing.image_size_optimized,
    image_width:
      body.image_width !== undefined
        ? Math.max(0, Math.round(Number(body.image_width) || 0))
        : existing.image_width,
    image_height:
      body.image_height !== undefined
        ? Math.max(0, Math.round(Number(body.image_height) || 0))
        : existing.image_height,
    image_focal_position:
      body.image_focal_position !== undefined
        ? sanitizeFocalPositionServer(body.image_focal_position)
        : existing.image_focal_position,
    is_active: body.is_active !== undefined ? Boolean(body.is_active) : existing.is_active,
    cta_buttons: nextCtas,
    updated_at: nowISO,
  };

  const merged = currentItems.map((item) => (item.id === id ? updatedTarget : item));
  const finalItems = normalizeAndSortHeroSections(merged);
  writeJsonFile(HERO_SECTIONS_FILE, finalItems);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Published Hero Section Update',
    target: updatedTarget.title,
    summary: `Published Hero "${updatedTarget.title}" (Focal: ${updatedTarget.image_focal_position}, Status: ${updatedTarget.is_active ? 'Active' : 'Inactive'}).`,
    publishingStatus: 'published',
  });

  const savedItem = finalItems.find((i) => i.id === id) || updatedTarget;
  res.json({ success: true, item: savedItem, items: finalItems });
});

// DELETE Hero Section slide
app.delete('/api/hero-sections/:id', (req, res) => {
  const { id } = req.params;
  const raw = readJsonFile<HeroSectionRecord[]>(HERO_SECTIONS_FILE, DEFAULT_HERO_SECTIONS);
  const currentItems = normalizeAndSortHeroSections(raw);
  const target = currentItems.find((i) => i.id === id);

  if (!target) {
    return res.status(404).json({ error: 'Slide Hero tidak ditemukan.' });
  }
  if (currentItems.length <= 1) {
    return res.status(400).json({
      error: 'Minimal harus terdapat 1 slide Hero. Anda dapat menonaktifkan slide ini jika tidak ingin menampilkannya.',
    });
  }

  const remaining = currentItems.filter((i) => i.id !== id);
  const finalItems = normalizeAndSortHeroSections(remaining);
  writeJsonFile(HERO_SECTIONS_FILE, finalItems);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Deleted Hero Section Slide',
    target: target.title,
    summary: `Deleted Hero slide "${target.title}".`,
    publishingStatus: 'published',
  });

  res.json({ success: true, deletedId: id, items: finalItems });
});

// ------------------------------------------
// IMPACT & THEMATIC AREAS MANAGEMENT ("Working with Communities for Sustainable Change")
// ------------------------------------------
const ALLOWED_THEMATIC_DESTS: ThematicDestinationType[] = ['internal_page', 'custom_url', 'none'];
const LOCKED_THEMATIC_OVERLAYS = [
  { overlayClass: 'bg-[#177E8E]/90 group-hover:bg-[#136B79]/85', patternVariant: 2 as const },
  { overlayClass: 'bg-[#C96A16]/90 group-hover:bg-[#B35C10]/85', patternVariant: 3 as const },
  { overlayClass: 'bg-[#23353F]/92 group-hover:bg-[#1B2A32]/86', patternVariant: 4 as const },
];

function normalizeImpactThematicBundle(raw?: Partial<ImpactThematicBundle> | null): ImpactThematicBundle {
  const nowISO = new Date().toISOString();
  const rawSection = raw?.section || DEFAULT_IMPACT_THEMATIC_BUNDLE.section;

  const section = {
    id: 'global',
    section_title:
      String(rawSection.section_title || DEFAULT_IMPACT_THEMATIC_BUNDLE.section.section_title)
        .trim()
        .slice(0, 180) || DEFAULT_IMPACT_THEMATIC_BUNDLE.section.section_title,
    section_subtitle: String(rawSection.section_subtitle ?? '').trim().slice(0, 360),
    is_active:
      rawSection.is_active !== undefined
        ? Boolean(rawSection.is_active)
        : DEFAULT_IMPACT_THEMATIC_BUNDLE.section.is_active,
    updated_at: rawSection.updated_at || nowISO,
  };

  const rawAreas =
    Array.isArray(raw?.thematic_areas) && raw!.thematic_areas.length > 0
      ? raw!.thematic_areas
      : DEFAULT_IMPACT_THEMATIC_BUNDLE.thematic_areas;

  const sortedAreas = [...rawAreas]
    .slice(0, 6)
    .sort((a, b) => (Number(a?.display_order) || 999) - (Number(b?.display_order) || 999));

  const thematic_areas: ThematicAreaRecord[] = sortedAreas.map((item, idx) => {
    const fallback =
      DEFAULT_IMPACT_THEMATIC_BUNDLE.thematic_areas[idx] ||
      DEFAULT_IMPACT_THEMATIC_BUNDLE.thematic_areas[0];
    const cleanId =
      String(item?.id || fallback.id || `thematic-area-0${idx + 1}`)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 128) || `thematic-area-0${idx + 1}`;
    const destType: ThematicDestinationType = ALLOWED_THEMATIC_DESTS.includes(
      item?.destination_type as ThematicDestinationType
    )
      ? (item.destination_type as ThematicDestinationType)
      : fallback.destination_type;

    return {
      id: cleanId,
      area_number: String(idx + 1).padStart(2, '0'),
      label: String(item?.label || fallback.label).trim().slice(0, 80),
      title: String(item?.title || fallback.title).trim().slice(0, 180),
      description: String(item?.description || fallback.description).trim().slice(0, 600),
      image_url: String(item?.image_url || fallback.image_url).trim().slice(0, 1000),
      image_alt: String(item?.image_alt || item?.title || fallback.image_alt).trim().slice(0, 240),
      image_original_name: String(
        item?.image_original_name || fallback.image_original_name || 'thematic-area.webp'
      )
        .trim()
        .slice(0, 240),
      image_size_original: Math.max(0, Math.round(Number(item?.image_size_original) || 0)),
      image_size_optimized: Math.max(0, Math.round(Number(item?.image_size_optimized) || 0)),
      image_width: Math.max(0, Math.round(Number(item?.image_width) || 1400)),
      image_height: Math.max(0, Math.round(Number(item?.image_height) || 1050)),
      focal_position: sanitizeFocalPositionServer(item?.focal_position || fallback.focal_position),
      destination_type: destType,
      page_id:
        destType === 'internal_page'
          ? String(item?.page_id || 'our-work').trim().slice(0, 160) || 'our-work'
          : null,
      custom_url:
        destType === 'custom_url' ? String(item?.custom_url || '').trim().slice(0, 500) : null,
      open_in_new_tab: destType === 'custom_url' ? Boolean(item?.open_in_new_tab) : false,
      display_order: idx + 1,
      is_active: item?.is_active !== undefined ? Boolean(item.is_active) : true,
      updated_at: item?.updated_at || nowISO,
    };
  });

  const validAreaIds = new Set(thematic_areas.map((a) => a.id));

  // Normalize Displayed SDGs (1..17 official UN catalog only, deduplicated by sdg_number)
  const rawSdgs = Array.isArray(raw?.sdgs) ? raw!.sdgs : DEFAULT_IMPACT_THEMATIC_BUNDLE.sdgs;
  const seenSdgs = new Set<number>();
  const sortedSdgs = [...rawSdgs].sort(
    (a, b) => (Number(a?.display_order) || 999) - (Number(b?.display_order) || 999)
  );
  const sdgs: DisplayedSdgRecord[] = [];
  for (const s of sortedSdgs) {
    const num = Math.round(Number(s?.sdg_number));
    if (num >= 1 && num <= 17 && !seenSdgs.has(num)) {
      seenSdgs.add(num);
      sdgs.push({
        id:
          String(s?.id || `sdg-display-${String(num).padStart(2, '0')}`)
            .replace(/[^a-zA-Z0-9_-]/g, '-')
            .slice(0, 128) || `sdg-display-${String(num).padStart(2, '0')}`,
        sdg_number: num,
        display_order: sdgs.length + 1,
        is_active: s?.is_active !== undefined ? Boolean(s.is_active) : true,
      });
    }
  }

  // Normalize Thematic Area <-> SDG Relations
  const rawRelations = Array.isArray(raw?.sdg_relations)
    ? raw!.sdg_relations
    : DEFAULT_IMPACT_THEMATIC_BUNDLE.sdg_relations;
  const seenRelations = new Set<string>();
  const sdg_relations: ThematicSdgRelationRecord[] = [];
  const sortedRels = [...rawRelations].sort(
    (a, b) => (Number(a?.display_order) || 999) - (Number(b?.display_order) || 999)
  );

  for (const rel of sortedRels) {
    const areaId = String(rel?.thematic_area_id || '').trim();
    const sdgNum = Math.round(Number(rel?.sdg_number));
    const pairKey = `${areaId}::${sdgNum}`;
    if (validAreaIds.has(areaId) && sdgNum >= 1 && sdgNum <= 17 && !seenRelations.has(pairKey)) {
      seenRelations.add(pairKey);
      sdg_relations.push({
        id:
          String(rel?.id || `rel-${areaId}-sdg-${sdgNum}`)
            .replace(/[^a-zA-Z0-9_-]/g, '-')
            .slice(0, 128) || `rel-${areaId}-sdg-${sdgNum}`,
        thematic_area_id: areaId,
        sdg_number: sdgNum,
        display_order: sdg_relations.length + 1,
        is_active: rel?.is_active !== undefined ? Boolean(rel.is_active) : true,
      });
    }
  }

  return {
    section,
    thematic_areas,
    sdgs,
    sdg_relations,
  };
}

// READ Impact & Thematic Areas bundle (Public & Admin)
app.get('/api/impact-thematic', (req, res) => {
  const raw = readJsonFile<ImpactThematicBundle>(
    IMPACT_THEMATIC_FILE,
    DEFAULT_IMPACT_THEMATIC_BUNDLE
  );
  const bundle = normalizeImpactThematicBundle(raw);
  res.json(bundle);
});

// UPLOAD & AUTOMATICALLY OPTIMIZE THEMATIC AREA IMAGE TO WEBP
app.post('/api/impact-thematic/upload-image', async (req, res) => {
  const { fileName, mimeType, dataBase64 } = req.body as {
    fileName?: string;
    mimeType?: string;
    dataBase64?: string;
  };

  if (!fileName || !dataBase64) {
    return res.status(400).json({ error: 'Nama file dan data gambar wajib disertakan.' });
  }

  const ext = path.extname(String(fileName)).toLowerCase();
  const cleanMime = String(mimeType || '').toLowerCase();
  const validExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
  const validMime = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(cleanMime);

  if (!validExt && !validMime) {
    return res.status(400).json({
      error: 'Format gambar tidak didukung. Gunakan format JPG/JPEG, PNG, atau WEBP.',
    });
  }

  try {
    const base64Clean = String(dataBase64).replace(/^data:[a-zA-Z0-9/+.-]+;base64,/, '');
    const inputBuffer = Buffer.from(base64Clean, 'base64');

    if (inputBuffer.length === 0) {
      return res.status(400).json({ error: 'File gambar kosong atau tidak valid.' });
    }
    if (inputBuffer.length > MAX_HERO_UPLOAD_BYTES) {
      return res.status(400).json({
        error: 'Ukuran file asli melebihi batas maksimal 15 MB. Silakan pilih file yang lebih kecil.',
      });
    }

    const metadata = await sharp(inputBuffer).metadata();
    if (!metadata.format || !['jpeg', 'png', 'webp'].includes(metadata.format)) {
      return res.status(400).json({
        error: 'File bukan gambar JPG/JPEG, PNG, atau WEBP yang valid.',
      });
    }

    // Optimize for Thematic Area card web delivery (max 1400x1050 without enlargement, WebP q=80)
    let { data: optimizedBuffer, info } = await sharp(inputBuffer)
      .rotate()
      .resize({
        width: 1400,
        height: 1050,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 80, effort: 4 })
      .toBuffer({ resolveWithObject: true });

    if (optimizedBuffer.length >= inputBuffer.length && inputBuffer.length > 20 * 1024) {
      const tighter = await sharp(inputBuffer)
        .rotate()
        .resize({
          width: 1400,
          height: 1050,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 68, effort: 5 })
        .toBuffer({ resolveWithObject: true });
      if (tighter.data.length < optimizedBuffer.length) {
        optimizedBuffer = tighter.data;
        info = tighter.info;
      }
    }

    const baseSlug =
      path
        .basename(String(fileName), ext)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 60) || 'thematic-area';

    const optimizedFileName = `thematic-${Date.now()}-${baseSlug}.webp`;
    const outputFilePath = path.join(UPLOADS_DIR, optimizedFileName);
    fs.writeFileSync(outputFilePath, optimizedBuffer);

    const publicUrl = `/uploads/${optimizedFileName}`;

    // Register optimized WebP asset in Media Library so it can be reused
    const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
    const newMediaItem: MediaItem = {
      id: 'media-thematic-' + Date.now().toString(36),
      name: optimizedFileName,
      url: publicUrl,
      mimeType: 'image/webp',
      sizeBytes: optimizedBuffer.length,
      width: info.width,
      height: info.height,
      altText: String(fileName).replace(/\.[^.]+$/, ''),
      caption: 'Optimized Thematic Area Card Image (WebP)',
      category: 'Program Documentation',
      uploadedAt: new Date().toISOString(),
      usedIn: [],
    };
    mediaList.unshift(newMediaItem);
    writeJsonFile(MEDIA_FILE, mediaList);

    const actor = getActorFromRequest(req);
    appendAuditLog({
      actorName: actor.name,
      actorRole: actor.role,
      action: 'Uploaded & Optimized Thematic Area Image',
      target: optimizedFileName,
      summary: `Optimized "${fileName}" (${Math.round(inputBuffer.length / 1024)} KB → ${Math.round(optimizedBuffer.length / 1024)} KB WEBP, ${info.width}×${info.height}px).`,
      publishingStatus: 'draft',
    });

    return res.status(201).json({
      success: true,
      image: {
        image_url: publicUrl,
        image_original_name: String(fileName).slice(0, 240),
        image_size_original: inputBuffer.length,
        image_size_optimized: optimizedBuffer.length,
        image_width: info.width,
        image_height: info.height,
        format: 'webp',
      },
    });
  } catch (err: any) {
    console.error('Thematic image optimization error:', err);
    return res.status(400).json({
      error: 'Gagal memvalidasi atau mengoptimalkan gambar. Pastikan file gambar tidak rusak.',
    });
  }
});

// SELECT & OPTIMIZE THEMATIC AREA IMAGE FROM MEDIA LIBRARY
app.post('/api/impact-thematic/select-media', async (req, res) => {
  const { mediaId } = req.body as { mediaId?: string };
  if (!mediaId) {
    return res.status(400).json({ error: 'ID aset Media Library wajib disertakan.' });
  }

  const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const found = mediaList.find((m) => m.id === mediaId);
  if (!found) {
    return res.status(404).json({ error: 'Aset gambar tidak ditemukan di Media Library.' });
  }

  const cleanUrl = String(found.url || '').split('?')[0];
  const lowerMime = String(found.mimeType || '').toLowerCase();
  if (
    lowerMime.includes('svg') ||
    lowerMime.includes('icon') ||
    cleanUrl.toLowerCase().endsWith('.svg') ||
    cleanUrl.toLowerCase().endsWith('.ico')
  ) {
    return res.status(400).json({
      error: 'Pilih foto dokumentasi berformat JPG, PNG, atau WEBP untuk kartu Thematic Area.',
    });
  }

  try {
    const sourceBuffer = await readLocalOrSafeRemoteMedia(found.url);

    if (sourceBuffer && sourceBuffer.length > 0) {
      // If already a compact local WebP under /uploads/, reuse directly with exact metadata
      const meta = await sharp(sourceBuffer).metadata();
      if (
        cleanUrl.startsWith('/uploads/') &&
        meta.format === 'webp' &&
        (meta.width || 0) <= 1400 &&
        sourceBuffer.length <= 350 * 1024
      ) {
        return res.json({
          success: true,
          altText: found.altText || found.name,
          image: {
            image_url: cleanUrl,
            image_original_name: found.name,
            image_size_original: found.sizeBytes || sourceBuffer.length,
            image_size_optimized: sourceBuffer.length,
            image_width: meta.width || found.width || 1400,
            image_height: meta.height || found.height || 933,
            format: 'webp',
          },
        });
      }

      const { data: optimizedBuffer, info } = await sharp(sourceBuffer)
        .rotate()
        .resize({
          width: 1400,
          height: 1050,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 80, effort: 4 })
        .toBuffer({ resolveWithObject: true });

      const baseSlug =
        path
          .basename(found.name, path.extname(found.name))
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
          .slice(0, 50) || 'thematic-media';
      const outName = `thematic-lib-${Date.now()}-${baseSlug}.webp`;
      fs.writeFileSync(path.join(UPLOADS_DIR, outName), optimizedBuffer);

      return res.json({
        success: true,
        altText: found.altText || found.name,
        image: {
          image_url: `/uploads/${outName}`,
          image_original_name: found.name,
          image_size_original: sourceBuffer.length,
          image_size_optimized: optimizedBuffer.length,
          image_width: info.width,
          image_height: info.height,
          format: 'webp',
        },
      });
    }

    // Fallback when remote URL cannot be fetched in offline sandbox
    return res.json({
      success: true,
      altText: found.altText || found.name,
      image: {
        image_url: found.url,
        image_original_name: found.name,
        image_size_original: found.sizeBytes || 0,
        image_size_optimized: found.sizeBytes || 0,
        image_width: found.width || 1400,
        image_height: found.height || 933,
        format: lowerMime.includes('webp') ? 'webp' : 'jpeg',
      },
    });
  } catch (err) {
    console.error('Thematic select-media optimization error:', err);
    return res.status(400).json({
      error: 'Gagal memproses gambar dari Media Library.',
    });
  }
});

// UPDATE & PUBLISH IMPACT & THEMATIC AREAS BUNDLE
app.put('/api/impact-thematic', (req, res) => {
  const body = req.body as Partial<ImpactThematicBundle>;
  const existing = normalizeImpactThematicBundle(
    readJsonFile<ImpactThematicBundle>(IMPACT_THEMATIC_FILE, DEFAULT_IMPACT_THEMATIC_BUNDLE)
  );

  const rawSectionTitle =
    body.section?.section_title !== undefined
      ? String(body.section.section_title).trim()
      : existing.section.section_title;

  if (!rawSectionTitle) {
    return res.status(400).json({ error: 'Section Title tidak boleh kosong.' });
  }
  if (rawSectionTitle.length > 180) {
    return res.status(400).json({ error: 'Section Title maksimal 180 karakter.' });
  }

  const candidateAreas = Array.isArray(body.thematic_areas)
    ? body.thematic_areas
    : existing.thematic_areas;
  if (candidateAreas.length === 0) {
    return res.status(400).json({ error: 'Minimal satu Thematic Area wajib tersedia.' });
  }

  for (const area of candidateAreas) {
    if (area.is_active !== false) {
      if (!String(area.label || '').trim()) {
        return res
          .status(400)
          .json({ error: `Label kategori pada Area ${area.area_number || ''} tidak boleh kosong.` });
      }
      if (!String(area.title || '').trim()) {
        return res
          .status(400)
          .json({ error: `Judul pada Area ${area.area_number || ''} tidak boleh kosong.` });
      }
      if (!String(area.description || '').trim()) {
        return res.status(400).json({
          error: `Deskripsi singkat pada Area "${area.title}" tidak boleh kosong.`,
        });
      }
      if (!String(area.image_url || '').trim()) {
        return res.status(400).json({
          error: `Gambar latar (Background Image) pada Area "${area.title}" wajib diisi.`,
        });
      }
      if (!String(area.image_alt || '').trim()) {
        return res.status(400).json({
          error: `Alt text gambar pada Area "${area.title}" wajib diisi untuk aksesibilitas.`,
        });
      }
      if (area.destination_type === 'internal_page' && !String(area.page_id || '').trim()) {
        return res.status(400).json({
          error: `Pilih halaman internal tujuan untuk Area "${area.title}".`,
        });
      }
      if (area.destination_type === 'custom_url' && !String(area.custom_url || '').trim()) {
        return res.status(400).json({
          error: `Masukkan URL tujuan untuk Area "${area.title}", atau pilih Tanpa Link.`,
        });
      }
    }
  }

  const nowISO = new Date().toISOString();
  const normalized = normalizeImpactThematicBundle({
    section: {
      ...(body.section || existing.section),
      id: 'global',
      section_title: rawSectionTitle,
      updated_at: nowISO,
    },
    thematic_areas: candidateAreas.map((a) => ({
      ...a,
      updated_at: nowISO,
    })),
    sdgs: body.sdgs !== undefined ? body.sdgs : existing.sdgs,
    sdg_relations: body.sdg_relations !== undefined ? body.sdg_relations : existing.sdg_relations,
  });

  writeJsonFile(IMPACT_THEMATIC_FILE, normalized);

  // Sync legacy homepage.json & homepage_draft.json thematicPillarsSection for seamless backward compatibility
  const syncPillars = normalized.thematic_areas.map((area, idx) => {
    const locked = LOCKED_THEMATIC_OVERLAYS[idx % LOCKED_THEMATIC_OVERLAYS.length];
    return {
      id: area.id,
      number: area.area_number,
      tag: area.label,
      title: area.title,
      description: area.description,
      imageUrl: area.image_url,
      overlayClass: locked.overlayClass,
      patternVariant: locked.patternVariant,
      detailLink:
        area.destination_type === 'custom_url'
          ? area.custom_url || undefined
          : area.destination_type === 'internal_page'
            ? `#/${area.page_id || 'our-work'}`
            : undefined,
    };
  });

  for (const hpPath of [HOMEPAGE_FILE, DRAFT_HOMEPAGE_FILE]) {
    const hp = normalizeHomepageContent(readJsonFile(hpPath, DEFAULT_HOMEPAGE_CONTENT));
    hp.thematicPillarsSection = {
      headline: normalized.section.section_title,
      pillars: syncPillars,
    };
    writeJsonFile(hpPath, hp);
  }

  // Update Media Library usedIn references for active Thematic Area images
  const mediaItems = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const usedUrls = new Map<string, ThematicAreaRecord>();
  for (const area of normalized.thematic_areas) {
    if (area.image_url) {
      usedUrls.set(area.image_url.split('?')[0], area);
    }
  }
  let mediaChanged = false;
  const updatedMedia = mediaItems.map((m) => {
    const cleanMUrl = String(m.url || '').split('?')[0];
    const filteredUsed = (m.usedIn || []).filter((u) => u.type !== 'thematic_area');
    const matchedArea = usedUrls.get(cleanMUrl);
    if (matchedArea) {
      mediaChanged = true;
      return {
        ...m,
        usedIn: [
          ...filteredUsed,
          {
            type: 'thematic_area',
            title: `Area ${matchedArea.area_number}: ${matchedArea.title}`,
            id: matchedArea.id,
          },
        ],
      };
    }
    if (filteredUsed.length !== (m.usedIn || []).length) {
      mediaChanged = true;
      return { ...m, usedIn: filteredUsed };
    }
    return m;
  });
  if (mediaChanged) {
    writeJsonFile(MEDIA_FILE, updatedMedia);
  }

  const actor = getActorFromRequest(req);
  const activeAreasCount = normalized.thematic_areas.filter((a) => a.is_active).length;
  const activeSdgsCount = normalized.sdgs.filter((s) => s.is_active).length;
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Published Impact & Thematic Areas',
    target: normalized.section.section_title,
    summary: `Published section "${normalized.section.section_title}" (${activeAreasCount} active Thematic Areas, ${activeSdgsCount} active UN SDGs, Section Status: ${normalized.section.is_active ? 'Active' : 'Inactive'}).`,
    publishingStatus: 'published',
  });

  res.json({ success: true, data: normalized });
});

// ==========================================
// FEATURED STORIES / VOICES & DISPATCHES + STORY MANAGEMENT
// ==========================================

function slugifyStoryTitle(raw: string): string {
  const cleaned = String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 160);
  return cleaned || 'field-story';
}

function ensureUniqueStorySlug(
  rawSlugOrTitle: string,
  existingStories: StoryRecord[],
  excludeId?: string
): string {
  const baseSlug = slugifyStoryTitle(rawSlugOrTitle);
  let candidate = baseSlug;
  let counter = 2;
  while (
    existingStories.some(
      (s) => s.slug.toLowerCase() === candidate.toLowerCase() && (!excludeId || s.id !== excludeId)
    )
  ) {
    candidate = `${baseSlug.slice(0, 150)}-${counter}`;
    counter += 1;
  }
  return candidate;
}

const MONTH_NAMES_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatPublicationDateDisplay(isoDate: string, existingFormatted?: string): string {
  const raw = String(isoDate || '').trim();
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    const year = match[1];
    const monthIdx = parseInt(match[2], 10) - 1;
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${MONTH_NAMES_EN[monthIdx]} ${year}`;
    }
  }
  if (existingFormatted && String(existingFormatted).trim()) {
    return String(existingFormatted).trim().slice(0, 60);
  }
  return 'August 2026';
}

function normalizeStoryFocalPosition(rawFocal?: string | null): string {
  const val = String(rawFocal || 'center').trim().toLowerCase();
  if (
    /^(top-left|top-center|top-right|center-left|center|center-right|bottom-left|bottom-center|bottom-right|custom:[0-9]{1,3},[0-9]{1,3})$/.test(
      val
    )
  ) {
    return val;
  }
  return 'center';
}

function normalizeStoryStatus(rawStatus?: string | null): StoryStatus {
  if (rawStatus === 'draft' || rawStatus === 'archived' || rawStatus === 'published') {
    return rawStatus;
  }
  return 'published';
}

function normalizeStoryGalleryImages(
  rawGallery: unknown,
  fallbackGallery?: StoryGallerySlide[]
): StoryGallerySlide[] {
  if (!Array.isArray(rawGallery)) {
    return Array.isArray(fallbackGallery)
      ? fallbackGallery
          .slice(0, 8)
          .map((g, idx) => ({
            id:
              String(g.id || `slide-${idx + 1}`)
                .replace(/[^a-zA-Z0-9_-]/g, '-')
                .slice(0, 128) || `slide-${idx + 1}`,
            image_url: String(g.image_url || '').trim().slice(0, 1000),
            image_alt: String(g.image_alt || '').trim().slice(0, 240),
            caption: String(g.caption || '').trim().slice(0, 600),
            credit:
              String(g.credit || 'Photo: WIJNA Field Archive')
                .trim()
                .slice(0, 160) || 'Photo: WIJNA Field Archive',
          }))
          .filter((g) => Boolean(g.image_url))
      : [];
  }

  const cleanSlides: StoryGallerySlide[] = [];
  for (let i = 0; i < Math.min(8, rawGallery.length); i += 1) {
    const g = rawGallery[i] as Partial<StoryGallerySlide> | null;
    if (!g || typeof g !== 'object') continue;
    const imageUrl = String(g.image_url || '').trim().slice(0, 1000);
    if (!imageUrl) continue;
    cleanSlides.push({
      id:
        String(g.id || `slide-${Date.now().toString(36)}-${i + 1}`)
          .replace(/[^a-zA-Z0-9_-]/g, '-')
          .slice(0, 128) || `slide-${i + 1}`,
      image_url: imageUrl,
      image_alt: String(g.image_alt || '').trim().slice(0, 240),
      caption: String(g.caption || '').trim().slice(0, 600),
      credit:
        String(g.credit || 'Photo: WIJNA Field Archive')
          .trim()
          .slice(0, 160) || 'Photo: WIJNA Field Archive',
    });
  }
  return cleanSlides;
}

function normalizeStoryInlineImages(
  rawInline?: unknown,
  fallbackInline?: StoryInlineImage[]
): StoryInlineImage[] {
  const source = Array.isArray(rawInline)
    ? rawInline
    : Array.isArray(fallbackInline)
      ? fallbackInline
      : [];
  const cleanInline: StoryInlineImage[] = [];
  for (let i = 0; i < Math.min(6, source.length); i += 1) {
    const img = source[i] as Partial<StoryInlineImage> | null;
    if (!img || typeof img !== 'object') continue;
    const imageUrl = String(img.image_url || '').trim().slice(0, 1000);
    if (!imageUrl) continue;
    const afterPara = Math.max(1, Math.min(50, Math.round(Number(img.after_paragraph) || 1)));
    cleanInline.push({
      id:
        String(img.id || `inline-${Date.now().toString(36)}-${i + 1}`)
          .replace(/[^a-zA-Z0-9_-]/g, '-')
          .slice(0, 128) || `inline-${i + 1}`,
      image_url: imageUrl,
      image_alt: String(img.image_alt || '').trim().slice(0, 240),
      caption: String(img.caption || '').trim().slice(0, 800),
      credit:
        String(img.credit || 'WIJNA Field Archive')
          .trim()
          .slice(0, 160) || 'WIJNA Field Archive',
      after_paragraph: afterPara,
    });
  }
  return cleanInline;
}

function normalizeStoryPullQuotes(
  rawQuotes?: unknown,
  fallbackQuotes?: StoryPullQuote[]
): StoryPullQuote[] {
  const source = Array.isArray(rawQuotes)
    ? rawQuotes
    : Array.isArray(fallbackQuotes)
      ? fallbackQuotes
      : [];
  const cleanQuotes: StoryPullQuote[] = [];
  for (let i = 0; i < Math.min(20, source.length); i += 1) {
    const q = source[i] as Partial<StoryPullQuote> | null;
    if (!q || typeof q !== 'object') continue;
    const quoteText = String(q.quote || '').trim().slice(0, 1200);
    if (!quoteText) continue;
    const rawAfter = Number(q.after_paragraph);
    const afterPara = Number.isFinite(rawAfter)
      ? Math.max(0, Math.min(50, Math.round(rawAfter)))
      : 0;
    const rawOrder = Number(q.display_order);
    const displayOrder = Number.isFinite(rawOrder)
      ? Math.max(1, Math.min(20, Math.round(rawOrder)))
      : cleanQuotes.length + 1;
    cleanQuotes.push({
      id:
        String(q.id || `quote-${Date.now().toString(36)}-${i + 1}`)
          .replace(/[^a-zA-Z0-9_-]/g, '-')
          .slice(0, 80) || `quote-${i + 1}`,
      quote: quoteText,
      after_paragraph: afterPara,
      display_order: displayOrder,
    });
  }
  return cleanQuotes
    .sort((a, b) => a.display_order - b.display_order)
    .map((q, idx) => ({ ...q, display_order: idx + 1 }));
}

interface StoredFeaturedConfig {
  section: FeaturedStoriesSectionConfig;
  featured_stories: FeaturedStoryItemRecord[];
}

function readAndNormalizeFeaturedStoriesBundle(): FeaturedStoriesBundle {
  const rawStories = readJsonFile<StoryRecord[]>(STORIES_FILE, DEFAULT_STORIES);
  const rawConfig = readJsonFile<StoredFeaturedConfig>(FEATURED_STORIES_CONFIG_FILE, {
    section: DEFAULT_FEATURED_STORIES_BUNDLE.section,
    featured_stories: DEFAULT_FEATURED_STORIES_BUNDLE.featured_stories,
  });

  const normalizedStories: StoryRecord[] = [];
  for (let i = 0; i < rawStories.length; i += 1) {
    const item = rawStories[i];
    if (!item || typeof item !== 'object') continue;
    const cleanId =
      String(item.id || `story-${String(i + 1).padStart(2, '0')}`)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 128) || `story-${i + 1}`;
    const seedMatch = DEFAULT_STORIES.find((s) => s.id === cleanId);
    const uniqueSlug = ensureUniqueStorySlug(
      item.slug || item.title || `story-${i + 1}`,
      normalizedStories,
      cleanId
    );
    const pubDate = String(item.publication_date || '2026-08-26').trim().slice(0, 20) || '2026-08-26';
    const titleVal = String(item.title || 'Field Story').trim().slice(0, 220) || 'Field Story';
    const summaryVal =
      String(item.short_summary || 'Community dispatch from WIJNA.').trim().slice(0, 1000) ||
      'Community dispatch from WIJNA.';
    const contentVal =
      String(item.full_content || summaryVal).trim().slice(0, 50000) || summaryVal;

    normalizedStories.push({
      id: cleanId,
      title: titleVal,
      slug: uniqueSlug,
      category: String(item.category || 'Peacebuilding').trim().slice(0, 100) || 'Peacebuilding',
      theme: String(item.theme || '').trim().slice(0, 140),
      location: String(item.location || 'Indonesia').trim().slice(0, 140) || 'Indonesia',
      publication_date: pubDate,
      formatted_date: formatPublicationDateDisplay(pubDate, item.formatted_date),
      short_summary: summaryVal,
      full_content: contentVal,
      author: String(item.author || 'WIJNA Editorial Desk').trim().slice(0, 160),
      author_role: String(item.author_role || 'Field Facilitator').trim().slice(0, 180),
      story_type: String(item.story_type || 'Field Story').trim().slice(0, 60) || 'Field Story',
      featured_image_url:
        String(item.featured_image_url || '/assets/stories/story-01-ambon-peace.webp')
          .trim()
          .slice(0, 1000) || '/assets/stories/story-01-ambon-peace.webp',
      featured_image_caption:
        item.featured_image_caption !== undefined
          ? String(item.featured_image_caption || '').trim().slice(0, 600)
          : String(seedMatch?.featured_image_caption || '').trim().slice(0, 600),
      featured_image_credit:
        item.featured_image_credit !== undefined
          ? String(item.featured_image_credit || '').trim().slice(0, 160)
          : String(seedMatch?.featured_image_credit || 'Photo: WIJNA Field Archive').trim().slice(0, 160),
      image_alt: String(item.image_alt || titleVal).trim().slice(0, 240) || titleVal,
      image_original_name:
        String(item.image_original_name || `${uniqueSlug}.webp`).trim().slice(0, 240) ||
        `${uniqueSlug}.webp`,
      image_size_original: Math.max(0, Math.round(Number(item.image_size_original) || 0)),
      image_size_optimized: Math.max(0, Math.round(Number(item.image_size_optimized) || 0)),
      image_width: Math.max(0, Math.round(Number(item.image_width) || 1600)),
      image_height: Math.max(0, Math.round(Number(item.image_height) || 1067)),
      focal_position: normalizeStoryFocalPosition(item.focal_position),
      gallery_images: normalizeStoryGalleryImages(item.gallery_images, seedMatch?.gallery_images),
      inline_images: normalizeStoryInlineImages(item.inline_images, seedMatch?.inline_images),
      pull_quotes: normalizeStoryPullQuotes(item.pull_quotes, seedMatch?.pull_quotes),
      status: normalizeStoryStatus(item.status),
      created_at: item.created_at || '2026-08-26T00:00:00.000Z',
      updated_at: item.updated_at || '2026-08-26T00:00:00.000Z',
    });
  }

  const storyIdSet = new Set(normalizedStories.map((s) => s.id));
  const seenFeaturedStoryIds = new Set<string>();
  const rawFeaturedItems = Array.isArray(rawConfig?.featured_stories)
    ? rawConfig.featured_stories
    : DEFAULT_FEATURED_STORIES_BUNDLE.featured_stories;

  const normalizedFeatured: FeaturedStoryItemRecord[] = [];
  const sortedRawFeatured = [...rawFeaturedItems].sort(
    (a, b) => (Number(a.display_order) || 0) - (Number(b.display_order) || 0)
  );
  for (const item of sortedRawFeatured) {
    if (!item || typeof item !== 'object') continue;
    const stId = String(item.story_id || '').trim();
    if (!stId || !storyIdSet.has(stId) || seenFeaturedStoryIds.has(stId)) continue;
    seenFeaturedStoryIds.add(stId);
    normalizedFeatured.push({
      id:
        String(item.id || `featured-item-${String(normalizedFeatured.length + 1).padStart(2, '0')}`)
          .replace(/[^a-zA-Z0-9_-]/g, '-')
          .slice(0, 128) || `featured-item-${normalizedFeatured.length + 1}`,
      story_id: stId,
      display_order: normalizedFeatured.length + 1,
      is_active: item.is_active !== false,
    });
  }

  const rawSec = rawConfig?.section || DEFAULT_FEATURED_STORIES_BUNDLE.section;
  const destType: FeaturedCtaDestinationType =
    rawSec.destination_type === 'custom_url' ? 'custom_url' : 'internal_page';

  const normalizedSection: FeaturedStoriesSectionConfig = {
    id: 'global',
    section_label:
      String(rawSec.section_label || 'Voices & Dispatches').trim().slice(0, 80) ||
      'Voices & Dispatches',
    section_title:
      String(rawSec.section_title || 'Stories of peace and resilience.').trim().slice(0, 180) ||
      'Stories of peace and resilience.',
    section_description:
      String(
        rawSec.section_description ||
          'Listen to inspiring dispatches from the changemakers and grassroots communities we walk alongside across Indonesia.'
      )
        .trim()
        .slice(0, 600) ||
      'Listen to inspiring dispatches from the changemakers and grassroots communities we walk alongside across Indonesia.',
    cta_text: String(rawSec.cta_text || 'See all stories').trim().slice(0, 80) || 'See all stories',
    destination_type: destType,
    page_id:
      destType === 'internal_page'
        ? String(rawSec.page_id || 'stories').trim().slice(0, 160) || 'stories'
        : null,
    custom_url:
      destType === 'custom_url' && rawSec.custom_url
        ? String(rawSec.custom_url).trim().slice(0, 500)
        : null,
    open_in_new_tab: destType === 'custom_url' ? Boolean(rawSec.open_in_new_tab) : false,
    cta_is_active: rawSec.cta_is_active !== false,
    is_active: rawSec.is_active !== false,
    updated_at: rawSec.updated_at || new Date().toISOString(),
  };

  return {
    section: normalizedSection,
    featured_stories: normalizedFeatured,
    stories: normalizedStories,
  };
}

function syncStoriesMediaUsage(stories: StoryRecord[]): void {
  const mediaItems = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const usedUrls = new Map<string, StoryRecord[]>();

  for (const st of stories) {
    const urls = [
      String(st.featured_image_url || '').split('?')[0],
      ...(Array.isArray(st.gallery_images)
        ? st.gallery_images.map((g) => String(g.image_url || '').split('?')[0])
        : []),
      ...(Array.isArray(st.inline_images)
        ? st.inline_images.map((img) => String(img.image_url || '').split('?')[0])
        : []),
    ].filter(Boolean);
    for (const cleanUrl of urls) {
      const arr = usedUrls.get(cleanUrl) || [];
      if (!arr.some((item) => item.id === st.id)) {
        arr.push(st);
        usedUrls.set(cleanUrl, arr);
      }
    }
  }

  let changed = false;
  const updatedMedia = mediaItems.map((m) => {
    const cleanMUrl = String(m.url || '').split('?')[0];
    const filteredUsed = (m.usedIn || []).filter((u) => u.type !== 'story');
    const matchedStories = usedUrls.get(cleanMUrl);
    if (matchedStories && matchedStories.length > 0) {
      changed = true;
      return {
        ...m,
        usedIn: [
          ...filteredUsed,
          ...matchedStories.map((st) => ({
            type: 'story',
            title: `Story: ${st.title}`,
            id: st.id,
          })),
        ],
      };
    }
    if (filteredUsed.length !== (m.usedIn || []).length) {
      changed = true;
      return { ...m, usedIn: filteredUsed };
    }
    return m;
  });

  if (changed) {
    writeJsonFile(MEDIA_FILE, updatedMedia);
  }
}

function syncLegacyHomepageFeaturedStories(bundle: FeaturedStoriesBundle): void {
  const homepage = normalizeHomepageContent(
    readJsonFile<HomepageContent>(HOMEPAGE_FILE, DEFAULT_HOMEPAGE_CONTENT)
  );
  const storyById = new Map(bundle.stories.map((s) => [s.id, s]));

  const resolvedLegacyStories = bundle.featured_stories
    .filter((f) => f.is_active)
    .sort((a, b) => a.display_order - b.display_order)
    .map((f) => storyById.get(f.story_id))
    .filter((st): st is StoryRecord => Boolean(st && st.status === 'published'))
    .map((st) => ({
      id: st.id,
      slug: st.slug,
      category: st.category,
      location: st.location,
      date: st.formatted_date,
      title: st.title,
      excerpt: st.short_summary,
      imageUrl: st.featured_image_url,
      imageAlt: st.image_alt,
      storyType: `${st.story_type} →`,
      fullArticle: st.full_content
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean),
    }));

  const titleWords = bundle.section.section_title.trim().split(/\s+/);
  const highlightWord = titleWords.length > 1 ? titleWords[titleWords.length - 1] : '';
  const headingPrefix =
    titleWords.length > 1
      ? titleWords.slice(0, -1).join(' ')
      : bundle.section.section_title.trim();

  homepage.featuredStoriesSection = {
    badge: bundle.section.section_label,
    heading: headingPrefix,
    highlightWord,
    description: bundle.section.section_description,
    seeAllLinkText: bundle.section.cta_text,
    stories:
      resolvedLegacyStories.length > 0
        ? resolvedLegacyStories
        : homepage.featuredStoriesSection.stories,
  };
  homepage.meta = {
    ...homepage.meta,
    lastUpdated: new Date().toISOString(),
  };
  writeJsonFile(HOMEPAGE_FILE, homepage);
}

// 1. GET FEATURED STORIES BUNDLE (Section + Curated Featured Join + All Stories)
app.get('/api/featured-stories-bundle', (req, res) => {
  const bundle = readAndNormalizeFeaturedStoriesBundle();
  res.json(bundle);
});

// 2. UPLOAD & WEBP-OPTIMIZE STORY FEATURED IMAGE
app.post('/api/stories/upload-image', async (req, res) => {
  try {
    const { fileName, mimeType, dataBase64 } = req.body as {
      fileName?: string;
      mimeType?: string;
      dataBase64?: string;
    };

    if (!fileName || !dataBase64) {
      return res.status(400).json({ error: 'File gambar wajib dipilih terlebih dahulu.' });
    }

    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const cleanMime = String(mimeType || '').toLowerCase();
    const extCheck = path.extname(fileName).toLowerCase();
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];

    if (!allowedMimes.includes(cleanMime) && !allowedExts.includes(extCheck)) {
      return res.status(400).json({
        error: 'Format gambar tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.',
      });
    }

    const cleanBase64 = dataBase64.replace(/^data:[^;]+;base64,/, '');
    const originalBuffer = Buffer.from(cleanBase64, 'base64');
    const originalSize = originalBuffer.length;

    if (originalSize <= 0) {
      return res.status(400).json({ error: 'File gambar kosong atau rusak.' });
    }
    if (originalSize > 15 * 1024 * 1024) {
      return res.status(400).json({
        error: 'Ukuran file melebihi batas maksimal 15 MB. Pilih foto dengan ukuran lebih kecil.',
      });
    }

    let { data: optimizedBuffer, info } = await sharp(originalBuffer)
      .rotate()
      .resize({
        width: 1600,
        height: 1100,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 80, effort: 4 })
      .toBuffer({ resolveWithObject: true });

    if (optimizedBuffer.length >= originalSize && originalSize > 16 * 1024) {
      const tighter = await sharp(originalBuffer)
        .rotate()
        .resize({
          width: 1400,
          height: 960,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 68, effort: 5 })
        .toBuffer({ resolveWithObject: true });
      optimizedBuffer = tighter.data;
      info = tighter.info;
    }

    const safeBase =
      path
        .basename(fileName, path.extname(fileName))
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 60) || 'story-photo';

    const outFileName = `story-${Date.now()}-${safeBase}.webp`;
    const outPath = path.join(UPLOADS_DIR, outFileName);
    fs.writeFileSync(outPath, optimizedBuffer);

    const publicUrl = `/uploads/${outFileName}`;

    // Register in Media Library automatically
    const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
    const newMediaItem: MediaItem = {
      id: `media-story-${Date.now().toString(36)}`,
      name: outFileName,
      url: publicUrl,
      mimeType: 'image/webp',
      sizeBytes: optimizedBuffer.length,
      width: info.width,
      height: info.height,
      altText: safeBase.replace(/-/g, ' '),
      caption: `Optimized WebP Story Image (Original: ${fileName})`,
      category: 'Stories & Testimonials',
      uploadedAt: new Date().toISOString(),
      usedIn: [],
    };
    mediaList.unshift(newMediaItem);
    writeJsonFile(MEDIA_FILE, mediaList);

    return res.json({
      success: true,
      image: {
        image_url: publicUrl,
        image_original_name: fileName,
        image_size_original: originalSize,
        image_size_optimized: optimizedBuffer.length,
        image_width: info.width,
        image_height: info.height,
        format: 'webp',
      },
    });
  } catch (err) {
    console.error('Story image upload/optimization error:', err);
    return res.status(400).json({
      error: 'Gagal memproses dan mengoptimalkan gambar story. Pastikan file gambar valid.',
    });
  }
});

// 3. SELECT & OPTIMIZE STORY IMAGE FROM MEDIA LIBRARY
app.post('/api/stories/select-media', async (req, res) => {
  const { mediaId } = req.body as { mediaId?: string };
  if (!mediaId) {
    return res.status(400).json({ error: 'ID Media Library wajib dipilih.' });
  }

  const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const found = mediaList.find((m) => m.id === mediaId);
  if (!found) {
    return res.status(404).json({ error: 'Aset tidak ditemukan pada Media Library.' });
  }

  const cleanUrl = String(found.url || '').split('?')[0];
  const lowerMime = String(found.mimeType || '').toLowerCase();
  if (
    lowerMime.includes('svg') ||
    lowerMime.includes('icon') ||
    cleanUrl.endsWith('.svg') ||
    cleanUrl.endsWith('.ico')
  ) {
    return res.status(400).json({
      error: 'Pilih foto dokumentasi berformat JPG, PNG, atau WEBP untuk kartu Story.',
    });
  }

  try {
    const sourceBuffer = await readLocalOrSafeRemoteMedia(found.url);

    if (sourceBuffer && sourceBuffer.length > 0) {
      const meta = await sharp(sourceBuffer).metadata();
      if (
        (cleanUrl.startsWith('/uploads/') || cleanUrl.startsWith('/assets/')) &&
        meta.format === 'webp' &&
        (meta.width || 0) <= 1600 &&
        sourceBuffer.length <= 450 * 1024
      ) {
        return res.json({
          success: true,
          altText: found.altText || found.name,
          image: {
            image_url: cleanUrl,
            image_original_name: found.name,
            image_size_original: found.sizeBytes || sourceBuffer.length,
            image_size_optimized: sourceBuffer.length,
            image_width: meta.width || found.width || 1600,
            image_height: meta.height || found.height || 1067,
            format: 'webp',
          },
        });
      }

      const { data: optimizedBuffer, info } = await sharp(sourceBuffer)
        .rotate()
        .resize({
          width: 1600,
          height: 1100,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 80, effort: 4 })
        .toBuffer({ resolveWithObject: true });

      const baseSlug =
        path
          .basename(found.name, path.extname(found.name))
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
          .slice(0, 50) || 'story-media';
      const outName = `story-lib-${Date.now()}-${baseSlug}.webp`;
      fs.writeFileSync(path.join(UPLOADS_DIR, outName), optimizedBuffer);

      return res.json({
        success: true,
        altText: found.altText || found.name,
        image: {
          image_url: `/uploads/${outName}`,
          image_original_name: found.name,
          image_size_original: sourceBuffer.length,
          image_size_optimized: optimizedBuffer.length,
          image_width: info.width,
          image_height: info.height,
          format: 'webp',
        },
      });
    }

    return res.json({
      success: true,
      altText: found.altText || found.name,
      image: {
        image_url: found.url,
        image_original_name: found.name,
        image_size_original: found.sizeBytes || 0,
        image_size_optimized: found.sizeBytes || 0,
        image_width: found.width || 1600,
        image_height: found.height || 1067,
        format: lowerMime.includes('webp') ? 'webp' : 'jpeg',
      },
    });
  } catch (err) {
    console.error('Story select-media optimization error:', err);
    return res.status(400).json({
      error: 'Gagal memproses gambar dari Media Library.',
    });
  }
});

// 4. CREATE NEW STORY IN MASTER STORY MANAGEMENT
app.post('/api/stories', (req, res) => {
  const body = req.body as Partial<StoryRecord> & { markAsFeatured?: boolean };
  const currentBundle = readAndNormalizeFeaturedStoriesBundle();

  const title = String(body.title || '').trim();
  const category = String(body.category || '').trim();
  const location = String(body.location || '').trim();
  const shortSummary = String(body.short_summary || '').trim();
  const fullContent = String(body.full_content || '').trim();
  const featuredImageUrl = String(body.featured_image_url || '').trim();
  const imageAlt = String(body.image_alt || '').trim();

  if (!title) {
    return res.status(400).json({ error: 'Judul story wajib diisi.' });
  }
  if (title.length > 220) {
    return res.status(400).json({ error: 'Judul story maksimal 220 karakter.' });
  }
  if (!category) {
    return res.status(400).json({ error: 'Kategori story wajib diisi.' });
  }
  if (!location) {
    return res.status(400).json({ error: 'Lokasi story wajib diisi.' });
  }
  if (!shortSummary) {
    return res.status(400).json({ error: 'Ringkasan singkat (Short Summary) wajib diisi.' });
  }
  if (!fullContent) {
    return res.status(400).json({ error: 'Isi lengkap cerita (Full Content) wajib diisi.' });
  }
  if (!featuredImageUrl) {
    return res.status(400).json({ error: 'Gambar utama story wajib diunggah atau dipilih.' });
  }
  if (!imageAlt) {
    return res.status(400).json({ error: 'Alt text gambar wajib diisi untuk aksesibilitas.' });
  }

  const nowISO = new Date().toISOString();
  const newId = `story-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const uniqueSlug = ensureUniqueStorySlug(body.slug || title, currentBundle.stories, newId);
  const pubDate =
    String(body.publication_date || nowISO.slice(0, 10)).trim().slice(0, 20) ||
    nowISO.slice(0, 10);
  const statusVal = normalizeStoryStatus(body.status);

  const newStory: StoryRecord = {
    id: newId,
    title,
    slug: uniqueSlug,
    category: category.slice(0, 100),
    theme: String(body.theme || '').trim().slice(0, 140),
    location: location.slice(0, 140),
    publication_date: pubDate,
    formatted_date: formatPublicationDateDisplay(pubDate, body.formatted_date),
    short_summary: shortSummary.slice(0, 1000),
    full_content: fullContent.slice(0, 50000),
    author: String(body.author || 'WIJNA Editorial Desk').trim().slice(0, 160),
    author_role: String(body.author_role || 'Field Facilitator').trim().slice(0, 180),
    story_type: String(body.story_type || 'Field Story').trim().slice(0, 60) || 'Field Story',
    featured_image_url: featuredImageUrl.slice(0, 1000),
    featured_image_caption: String(body.featured_image_caption || '').trim().slice(0, 600),
    featured_image_credit:
      String(body.featured_image_credit || 'Photo: WIJNA Field Archive')
        .trim()
        .slice(0, 160) || 'Photo: WIJNA Field Archive',
    image_alt: imageAlt.slice(0, 240),
    image_original_name:
      String(body.image_original_name || `${uniqueSlug}.webp`).trim().slice(0, 240) ||
      `${uniqueSlug}.webp`,
    image_size_original: Math.max(0, Math.round(Number(body.image_size_original) || 0)),
    image_size_optimized: Math.max(0, Math.round(Number(body.image_size_optimized) || 0)),
    image_width: Math.max(0, Math.round(Number(body.image_width) || 1600)),
    image_height: Math.max(0, Math.round(Number(body.image_height) || 1067)),
    focal_position: normalizeStoryFocalPosition(body.focal_position),
    gallery_images: normalizeStoryGalleryImages(body.gallery_images),
    inline_images: normalizeStoryInlineImages(body.inline_images),
    pull_quotes: normalizeStoryPullQuotes(body.pull_quotes),
    status: statusVal,
    created_at: nowISO,
    updated_at: nowISO,
  };

  const updatedStories = [newStory, ...currentBundle.stories];
  writeJsonFile(STORIES_FILE, updatedStories);

  let updatedFeatured = [...currentBundle.featured_stories];
  if (body.markAsFeatured === true && statusVal === 'published') {
    updatedFeatured.push({
      id: `featured-item-${Date.now().toString(36)}`,
      story_id: newStory.id,
      display_order: updatedFeatured.length + 1,
      is_active: true,
    });
    writeJsonFile(FEATURED_STORIES_CONFIG_FILE, {
      section: { ...currentBundle.section, updated_at: nowISO },
      featured_stories: updatedFeatured,
    });
  }

  const finalBundle = readAndNormalizeFeaturedStoriesBundle();
  syncStoriesMediaUsage(finalBundle.stories);
  syncLegacyHomepageFeaturedStories(finalBundle);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: statusVal === 'published' ? 'Published New Story' : 'Created Story Draft',
    target: newStory.title,
    summary: `Created story "${newStory.title}" (slug: /stories/${newStory.slug}, status: ${statusVal}${
      body.markAsFeatured && statusVal === 'published' ? ', marked as Featured' : ''
    }).`,
    publishingStatus: statusVal === 'published' ? 'published' : 'draft',
  });

  return res.json({
    success: true,
    story: finalBundle.stories.find((s) => s.id === newStory.id) || newStory,
    data: finalBundle,
  });
});

// 5. UPDATE EXISTING STORY IN MASTER STORY MANAGEMENT
app.put('/api/stories/:id', (req, res) => {
  const { id } = req.params;
  const body = req.body as Partial<StoryRecord> & { markAsFeatured?: boolean };
  const currentBundle = readAndNormalizeFeaturedStoriesBundle();

  const idx = currentBundle.stories.findIndex((s) => s.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Data story tidak ditemukan.' });
  }

  const existing = currentBundle.stories[idx];
  const title = body.title !== undefined ? String(body.title).trim() : existing.title;
  const category = body.category !== undefined ? String(body.category).trim() : existing.category;
  const location = body.location !== undefined ? String(body.location).trim() : existing.location;
  const shortSummary =
    body.short_summary !== undefined ? String(body.short_summary).trim() : existing.short_summary;
  const fullContent =
    body.full_content !== undefined ? String(body.full_content).trim() : existing.full_content;
  const featuredImageUrl =
    body.featured_image_url !== undefined
      ? String(body.featured_image_url).trim()
      : existing.featured_image_url;
  const imageAlt =
    body.image_alt !== undefined ? String(body.image_alt).trim() : existing.image_alt;

  if (!title) {
    return res.status(400).json({ error: 'Judul story wajib diisi.' });
  }
  if (title.length > 220) {
    return res.status(400).json({ error: 'Judul story maksimal 220 karakter.' });
  }
  if (!category) {
    return res.status(400).json({ error: 'Kategori story wajib diisi.' });
  }
  if (!location) {
    return res.status(400).json({ error: 'Lokasi story wajib diisi.' });
  }
  if (!shortSummary) {
    return res.status(400).json({ error: 'Ringkasan singkat (Short Summary) wajib diisi.' });
  }
  if (!fullContent) {
    return res.status(400).json({ error: 'Isi lengkap cerita (Full Content) wajib diisi.' });
  }
  if (!featuredImageUrl) {
    return res.status(400).json({ error: 'Gambar utama story wajib diisi.' });
  }
  if (!imageAlt) {
    return res.status(400).json({ error: 'Alt text gambar wajib diisi untuk aksesibilitas.' });
  }

  const nowISO = new Date().toISOString();
  const desiredSlugRaw = body.slug !== undefined ? String(body.slug).trim() : existing.slug;
  const uniqueSlug = ensureUniqueStorySlug(desiredSlugRaw || title, currentBundle.stories, id);
  const pubDate =
    body.publication_date !== undefined
      ? String(body.publication_date).trim().slice(0, 20) || existing.publication_date
      : existing.publication_date;
  const statusVal =
    body.status !== undefined ? normalizeStoryStatus(body.status) : existing.status;

  const updatedStory: StoryRecord = {
    ...existing,
    title,
    slug: uniqueSlug,
    category: category.slice(0, 100),
    theme:
      body.theme !== undefined ? String(body.theme).trim().slice(0, 140) : existing.theme,
    location: location.slice(0, 140),
    publication_date: pubDate,
    formatted_date: formatPublicationDateDisplay(
      pubDate,
      body.formatted_date !== undefined ? body.formatted_date : undefined
    ),
    short_summary: shortSummary.slice(0, 1000),
    full_content: fullContent.slice(0, 50000),
    author:
      body.author !== undefined ? String(body.author).trim().slice(0, 160) : existing.author,
    author_role:
      body.author_role !== undefined
        ? String(body.author_role).trim().slice(0, 180)
        : existing.author_role,
    story_type:
      body.story_type !== undefined
        ? String(body.story_type).trim().slice(0, 60) || 'Field Story'
        : existing.story_type,
    featured_image_url: featuredImageUrl.slice(0, 1000),
    featured_image_caption:
      body.featured_image_caption !== undefined
        ? String(body.featured_image_caption || '').trim().slice(0, 600)
        : existing.featured_image_caption || '',
    featured_image_credit:
      body.featured_image_credit !== undefined
        ? String(body.featured_image_credit || '').trim().slice(0, 160)
        : existing.featured_image_credit || 'Photo: WIJNA Field Archive',
    image_alt: imageAlt.slice(0, 240),
    image_original_name:
      body.image_original_name !== undefined
        ? String(body.image_original_name).trim().slice(0, 240) || existing.image_original_name
        : existing.image_original_name,
    image_size_original:
      body.image_size_original !== undefined
        ? Math.max(0, Math.round(Number(body.image_size_original) || 0))
        : existing.image_size_original,
    image_size_optimized:
      body.image_size_optimized !== undefined
        ? Math.max(0, Math.round(Number(body.image_size_optimized) || 0))
        : existing.image_size_optimized,
    image_width:
      body.image_width !== undefined
        ? Math.max(0, Math.round(Number(body.image_width) || 0))
        : existing.image_width,
    image_height:
      body.image_height !== undefined
        ? Math.max(0, Math.round(Number(body.image_height) || 0))
        : existing.image_height,
    focal_position:
      body.focal_position !== undefined
        ? normalizeStoryFocalPosition(body.focal_position)
        : existing.focal_position,
    gallery_images:
      body.gallery_images !== undefined
        ? normalizeStoryGalleryImages(body.gallery_images)
        : existing.gallery_images || [],
    inline_images:
      body.inline_images !== undefined
        ? normalizeStoryInlineImages(body.inline_images)
        : existing.inline_images || [],
    pull_quotes:
      body.pull_quotes !== undefined
        ? normalizeStoryPullQuotes(body.pull_quotes)
        : existing.pull_quotes || [],
    status: statusVal,
    updated_at: nowISO,
  };

  const nextStories = [...currentBundle.stories];
  nextStories[idx] = updatedStory;
  writeJsonFile(STORIES_FILE, nextStories);

  let nextFeatured = [...currentBundle.featured_stories];
  let featuredChanged = false;

  if (body.markAsFeatured === true) {
    if (statusVal !== 'published') {
      // Non-published stories cannot be actively shown as Featured; remove if present
      const filtered = nextFeatured.filter((f) => f.story_id !== id);
      if (filtered.length !== nextFeatured.length) {
        nextFeatured = filtered.map((f, i) => ({ ...f, display_order: i + 1 }));
        featuredChanged = true;
      }
    } else if (!nextFeatured.some((f) => f.story_id === id)) {
      nextFeatured.push({
        id: `featured-item-${Date.now().toString(36)}`,
        story_id: id,
        display_order: nextFeatured.length + 1,
        is_active: true,
      });
      featuredChanged = true;
    }
  } else if (body.markAsFeatured === false) {
    const filtered = nextFeatured.filter((f) => f.story_id !== id);
    if (filtered.length !== nextFeatured.length) {
      nextFeatured = filtered.map((f, i) => ({ ...f, display_order: i + 1 }));
      featuredChanged = true;
    }
  }

  if (featuredChanged) {
    writeJsonFile(FEATURED_STORIES_CONFIG_FILE, {
      section: { ...currentBundle.section, updated_at: nowISO },
      featured_stories: nextFeatured,
    });
  }

  const finalBundle = readAndNormalizeFeaturedStoriesBundle();
  syncStoriesMediaUsage(finalBundle.stories);
  syncLegacyHomepageFeaturedStories(finalBundle);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Updated Story',
    target: updatedStory.title,
    summary: `Updated story "${updatedStory.title}" (slug: /stories/${updatedStory.slug}, status: ${updatedStory.status}).`,
    publishingStatus:
      updatedStory.status === 'published'
        ? 'published'
        : updatedStory.status === 'archived'
          ? 'archived'
          : 'draft',
  });

  return res.json({
    success: true,
    story: finalBundle.stories.find((s) => s.id === id) || updatedStory,
    data: finalBundle,
  });
});

// 6. DELETE STORY & RELATIONAL CLEANUP FROM FEATURED STORIES
app.delete('/api/stories/:id', (req, res) => {
  const { id } = req.params;
  const currentBundle = readAndNormalizeFeaturedStoriesBundle();

  const target = currentBundle.stories.find((s) => s.id === id);
  if (!target) {
    return res.status(404).json({ error: 'Story tidak ditemukan.' });
  }

  const remainingStories = currentBundle.stories.filter((s) => s.id !== id);
  writeJsonFile(STORIES_FILE, remainingStories);

  const remainingFeatured = currentBundle.featured_stories
    .filter((f) => f.story_id !== id)
    .map((f, idx) => ({
      ...f,
      display_order: idx + 1,
    }));

  writeJsonFile(FEATURED_STORIES_CONFIG_FILE, {
    section: { ...currentBundle.section, updated_at: new Date().toISOString() },
    featured_stories: remainingFeatured,
  });

  const finalBundle = readAndNormalizeFeaturedStoriesBundle();
  syncStoriesMediaUsage(finalBundle.stories);
  syncLegacyHomepageFeaturedStories(finalBundle);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Deleted Story',
    target: target.title,
    summary: `Deleted story "${target.title}" and automatically cleaned up any Featured Stories references.`,
    publishingStatus: 'unpublished',
  });

  return res.json({
    success: true,
    deletedId: id,
    data: finalBundle,
  });
});

// 7. UPDATE & PUBLISH FEATURED STORIES SECTION CONFIG + CURATED ORDER
app.put('/api/featured-stories-section', (req, res) => {
  const body = req.body as {
    section?: Partial<FeaturedStoriesSectionConfig>;
    featured_stories?: Partial<FeaturedStoryItemRecord>[];
  };

  const currentBundle = readAndNormalizeFeaturedStoriesBundle();
  const secInput = body.section || {};

  const sectionLabel =
    secInput.section_label !== undefined
      ? String(secInput.section_label).trim()
      : currentBundle.section.section_label;
  const sectionTitle =
    secInput.section_title !== undefined
      ? String(secInput.section_title).trim()
      : currentBundle.section.section_title;
  const sectionDescription =
    secInput.section_description !== undefined
      ? String(secInput.section_description).trim()
      : currentBundle.section.section_description;
  const ctaText =
    secInput.cta_text !== undefined
      ? String(secInput.cta_text).trim()
      : currentBundle.section.cta_text;

  if (!sectionLabel) {
    return res.status(400).json({ error: 'Section Label (misal VOICES & DISPATCHES) wajib diisi.' });
  }
  if (sectionLabel.length > 80) {
    return res.status(400).json({ error: 'Section Label maksimal 80 karakter.' });
  }
  if (!sectionTitle) {
    return res.status(400).json({ error: 'Section Title wajib diisi.' });
  }
  if (sectionTitle.length > 180) {
    return res.status(400).json({ error: 'Section Title maksimal 180 karakter.' });
  }
  if (!sectionDescription) {
    return res.status(400).json({ error: 'Section Description wajib diisi.' });
  }
  if (sectionDescription.length > 600) {
    return res.status(400).json({ error: 'Section Description maksimal 600 karakter.' });
  }

  const ctaIsActive =
    secInput.cta_is_active !== undefined
      ? Boolean(secInput.cta_is_active)
      : currentBundle.section.cta_is_active;

  if (ctaIsActive && !ctaText) {
    return res.status(400).json({ error: 'Teks tombol CTA utama wajib diisi saat tombol aktif.' });
  }

  const destType: FeaturedCtaDestinationType =
    secInput.destination_type === 'custom_url'
      ? 'custom_url'
      : secInput.destination_type === 'internal_page'
        ? 'internal_page'
        : currentBundle.section.destination_type;

  const pageIdVal =
    destType === 'internal_page'
      ? String(
          secInput.page_id !== undefined ? secInput.page_id : currentBundle.section.page_id || 'stories'
        )
          .trim()
          .slice(0, 160)
      : null;

  const customUrlVal =
    destType === 'custom_url'
      ? String(
          secInput.custom_url !== undefined ? secInput.custom_url : currentBundle.section.custom_url || ''
        )
          .trim()
          .slice(0, 500)
      : null;

  if (ctaIsActive && destType === 'internal_page' && !pageIdVal) {
    return res.status(400).json({ error: 'Pilih halaman internal tujuan untuk tombol CTA utama.' });
  }
  if (ctaIsActive && destType === 'custom_url' && !customUrlVal) {
    return res.status(400).json({ error: 'Masukkan Custom URL tujuan untuk tombol CTA utama.' });
  }

  const storyIdSet = new Set(currentBundle.stories.map((s) => s.id));
  const candidateFeatured = Array.isArray(body.featured_stories)
    ? body.featured_stories
    : currentBundle.featured_stories;

  const seenIds = new Set<string>();
  const sanitizedFeatured: FeaturedStoryItemRecord[] = [];
  for (const rawItem of candidateFeatured) {
    if (!rawItem || typeof rawItem !== 'object') continue;
    const stId = String(rawItem.story_id || '').trim();
    if (!stId || !storyIdSet.has(stId) || seenIds.has(stId)) continue;
    seenIds.add(stId);
    sanitizedFeatured.push({
      id:
        String(rawItem.id || `featured-item-${String(sanitizedFeatured.length + 1).padStart(2, '0')}`)
          .replace(/[^a-zA-Z0-9_-]/g, '-')
          .slice(0, 128) || `featured-item-${sanitizedFeatured.length + 1}`,
      story_id: stId,
      display_order: sanitizedFeatured.length + 1,
      is_active: rawItem.is_active !== false,
    });
  }

  const nowISO = new Date().toISOString();
  const nextSection: FeaturedStoriesSectionConfig = {
    id: 'global',
    section_label: sectionLabel,
    section_title: sectionTitle,
    section_description: sectionDescription,
    cta_text: ctaText || 'See all stories',
    destination_type: destType,
    page_id: destType === 'internal_page' ? pageIdVal : null,
    custom_url: destType === 'custom_url' ? customUrlVal : null,
    open_in_new_tab:
      destType === 'custom_url'
        ? secInput.open_in_new_tab !== undefined
          ? Boolean(secInput.open_in_new_tab)
          : currentBundle.section.open_in_new_tab
        : false,
    cta_is_active: ctaIsActive,
    is_active:
      secInput.is_active !== undefined ? Boolean(secInput.is_active) : currentBundle.section.is_active,
    updated_at: nowISO,
  };

  writeJsonFile(FEATURED_STORIES_CONFIG_FILE, {
    section: nextSection,
    featured_stories: sanitizedFeatured,
  });

  const finalBundle = readAndNormalizeFeaturedStoriesBundle();
  syncLegacyHomepageFeaturedStories(finalBundle);

  const actor = getActorFromRequest(req);
  const activeCount = finalBundle.featured_stories.filter((f) => {
    const st = finalBundle.stories.find((s) => s.id === f.story_id);
    return f.is_active && st?.status === 'published';
  }).length;

  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Published Featured Stories Section',
    target: finalBundle.section.section_title,
    summary: `Published "${finalBundle.section.section_label} — ${finalBundle.section.section_title}" (${activeCount} active published Featured Stories, Section Status: ${finalBundle.section.is_active ? 'Active' : 'Inactive'}).`,
    publishingStatus: 'published',
  });

  return res.json({
    success: true,
    data: finalBundle,
  });
});

// ==========================================
// COMMUNITY FEEDBACK & BENEFICIARY VOICES MANAGEMENT API
// ==========================================

const ALLOWED_VOICE_CONSENT_TYPES: CommunityConsentType[] = [
  'written',
  'documented_verbal',
  'digital_form',
  'community_agreement',
  'none',
];

const ALLOWED_IDENTITY_MODES: IdentityDisplayMode[] = [
  'real_name',
  'pseudonym',
  'initials',
  'hidden',
];

function deriveServerInitials(rawName: string): string {
  const cleaned = String(rawName || '').trim();
  if (!cleaned) return 'Warga Komunitas';
  const honorifics = ['ibu', 'bapak', 'mama', 'bapa', 'pak', 'bu', 'kak'];
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Warga Komunitas';

  if (parts.length >= 2 && honorifics.includes(parts[0].toLowerCase())) {
    const restInitials = parts
      .slice(1)
      .map((p) => `${p.charAt(0).toUpperCase()}.`)
      .join(' ');
    return `${parts[0]} ${restInitials}`.trim();
  }
  return parts.map((p) => `${p.charAt(0).toUpperCase()}.`).join(' ');
}

function computeServerSafeIdentity(input: {
  person_name?: string;
  display_name?: string;
  identity_display_mode?: string;
  allow_real_name?: boolean;
}): { mode: IdentityDisplayMode; displayName: string } {
  const allowReal = Boolean(input.allow_real_name);
  let mode: IdentityDisplayMode = ALLOWED_IDENTITY_MODES.includes(
    input.identity_display_mode as IdentityDisplayMode
  )
    ? (input.identity_display_mode as IdentityDisplayMode)
    : allowReal
      ? 'real_name'
      : 'initials';

  if (!allowReal && mode === 'real_name') {
    mode = 'initials';
  }

  const personName = String(input.person_name || '').trim();
  const explicitDisplay = String(input.display_name || '').trim();

  if (mode === 'hidden') {
    return { mode: 'hidden', displayName: '' };
  }
  if (mode === 'initials') {
    const computed =
      explicitDisplay && explicitDisplay.toLowerCase() !== personName.toLowerCase()
        ? explicitDisplay
        : deriveServerInitials(personName);
    return { mode: 'initials', displayName: computed.slice(0, 160) };
  }
  if (mode === 'pseudonym') {
    if (
      explicitDisplay &&
      (allowReal || explicitDisplay.toLowerCase() !== personName.toLowerCase())
    ) {
      return { mode: 'pseudonym', displayName: explicitDisplay.slice(0, 160) };
    }
    return {
      mode: 'pseudonym',
      displayName: `${deriveServerInitials(personName)} (Nama Samaran)`.slice(0, 160),
    };
  }

  return {
    mode: 'real_name',
    displayName: (explicitDisplay || personName || 'Mitra Komunitas').slice(0, 160),
  };
}

function normalizeVoiceFocalPosition(raw?: string | null): string {
  const val = String(raw || 'center').trim();
  if (
    /^(top-left|top-center|top-right|center-left|center|center-right|bottom-left|bottom-center|bottom-right|custom:[0-9]{1,3},[0-9]{1,3})$/.test(
      val
    )
  ) {
    return val;
  }
  return 'center';
}

function normalizeCommunityVoiceStatus(raw?: unknown): CommunityVoiceStatus {
  if (raw === 'published' || raw === 'archived' || raw === 'draft') {
    return raw;
  }
  return 'draft';
}

function readAndNormalizeCommunityVoicesBundle(): CommunityVoicesBundle {
  const rawSection = readJsonFile<Partial<CommunityVoicesSectionConfig>>(
    COMMUNITY_VOICES_CONFIG_FILE,
    DEFAULT_COMMUNITY_VOICES_SECTION
  );
  const rawVoices = readJsonFile<Partial<CommunityVoiceRecord>[]>(
    COMMUNITY_VOICES_FILE,
    DEFAULT_COMMUNITY_VOICES
  );

  const nowISO = new Date().toISOString();
  const section: CommunityVoicesSectionConfig = {
    id: 'global',
    section_label:
      String(
        rawSection?.section_label || DEFAULT_COMMUNITY_VOICES_SECTION.section_label
      )
        .trim()
        .slice(0, 80) || DEFAULT_COMMUNITY_VOICES_SECTION.section_label,
    section_title:
      String(
        rawSection?.section_title || DEFAULT_COMMUNITY_VOICES_SECTION.section_title
      )
        .trim()
        .slice(0, 180) || DEFAULT_COMMUNITY_VOICES_SECTION.section_title,
    section_description:
      String(
        rawSection?.section_description || DEFAULT_COMMUNITY_VOICES_SECTION.section_description
      )
        .trim()
        .slice(0, 600) || DEFAULT_COMMUNITY_VOICES_SECTION.section_description,
    is_active:
      rawSection?.is_active !== undefined ? Boolean(rawSection.is_active) : true,
    updated_at: String(rawSection?.updated_at || nowISO),
  };

  const sortedRaw = (Array.isArray(rawVoices) ? rawVoices : DEFAULT_COMMUNITY_VOICES)
    .slice()
    .sort((a, b) => (Number(a.display_order) || 999) - (Number(b.display_order) || 999));

  const voices: CommunityVoiceRecord[] = sortedRaw.map((v, idx) => {
    const cleanId =
      String(v.id || `voice-${String(idx + 1).padStart(2, '0')}`)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 128) || `voice-${idx + 1}`;

    const consentType: CommunityConsentType = ALLOWED_VOICE_CONSENT_TYPES.includes(
      v.consent_type as CommunityConsentType
    )
      ? (v.consent_type as CommunityConsentType)
      : 'none';
    const consentDate = String(v.consent_date || '').trim().slice(0, 20);
    const consentConfirmed =
      Boolean(v.consent_confirmed) && consentDate.length >= 1 && consentType !== 'none';

    let statusVal = normalizeCommunityVoiceStatus(v.status);
    if (statusVal === 'published' && !consentConfirmed) {
      statusVal = 'draft';
    }

    const allowRealName = Boolean(v.allow_real_name);
    const allowPhotoDisplay = v.allow_photo_display !== undefined ? Boolean(v.allow_photo_display) : false;
    const useAnonymousPhoto = !allowPhotoDisplay || Boolean(v.use_anonymous_photo);

    const { mode, displayName } = computeServerSafeIdentity({
      person_name: v.person_name,
      display_name: v.display_name,
      identity_display_mode: v.identity_display_mode,
      allow_real_name: allowRealName,
    });

    const anonUrl =
      String(v.anonymous_image_url || '/branding/community-anon-landscape.svg')
        .trim()
        .slice(0, 1000) || '/branding/community-anon-landscape.svg';
    const imgUrl = String(v.image_url || anonUrl).trim().slice(0, 1000) || anonUrl;

    return {
      id: cleanId,
      quote: String(v.quote || '').trim().slice(0, 1200),
      person_name: String(v.person_name || '').trim().slice(0, 160),
      display_name: displayName,
      identity_display_mode: mode,
      role_description: String(v.role_description || '').trim().slice(0, 180),
      location: String(v.location || '').trim().slice(0, 140),
      project_name: String(v.project_name || '').trim().slice(0, 180),
      image_url: imgUrl,
      anonymous_image_url: anonUrl,
      image_alt:
        String(v.image_alt || 'Dokumentasi komunitas WIJNA').trim().slice(0, 240) ||
        'Dokumentasi komunitas WIJNA',
      image_original_name:
        String(v.image_original_name || 'community-voice.webp').trim().slice(0, 240) ||
        'community-voice.webp',
      image_size_original: Math.max(0, Math.round(Number(v.image_size_original) || 0)),
      image_size_optimized: Math.max(0, Math.round(Number(v.image_size_optimized) || 0)),
      image_width: Math.max(0, Math.round(Number(v.image_width) || 1600)),
      image_height: Math.max(0, Math.round(Number(v.image_height) || 1067)),
      focal_position: normalizeVoiceFocalPosition(v.focal_position),
      show_quote: v.show_quote !== false,
      show_name: v.show_name !== false,
      show_role: v.show_role !== false,
      show_location: v.show_location !== false,
      show_project: v.show_project !== false,
      consent_confirmed: consentConfirmed,
      consent_date: consentDate,
      consent_type: consentType,
      publication_permission: String(v.publication_permission || '').trim().slice(0, 500),
      allow_real_name: allowRealName,
      allow_photo_display: allowPhotoDisplay,
      use_anonymous_photo: useAnonymousPhoto,
      status: statusVal,
      display_order: idx + 1,
      created_at: String(v.created_at || nowISO),
      updated_at: String(v.updated_at || nowISO),
    };
  });

  return { section, voices };
}

function syncLegacyHomepageCommunityVoices(bundle: CommunityVoicesBundle) {
  const publishedConsented = bundle.voices.filter(
    (v) => v.status === 'published' && v.consent_confirmed
  );
  const mappedItems = publishedConsented.map((v) => {
    const safePhoto =
      !v.allow_photo_display || v.use_anonymous_photo ? v.anonymous_image_url : v.image_url;
    const safeName =
      v.show_name && v.identity_display_mode !== 'hidden' ? v.display_name : '';
    return {
      id: v.id,
      quote: v.show_quote ? v.quote : '',
      name: safeName,
      role: v.show_role ? v.role_description : '',
      location: v.show_location ? v.location : '',
      feedbackSource: v.show_project ? v.project_name : '',
      associatedProject: v.show_project ? v.project_name : '',
      avatarUrl: safePhoto,
      activityImageUrl: safePhoto,
      activityCaption: v.image_alt,
    };
  });

  for (const targetFile of [HOMEPAGE_FILE, DRAFT_HOMEPAGE_FILE]) {
    const hp = normalizeHomepageContent(
      readJsonFile<HomepageContent>(targetFile, DEFAULT_HOMEPAGE_CONTENT)
    );
    hp.testimoniesSection = {
      eyebrow: bundle.section.section_label,
      heading: bundle.section.section_title,
      description: bundle.section.section_description,
      items: mappedItems,
    };
    writeJsonFile(targetFile, hp);
  }
}

// 1. GET COMMUNITY VOICES BUNDLE
app.get('/api/community-voices-bundle', (req, res) => {
  const bundle = readAndNormalizeCommunityVoicesBundle();
  return res.json(bundle);
});

// 2. UPLOAD & WEBP-OPTIMIZE COMMUNITY VOICE PHOTO
app.post('/api/community-voices/upload-image', async (req, res) => {
  const { fileName, mimeType, dataBase64 } = req.body as {
    fileName?: string;
    mimeType?: string;
    dataBase64?: string;
  };

  if (!fileName || !dataBase64) {
    return res.status(400).json({ error: 'Nama file dan data gambar wajib dikirim.' });
  }

  const lowerMime = String(mimeType || '').toLowerCase();
  const ext = path.extname(fileName).toLowerCase();
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];

  if (!allowedMimes.includes(lowerMime) && !allowedExts.includes(ext)) {
    return res.status(400).json({
      error: 'Format gambar tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.',
    });
  }

  try {
    const cleanBase64 = dataBase64.replace(/^data:[^;]+;base64,/, '');
    const originalBuffer = Buffer.from(cleanBase64, 'base64');
    const originalSize = originalBuffer.length;

    if (originalSize <= 0) {
      return res.status(400).json({ error: 'File gambar kosong atau rusak.' });
    }
    if (originalSize > 15 * 1024 * 1024) {
      return res.status(400).json({
        error: 'Ukuran file melebihi batas maksimal 15 MB. Pilih foto dengan ukuran lebih kecil.',
      });
    }

    let { data: optimizedBuffer, info } = await sharp(originalBuffer)
      .rotate()
      .resize({
        width: 1600,
        height: 1100,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 80, effort: 4 })
      .toBuffer({ resolveWithObject: true });

    if (optimizedBuffer.length >= originalSize && originalSize > 16 * 1024) {
      const tighter = await sharp(originalBuffer)
        .rotate()
        .resize({
          width: 1400,
          height: 960,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 68, effort: 5 })
        .toBuffer({ resolveWithObject: true });
      optimizedBuffer = tighter.data;
      info = tighter.info;
    }

    const safeBase =
      path
        .basename(fileName, path.extname(fileName))
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 60) || 'community-voice';

    const outFileName = `voice-${Date.now()}-${safeBase}.webp`;
    const outPath = path.join(UPLOADS_DIR, outFileName);
    fs.writeFileSync(outPath, optimizedBuffer);

    const publicUrl = `/uploads/${outFileName}`;

    // Register in Media Library automatically
    const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
    const newMediaItem: MediaItem = {
      id: `media-voice-${Date.now().toString(36)}`,
      name: outFileName,
      url: publicUrl,
      mimeType: 'image/webp',
      sizeBytes: optimizedBuffer.length,
      width: info.width,
      height: info.height,
      altText: safeBase.replace(/-/g, ' '),
      caption: `Optimized WebP Community Voice Image (Original: ${fileName})`,
      category: 'Stories & Testimonials',
      uploadedAt: new Date().toISOString(),
      usedIn: [],
    };
    mediaList.unshift(newMediaItem);
    writeJsonFile(MEDIA_FILE, mediaList);

    return res.json({
      success: true,
      image: {
        image_url: publicUrl,
        image_original_name: fileName,
        image_size_original: originalSize,
        image_size_optimized: optimizedBuffer.length,
        image_width: info.width,
        image_height: info.height,
        format: 'webp',
      },
    });
  } catch (err) {
    console.error('Community voice image upload/optimization error:', err);
    return res.status(400).json({
      error: 'Gagal memproses dan mengoptimalkan foto Community Voice. Pastikan file gambar valid.',
    });
  }
});

// 3. SELECT & OPTIMIZE COMMUNITY VOICE PHOTO FROM MEDIA LIBRARY
app.post('/api/community-voices/select-media', async (req, res) => {
  const { mediaId } = req.body as { mediaId?: string };
  if (!mediaId) {
    return res.status(400).json({ error: 'ID Media Library wajib dipilih.' });
  }

  const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const found = mediaList.find((m) => m.id === mediaId);
  if (!found) {
    return res.status(404).json({ error: 'Aset tidak ditemukan pada Media Library.' });
  }

  const cleanUrl = String(found.url || '').split('?')[0];
  const lowerMime = String(found.mimeType || '').toLowerCase();

  if (cleanUrl.startsWith('/branding/community-anon-')) {
    return res.json({
      success: true,
      altText: found.altText || found.name,
      image: {
        image_url: cleanUrl,
        image_original_name: found.name,
        image_size_original: found.sizeBytes || 1480,
        image_size_optimized: found.sizeBytes || 1480,
        image_width: found.width || 1600,
        image_height: found.height || 1067,
        format: 'svg',
      },
    });
  }

  if (
    lowerMime.includes('svg') ||
    lowerMime.includes('icon') ||
    cleanUrl.endsWith('.svg') ||
    cleanUrl.endsWith('.ico')
  ) {
    return res.status(400).json({
      error: 'Pilih foto dokumentasi berformat JPG, PNG, atau WEBP untuk Community Voice.',
    });
  }

  try {
    const sourceBuffer = await readLocalOrSafeRemoteMedia(found.url);

    if (sourceBuffer && sourceBuffer.length > 0) {
      const meta = await sharp(sourceBuffer).metadata();
      if (
        (cleanUrl.startsWith('/uploads/') || cleanUrl.startsWith('/assets/')) &&
        meta.format === 'webp' &&
        (meta.width || 0) <= 1600 &&
        sourceBuffer.length <= 450 * 1024
      ) {
        return res.json({
          success: true,
          altText: found.altText || found.name,
          image: {
            image_url: cleanUrl,
            image_original_name: found.name,
            image_size_original: found.sizeBytes || sourceBuffer.length,
            image_size_optimized: sourceBuffer.length,
            image_width: meta.width || found.width || 1600,
            image_height: meta.height || found.height || 1067,
            format: 'webp',
          },
        });
      }

      const { data: optimizedBuffer, info } = await sharp(sourceBuffer)
        .rotate()
        .resize({
          width: 1600,
          height: 1100,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 80, effort: 4 })
        .toBuffer({ resolveWithObject: true });

      const baseSlug =
        path
          .basename(found.name, path.extname(found.name))
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
          .slice(0, 50) || 'voice-media';
      const outName = `voice-lib-${Date.now()}-${baseSlug}.webp`;
      fs.writeFileSync(path.join(UPLOADS_DIR, outName), optimizedBuffer);

      return res.json({
        success: true,
        altText: found.altText || found.name,
        image: {
          image_url: `/uploads/${outName}`,
          image_original_name: found.name,
          image_size_original: sourceBuffer.length,
          image_size_optimized: optimizedBuffer.length,
          image_width: info.width,
          image_height: info.height,
          format: 'webp',
        },
      });
    }

    return res.json({
      success: true,
      altText: found.altText || found.name,
      image: {
        image_url: found.url,
        image_original_name: found.name,
        image_size_original: found.sizeBytes || 0,
        image_size_optimized: found.sizeBytes || 0,
        image_width: found.width || 1600,
        image_height: found.height || 1067,
        format: lowerMime.includes('webp') ? 'webp' : 'jpeg',
      },
    });
  } catch (err) {
    console.error('Community voice select-media optimization error:', err);
    return res.status(400).json({
      error: 'Gagal memproses gambar dari Media Library.',
    });
  }
});

// 4. CREATE NEW COMMUNITY VOICE RECORD (WITH SAFEGUARDING CONSENT HARD GATE)
app.post('/api/community-voices', (req, res) => {
  const body = req.body as Partial<CommunityVoiceRecord>;
  const currentBundle = readAndNormalizeCommunityVoicesBundle();

  const quote = String(body.quote || '').trim();
  const personName = String(body.person_name || '').trim();
  const imageAlt = String(body.image_alt || '').trim();
  const anonUrl =
    String(body.anonymous_image_url || '/branding/community-anon-landscape.svg')
      .trim()
      .slice(0, 1000) || '/branding/community-anon-landscape.svg';
  const rawImgUrl = String(body.image_url || anonUrl).trim().slice(0, 1000) || anonUrl;

  if (!quote) {
    return res.status(400).json({ error: 'Kutipan / feedback komunitas (Quote) wajib diisi.' });
  }
  if (quote.length > 1200) {
    return res.status(400).json({ error: 'Kutipan / feedback maksimal 1200 karakter.' });
  }
  if (!personName) {
    return res.status(400).json({
      error: 'Nama internal pemberi feedback wajib dicatat untuk arsip safeguarding (dapat disamarkan/disembunyikan di publik).',
    });
  }
  if (!imageAlt) {
    return res.status(400).json({ error: 'Alt text gambar wajib diisi untuk aksesibilitas.' });
  }

  const requestedStatus = normalizeCommunityVoiceStatus(body.status);
  const consentType: CommunityConsentType = ALLOWED_VOICE_CONSENT_TYPES.includes(
    body.consent_type as CommunityConsentType
  )
    ? (body.consent_type as CommunityConsentType)
    : 'none';
  const consentDate = String(body.consent_date || '').trim().slice(0, 20);
  const isConsentValid =
    Boolean(body.consent_confirmed) && consentDate.length >= 1 && consentType !== 'none';

  // HARD SAFEGUARDING GATE: Cannot publish without verified consent, date, and consent type
  if (requestedStatus === 'published' && !isConsentValid) {
    return res.status(400).json({
      error:
        'Publikasi ditolak: Persetujuan (Consent) pemberi feedback, tanggal persetujuan, dan jenis persetujuan wajib dikonfirmasi terlebih dahulu sebelum dipublikasikan.',
    });
  }

  const allowRealName = Boolean(body.allow_real_name);
  if (
    requestedStatus === 'published' &&
    body.identity_display_mode === 'real_name' &&
    !allowRealName
  ) {
    return res.status(400).json({
      error:
        'Publikasi ditolak: Nama asli tidak dapat ditampilkan karena izin penampilan nama asli belum disetujui. Pilih Nama Samaran, Inisial, atau Sembunyikan Nama.',
    });
  }

  const allowPhotoDisplay = Boolean(body.allow_photo_display);
  const useAnonymousPhoto = !allowPhotoDisplay || Boolean(body.use_anonymous_photo);

  const { mode, displayName } = computeServerSafeIdentity({
    person_name: personName,
    display_name: body.display_name,
    identity_display_mode: body.identity_display_mode,
    allow_real_name: allowRealName,
  });

  const nowISO = new Date().toISOString();
  const newId = `voice-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const newVoice: CommunityVoiceRecord = {
    id: newId,
    quote,
    person_name: personName.slice(0, 160),
    display_name: displayName,
    identity_display_mode: mode,
    role_description: String(body.role_description || '').trim().slice(0, 180),
    location: String(body.location || '').trim().slice(0, 140),
    project_name: String(body.project_name || '').trim().slice(0, 180),
    image_url: rawImgUrl,
    anonymous_image_url: anonUrl,
    image_alt: imageAlt.slice(0, 240),
    image_original_name:
      String(body.image_original_name || 'community-voice.webp').trim().slice(0, 240) ||
      'community-voice.webp',
    image_size_original: Math.max(0, Math.round(Number(body.image_size_original) || 0)),
    image_size_optimized: Math.max(0, Math.round(Number(body.image_size_optimized) || 0)),
    image_width: Math.max(0, Math.round(Number(body.image_width) || 1600)),
    image_height: Math.max(0, Math.round(Number(body.image_height) || 1067)),
    focal_position: normalizeVoiceFocalPosition(body.focal_position),
    show_quote: body.show_quote !== false,
    show_name: body.show_name !== false,
    show_role: body.show_role !== false,
    show_location: body.show_location !== false,
    show_project: body.show_project !== false,
    consent_confirmed: isConsentValid,
    consent_date: consentDate,
    consent_type: consentType,
    publication_permission: String(body.publication_permission || '').trim().slice(0, 500),
    allow_real_name: allowRealName,
    allow_photo_display: allowPhotoDisplay,
    use_anonymous_photo: useAnonymousPhoto,
    status: requestedStatus,
    display_order: currentBundle.voices.length + 1,
    created_at: nowISO,
    updated_at: nowISO,
  };

  const nextVoices = [...currentBundle.voices, newVoice];
  writeJsonFile(COMMUNITY_VOICES_FILE, nextVoices);

  const finalBundle = readAndNormalizeCommunityVoicesBundle();
  syncLegacyHomepageCommunityVoices(finalBundle);

  const savedVoice = finalBundle.voices.find((v) => v.id === newId) || newVoice;
  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action:
      savedVoice.status === 'published'
        ? 'Published Community Voice'
        : 'Saved Community Voice Draft',
    target: savedVoice.display_name || 'Anonim / Komunitas',
    summary: `Created Community Voice (${savedVoice.identity_display_mode}, consent: ${savedVoice.consent_confirmed ? savedVoice.consent_type : 'unconfirmed'}, status: ${savedVoice.status}).`,
    publishingStatus: savedVoice.status === 'published' ? 'published' : 'draft',
  });

  return res.status(201).json({
    success: true,
    voice: savedVoice,
    data: finalBundle,
  });
});

// 5. UPDATE EXISTING COMMUNITY VOICE RECORD (WITH SAFEGUARDING CONSENT HARD GATE)
app.put('/api/community-voices/:id', (req, res) => {
  const { id } = req.params;
  const body = req.body as Partial<CommunityVoiceRecord>;
  const currentBundle = readAndNormalizeCommunityVoicesBundle();
  const existing = currentBundle.voices.find((v) => v.id === id);

  if (!existing) {
    return res.status(404).json({ error: 'Data Community Voice tidak ditemukan.' });
  }

  const quote = body.quote !== undefined ? String(body.quote).trim() : existing.quote;
  const personName =
    body.person_name !== undefined ? String(body.person_name).trim() : existing.person_name;
  const imageAlt =
    body.image_alt !== undefined ? String(body.image_alt).trim() : existing.image_alt;

  if (!quote) {
    return res.status(400).json({ error: 'Kutipan / feedback komunitas (Quote) wajib diisi.' });
  }
  if (quote.length > 1200) {
    return res.status(400).json({ error: 'Kutipan / feedback maksimal 1200 karakter.' });
  }
  if (!personName) {
    return res.status(400).json({
      error: 'Nama internal pemberi feedback wajib dicatat untuk arsip safeguarding.',
    });
  }
  if (!imageAlt) {
    return res.status(400).json({ error: 'Alt text gambar wajib diisi untuk aksesibilitas.' });
  }

  const nextStatus =
    body.status !== undefined ? normalizeCommunityVoiceStatus(body.status) : existing.status;

  const nextConsentType: CommunityConsentType =
    body.consent_type !== undefined
      ? ALLOWED_VOICE_CONSENT_TYPES.includes(body.consent_type)
        ? body.consent_type
        : 'none'
      : existing.consent_type;

  const nextConsentDate =
    body.consent_date !== undefined
      ? String(body.consent_date || '').trim().slice(0, 20)
      : existing.consent_date;

  const rawConsentConfirmed =
    body.consent_confirmed !== undefined
      ? Boolean(body.consent_confirmed)
      : existing.consent_confirmed;

  const isConsentValid =
    rawConsentConfirmed && nextConsentDate.length >= 1 && nextConsentType !== 'none';

  // HARD SAFEGUARDING GATE: Reject publication if consent is not confirmed
  if (nextStatus === 'published' && !isConsentValid) {
    return res.status(400).json({
      error:
        'Publikasi ditolak: Persetujuan (Consent) pemberi feedback, tanggal persetujuan, dan jenis persetujuan wajib dikonfirmasi terlebih dahulu sebelum dipublikasikan.',
    });
  }

  const nextAllowRealName =
    body.allow_real_name !== undefined ? Boolean(body.allow_real_name) : existing.allow_real_name;
  const candidateMode =
    body.identity_display_mode !== undefined
      ? body.identity_display_mode
      : existing.identity_display_mode;

  if (nextStatus === 'published' && candidateMode === 'real_name' && !nextAllowRealName) {
    return res.status(400).json({
      error:
        'Publikasi ditolak: Nama asli tidak dapat ditampilkan karena izin penampilan nama asli belum disetujui. Pilih Nama Samaran, Inisial, atau Sembunyikan Nama.',
    });
  }

  const nextAllowPhoto =
    body.allow_photo_display !== undefined
      ? Boolean(body.allow_photo_display)
      : existing.allow_photo_display;
  const nextUseAnonPhoto =
    !nextAllowPhoto ||
    (body.use_anonymous_photo !== undefined
      ? Boolean(body.use_anonymous_photo)
      : existing.use_anonymous_photo);

  const { mode, displayName } = computeServerSafeIdentity({
    person_name: personName,
    display_name: body.display_name !== undefined ? body.display_name : existing.display_name,
    identity_display_mode: candidateMode,
    allow_real_name: nextAllowRealName,
  });

  const anonUrl =
    body.anonymous_image_url !== undefined
      ? String(body.anonymous_image_url || '/branding/community-anon-landscape.svg')
          .trim()
          .slice(0, 1000) || '/branding/community-anon-landscape.svg'
      : existing.anonymous_image_url;

  const rawImgUrl =
    body.image_url !== undefined
      ? String(body.image_url || anonUrl).trim().slice(0, 1000) || anonUrl
      : existing.image_url;

  const nowISO = new Date().toISOString();
  const updatedVoice: CommunityVoiceRecord = {
    ...existing,
    quote,
    person_name: personName.slice(0, 160),
    display_name: displayName,
    identity_display_mode: mode,
    role_description:
      body.role_description !== undefined
        ? String(body.role_description).trim().slice(0, 180)
        : existing.role_description,
    location:
      body.location !== undefined
        ? String(body.location).trim().slice(0, 140)
        : existing.location,
    project_name:
      body.project_name !== undefined
        ? String(body.project_name).trim().slice(0, 180)
        : existing.project_name,
    image_url: rawImgUrl,
    anonymous_image_url: anonUrl,
    image_alt: imageAlt.slice(0, 240),
    image_original_name:
      body.image_original_name !== undefined
        ? String(body.image_original_name).trim().slice(0, 240) || existing.image_original_name
        : existing.image_original_name,
    image_size_original:
      body.image_size_original !== undefined
        ? Math.max(0, Math.round(Number(body.image_size_original) || 0))
        : existing.image_size_original,
    image_size_optimized:
      body.image_size_optimized !== undefined
        ? Math.max(0, Math.round(Number(body.image_size_optimized) || 0))
        : existing.image_size_optimized,
    image_width:
      body.image_width !== undefined
        ? Math.max(0, Math.round(Number(body.image_width) || 1600))
        : existing.image_width,
    image_height:
      body.image_height !== undefined
        ? Math.max(0, Math.round(Number(body.image_height) || 1067))
        : existing.image_height,
    focal_position:
      body.focal_position !== undefined
        ? normalizeVoiceFocalPosition(body.focal_position)
        : existing.focal_position,
    show_quote: body.show_quote !== undefined ? Boolean(body.show_quote) : existing.show_quote,
    show_name: body.show_name !== undefined ? Boolean(body.show_name) : existing.show_name,
    show_role: body.show_role !== undefined ? Boolean(body.show_role) : existing.show_role,
    show_location:
      body.show_location !== undefined ? Boolean(body.show_location) : existing.show_location,
    show_project:
      body.show_project !== undefined ? Boolean(body.show_project) : existing.show_project,
    consent_confirmed: isConsentValid,
    consent_date: nextConsentDate,
    consent_type: nextConsentType,
    publication_permission:
      body.publication_permission !== undefined
        ? String(body.publication_permission).trim().slice(0, 500)
        : existing.publication_permission,
    allow_real_name: nextAllowRealName,
    allow_photo_display: nextAllowPhoto,
    use_anonymous_photo: nextUseAnonPhoto,
    status: nextStatus,
    display_order:
      body.display_order !== undefined
        ? Math.max(1, Math.round(Number(body.display_order) || existing.display_order))
        : existing.display_order,
    updated_at: nowISO,
  };

  const nextVoices = currentBundle.voices.map((v) => (v.id === id ? updatedVoice : v));
  writeJsonFile(COMMUNITY_VOICES_FILE, nextVoices);

  const finalBundle = readAndNormalizeCommunityVoicesBundle();
  syncLegacyHomepageCommunityVoices(finalBundle);

  const savedVoice = finalBundle.voices.find((v) => v.id === id) || updatedVoice;
  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Updated Community Voice',
    target: savedVoice.display_name || 'Anonim / Komunitas',
    summary: `Updated Community Voice (${savedVoice.identity_display_mode}, consent: ${savedVoice.consent_confirmed ? savedVoice.consent_type : 'unconfirmed'}, status: ${savedVoice.status}).`,
    publishingStatus:
      savedVoice.status === 'published'
        ? 'published'
        : savedVoice.status === 'archived'
          ? 'archived'
          : 'draft',
  });

  return res.json({
    success: true,
    voice: savedVoice,
    data: finalBundle,
  });
});

// 6. DELETE COMMUNITY VOICE RECORD
app.delete('/api/community-voices/:id', (req, res) => {
  const { id } = req.params;
  const currentBundle = readAndNormalizeCommunityVoicesBundle();
  const target = currentBundle.voices.find((v) => v.id === id);

  if (!target) {
    return res.status(404).json({ error: 'Data Community Voice tidak ditemukan.' });
  }

  const remaining = currentBundle.voices
    .filter((v) => v.id !== id)
    .map((v, idx) => ({
      ...v,
      display_order: idx + 1,
    }));

  writeJsonFile(COMMUNITY_VOICES_FILE, remaining);
  const finalBundle = readAndNormalizeCommunityVoicesBundle();
  syncLegacyHomepageCommunityVoices(finalBundle);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Deleted Community Voice',
    target: target.display_name || 'Anonim / Komunitas',
    summary: `Removed Community Voice (${target.id}) from Community Feedback & Beneficiary Voices.`,
    publishingStatus: 'unpublished',
  });

  return res.json({
    success: true,
    deletedId: id,
    data: finalBundle,
  });
});

// 7. UPDATE SECTION SETTINGS & SLIDER DISPLAY ORDER (CONTENT EDITABLE, DESIGN LOCKED)
app.put('/api/community-voices-section', (req, res) => {
  const body = req.body as {
    section?: Partial<CommunityVoicesSectionConfig>;
    orderedVoiceIds?: string[];
  };

  const currentBundle = readAndNormalizeCommunityVoicesBundle();
  const secInput = body.section || {};

  const sectionLabel =
    secInput.section_label !== undefined
      ? String(secInput.section_label).trim()
      : currentBundle.section.section_label;
  const sectionTitle =
    secInput.section_title !== undefined
      ? String(secInput.section_title).trim()
      : currentBundle.section.section_title;
  const sectionDescription =
    secInput.section_description !== undefined
      ? String(secInput.section_description).trim()
      : currentBundle.section.section_description;

  if (!sectionLabel) {
    return res.status(400).json({ error: 'Section Label wajib diisi.' });
  }
  if (sectionLabel.length > 80) {
    return res.status(400).json({ error: 'Section Label maksimal 80 karakter.' });
  }
  if (!sectionTitle) {
    return res.status(400).json({ error: 'Section Title wajib diisi.' });
  }
  if (sectionTitle.length > 180) {
    return res.status(400).json({ error: 'Section Title maksimal 180 karakter.' });
  }
  if (!sectionDescription) {
    return res.status(400).json({ error: 'Section Description wajib diisi.' });
  }
  if (sectionDescription.length > 600) {
    return res.status(400).json({ error: 'Section Description maksimal 600 karakter.' });
  }

  const nowISO = new Date().toISOString();
  // Strictly pick content-editable fields ONLY (design-locked fields like panelBg, fontSize, colors are ignored)
  const nextSection: CommunityVoicesSectionConfig = {
    id: 'global',
    section_label: sectionLabel,
    section_title: sectionTitle,
    section_description: sectionDescription,
    is_active:
      secInput.is_active !== undefined ? Boolean(secInput.is_active) : currentBundle.section.is_active,
    updated_at: nowISO,
  };

  writeJsonFile(COMMUNITY_VOICES_CONFIG_FILE, nextSection);

  if (Array.isArray(body.orderedVoiceIds) && body.orderedVoiceIds.length > 0) {
    const byId = new Map(currentBundle.voices.map((v) => [v.id, v]));
    const reordered: CommunityVoiceRecord[] = [];
    const seen = new Set<string>();

    for (const rawId of body.orderedVoiceIds) {
      const idStr = String(rawId || '').trim();
      const item = byId.get(idStr);
      if (item && !seen.has(idStr)) {
        seen.add(idStr);
        reordered.push({ ...item, display_order: reordered.length + 1, updated_at: nowISO });
      }
    }
    for (const item of currentBundle.voices) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        reordered.push({ ...item, display_order: reordered.length + 1 });
      }
    }
    writeJsonFile(COMMUNITY_VOICES_FILE, reordered);
  }

  const finalBundle = readAndNormalizeCommunityVoicesBundle();
  syncLegacyHomepageCommunityVoices(finalBundle);

  const publishedActiveCount = finalBundle.voices.filter(
    (v) => v.status === 'published' && v.consent_confirmed
  ).length;

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Updated Community Voices Section',
    target: finalBundle.section.section_title.replace(/\n+/g, ' '),
    summary: `Published "${finalBundle.section.section_label}" (${publishedActiveCount} consented published voices, Section Status: ${finalBundle.section.is_active ? 'Active' : 'Inactive'}).`,
    publishingStatus: 'published',
  });

  return res.json({
    success: true,
    data: finalBundle,
  });
});

// ============================================================================
// IMPACT & ONGOING PROJECTS MANAGEMENT (OUR WORK IN ACTION + STRATEGIC PILLARS)
// ============================================================================
const ALLOWED_IMPACT_PROJECTS_DESTINATIONS: ImpactProjectsCtaDestinationType[] = [
  'projects_all',
  'impact_page',
  'project_category',
  'project_detail',
  'internal_page',
  'custom_url',
];

function buildProjectsCatalog(): ImpactProjectCatalogItem[] {
  const cmsProjects = readJsonFile<CMSProject[]>(PROJECTS_FILE, DEFAULT_PROJECTS);
  const byId = new Map<string, ImpactProjectCatalogItem>();

  for (const item of DEFAULT_IMPACT_PROJECTS_CATALOG) {
    byId.set(item.id, item);
  }
  for (const p of cmsProjects) {
    if (!p?.id || !p?.title) continue;
    if (!byId.has(p.id)) {
      byId.set(p.id, {
        id: p.id,
        code: p.code || 'PROJ',
        title: p.title,
        status: p.status === 'active' || p.status === 'ongoing' ? 'Ongoing' : 'Newly Launched',
        location: p.location || 'Indonesia',
      });
    }
  }
  return Array.from(byId.values());
}

function normalizeImpactFocalPosition(raw?: string | null): string {
  const val = String(raw || 'center').trim().toLowerCase();
  const presets = [
    'top-left',
    'top-center',
    'top-right',
    'center-left',
    'center',
    'center-right',
    'bottom-left',
    'bottom-center',
    'bottom-right',
  ];
  if (presets.includes(val)) return val;
  if (val.startsWith('custom:')) {
    const parts = val.replace('custom:', '').split(',');
    const x = Math.max(0, Math.min(100, Math.round((Number(parts[0]) || 50) / 5) * 5));
    const y = Math.max(0, Math.min(100, Math.round((Number(parts[1]) || 50) / 5) * 5));
    return `custom:${x},${y}`;
  }
  return 'center';
}

function readAndNormalizeImpactProjectsBundle(): ImpactProjectsBundle {
  const rawSection = readJsonFile<Partial<ImpactProjectsSectionRecord>>(
    IMPACT_PROJECTS_SECTION_FILE,
    DEFAULT_IMPACT_PROJECTS_SECTION
  );
  const rawPillars = readJsonFile<Partial<StrategicPillarRecord>[]>(
    STRATEGIC_PILLARS_FILE,
    DEFAULT_STRATEGIC_PILLARS
  );

  const destType: ImpactProjectsCtaDestinationType = ALLOWED_IMPACT_PROJECTS_DESTINATIONS.includes(
    rawSection.cta_destination_type as ImpactProjectsCtaDestinationType
  )
    ? (rawSection.cta_destination_type as ImpactProjectsCtaDestinationType)
    : 'projects_all';

  const ctaTarget: ImpactProjectsCtaTarget = rawSection.cta_target === '_blank' ? '_blank' : '_self';
  const desktopBg =
    String(
      rawSection.background_image_url || DEFAULT_IMPACT_PROJECTS_SECTION.background_image_url
    ).trim() || DEFAULT_IMPACT_PROJECTS_SECTION.background_image_url;
  const mobileBg =
    String(rawSection.background_mobile_image_url || desktopBg).trim() || desktopBg;

  const section: ImpactProjectsSectionRecord = {
    id: 'global',
    section_label:
      String(rawSection.section_label || DEFAULT_IMPACT_PROJECTS_SECTION.section_label)
        .trim()
        .slice(0, 80) || DEFAULT_IMPACT_PROJECTS_SECTION.section_label,
    title:
      String(rawSection.title || DEFAULT_IMPACT_PROJECTS_SECTION.title)
        .trim()
        .slice(0, 180) || DEFAULT_IMPACT_PROJECTS_SECTION.title,
    description:
      String(rawSection.description || DEFAULT_IMPACT_PROJECTS_SECTION.description)
        .trim()
        .slice(0, 600) || DEFAULT_IMPACT_PROJECTS_SECTION.description,
    background_image_url: desktopBg,
    background_mobile_image_url: mobileBg,
    background_image_alt:
      String(rawSection.background_image_alt || DEFAULT_IMPACT_PROJECTS_SECTION.background_image_alt)
        .trim()
        .slice(0, 240) || DEFAULT_IMPACT_PROJECTS_SECTION.background_image_alt,
    background_focal_position: normalizeImpactFocalPosition(rawSection.background_focal_position),
    image_original_name:
      String(rawSection.image_original_name || DEFAULT_IMPACT_PROJECTS_SECTION.image_original_name)
        .trim()
        .slice(0, 240) || DEFAULT_IMPACT_PROJECTS_SECTION.image_original_name,
    image_size_original: Math.max(0, Number(rawSection.image_size_original) || 0),
    image_size_optimized: Math.max(0, Number(rawSection.image_size_optimized) || 0),
    image_width: Math.max(0, Number(rawSection.image_width) || 1920),
    image_height: Math.max(0, Number(rawSection.image_height) || 1200),
    cta_text:
      String(rawSection.cta_text || DEFAULT_IMPACT_PROJECTS_SECTION.cta_text)
        .trim()
        .slice(0, 100) || DEFAULT_IMPACT_PROJECTS_SECTION.cta_text,
    cta_destination_type: destType,
    cta_page_id:
      rawSection.cta_page_id && String(rawSection.cta_page_id).trim()
        ? String(rawSection.cta_page_id).trim().slice(0, 160)
        : destType === 'projects_all'
          ? 'our-work'
          : destType === 'impact_page'
            ? 'impact'
            : null,
    cta_project_category:
      rawSection.cta_project_category && String(rawSection.cta_project_category).trim()
        ? String(rawSection.cta_project_category).trim().slice(0, 80)
        : null,
    cta_project_id:
      rawSection.cta_project_id && String(rawSection.cta_project_id).trim()
        ? String(rawSection.cta_project_id).trim().slice(0, 128)
        : null,
    cta_url:
      rawSection.cta_url && String(rawSection.cta_url).trim()
        ? String(rawSection.cta_url).trim().slice(0, 500)
        : null,
    cta_target: ctaTarget,
    is_active:
      rawSection.is_active !== undefined
        ? Boolean(rawSection.is_active)
        : DEFAULT_IMPACT_PROJECTS_SECTION.is_active,
    created_at: rawSection.created_at || DEFAULT_IMPACT_PROJECTS_SECTION.created_at,
    updated_at: rawSection.updated_at || DEFAULT_IMPACT_PROJECTS_SECTION.updated_at,
  };

  const sortedRawPillars = [...(Array.isArray(rawPillars) ? rawPillars : DEFAULT_STRATEGIC_PILLARS)].sort(
    (a, b) => (Number(a.display_order) || 999) - (Number(b.display_order) || 999)
  );

  const strategic_pillars: StrategicPillarRecord[] = sortedRawPillars.map((p, idx) => {
    const cleanId =
      String(p.id || `pillar-sp-${String(idx + 1).padStart(2, '0')}`)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 128) || `pillar-sp-${String(idx + 1).padStart(2, '0')}`;
    const defaultNum = String(idx + 1).padStart(2, '0');
    const defaultPillar =
      DEFAULT_STRATEGIC_PILLARS.find((dp) => dp.id === cleanId) ||
      DEFAULT_STRATEGIC_PILLARS[idx % DEFAULT_STRATEGIC_PILLARS.length] ||
      DEFAULT_STRATEGIC_PILLARS[0];

    const desktopImg =
      String(p.image_url || defaultPillar?.image_url || section.background_image_url)
        .trim()
        .slice(0, 1000) || section.background_image_url;
    const mobileImg =
      String(p.mobile_image_url || defaultPillar?.mobile_image_url || desktopImg)
        .trim()
        .slice(0, 1000) || desktopImg;

    return {
      id: cleanId,
      display_number:
        String(p.display_number || defaultNum)
          .trim()
          .slice(0, 12) || defaultNum,
      title:
        String(p.title || 'STRATEGIC PILLAR')
          .trim()
          .slice(0, 120) || 'STRATEGIC PILLAR',
      description:
        String(p.description || '')
          .trim()
          .slice(0, 320) || 'Strengthening capacity, learning, and accountability.',
      image_url: desktopImg,
      mobile_image_url: mobileImg,
      image_alt:
        String(
          p.image_alt ||
            defaultPillar?.image_alt ||
            p.title ||
            section.background_image_alt
        )
          .trim()
          .slice(0, 240) || section.background_image_alt,
      focal_position: normalizeImpactFocalPosition(
        p.focal_position || defaultPillar?.focal_position || section.background_focal_position
      ),
      image_original_name:
        String(
          p.image_original_name ||
            defaultPillar?.image_original_name ||
            section.image_original_name ||
            'pillar-background.webp'
        )
          .trim()
          .slice(0, 240) || 'pillar-background.webp',
      image_size_original: Math.max(
        0,
        Number(p.image_size_original ?? defaultPillar?.image_size_original) || 0
      ),
      image_size_optimized: Math.max(
        0,
        Number(p.image_size_optimized ?? defaultPillar?.image_size_optimized) || 0
      ),
      image_width: Math.max(
        0,
        Number(p.image_width ?? defaultPillar?.image_width) || 1376
      ),
      image_height: Math.max(
        0,
        Number(p.image_height ?? defaultPillar?.image_height) || 768
      ),
      display_order: idx + 1,
      is_active: p.is_active !== undefined ? Boolean(p.is_active) : true,
      created_at: p.created_at || '2026-08-20T08:00:00.000Z',
      updated_at: p.updated_at || '2026-08-20T08:00:00.000Z',
    };
  });

  return {
    section,
    strategic_pillars,
    projects_catalog: buildProjectsCatalog(),
    project_categories: DEFAULT_PROJECT_CATEGORIES,
  };
}

function resolveLegacyCtaLinkFromImpactProjects(sec: ImpactProjectsSectionRecord): string {
  if (
    sec.cta_destination_type === 'projects_all' ||
    sec.cta_destination_type === 'impact_page' ||
    sec.cta_destination_type === 'project_category' ||
    sec.cta_destination_type === 'project_detail'
  ) {
    return '#/impact';
  }
  if (sec.cta_destination_type === 'internal_page') {
    const pageMatch = CORE_AVAILABLE_PAGES.find((p) => p.id === sec.cta_page_id);
    return pageMatch ? pageMatch.path : '#/about';
  }
  return sec.cta_url || '#/impact';
}

function syncLegacyHomepageImpactProjects(bundle: ImpactProjectsBundle): void {
  for (const targetFile of [HOMEPAGE_FILE, DRAFT_HOMEPAGE_FILE]) {
    const hp = normalizeHomepageContent(readJsonFile<HomepageContent>(targetFile, DEFAULT_HOMEPAGE_CONTENT));
    const activePillars = bundle.strategic_pillars.filter((p) => p.is_active);
    const accentColors = ['#2196F3', '#00A896', '#E5B83B'];

    hp.impactSection = {
      eyebrow: bundle.section.section_label,
      title: bundle.section.title,
      highlightedWord: hp.impactSection?.highlightedWord || 'results',
      subtitle: bundle.section.description,
      ctaText: bundle.section.cta_text,
      ctaLink: resolveLegacyCtaLinkFromImpactProjects(bundle.section),
      slogans: activePillars.map((p, idx) => ({
        id: p.id,
        number: p.display_number,
        title: p.title,
        subtitle: p.description,
        imageUrl: p.image_url || bundle.section.background_image_url,
        imageAlt: p.image_alt || bundle.section.background_image_alt,
        accentColor: accentColors[idx % accentColors.length],
      })),
    };
    hp.meta = {
      ...hp.meta,
      lastUpdated: new Date().toISOString(),
    };
    writeJsonFile(targetFile, hp);
  }
}

// 1. GET IMPACT & ONGOING PROJECTS BUNDLE
app.get('/api/impact-projects-bundle', (_req, res) => {
  const bundle = readAndNormalizeImpactProjectsBundle();
  return res.json(bundle);
});

// 2. UPLOAD & AUTO-OPTIMIZE BACKGROUND IMAGE (DESKTOP + MOBILE WEBP)
app.post('/api/impact-projects/upload-image', async (req, res) => {
  try {
    const { fileName, mimeType, dataBase64, altText } = req.body as {
      fileName?: string;
      mimeType?: string;
      dataBase64?: string;
      altText?: string;
    };

    if (!dataBase64 || typeof dataBase64 !== 'string') {
      return res.status(400).json({ error: 'Data file gambar wajib disertakan.' });
    }

    const cleanMime = String(mimeType || '').toLowerCase();
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (cleanMime && !allowedMimes.includes(cleanMime)) {
      return res.status(400).json({
        error: 'Format gambar tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.',
      });
    }

    const cleanBase64 = dataBase64.replace(/^data:[^;]+;base64,/, '');
    const inputBuffer = Buffer.from(cleanBase64, 'base64');
    const originalSize = inputBuffer.byteLength;

    if (originalSize <= 0) {
      return res.status(400).json({ error: 'File gambar kosong atau tidak valid.' });
    }
    if (originalSize > 15 * 1024 * 1024) {
      return res.status(400).json({ error: 'Ukuran file maksimal 15 MB.' });
    }

    const safeOrigName = String(fileName || 'impact-background.jpg')
      .replace(/[^a-zA-Z0-9._-]/g, '-')
      .slice(0, 120);
    const stem = safeOrigName.replace(/\.[^.]+$/, '').slice(0, 60) || 'impact-bg';
    const ts = Date.now();

    const desktopFileName = `impact-bg-${ts}-${stem}.webp`;
    const mobileFileName = `impact-bg-${ts}-${stem}-mobile.webp`;
    const desktopPath = path.join(UPLOADS_DIR, desktopFileName);
    const mobilePath = path.join(UPLOADS_DIR, mobileFileName);

    const desktopResult = await sharp(inputBuffer)
      .rotate()
      .resize({
        width: 1920,
        height: 1200,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 4 })
      .toFile(desktopPath);

    const mobileResult = await sharp(inputBuffer)
      .rotate()
      .resize({
        width: 960,
        height: 960,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 80, effort: 4 })
      .toFile(mobilePath);

    const desktopUrl = `/uploads/${desktopFileName}`;
    const mobileUrl = `/uploads/${mobileFileName}`;

    const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
    const newMediaItem: MediaItem = {
      id: `media-impact-${ts}`,
      name: desktopFileName,
      url: desktopUrl,
      mimeType: 'image/webp',
      sizeBytes: desktopResult.size,
      width: desktopResult.width,
      height: desktopResult.height,
      altText:
        String(altText || '').trim() ||
        'Background Impact & Ongoing Projects WIJNA',
      caption: 'Optimized WebP Background (Impact & Ongoing Projects)',
      category: 'Homepage Banners',
      uploadedAt: new Date().toISOString(),
      usedIn: [{ type: 'impact-projects', title: 'Our Work in Action', id: 'global' }],
    };
    mediaList.unshift(newMediaItem);
    writeJsonFile(MEDIA_FILE, mediaList);

    return res.json({
      success: true,
      image: {
        background_image_url: desktopUrl,
        background_mobile_image_url: mobileUrl,
        image_original_name: safeOrigName,
        image_size_original: originalSize,
        image_size_optimized: desktopResult.size,
        mobile_size_optimized: mobileResult.size,
        image_width: desktopResult.width || 1920,
        image_height: desktopResult.height || 1200,
        format: 'webp',
      },
    });
  } catch (err: any) {
    console.error('Error optimizing Impact & Ongoing Projects background image:', err);
    return res.status(500).json({
      error: err?.message || 'Gagal mengoptimalkan gambar background.',
    });
  }
});

// 3. SELECT & OPTIMIZE BACKGROUND IMAGE FROM MEDIA LIBRARY
app.post('/api/impact-projects/select-media', async (req, res) => {
  try {
    const { mediaId } = req.body as { mediaId?: string };
    if (!mediaId) {
      return res.status(400).json({ error: 'ID Media Library wajib dipilih.' });
    }

    const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
    const targetMedia = mediaList.find((m) => m.id === mediaId);
    if (!targetMedia) {
      return res.status(404).json({ error: 'Gambar tidak ditemukan di Media Library.' });
    }

    // If local file exists under persistent uploads or /public, optimize desktop + mobile WebP variants via Sharp
    if (targetMedia.url.startsWith('/')) {
      const localSourcePath = resolveConfinedLocalAssetPath(targetMedia.url);
      if (localSourcePath && !targetMedia.url.toLowerCase().endsWith('.svg')) {
        const inputBuffer = fs.readFileSync(localSourcePath);
        const origSize = inputBuffer.byteLength;
        const ts = Date.now();
        const stem =
          path
            .basename(targetMedia.url)
            .replace(/\.[^.]+$/, '')
            .replace(/[^a-zA-Z0-9_-]/g, '-')
            .slice(0, 50) || 'media-impact';

        const desktopFileName = `impact-bg-${ts}-${stem}.webp`;
        const mobileFileName = `impact-bg-${ts}-${stem}-mobile.webp`;
        const desktopPath = path.join(UPLOADS_DIR, desktopFileName);
        const mobilePath = path.join(UPLOADS_DIR, mobileFileName);

        const desktopResult = await sharp(inputBuffer)
          .rotate()
          .resize({ width: 1920, height: 1200, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 82, effort: 4 })
          .toFile(desktopPath);

        const mobileResult = await sharp(inputBuffer)
          .rotate()
          .resize({ width: 960, height: 960, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 80, effort: 4 })
          .toFile(mobilePath);

        return res.json({
          success: true,
          altText: targetMedia.altText,
          image: {
            background_image_url: `/uploads/${desktopFileName}`,
            background_mobile_image_url: `/uploads/${mobileFileName}`,
            image_original_name: targetMedia.name,
            image_size_original: origSize,
            image_size_optimized: desktopResult.size,
            mobile_size_optimized: mobileResult.size,
            image_width: desktopResult.width || targetMedia.width || 1920,
            image_height: desktopResult.height || targetMedia.height || 1200,
            format: 'webp',
          },
        });
      }
    }

    return res.json({
      success: true,
      altText: targetMedia.altText,
      image: {
        background_image_url: targetMedia.url,
        background_mobile_image_url: targetMedia.url,
        image_original_name: targetMedia.name,
        image_size_original: targetMedia.sizeBytes || 0,
        image_size_optimized: targetMedia.sizeBytes || 0,
        mobile_size_optimized: targetMedia.sizeBytes || 0,
        image_width: targetMedia.width || 1920,
        image_height: targetMedia.height || 1200,
        format: targetMedia.url.endsWith('.webp') ? 'webp' : 'external',
      },
    });
  } catch (err: any) {
    return res.status(500).json({
      error: err?.message || 'Gagal memproses gambar dari Media Library.',
    });
  }
});

// 4. UPDATE IMPACT & ONGOING PROJECTS SECTION + OPTIONAL PILLAR ORDER (DESIGN LOCKED)
app.put('/api/impact-projects-section', (req, res) => {
  const body = req.body as {
    section?: Partial<ImpactProjectsSectionRecord>;
    orderedPillarIds?: string[];
  };

  const currentBundle = readAndNormalizeImpactProjectsBundle();
  const secInput = body.section || (body as Partial<ImpactProjectsSectionRecord>);

  const sectionLabel =
    secInput.section_label !== undefined
      ? String(secInput.section_label).trim()
      : currentBundle.section.section_label;
  const title =
    secInput.title !== undefined ? String(secInput.title).trim() : currentBundle.section.title;
  const description =
    secInput.description !== undefined
      ? String(secInput.description).trim()
      : currentBundle.section.description;
  const bgUrl =
    secInput.background_image_url !== undefined
      ? String(secInput.background_image_url).trim()
      : currentBundle.section.background_image_url;
  const mobileBgUrl =
    secInput.background_mobile_image_url !== undefined
      ? String(secInput.background_mobile_image_url).trim()
      : secInput.background_image_url !== undefined
        ? bgUrl
        : currentBundle.section.background_mobile_image_url;
  const bgAlt =
    secInput.background_image_alt !== undefined
      ? String(secInput.background_image_alt).trim()
      : currentBundle.section.background_image_alt;
  const focalPos =
    secInput.background_focal_position !== undefined
      ? normalizeImpactFocalPosition(secInput.background_focal_position)
      : currentBundle.section.background_focal_position;
  const ctaText =
    secInput.cta_text !== undefined
      ? String(secInput.cta_text).trim()
      : currentBundle.section.cta_text;

  const destType: ImpactProjectsCtaDestinationType =
    secInput.cta_destination_type !== undefined
      ? ALLOWED_IMPACT_PROJECTS_DESTINATIONS.includes(secInput.cta_destination_type)
        ? secInput.cta_destination_type
        : 'projects_all'
      : currentBundle.section.cta_destination_type;

  const ctaTarget: ImpactProjectsCtaTarget =
    secInput.cta_target !== undefined
      ? secInput.cta_target === '_blank'
        ? '_blank'
        : '_self'
      : currentBundle.section.cta_target;

  if (!sectionLabel) {
    return res.status(400).json({ error: 'Section Label wajib diisi.' });
  }
  if (sectionLabel.length > 80) {
    return res.status(400).json({ error: 'Section Label maksimal 80 karakter.' });
  }
  if (!title) {
    return res.status(400).json({ error: 'Main Title wajib diisi.' });
  }
  if (title.length > 180) {
    return res.status(400).json({ error: 'Main Title maksimal 180 karakter.' });
  }
  if (!description) {
    return res.status(400).json({ error: 'Description wajib diisi.' });
  }
  if (description.length > 600) {
    return res.status(400).json({ error: 'Description maksimal 600 karakter.' });
  }
  if (!bgUrl) {
    return res.status(400).json({ error: 'Background Image wajib diisi.' });
  }
  if (!bgAlt) {
    return res.status(400).json({ error: 'Alt Text gambar background wajib diisi untuk aksesibilitas.' });
  }
  if (!ctaText) {
    return res.status(400).json({ error: 'Teks tombol CTA wajib diisi.' });
  }
  if (ctaText.length > 100) {
    return res.status(400).json({ error: 'Teks tombol CTA maksimal 100 karakter.' });
  }

  const ctaUrl =
    secInput.cta_url !== undefined
      ? secInput.cta_url
        ? String(secInput.cta_url).trim().slice(0, 500)
        : null
      : currentBundle.section.cta_url;

  if (destType === 'custom_url' && !ctaUrl) {
    return res.status(400).json({ error: 'Custom URL wajib diisi ketika tujuan tombol adalah Custom URL.' });
  }

  const ctaProjectCategory =
    secInput.cta_project_category !== undefined
      ? secInput.cta_project_category
        ? String(secInput.cta_project_category).trim().slice(0, 80)
        : null
      : currentBundle.section.cta_project_category;

  const ctaProjectId =
    secInput.cta_project_id !== undefined
      ? secInput.cta_project_id
        ? String(secInput.cta_project_id).trim().slice(0, 128)
        : null
      : currentBundle.section.cta_project_id;

  const ctaPageId =
    secInput.cta_page_id !== undefined
      ? secInput.cta_page_id
        ? String(secInput.cta_page_id).trim().slice(0, 160)
        : null
      : currentBundle.section.cta_page_id;

  const nowISO = new Date().toISOString();

  // Strictly pick content-editable fields ONLY (design-locked fields like panelBg, fontFamily, overlayOpacity are ignored)
  const nextSection: ImpactProjectsSectionRecord = {
    id: 'global',
    section_label: sectionLabel,
    title,
    description,
    background_image_url: bgUrl,
    background_mobile_image_url: mobileBgUrl || bgUrl,
    background_image_alt: bgAlt.slice(0, 240),
    background_focal_position: focalPos,
    image_original_name:
      secInput.image_original_name !== undefined
        ? String(secInput.image_original_name).trim().slice(0, 240) || 'impact-bg.webp'
        : currentBundle.section.image_original_name,
    image_size_original:
      secInput.image_size_original !== undefined
        ? Math.max(0, Number(secInput.image_size_original) || 0)
        : currentBundle.section.image_size_original,
    image_size_optimized:
      secInput.image_size_optimized !== undefined
        ? Math.max(0, Number(secInput.image_size_optimized) || 0)
        : currentBundle.section.image_size_optimized,
    image_width:
      secInput.image_width !== undefined
        ? Math.max(0, Number(secInput.image_width) || 1920)
        : currentBundle.section.image_width,
    image_height:
      secInput.image_height !== undefined
        ? Math.max(0, Number(secInput.image_height) || 1200)
        : currentBundle.section.image_height,
    cta_text: ctaText,
    cta_destination_type: destType,
    cta_page_id: ctaPageId,
    cta_project_category: ctaProjectCategory,
    cta_project_id: ctaProjectId,
    cta_url: ctaUrl,
    cta_target: ctaTarget,
    is_active:
      secInput.is_active !== undefined ? Boolean(secInput.is_active) : currentBundle.section.is_active,
    created_at: currentBundle.section.created_at || nowISO,
    updated_at: nowISO,
  };

  writeJsonFile(IMPACT_PROJECTS_SECTION_FILE, nextSection);

  if (Array.isArray(body.orderedPillarIds) && body.orderedPillarIds.length > 0) {
    const byId = new Map(currentBundle.strategic_pillars.map((p) => [p.id, p]));
    const reordered: StrategicPillarRecord[] = [];
    const seen = new Set<string>();

    for (const rawId of body.orderedPillarIds) {
      const idStr = String(rawId || '').trim();
      const item = byId.get(idStr);
      if (item && !seen.has(idStr)) {
        seen.add(idStr);
        reordered.push({ ...item, display_order: reordered.length + 1, updated_at: nowISO });
      }
    }
    for (const item of currentBundle.strategic_pillars) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        reordered.push({ ...item, display_order: reordered.length + 1 });
      }
    }
    writeJsonFile(STRATEGIC_PILLARS_FILE, reordered);
  }

  const finalBundle = readAndNormalizeImpactProjectsBundle();
  syncLegacyHomepageImpactProjects(finalBundle);

  const activePillarsCount = finalBundle.strategic_pillars.filter((p) => p.is_active).length;
  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Updated Impact & Ongoing Projects Section',
    target: finalBundle.section.title,
    summary: `Published "${finalBundle.section.section_label}" (${activePillarsCount} active Strategic Pillars, CTA: ${finalBundle.section.cta_destination_type}, Focal: ${finalBundle.section.background_focal_position}).`,
    publishingStatus: 'published',
  });

  return res.json({
    success: true,
    section: finalBundle.section,
    data: finalBundle,
  });
});

// 5. CREATE STRATEGIC PILLAR
app.post('/api/strategic-pillars', (req, res) => {
  const body = req.body as Partial<StrategicPillarRecord>;
  const currentBundle = readAndNormalizeImpactProjectsBundle();

  const title = String(body.title || '').trim();
  const description = String(body.description || '').trim();
  if (!title) {
    return res.status(400).json({ error: 'Judul Strategic Pillar wajib diisi.' });
  }
  if (title.length > 120) {
    return res.status(400).json({ error: 'Judul Strategic Pillar maksimal 120 karakter.' });
  }
  if (!description) {
    return res.status(400).json({ error: 'Deskripsi singkat Strategic Pillar wajib diisi.' });
  }
  if (description.length > 320) {
    return res.status(400).json({ error: 'Deskripsi singkat Strategic Pillar maksimal 320 karakter.' });
  }

  const nextOrder =
    body.display_order !== undefined && Number(body.display_order) >= 1
      ? Math.round(Number(body.display_order))
      : currentBundle.strategic_pillars.length + 1;

  const displayNumber =
    String(body.display_number || String(nextOrder).padStart(2, '0'))
      .trim()
      .slice(0, 12) || String(nextOrder).padStart(2, '0');

  const nowISO = new Date().toISOString();
  const newId =
    'pillar-sp-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);

  const pillarDesktopImg =
    String(body.image_url || currentBundle.section.background_image_url)
      .trim()
      .slice(0, 1000) || currentBundle.section.background_image_url;
  const pillarMobileImg =
    String(body.mobile_image_url || pillarDesktopImg)
      .trim()
      .slice(0, 1000) || pillarDesktopImg;
  const pillarAlt =
    String(body.image_alt || title)
      .trim()
      .slice(0, 240) || title;
  const pillarFocal = normalizeImpactFocalPosition(
    body.focal_position || currentBundle.section.background_focal_position
  );

  const newPillar: StrategicPillarRecord = {
    id: newId,
    display_number: displayNumber,
    title,
    description,
    image_url: pillarDesktopImg,
    mobile_image_url: pillarMobileImg,
    image_alt: pillarAlt,
    focal_position: pillarFocal,
    image_original_name:
      String(body.image_original_name || 'pillar-background.webp').trim().slice(0, 240) ||
      'pillar-background.webp',
    image_size_original: Math.max(0, Number(body.image_size_original) || 0),
    image_size_optimized: Math.max(0, Number(body.image_size_optimized) || 0),
    image_width: Math.max(0, Number(body.image_width) || 1376),
    image_height: Math.max(0, Number(body.image_height) || 768),
    display_order: nextOrder,
    is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
    created_at: nowISO,
    updated_at: nowISO,
  };

  const nextPillars = [...currentBundle.strategic_pillars, newPillar]
    .sort((a, b) => a.display_order - b.display_order)
    .map((p, idx) => ({ ...p, display_order: idx + 1 }));

  writeJsonFile(STRATEGIC_PILLARS_FILE, nextPillars);
  const finalBundle = readAndNormalizeImpactProjectsBundle();
  syncLegacyHomepageImpactProjects(finalBundle);

  const savedPillar = finalBundle.strategic_pillars.find((p) => p.id === newId) || newPillar;
  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Created Strategic Pillar',
    target: `${savedPillar.display_number} — ${savedPillar.title}`,
    summary: `Added Strategic Pillar "${savedPillar.title}" with dedicated background image (${savedPillar.is_active ? 'Active' : 'Inactive'}).`,
    publishingStatus: savedPillar.is_active ? 'published' : 'draft',
  });

  return res.status(201).json({
    success: true,
    pillar: savedPillar,
    data: finalBundle,
  });
});

// 6. UPDATE STRATEGIC PILLAR
app.put('/api/strategic-pillars/:id', (req, res) => {
  const { id } = req.params;
  const body = req.body as Partial<StrategicPillarRecord>;
  const currentBundle = readAndNormalizeImpactProjectsBundle();
  const existing = currentBundle.strategic_pillars.find((p) => p.id === id);

  if (!existing) {
    return res.status(404).json({ error: 'Strategic Pillar tidak ditemukan.' });
  }

  const title = body.title !== undefined ? String(body.title).trim() : existing.title;
  const description =
    body.description !== undefined ? String(body.description).trim() : existing.description;
  const displayNumber =
    body.display_number !== undefined
      ? String(body.display_number).trim().slice(0, 12)
      : existing.display_number;

  if (!displayNumber) {
    return res.status(400).json({ error: 'Display Number Strategic Pillar wajib diisi.' });
  }
  if (!title) {
    return res.status(400).json({ error: 'Judul Strategic Pillar wajib diisi.' });
  }
  if (title.length > 120) {
    return res.status(400).json({ error: 'Judul Strategic Pillar maksimal 120 karakter.' });
  }
  if (!description) {
    return res.status(400).json({ error: 'Deskripsi singkat Strategic Pillar wajib diisi.' });
  }
  if (description.length > 320) {
    return res.status(400).json({ error: 'Deskripsi singkat Strategic Pillar maksimal 320 karakter.' });
  }

  const nextImgUrl =
    body.image_url !== undefined
      ? String(body.image_url).trim().slice(0, 1000) || existing.image_url
      : existing.image_url;
  const nextMobileImgUrl =
    body.mobile_image_url !== undefined
      ? String(body.mobile_image_url).trim().slice(0, 1000) || nextImgUrl
      : body.image_url !== undefined
        ? nextImgUrl
        : existing.mobile_image_url;
  const nextImgAlt =
    body.image_alt !== undefined
      ? String(body.image_alt).trim().slice(0, 240)
      : existing.image_alt;

  if (!nextImgUrl) {
    return res.status(400).json({ error: 'Gambar topik Strategic Pillar wajib tersedia.' });
  }
  if (!nextImgAlt) {
    return res.status(400).json({ error: 'Alt Text gambar Strategic Pillar wajib diisi.' });
  }

  const nowISO = new Date().toISOString();
  const updatedPillar: StrategicPillarRecord = {
    ...existing,
    display_number: displayNumber,
    title,
    description,
    image_url: nextImgUrl,
    mobile_image_url: nextMobileImgUrl,
    image_alt: nextImgAlt,
    focal_position:
      body.focal_position !== undefined
        ? normalizeImpactFocalPosition(body.focal_position)
        : existing.focal_position,
    image_original_name:
      body.image_original_name !== undefined
        ? String(body.image_original_name).trim().slice(0, 240) || existing.image_original_name
        : existing.image_original_name,
    image_size_original:
      body.image_size_original !== undefined
        ? Math.max(0, Number(body.image_size_original) || 0)
        : existing.image_size_original,
    image_size_optimized:
      body.image_size_optimized !== undefined
        ? Math.max(0, Number(body.image_size_optimized) || 0)
        : existing.image_size_optimized,
    image_width:
      body.image_width !== undefined
        ? Math.max(0, Number(body.image_width) || 1376)
        : existing.image_width,
    image_height:
      body.image_height !== undefined
        ? Math.max(0, Number(body.image_height) || 768)
        : existing.image_height,
    display_order:
      body.display_order !== undefined && Number(body.display_order) >= 1
        ? Math.round(Number(body.display_order))
        : existing.display_order,
    is_active: body.is_active !== undefined ? Boolean(body.is_active) : existing.is_active,
    updated_at: nowISO,
  };

  const nextPillars = currentBundle.strategic_pillars
    .map((p) => (p.id === id ? updatedPillar : p))
    .sort((a, b) => a.display_order - b.display_order)
    .map((p, idx) => ({ ...p, display_order: idx + 1 }));

  writeJsonFile(STRATEGIC_PILLARS_FILE, nextPillars);
  const finalBundle = readAndNormalizeImpactProjectsBundle();
  syncLegacyHomepageImpactProjects(finalBundle);

  const savedPillar = finalBundle.strategic_pillars.find((p) => p.id === id) || updatedPillar;
  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Updated Strategic Pillar',
    target: `${savedPillar.display_number} — ${savedPillar.title}`,
    summary: `Updated Strategic Pillar "${savedPillar.title}" (${savedPillar.is_active ? 'Active' : 'Inactive'}, Focal: ${savedPillar.focal_position}).`,
    publishingStatus: savedPillar.is_active ? 'published' : 'unpublished',
  });

  return res.json({
    success: true,
    pillar: savedPillar,
    data: finalBundle,
  });
});

// 7. DELETE STRATEGIC PILLAR
app.delete('/api/strategic-pillars/:id', (req, res) => {
  const { id } = req.params;
  const currentBundle = readAndNormalizeImpactProjectsBundle();
  const target = currentBundle.strategic_pillars.find((p) => p.id === id);

  if (!target) {
    return res.status(404).json({ error: 'Strategic Pillar tidak ditemukan.' });
  }

  const remaining = currentBundle.strategic_pillars
    .filter((p) => p.id !== id)
    .map((p, idx) => ({
      ...p,
      display_order: idx + 1,
    }));

  writeJsonFile(STRATEGIC_PILLARS_FILE, remaining);
  const finalBundle = readAndNormalizeImpactProjectsBundle();
  syncLegacyHomepageImpactProjects(finalBundle);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Deleted Strategic Pillar',
    target: `${target.display_number} — ${target.title}`,
    summary: `Removed Strategic Pillar "${target.title}" from Impact & Ongoing Projects.`,
    publishingStatus: 'unpublished',
  });

  return res.json({
    success: true,
    deletedId: id,
    data: finalBundle,
  });
});

// ==========================================
// FOOTER & CONTACT INFORMATION MANAGEMENT (GLOBAL WEBSITE FOOTER)
// ==========================================
const ALLOWED_FOOTER_CTA_DESTINATIONS: FooterCtaDestinationType[] = [
  'internal_page',
  'contact_page',
  'partnership_form',
  'custom_url',
];

const ALLOWED_FOOTER_EXPLORE_DESTINATIONS: FooterExploreDestinationType[] = [
  'internal_page',
  'page_section',
  'custom_url',
];

const EMAIL_SIMPLE_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_SIMPLE_REGEX = /^[+0-9()\-\s.]{6,40}$/;

function normalizeFooterBundleData(raw: {
  settings?: Partial<FooterSettingsRecord>;
  explore_menus?: Partial<FooterExploreMenuRecord>[];
  contacts?: Partial<FooterContactRecord>[];
  locations?: Partial<OrganizationLocationRecord>[];
}): FooterManagementBundle {
  const identity = normalizeWebsiteIdentity(
    readJsonFile<WebsiteIdentityRecord>(WEBSITE_IDENTITY_FILE, DEFAULT_WEBSITE_IDENTITY)
  );
  const rawSettings = raw.settings || DEFAULT_FOOTER_SETTINGS;
  const ctaDest: FooterCtaDestinationType = ALLOWED_FOOTER_CTA_DESTINATIONS.includes(
    rawSettings.cta_destination_type as FooterCtaDestinationType
  )
    ? (rawSettings.cta_destination_type as FooterCtaDestinationType)
    : DEFAULT_FOOTER_SETTINGS.cta_destination_type;

  const settings: FooterSettingsRecord = {
    id: 'global',
    organization_name:
      String(rawSettings.organization_name || DEFAULT_FOOTER_SETTINGS.organization_name)
        .trim()
        .slice(0, 160) || DEFAULT_FOOTER_SETTINGS.organization_name,
    organization_description:
      String(
        rawSettings.organization_description || DEFAULT_FOOTER_SETTINGS.organization_description
      )
        .trim()
        .slice(0, 800) || DEFAULT_FOOTER_SETTINGS.organization_description,
    logo_url: String(rawSettings.logo_url ?? DEFAULT_FOOTER_SETTINGS.logo_url)
      .trim()
      .slice(0, 1000),
    use_global_logo:
      rawSettings.use_global_logo !== undefined
        ? Boolean(rawSettings.use_global_logo)
        : DEFAULT_FOOTER_SETTINGS.use_global_logo,
    logo_alt:
      String(rawSettings.logo_alt || DEFAULT_FOOTER_SETTINGS.logo_alt)
        .trim()
        .slice(0, 200) || DEFAULT_FOOTER_SETTINGS.logo_alt,
    logo_original_name:
      String(rawSettings.logo_original_name || DEFAULT_FOOTER_SETTINGS.logo_original_name)
        .trim()
        .slice(0, 240) || 'wijna-logo.svg',
    logo_file_size: Math.max(0, Math.round(Number(rawSettings.logo_file_size) || 0)),
    logo_original_size: Math.max(0, Math.round(Number(rawSettings.logo_original_size) || 0)),
    logo_width: Math.max(0, Math.round(Number(rawSettings.logo_width) || 220)),
    logo_height: Math.max(0, Math.round(Number(rawSettings.logo_height) || 56)),
    cta_text:
      String(rawSettings.cta_text || DEFAULT_FOOTER_SETTINGS.cta_text)
        .trim()
        .slice(0, 100) || DEFAULT_FOOTER_SETTINGS.cta_text,
    cta_destination_type: ctaDest,
    cta_page_id:
      rawSettings.cta_page_id && String(rawSettings.cta_page_id).trim()
        ? String(rawSettings.cta_page_id).trim().slice(0, 160)
        : ctaDest === 'contact_page'
          ? 'contact'
          : ctaDest === 'partnership_form'
            ? 'partner'
            : ctaDest === 'internal_page'
              ? 'our-work'
              : null,
    cta_url:
      rawSettings.cta_url && String(rawSettings.cta_url).trim()
        ? String(rawSettings.cta_url).trim().slice(0, 500)
        : null,
    cta_open_in_new_tab: Boolean(rawSettings.cta_open_in_new_tab),
    cta_is_active:
      rawSettings.cta_is_active !== undefined ? Boolean(rawSettings.cta_is_active) : true,
    legal_information:
      String(rawSettings.legal_information || DEFAULT_FOOTER_SETTINGS.legal_information)
        .trim()
        .slice(0, 600) || DEFAULT_FOOTER_SETTINGS.legal_information,
    show_admin_link:
      rawSettings.show_admin_link !== undefined ? Boolean(rawSettings.show_admin_link) : true,
    admin_link_label:
      String(rawSettings.admin_link_label || DEFAULT_FOOTER_SETTINGS.admin_link_label)
        .trim()
        .slice(0, 80) || 'Admin Panel',
    created_at: rawSettings.created_at || DEFAULT_FOOTER_SETTINGS.created_at,
    updated_at: rawSettings.updated_at || DEFAULT_FOOTER_SETTINGS.updated_at,
  };

  const rawMenus = Array.isArray(raw.explore_menus)
    ? raw.explore_menus
    : DEFAULT_FOOTER_EXPLORE_MENUS;
  const sortedMenus = [...rawMenus]
    .slice(0, 30)
    .sort((a, b) => (Number(a.display_order) || 999) - (Number(b.display_order) || 999));

  const explore_menus: FooterExploreMenuRecord[] = sortedMenus.map((m, idx) => {
    const cleanId =
      String(m.id || `footer-menu-${idx + 1}`)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 128) || `footer-menu-${idx + 1}`;
    const destType: FooterExploreDestinationType = ALLOWED_FOOTER_EXPLORE_DESTINATIONS.includes(
      m.destination_type as FooterExploreDestinationType
    )
      ? (m.destination_type as FooterExploreDestinationType)
      : 'internal_page';

    return {
      id: cleanId,
      label: String(m.label || 'Explore Link').trim().slice(0, 100) || 'Explore Link',
      destination_type: destType,
      page_id:
        m.page_id && String(m.page_id).trim()
          ? String(m.page_id).trim().slice(0, 160)
          : destType === 'internal_page' || destType === 'page_section'
            ? 'home'
            : null,
      section_anchor:
        m.section_anchor && String(m.section_anchor).trim()
          ? String(m.section_anchor).trim().replace(/^#/, '').slice(0, 120)
          : destType === 'page_section'
            ? 'our-impact-section'
            : null,
      url:
        m.url && String(m.url).trim() ? String(m.url).trim().slice(0, 500) : null,
      open_in_new_tab: Boolean(m.open_in_new_tab),
      display_order: idx + 1,
      is_active: m.is_active !== undefined ? Boolean(m.is_active) : true,
      created_at: m.created_at || '2026-08-20T08:00:00.000Z',
      updated_at: m.updated_at || '2026-08-20T08:00:00.000Z',
    };
  });

  // Always guarantee both 'office' and 'safeguarding' contact channels exist
  const rawContacts = Array.isArray(raw.contacts) ? raw.contacts : DEFAULT_FOOTER_CONTACTS;
  const findContact = (ctype: FooterContactType): FooterContactRecord => {
    const fallback =
      DEFAULT_FOOTER_CONTACTS.find((dc) => dc.contact_type === ctype) || DEFAULT_FOOTER_CONTACTS[0];
    const matched = rawContacts.find((rc) => rc.contact_type === ctype) || fallback;
    const scope: FooterSafeguardingDisplayScope =
      matched.display_scope === 'all_pages' ? 'all_pages' : 'footer_only';
    return {
      id: `contact-${ctype}`,
      contact_type: ctype,
      title: String(matched.title || fallback.title).trim().slice(0, 100) || fallback.title,
      phone: String(matched.phone || fallback.phone).trim().slice(0, 60) || fallback.phone,
      email: String(matched.email || fallback.email).trim().slice(0, 160) || fallback.email,
      display_scope: ctype === 'safeguarding' ? scope : 'footer_only',
      is_active: matched.is_active !== undefined ? Boolean(matched.is_active) : true,
      created_at: matched.created_at || fallback.created_at,
      updated_at: matched.updated_at || fallback.updated_at,
    };
  };
  const contacts: FooterContactRecord[] = [findContact('office'), findContact('safeguarding')];

  const rawLocations = Array.isArray(raw.locations)
    ? raw.locations
    : DEFAULT_ORGANIZATION_LOCATIONS;
  const sortedLocations = [...rawLocations]
    .slice(0, 40)
    .sort((a, b) => (Number(a.display_order) || 999) - (Number(b.display_order) || 999));

  const locations: OrganizationLocationRecord[] = sortedLocations.map((loc, idx) => {
    const cleanId =
      String(loc.id || `loc-${idx + 1}`)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 128) || `loc-${idx + 1}`;
    return {
      id: cleanId,
      location_name:
        String(loc.location_name || 'Jakarta').trim().slice(0, 100) || 'Jakarta',
      region: String(loc.region ?? '').trim().slice(0, 100),
      display_order: idx + 1,
      is_active: loc.is_active !== undefined ? Boolean(loc.is_active) : true,
      created_at: loc.created_at || '2026-08-20T08:00:00.000Z',
      updated_at: loc.updated_at || '2026-08-20T08:00:00.000Z',
    };
  });

  return {
    settings,
    explore_menus,
    contacts,
    locations,
    website_branding: {
      id: 'global',
      primary_logo_url: identity.logo_url,
      favicon_url: identity.favicon_url,
      updated_at: identity.updated_at,
    },
  };
}

function readPublishedFooterBundle(): FooterManagementBundle {
  const settings = readJsonFile<FooterSettingsRecord>(
    FOOTER_SETTINGS_FILE,
    DEFAULT_FOOTER_SETTINGS
  );
  const explore_menus = readJsonFile<FooterExploreMenuRecord[]>(
    FOOTER_EXPLORE_MENUS_FILE,
    DEFAULT_FOOTER_EXPLORE_MENUS
  );
  const contacts = readJsonFile<FooterContactRecord[]>(
    FOOTER_CONTACTS_FILE,
    DEFAULT_FOOTER_CONTACTS
  );
  const locations = readJsonFile<OrganizationLocationRecord[]>(
    ORGANIZATION_LOCATIONS_FILE,
    DEFAULT_ORGANIZATION_LOCATIONS
  );

  return normalizeFooterBundleData({
    settings,
    explore_menus,
    contacts,
    locations,
  });
}

function validateFooterBundleInput(body: {
  settings?: Partial<FooterSettingsRecord>;
  explore_menus?: Partial<FooterExploreMenuRecord>[];
  contacts?: Partial<FooterContactRecord>[];
  locations?: Partial<OrganizationLocationRecord>[];
}): { error?: string; normalized?: FooterManagementBundle } {
  const s = body.settings || {};
  const orgName = String(s.organization_name ?? '').trim();
  const orgDesc = String(s.organization_description ?? '').trim();
  const ctaText = String(s.cta_text ?? '').trim();
  const legalInfo = String(s.legal_information ?? '').trim();

  if (!orgName) {
    return { error: 'Organization Name wajib diisi.' };
  }
  if (orgName.length > 160) {
    return { error: 'Organization Name maksimal 160 karakter.' };
  }
  if (!orgDesc) {
    return { error: 'Organization Description wajib diisi.' };
  }
  if (orgDesc.length > 800) {
    return { error: 'Organization Description maksimal 800 karakter.' };
  }
  if (!ctaText) {
    return { error: 'Teks tombol CTA Footer wajib diisi.' };
  }
  if (ctaText.length > 100) {
    return { error: 'Teks tombol CTA Footer maksimal 100 karakter.' };
  }
  if (
    s.cta_destination_type === 'custom_url' &&
    s.cta_is_active !== false &&
    !String(s.cta_url || '').trim()
  ) {
    return { error: 'Custom URL tombol CTA Footer wajib diisi.' };
  }
  if (!legalInfo) {
    return { error: 'Informasi legal & registrasi organisasi wajib diisi.' };
  }
  if (legalInfo.length > 600) {
    return { error: 'Informasi legal maksimal 600 karakter.' };
  }

  if (Array.isArray(body.explore_menus)) {
    for (const m of body.explore_menus) {
      const lbl = String(m.label ?? '').trim();
      if (!lbl) {
        return { error: 'Setiap item menu Explore wajib memiliki Menu Label.' };
      }
      if (lbl.length > 100) {
        return { error: `Label menu Explore "${lbl.slice(0, 24)}..." melebihi 100 karakter.` };
      }
      if (m.destination_type === 'custom_url' && m.is_active !== false && !String(m.url || '').trim()) {
        return { error: `URL tujuan untuk menu Explore "${lbl}" wajib diisi.` };
      }
    }
  }

  if (Array.isArray(body.contacts)) {
    for (const c of body.contacts) {
      const title = String(c.title ?? '').trim();
      const phone = String(c.phone ?? '').trim();
      const email = String(c.email ?? '').trim();
      const labelName = c.contact_type === 'safeguarding' ? 'Feedback & Safeguarding' : 'Office Contact';

      if (!title) {
        return { error: `Judul pada kartu ${labelName} wajib diisi.` };
      }
      if (!phone || !PHONE_SIMPLE_REGEX.test(phone)) {
        return {
          error: `Nomor telepon pada ${labelName} tidak valid (gunakan angka, tanda +, spasi, atau tanda hubung).`,
        };
      }
      if (!email || !EMAIL_SIMPLE_REGEX.test(email)) {
        return { error: `Alamat email pada ${labelName} tidak valid.` };
      }
    }
  }

  if (Array.isArray(body.locations)) {
    for (const loc of body.locations) {
      const locName = String(loc.location_name ?? '').trim();
      if (!locName) {
        return { error: 'Nama lokasi/hub WIJNA tidak boleh kosong.' };
      }
    }
  }

  const normalized = normalizeFooterBundleData(body);
  return { normalized };
}

function syncLegacyHomepageFooter(bundle: FooterManagementBundle): void {
  const effectiveLogoUrl = bundle.settings.use_global_logo
    ? bundle.website_branding.primary_logo_url || bundle.settings.logo_url
    : bundle.settings.logo_url;

  const pageIdToDrawer = (pid: string | null): 'about' | 'work' | 'stories' | 'impact' | 'contact' | 'partner' => {
    if (pid === 'about') return 'about';
    if (pid === 'our-work' || pid === 'work') return 'work';
    if (pid === 'stories' || pid === 'our-stories') return 'stories';
    if (pid === 'impact') return 'impact';
    if (pid === 'contact') return 'contact';
    if (pid === 'partner') return 'partner';
    return 'work';
  };

  for (const targetFile of [HOMEPAGE_FILE, DRAFT_HOMEPAGE_FILE]) {
    const hp = normalizeHomepageContent(
      readJsonFile<HomepageContent>(targetFile, DEFAULT_HOMEPAGE_CONTENT)
    );
    hp.footer = {
      ...hp.footer,
      logoMark: bundle.settings.organization_name.charAt(0).toUpperCase() || 'W',
      logoUrl: effectiveLogoUrl,
      organizationName: bundle.settings.organization_name,
      tagline: bundle.settings.organization_description,
      partnerButtonText: bundle.settings.cta_text,
      exploreLinks: bundle.explore_menus
        .filter((m) => m.is_active)
        .map((m) => ({
          id: m.id,
          label: m.label,
          targetDrawer: pageIdToDrawer(m.page_id),
        })),
      hotlineButtons: bundle.contacts
        .filter((c) => c.is_active)
        .map((c) => ({
          id: c.id,
          title: c.title,
          phone: c.phone,
          email: c.email,
          actionType: c.contact_type === 'safeguarding' ? 'safeguarding_modal' : 'contact_drawer',
        })),
      legalText: bundle.settings.legal_information,
      hubs: bundle.locations
        .filter((l) => l.is_active)
        .map((l) => (l.region ? `${l.location_name} (${l.region})` : l.location_name)),
    };
    hp.meta = {
      ...hp.meta,
      lastUpdated: new Date().toISOString(),
    };
    writeJsonFile(targetFile, hp);
  }
}

// 1. GET GLOBAL FOOTER BUNDLE (Public & Admin Draft Mode)
app.get('/api/footer-bundle', (req, res) => {
  const published = readPublishedFooterBundle();
  if (req.query.mode === 'admin') {
    const hasDraft = storageEngine.hasKey(FOOTER_BUNDLE_DRAFT_FILE);
    const draft = hasDraft
      ? normalizeFooterBundleData(
          readJsonFile<Partial<FooterManagementBundle>>(FOOTER_BUNDLE_DRAFT_FILE, published)
        )
      : null;
    return res.json({
      published,
      draft,
      hasUnpublishedDraft: Boolean(draft),
    });
  }
  return res.json(published);
});

// 2. UPLOAD & OPTIMIZE ORGANIZATION LOGO FOR FOOTER (SVG / PNG / WEBP / JPG)
app.post('/api/footer/upload-logo', async (req, res) => {
  const { fileName, mimeType, dataBase64 } = req.body as {
    fileName?: string;
    mimeType?: string;
    dataBase64?: string;
  };

  if (!fileName || !dataBase64) {
    return res.status(400).json({ error: 'Nama file dan data logo organisasi wajib disertakan.' });
  }

  const ext = path.extname(String(fileName)).toLowerCase();
  const cleanMime = String(mimeType || '').toLowerCase();
  const allowedExts = ['.svg', '.png', '.webp', '.jpg', '.jpeg'];
  const allowedMimes = ['image/svg+xml', 'image/png', 'image/webp', 'image/jpeg', 'image/jpg'];

  if (!allowedExts.includes(ext) && !allowedMimes.includes(cleanMime)) {
    return res.status(400).json({
      error: 'Format logo tidak didukung. Gunakan SVG (disarankan), PNG, WEBP, atau JPG/JPEG.',
    });
  }

  try {
    const base64Clean = String(dataBase64).replace(/^data:[a-zA-Z0-9/+.-]+;base64,/, '');
    const inputBuffer = Buffer.from(base64Clean, 'base64');

    if (inputBuffer.length === 0) {
      return res.status(400).json({ error: 'File logo kosong atau tidak valid.' });
    }
    if (inputBuffer.length > MAX_LOGO_UPLOAD_BYTES) {
      return res.status(400).json({ error: 'Ukuran file logo melebihi batas maksimal 10 MB.' });
    }

    const optimized = await optimizeLogoAsset(inputBuffer, String(fileName), cleanMime, true);
    const actor = getActorFromRequest(req);
    appendAuditLog({
      actorName: actor.name,
      actorRole: actor.role,
      action: 'Uploaded & Optimized Footer Organization Logo',
      target: optimized.logo_original_name,
      summary: `Optimized footer logo "${fileName}" (${optimized.logo_original_size} B → ${optimized.logo_file_size} B, ${optimized.format.toUpperCase()}).`,
      publishingStatus: 'draft',
    });

    return res.status(201).json({ success: true, logo: optimized });
  } catch (err: any) {
    return res.status(400).json({
      error: err?.message || 'Gagal mengoptimalkan file logo organisasi.',
    });
  }
});

// 3. SELECT & OPTIMIZE ORGANIZATION LOGO FROM MEDIA LIBRARY
app.post('/api/footer/select-media-logo', async (req, res) => {
  const { mediaId } = req.body as { mediaId?: string };
  if (!mediaId) {
    return res.status(400).json({ error: 'ID item Media Library wajib dipilih.' });
  }

  const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const found = mediaList.find((m) => m.id === mediaId);
  if (!found) {
    return res.status(404).json({ error: 'Item tidak ditemukan pada Media Library.' });
  }

  try {
    if (found.url.startsWith('/branding/')) {
      const localBrandPath = path.join(PUBLIC_DIR, found.url.replace(/^\/+/, ''));
      if (fs.existsSync(localBrandPath)) {
        const buf = fs.readFileSync(localBrandPath);
        return res.json({
          success: true,
          altText: found.altText,
          logo: {
            logo_url: found.url,
            logo_original_name: found.name,
            logo_file_size: buf.length,
            logo_original_size: buf.length,
            logo_width: found.width || 220,
            logo_height: found.height || 56,
            logo_mime_type: found.mimeType || 'image/svg+xml',
            format: found.url.endsWith('.svg') ? 'svg' : 'webp',
          },
        });
      }
    }

    const sourceBuffer = found.url.startsWith('/')
      ? await readLocalOrSafeRemoteMedia(found.url)
      : null;

    if (!sourceBuffer) {
      return res.json({
        success: true,
        altText: found.altText,
        logo: {
          logo_url: found.url,
          logo_original_name: found.name,
          logo_file_size: found.sizeBytes || 0,
          logo_original_size: found.sizeBytes || 0,
          logo_width: found.width || 220,
          logo_height: found.height || 56,
          logo_mime_type: found.mimeType || 'image/webp',
          format: found.url.endsWith('.svg') ? 'svg' : 'webp',
        },
      });
    }

    if (found.url.startsWith('/uploads/logo-')) {
      return res.json({
        success: true,
        altText: found.altText,
        logo: {
          logo_url: found.url,
          logo_original_name: found.name,
          logo_file_size: sourceBuffer.length,
          logo_original_size: sourceBuffer.length,
          logo_width: found.width || 220,
          logo_height: found.height || 56,
          logo_mime_type: found.mimeType || 'image/webp',
          format: found.url.endsWith('.svg') ? 'svg' : 'webp',
        },
      });
    }

    const optimizedLogo = await optimizeLogoAsset(sourceBuffer, found.name, found.mimeType, false);
    return res.json({ success: true, altText: found.altText, logo: optimizedLogo });
  } catch (err: any) {
    return res.status(400).json({
      error: err?.message || 'Gagal menyiapkan logo dari Media Library.',
    });
  }
});

// 4. SAVE FOOTER DRAFT (Edit -> Preview -> Save step before Publish)
app.put('/api/footer-bundle/draft', (req, res) => {
  const validation = validateFooterBundleInput(req.body || {});
  if (validation.error || !validation.normalized) {
    return res.status(400).json({ error: validation.error || 'Data Footer tidak valid.' });
  }

  const nowISO = new Date().toISOString();
  const draftToSave: FooterManagementBundle = {
    ...validation.normalized,
    settings: {
      ...validation.normalized.settings,
      updated_at: nowISO,
    },
  };

  writeJsonFile(FOOTER_BUNDLE_DRAFT_FILE, draftToSave);
  const published = readPublishedFooterBundle();

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Saved Footer & Contact Draft',
    target: draftToSave.settings.organization_name,
    summary: `Saved staged Footer draft (${draftToSave.explore_menus.filter((m) => m.is_active).length} Explore links, ${draftToSave.locations.filter((l) => l.is_active).length} active hubs).`,
    publishingStatus: 'draft',
  });

  return res.json({
    success: true,
    draft: draftToSave,
    published,
    hasUnpublishedDraft: true,
  });
});

// 5. DISCARD FOOTER DRAFT
app.delete('/api/footer-bundle/draft', (_req, res) => {
  if (storageEngine.hasKey(FOOTER_BUNDLE_DRAFT_FILE)) {
    storageEngine.deleteKey(FOOTER_BUNDLE_DRAFT_FILE);
  }
  const published = readPublishedFooterBundle();
  return res.json({
    success: true,
    published,
    draft: null,
    hasUnpublishedDraft: false,
  });
});

// 6. PUBLISH GLOBAL FOOTER BUNDLE TO ALL WEBSITE PAGES
app.post('/api/footer-bundle/publish', (req, res) => {
  const prevPublished = readPublishedFooterBundle();

  const hasBodyPayload =
    req.body &&
    typeof req.body === 'object' &&
    (req.body.settings || req.body.explore_menus || req.body.contacts || req.body.locations);

  const sourceCandidate = hasBodyPayload
    ? req.body
    : storageEngine.hasKey(FOOTER_BUNDLE_DRAFT_FILE)
      ? readJsonFile<Partial<FooterManagementBundle>>(FOOTER_BUNDLE_DRAFT_FILE, prevPublished)
      : prevPublished;

  const validation = validateFooterBundleInput(sourceCandidate);
  if (validation.error || !validation.normalized) {
    return res.status(400).json({ error: validation.error || 'Data Footer tidak valid.' });
  }

  const nowISO = new Date().toISOString();
  const nextSettings: FooterSettingsRecord = {
    ...validation.normalized.settings,
    created_at: prevPublished.settings.created_at || nowISO,
    updated_at: nowISO,
  };
  const nextMenus = validation.normalized.explore_menus.map((m, idx) => ({
    ...m,
    display_order: idx + 1,
    updated_at: nowISO,
  }));
  const nextContacts = validation.normalized.contacts.map((c) => ({
    ...c,
    updated_at: nowISO,
  }));
  const nextLocations = validation.normalized.locations.map((l, idx) => ({
    ...l,
    display_order: idx + 1,
    updated_at: nowISO,
  }));

  const nextMenuIds = new Set(nextMenus.map((m) => m.id));
  const deletedMenuIds = prevPublished.explore_menus
    .filter((m) => !nextMenuIds.has(m.id))
    .map((m) => m.id);

  const nextLocIds = new Set(nextLocations.map((l) => l.id));
  const deletedLocationIds = prevPublished.locations
    .filter((l) => !nextLocIds.has(l.id))
    .map((l) => l.id);

  writeJsonFile(FOOTER_SETTINGS_FILE, nextSettings);
  writeJsonFile(FOOTER_EXPLORE_MENUS_FILE, nextMenus);
  writeJsonFile(FOOTER_CONTACTS_FILE, nextContacts);
  writeJsonFile(ORGANIZATION_LOCATIONS_FILE, nextLocations);

  if (storageEngine.hasKey(FOOTER_BUNDLE_DRAFT_FILE)) {
    storageEngine.deleteKey(FOOTER_BUNDLE_DRAFT_FILE);
  }

  const finalPublished = readPublishedFooterBundle();
  syncLegacyHomepageFooter(finalPublished);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Published Global Footer & Contact Settings',
    target: finalPublished.settings.organization_name,
    summary: `Published global Footer across website (${finalPublished.explore_menus.filter((m) => m.is_active).length} active Explore links, ${finalPublished.contacts.filter((c) => c.is_active).length} contact cards, ${finalPublished.locations.filter((l) => l.is_active).length} hubs).`,
    publishingStatus: 'published',
  });

  return res.json({
    success: true,
    data: finalPublished,
    deletedMenuIds,
    deletedLocationIds,
  });
});

// ------------------------------------------
// INTERNATIONAL VOLUNTEERS SECTION MANAGEMENT
// ------------------------------------------
const ALLOWED_VOLUNTEER_STATUSES: VolunteerStatus[] = ['draft', 'published', 'archived'];
const ALLOWED_VOLUNTEER_CTA_DESTS: VolunteerCtaDestinationType[] = [
  'internal_page',
  'volunteer_listing',
  'application_page',
  'form',
  'custom_url',
];
const VOLUNTEER_FOCAL_PRESET_MAP: Record<string, { x: number; y: number }> = {
  'top-left': { x: 0, y: 0 },
  'top-center': { x: 50, y: 0 },
  'top-right': { x: 100, y: 0 },
  'center-left': { x: 0, y: 50 },
  center: { x: 50, y: 50 },
  'center-right': { x: 100, y: 50 },
  'bottom-left': { x: 0, y: 100 },
  'bottom-center': { x: 50, y: 100 },
  'bottom-right': { x: 100, y: 100 },
};

function snapVolunteerPercentToFive(val: unknown, fallback = 50): number {
  const num = Number(val);
  const clamped = Math.max(0, Math.min(100, Number.isFinite(num) ? num : fallback));
  return Math.round(clamped / 5) * 5;
}

function normalizeVolunteerFocal(
  focalRaw?: unknown,
  xRaw?: unknown,
  yRaw?: unknown
): { focal_position: string; focal_position_x: number; focal_position_y: number } {
  const cleanStr = String(focalRaw || '').trim().toLowerCase();
  if (VOLUNTEER_FOCAL_PRESET_MAP[cleanStr]) {
    const pt = VOLUNTEER_FOCAL_PRESET_MAP[cleanStr];
    return { focal_position: cleanStr, focal_position_x: pt.x, focal_position_y: pt.y };
  }
  if (cleanStr.startsWith('custom:')) {
    const parts = cleanStr.replace('custom:', '').split(',');
    const sx = snapVolunteerPercentToFive(parts[0], 50);
    const sy = snapVolunteerPercentToFive(parts[1], 50);
    const matchingPreset = Object.entries(VOLUNTEER_FOCAL_PRESET_MAP).find(
      ([, coords]) => coords.x === sx && coords.y === sy
    );
    return {
      focal_position: matchingPreset ? matchingPreset[0] : `custom:${sx},${sy}`,
      focal_position_x: sx,
      focal_position_y: sy,
    };
  }
  if (xRaw !== undefined && yRaw !== undefined && Number.isFinite(Number(xRaw)) && Number.isFinite(Number(yRaw))) {
    const sx = snapVolunteerPercentToFive(xRaw, 50);
    const sy = snapVolunteerPercentToFive(yRaw, 50);
    const matchingPreset = Object.entries(VOLUNTEER_FOCAL_PRESET_MAP).find(
      ([, coords]) => coords.x === sx && coords.y === sy
    );
    return {
      focal_position: matchingPreset ? matchingPreset[0] : `custom:${sx},${sy}`,
      focal_position_x: sx,
      focal_position_y: sy,
    };
  }
  return { focal_position: 'center', focal_position_x: 50, focal_position_y: 50 };
}

function slugifyVolunteer(raw: string): string {
  return (
    String(raw || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 150) || 'international-volunteer'
  );
}

function normalizeVolunteerRecord(
  raw: Partial<VolunteerRecord>,
  fallbackOrder: number
): VolunteerRecord {
  const nowISO = new Date().toISOString();
  const id =
    String(raw.id || `vol-${Date.now().toString(36)}-${fallbackOrder}`)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 128) || `vol-${fallbackOrder}`;
  const name =
    String(raw.name || 'International Volunteer').trim().slice(0, 160) ||
    'International Volunteer';
  const firstName = name.split(/\s+/)[0] || 'Volunteer';
  const slug = slugifyVolunteer(raw.slug || name);
  const country = String(raw.country || 'International').trim().slice(0, 100) || 'International';
  const service_year =
    String(raw.service_year || '2025–2026').trim().slice(0, 60) || '2025–2026';
  const role =
    String(raw.role || 'Community Accompaniment Volunteer').trim().slice(0, 140) ||
    'Community Accompaniment Volunteer';
  const placement_location =
    String(raw.placement_location || 'Indonesia').trim().slice(0, 140) || 'Indonesia';
  const country_pair =
    String(raw.country_pair || `${country} ↔ Indonesia`).trim().slice(0, 140) ||
    `${country} ↔ Indonesia`;
  const quote =
    String(
      raw.quote ||
        'Walking alongside Indonesian communities taught me reciprocal humility and lasting solidarity.'
    )
      .trim()
      .slice(0, 800) ||
    'Walking alongside Indonesian communities taught me reciprocal humility and lasting solidarity.';
  const story_title =
    String(raw.story_title || `${name}: Walking Alongside Communities in ${placement_location}`)
      .trim()
      .slice(0, 220);
  const story_summary = String(raw.story_summary || quote).trim().slice(0, 800);
  const full_story = String(raw.full_story || story_summary || quote).trim().slice(0, 20000);
  const story_link_text =
    String(raw.story_link_text || `Read ${firstName}'s Story`)
      .replace(/\s*→\s*$/, '')
      .trim()
      .slice(0, 120) || `Read ${firstName}'s Story`;
  const story_url =
    raw.story_url && String(raw.story_url).trim()
      ? String(raw.story_url).trim().slice(0, 500)
      : null;

  const image_url =
    String(raw.image_url || '/branding/volunteers/volunteer-laura-santos.webp')
      .trim()
      .slice(0, 1000) || '/branding/volunteers/volunteer-laura-santos.webp';
  const original_image_url = String(raw.original_image_url || image_url).trim().slice(0, 1000);
  const image_alt =
    String(raw.image_alt || `${name} (${country}) serving in ${placement_location}`)
      .trim()
      .slice(0, 280) || name;

  const focal = normalizeVolunteerFocal(
    raw.focal_position,
    raw.focal_position_x,
    raw.focal_position_y
  );

  const status: VolunteerStatus =
    raw.status && ALLOWED_VOLUNTEER_STATUSES.includes(raw.status) ? raw.status : 'draft';

  return {
    id,
    name,
    slug,
    country,
    service_year,
    role,
    placement_location,
    country_pair,
    quote,
    story_title,
    story_summary,
    full_story,
    story_link_text,
    story_url,
    image_url,
    original_image_url,
    image_alt,
    image_original_name: String(raw.image_original_name || '').trim().slice(0, 240),
    image_size_original: Math.max(0, Math.round(Number(raw.image_size_original) || 0)),
    image_size_optimized: Math.max(0, Math.round(Number(raw.image_size_optimized) || 0)),
    image_width: Math.max(0, Math.round(Number(raw.image_width) || 1200)),
    image_height: Math.max(0, Math.round(Number(raw.image_height) || 900)),
    focal_position: focal.focal_position,
    focal_position_x: focal.focal_position_x,
    focal_position_y: focal.focal_position_y,
    status,
    show_on_homepage: raw.show_on_homepage !== undefined ? Boolean(raw.show_on_homepage) : true,
    display_order: Math.max(
      1,
      Math.round(Number.isFinite(Number(raw.display_order)) ? Number(raw.display_order) : fallbackOrder)
    ),
    created_at: raw.created_at || nowISO,
    updated_at: raw.updated_at || nowISO,
  };
}

function normalizeVolunteerStatRecord(
  raw: Partial<VolunteerStatRecord>,
  fallbackOrder: number
): VolunteerStatRecord {
  const nowISO = new Date().toISOString();
  const id =
    String(raw.id || `vstat-${fallbackOrder}`)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 128) || `vstat-${fallbackOrder}`;
  return {
    id,
    value: String(raw.value ?? '0').trim().slice(0, 40) || '0',
    suffix: String(raw.suffix ?? '').trim().slice(0, 20),
    label: String(raw.label || 'VOLUNTEERS').trim().slice(0, 80) || 'VOLUNTEERS',
    display_order: Math.max(
      1,
      Math.round(Number.isFinite(Number(raw.display_order)) ? Number(raw.display_order) : fallbackOrder)
    ),
    is_active: raw.is_active !== undefined ? Boolean(raw.is_active) : true,
    created_at: raw.created_at || nowISO,
    updated_at: raw.updated_at || nowISO,
  };
}

function normalizeVolunteerSectionSettings(
  raw?: Partial<VolunteerSectionSettingsRecord> | null
): VolunteerSectionSettingsRecord {
  const src = raw || DEFAULT_VOLUNTEER_SECTION_SETTINGS;
  const nowISO = new Date().toISOString();
  const primaryDest: VolunteerCtaDestinationType =
    src.cta_primary_destination_type &&
    ALLOWED_VOLUNTEER_CTA_DESTS.includes(src.cta_primary_destination_type)
      ? src.cta_primary_destination_type
      : DEFAULT_VOLUNTEER_SECTION_SETTINGS.cta_primary_destination_type;
  const secondaryDest: VolunteerCtaDestinationType =
    src.cta_secondary_destination_type &&
    ALLOWED_VOLUNTEER_CTA_DESTS.includes(src.cta_secondary_destination_type)
      ? src.cta_secondary_destination_type
      : DEFAULT_VOLUNTEER_SECTION_SETTINGS.cta_secondary_destination_type;

  return {
    id: 'global',
    section_eyebrow:
      String(src.section_eyebrow || DEFAULT_VOLUNTEER_SECTION_SETTINGS.section_eyebrow)
        .trim()
        .slice(0, 120) || DEFAULT_VOLUNTEER_SECTION_SETTINGS.section_eyebrow,
    section_title:
      String(src.section_title || DEFAULT_VOLUNTEER_SECTION_SETTINGS.section_title)
        .trim()
        .slice(0, 200) || DEFAULT_VOLUNTEER_SECTION_SETTINGS.section_title,
    section_description:
      String(src.section_description || DEFAULT_VOLUNTEER_SECTION_SETTINGS.section_description)
        .trim()
        .slice(0, 800) || DEFAULT_VOLUNTEER_SECTION_SETTINGS.section_description,
    cta_primary_text:
      String(src.cta_primary_text || DEFAULT_VOLUNTEER_SECTION_SETTINGS.cta_primary_text)
        .trim()
        .slice(0, 100) || DEFAULT_VOLUNTEER_SECTION_SETTINGS.cta_primary_text,
    cta_primary_destination_type: primaryDest,
    cta_primary_page_id:
      src.cta_primary_page_id && String(src.cta_primary_page_id).trim()
        ? String(src.cta_primary_page_id).trim().slice(0, 160)
        : primaryDest === 'volunteer_listing'
          ? 'volunteers'
          : null,
    cta_primary_url:
      src.cta_primary_url && String(src.cta_primary_url).trim()
        ? String(src.cta_primary_url).trim().slice(0, 500)
        : null,
    cta_primary_open_in_new_tab: Boolean(src.cta_primary_open_in_new_tab),
    cta_primary_is_active:
      src.cta_primary_is_active !== undefined ? Boolean(src.cta_primary_is_active) : true,
    cta_secondary_text:
      String(src.cta_secondary_text || DEFAULT_VOLUNTEER_SECTION_SETTINGS.cta_secondary_text)
        .trim()
        .slice(0, 100) || DEFAULT_VOLUNTEER_SECTION_SETTINGS.cta_secondary_text,
    cta_secondary_destination_type: secondaryDest,
    cta_secondary_page_id:
      src.cta_secondary_page_id && String(src.cta_secondary_page_id).trim()
        ? String(src.cta_secondary_page_id).trim().slice(0, 160)
        : secondaryDest === 'application_page'
          ? 'global-service-learning'
          : null,
    cta_secondary_url:
      src.cta_secondary_url && String(src.cta_secondary_url).trim()
        ? String(src.cta_secondary_url).trim().slice(0, 500)
        : null,
    cta_secondary_open_in_new_tab: Boolean(src.cta_secondary_open_in_new_tab),
    cta_secondary_is_active:
      src.cta_secondary_is_active !== undefined ? Boolean(src.cta_secondary_is_active) : true,
    is_active: src.is_active !== undefined ? Boolean(src.is_active) : true,
    created_at: src.created_at || DEFAULT_VOLUNTEER_SECTION_SETTINGS.created_at || nowISO,
    updated_at: src.updated_at || nowISO,
  };
}

function readVolunteersBundle(): InternationalVolunteersBundle {
  const rawSettings = readJsonFile<VolunteerSectionSettingsRecord>(
    VOLUNTEER_SECTION_SETTINGS_FILE,
    DEFAULT_VOLUNTEER_SECTION_SETTINGS
  );
  const rawStats = readJsonFile<VolunteerStatRecord[]>(VOLUNTEER_STATS_FILE, DEFAULT_VOLUNTEER_STATS);
  const rawVolunteers = readJsonFile<VolunteerRecord[]>(VOLUNTEERS_FILE, DEFAULT_VOLUNTEERS);

  const settings = normalizeVolunteerSectionSettings(rawSettings);
  const stats = (Array.isArray(rawStats) ? rawStats : DEFAULT_VOLUNTEER_STATS)
    .map((s, idx) => normalizeVolunteerStatRecord(s, idx + 1))
    .sort((a, b) => a.display_order - b.display_order)
    .map((s, idx) => ({ ...s, display_order: idx + 1 }));

  const volunteers = (Array.isArray(rawVolunteers) ? rawVolunteers : DEFAULT_VOLUNTEERS)
    .map((v, idx) => normalizeVolunteerRecord(v, idx + 1))
    .sort((a, b) => a.display_order - b.display_order)
    .map((v, idx) => ({ ...v, display_order: idx + 1 }));

  return { settings, stats, volunteers };
}

function syncLegacyHomepageVolunteers(bundle: InternationalVolunteersBundle) {
  const activeVolunteers = bundle.volunteers
    .filter((v) => v.status === 'published' && v.show_on_homepage)
    .sort((a, b) => a.display_order - b.display_order)
    .map((v) => ({
      id: v.id,
      slug: v.slug,
      name: v.name,
      nickname: v.name.split(/\s+/)[0] || v.name,
      country: v.country,
      placement: `${v.role} · ${v.placement_location}`,
      duration: v.service_year,
      year: v.service_year,
      quote: v.quote,
      storyLinkText: v.story_link_text,
      imageUrl: v.image_url,
      imageAlt: v.image_alt,
      countryPair: v.country_pair,
      backdropColor: '#F9F8F4',
      details: {
        narrative: v.story_summary || v.quote,
        learnings: [],
        localHost: v.placement_location,
        fieldNotes: v.role,
      },
    }));

  const activeStats = bundle.stats
    .filter((s) => s.is_active)
    .sort((a, b) => a.display_order - b.display_order)
    .map((s, idx) => ({
      id: s.id,
      value: s.value,
      suffix: s.suffix || undefined,
      label: s.label,
      color: idx === 0 ? '#27A5BD' : idx === 1 ? '#3C5D24' : '#221F1F',
    }));

  for (const targetFile of [HOMEPAGE_FILE, DRAFT_HOMEPAGE_FILE]) {
    if (storageEngine.hasKey(targetFile)) {
      const hp = readJsonFile<HomepageContent>(targetFile, DEFAULT_HOMEPAGE_CONTENT);
      hp.volunteersSection = {
        badge: bundle.settings.section_eyebrow,
        heading: bundle.settings.section_title,
        highlightWord: '',
        description: bundle.settings.section_description,
        stats: activeStats,
        meetAllLinkText: bundle.settings.cta_primary_text,
        becomeVolunteerLinkText: bundle.settings.cta_secondary_text,
        volunteers: activeVolunteers,
      };
      writeJsonFile(targetFile, hp);
    }
  }
}

app.get('/api/volunteers-bundle', (_req, res) => {
  const bundle = readVolunteersBundle();
  res.json(bundle);
});

app.post('/api/volunteers/upload-image', async (req, res) => {
  try {
    const { fileName, mimeType, dataBase64, altText } = req.body || {};
    if (!dataBase64 || typeof dataBase64 !== 'string') {
      return res.status(400).json({ error: 'File gambar volunteer tidak ditemukan.' });
    }

    const cleanMime = String(mimeType || 'image/jpeg').toLowerCase();
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedMimes.includes(cleanMime)) {
      return res.status(400).json({
        error: 'Format foto harus berupa JPG, PNG, atau WEBP.',
      });
    }

    const cleanBase64 = dataBase64.replace(/^data:[^;]+;base64,/, '');
    const inputBuffer = Buffer.from(cleanBase64, 'base64');
    if (inputBuffer.length === 0) {
      return res.status(400).json({ error: 'Data gambar kosong atau tidak valid.' });
    }
    if (inputBuffer.length > 15 * 1024 * 1024) {
      return res.status(400).json({ error: 'Ukuran foto maksimal adalah 15 MB.' });
    }

    const origDir = path.join(UPLOADS_DIR, 'originals');
    if (!fs.existsSync(origDir)) {
      fs.mkdirSync(origDir, { recursive: true });
    }

    const rawBaseName = String(fileName || 'volunteer-photo.jpg')
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 60) || 'volunteer-photo';
    const stamp = Date.now().toString(36);
    const origExt =
      cleanMime === 'image/png' ? 'png' : cleanMime === 'image/webp' ? 'webp' : 'jpg';
    const origFilename = `vol-orig-${rawBaseName}-${stamp}.${origExt}`;
    const webpFilename = `vol-${rawBaseName}-${stamp}.webp`;

    const origPath = path.join(origDir, origFilename);
    const webpPath = path.join(UPLOADS_DIR, webpFilename);

    fs.writeFileSync(origPath, inputBuffer);

    const webpInfo = await sharp(inputBuffer)
      .rotate()
      .resize({ width: 1400, height: 1050, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(webpPath);

    const imageUrl = `/uploads/${webpFilename}`;
    const originalImageUrl = `/uploads/originals/${origFilename}`;

    // Register in Media Library
    const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
    mediaList.unshift({
      id: `media-vol-${stamp}`,
      name: String(fileName || webpFilename).slice(0, 200),
      url: imageUrl,
      mimeType: 'image/webp',
      sizeBytes: webpInfo.size,
      width: webpInfo.width,
      height: webpInfo.height,
      altText: String(altText || rawBaseName.replace(/-/g, ' ')).slice(0, 240),
      caption: 'International Volunteer Profile Photo (WebP Optimized)',
      category: 'Volunteer Photography',
      uploadedAt: new Date().toISOString(),
      usedIn: [{ type: 'volunteer', title: 'International Volunteers', id: stamp }],
    });
    writeJsonFile(MEDIA_FILE, mediaList);

    const result: VolunteerImageUploadResult = {
      image_url: imageUrl,
      original_image_url: originalImageUrl,
      image_original_name: String(fileName || webpFilename).slice(0, 240),
      image_size_original: inputBuffer.length,
      image_size_optimized: webpInfo.size,
      image_width: webpInfo.width || 1200,
      image_height: webpInfo.height || 900,
      format: 'webp',
    };

    return res.json({ success: true, image: result });
  } catch (err: any) {
    console.error('Volunteer image upload error:', err);
    return res.status(500).json({
      error: err?.message || 'Gagal mengoptimasi foto volunteer.',
    });
  }
});

app.post('/api/volunteers/select-media', async (req, res) => {
  try {
    const { mediaId } = req.body || {};
    const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
    const found = mediaList.find((m) => m.id === mediaId);
    if (!found) {
      return res.status(404).json({ error: 'Item Media Library tidak ditemukan.' });
    }

    const result: VolunteerImageUploadResult = {
      image_url: found.url,
      original_image_url: found.url,
      image_original_name: found.name || 'media-library-photo.webp',
      image_size_original: found.sizeBytes || 0,
      image_size_optimized: found.sizeBytes || 0,
      image_width: found.width || 1200,
      image_height: found.height || 900,
      format: found.url.endsWith('.webp') ? 'webp' : 'image',
    };

    return res.json({
      success: true,
      image: result,
      altText: found.altText || found.name || 'International Volunteer',
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Gagal memilih foto dari Media Library.' });
  }
});

app.put('/api/volunteers-section', (req, res) => {
  const current = readVolunteersBundle();
  const body = req.body || {};
  const nowISO = new Date().toISOString();

  // 1. Merge & validate settings
  const mergedSettingsRaw: Partial<VolunteerSectionSettingsRecord> = {
    ...current.settings,
    ...(body.settings || {}),
    updated_at: nowISO,
  };
  const nextSettings = normalizeVolunteerSectionSettings(mergedSettingsRaw);

  if (
    nextSettings.cta_primary_is_active &&
    nextSettings.cta_primary_destination_type === 'custom_url' &&
    !nextSettings.cta_primary_url
  ) {
    return res.status(400).json({
      error: 'Masukkan Custom URL tujuan untuk Tombol 1 (Meet our volunteers).',
    });
  }
  if (
    nextSettings.cta_secondary_is_active &&
    nextSettings.cta_secondary_destination_type === 'custom_url' &&
    !nextSettings.cta_secondary_url
  ) {
    return res.status(400).json({
      error: 'Masukkan Custom URL tujuan untuk Tombol 2 (Become an International Volunteer).',
    });
  }

  // 2. Update stats if provided
  let nextStats = current.stats;
  let deletedStatIds: string[] = [];
  if (Array.isArray(body.stats)) {
    nextStats = body.stats
      .slice(0, 12)
      .map((s: Partial<VolunteerStatRecord>, idx: number) =>
        normalizeVolunteerStatRecord({ ...s, display_order: idx + 1, updated_at: nowISO }, idx + 1)
      );
    const keepIds = new Set(nextStats.map((s) => s.id));
    deletedStatIds = current.stats.filter((s) => !keepIds.has(s.id)).map((s) => s.id);
  }

  // 3. Reorder volunteers if orderedVolunteerIds provided
  let nextVolunteers = current.volunteers;
  if (Array.isArray(body.orderedVolunteerIds) && body.orderedVolunteerIds.length > 0) {
    const orderIds = body.orderedVolunteerIds.map((id: unknown) => String(id));
    const byId = new Map(current.volunteers.map((v) => [v.id, v]));
    const reordered: VolunteerRecord[] = [];
    for (const vid of orderIds) {
      const match = byId.get(vid);
      if (match) {
        reordered.push(match);
        byId.delete(vid);
      }
    }
    for (const leftover of byId.values()) {
      reordered.push(leftover);
    }
    nextVolunteers = reordered.map((v, idx) => ({
      ...v,
      display_order: idx + 1,
      updated_at: nowISO,
    }));
  }

  writeJsonFile(VOLUNTEER_SECTION_SETTINGS_FILE, nextSettings);
  writeJsonFile(VOLUNTEER_STATS_FILE, nextStats);
  writeJsonFile(VOLUNTEERS_FILE, nextVolunteers);

  const updatedBundle = readVolunteersBundle();
  syncLegacyHomepageVolunteers(updatedBundle);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Updated International Volunteers Section',
    target: updatedBundle.settings.section_title,
    summary: `Updated International Volunteers section settings, ${updatedBundle.stats.filter((s) => s.is_active).length} active stats, and carousel order.`,
    publishingStatus: 'published',
  });

  return res.json({
    success: true,
    data: updatedBundle,
    deletedStatIds,
  });
});

app.post('/api/volunteers', (req, res) => {
  const current = readVolunteersBundle();
  const body: Partial<VolunteerRecord> = req.body || {};

  const cleanName = String(body.name || '').trim();
  const cleanCountry = String(body.country || '').trim();
  const cleanQuote = String(body.quote || '').trim();
  if (!cleanName) {
    return res.status(400).json({ error: 'Nama lengkap volunteer wajib diisi.' });
  }
  if (!cleanCountry) {
    return res.status(400).json({ error: 'Negara asal volunteer wajib diisi.' });
  }
  if (!cleanQuote) {
    return res.status(400).json({ error: 'Kutipan singkat (quote) volunteer wajib diisi.' });
  }

  const nowISO = new Date().toISOString();
  const baseSlug = slugifyVolunteer(body.slug || cleanName);
  let uniqueSlug = baseSlug;
  let suffixCounter = 2;
  while (current.volunteers.some((v) => v.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${suffixCounter++}`;
  }

  const newId = `vol-${baseSlug.slice(0, 32)}-${Date.now().toString(36).slice(-4)}`;
  const desiredOrder =
    body.display_order !== undefined && Number.isFinite(Number(body.display_order))
      ? Math.max(1, Math.min(current.volunteers.length + 1, Math.round(Number(body.display_order))))
      : current.volunteers.length + 1;

  const created = normalizeVolunteerRecord(
    {
      ...body,
      id: newId,
      slug: uniqueSlug,
      display_order: desiredOrder,
      created_at: nowISO,
      updated_at: nowISO,
    },
    desiredOrder
  );

  const list = [...current.volunteers];
  list.splice(desiredOrder - 1, 0, created);
  const reindexed = list.map((v, idx) => ({ ...v, display_order: idx + 1 }));

  writeJsonFile(VOLUNTEERS_FILE, reindexed);
  const updatedBundle = readVolunteersBundle();
  syncLegacyHomepageVolunteers(updatedBundle);

  const savedVolunteer = updatedBundle.volunteers.find((v) => v.id === newId) || created;
  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Created International Volunteer Profile',
    target: `${savedVolunteer.name} (${savedVolunteer.country})`,
    summary: `Added volunteer profile "${savedVolunteer.name}" [${savedVolunteer.status.toUpperCase()}].`,
    publishingStatus: savedVolunteer.status === 'published' ? 'published' : 'draft',
  });

  return res.status(201).json({
    success: true,
    volunteer: savedVolunteer,
    data: updatedBundle,
  });
});

app.put('/api/volunteers/:id', (req, res) => {
  const { id } = req.params;
  const current = readVolunteersBundle();
  const existing = current.volunteers.find((v) => v.id === id);
  if (!existing) {
    return res.status(404).json({ error: 'Profil volunteer tidak ditemukan.' });
  }

  const body: Partial<VolunteerRecord> = req.body || {};
  const nextName =
    body.name !== undefined ? String(body.name || '').trim() : existing.name;
  const nextCountry =
    body.country !== undefined ? String(body.country || '').trim() : existing.country;
  const nextQuote =
    body.quote !== undefined ? String(body.quote || '').trim() : existing.quote;

  if (!nextName) {
    return res.status(400).json({ error: 'Nama lengkap volunteer wajib diisi.' });
  }
  if (!nextCountry) {
    return res.status(400).json({ error: 'Negara asal volunteer wajib diisi.' });
  }
  if (!nextQuote) {
    return res.status(400).json({ error: 'Kutipan singkat (quote) volunteer wajib diisi.' });
  }

  const baseSlug = slugifyVolunteer(body.slug !== undefined ? body.slug || nextName : existing.slug);
  let uniqueSlug = baseSlug;
  let suffixCounter = 2;
  while (current.volunteers.some((v) => v.id !== id && v.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${suffixCounter++}`;
  }

  const others = current.volunteers
    .filter((v) => v.id !== id)
    .sort((a, b) => a.display_order - b.display_order);
  const desiredOrder =
    body.display_order !== undefined && Number.isFinite(Number(body.display_order))
      ? Math.max(1, Math.min(others.length + 1, Math.round(Number(body.display_order))))
      : Math.max(1, Math.min(others.length + 1, existing.display_order));

  const nowISO = new Date().toISOString();
  const updated = normalizeVolunteerRecord(
    {
      ...existing,
      ...body,
      id: existing.id,
      name: nextName,
      country: nextCountry,
      quote: nextQuote,
      slug: uniqueSlug,
      display_order: desiredOrder,
      created_at: existing.created_at,
      updated_at: nowISO,
    },
    desiredOrder
  );

  others.splice(desiredOrder - 1, 0, updated);
  const reindexed = others.map((v, idx) => ({ ...v, display_order: idx + 1 }));

  writeJsonFile(VOLUNTEERS_FILE, reindexed);
  const updatedBundle = readVolunteersBundle();
  syncLegacyHomepageVolunteers(updatedBundle);

  const savedVolunteer = updatedBundle.volunteers.find((v) => v.id === id) || updated;
  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Updated International Volunteer Profile',
    target: `${savedVolunteer.name} (${savedVolunteer.country})`,
    summary: `Updated volunteer "${savedVolunteer.name}" (${savedVolunteer.status.toUpperCase()}, Homepage: ${savedVolunteer.show_on_homepage ? 'Yes' : 'No'}).`,
    publishingStatus: savedVolunteer.status === 'published' ? 'published' : 'draft',
  });

  return res.json({
    success: true,
    volunteer: savedVolunteer,
    data: updatedBundle,
  });
});

app.delete('/api/volunteers/:id', (req, res) => {
  const { id } = req.params;
  const current = readVolunteersBundle();
  const target = current.volunteers.find((v) => v.id === id);
  if (!target) {
    return res.status(404).json({ error: 'Profil volunteer tidak ditemukan.' });
  }

  const remaining = current.volunteers
    .filter((v) => v.id !== id)
    .sort((a, b) => a.display_order - b.display_order)
    .map((v, idx) => ({ ...v, display_order: idx + 1 }));

  writeJsonFile(VOLUNTEERS_FILE, remaining);
  const updatedBundle = readVolunteersBundle();
  syncLegacyHomepageVolunteers(updatedBundle);

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Deleted International Volunteer Profile',
    target: `${target.name} (${target.country})`,
    summary: `Removed volunteer profile "${target.name}" from International Volunteers registry.`,
    publishingStatus: 'published',
  });

  return res.json({
    success: true,
    deletedId: id,
    data: updatedBundle,
  });
});

// ------------------------------------------
// OUR TEAM MANAGEMENT (LEADERSHIP, CORE STAFF & BOARD)
// ------------------------------------------
const OUR_TEAM_UPLOADS_DIR = path.join(UPLOADS_DIR, 'our-team');
if (!fs.existsSync(OUR_TEAM_UPLOADS_DIR)) {
  fs.mkdirSync(OUR_TEAM_UPLOADS_DIR, { recursive: true });
}

function slugifyTeamMemberName(raw: string): string {
  const cleaned = String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
  return cleaned || 'team-member';
}

function normalizeTeamMemberRecord(
  raw: Partial<TeamMemberRecord>,
  fallbackOrder: number
): TeamMemberRecord {
  const nowISO = new Date().toISOString();
  const cleanId =
    String(raw.id || `team-${Date.now().toString(36)}`)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 128) || `team-${Date.now().toString(36)}`;
  const name = String(raw.name || 'Team Member').trim().slice(0, 160) || 'Team Member';
  const slug = slugifyTeamMemberName(raw.slug || name);
  const role =
    String(raw.role || 'Staff Practitioner').trim().slice(0, 180) || 'Staff Practitioner';

  const allowedGroups: TeamMemberGroup[] = ['leadership', 'core_staff', 'board'];
  const group: TeamMemberGroup = allowedGroups.includes(raw.group as TeamMemberGroup)
    ? (raw.group as TeamMemberGroup)
    : 'core_staff';

  const allowedFits: TeamPhotoFitMode[] = ['cutout', 'cover'];
  const photo_fit: TeamPhotoFitMode = allowedFits.includes(raw.photo_fit as TeamPhotoFitMode)
    ? (raw.photo_fit as TeamPhotoFitMode)
    : 'cutout';

  const allowedStatuses: TeamMemberStatus[] = ['draft', 'published', 'archived'];
  const status: TeamMemberStatus = allowedStatuses.includes(raw.status as TeamMemberStatus)
    ? (raw.status as TeamMemberStatus)
    : 'published';

  return {
    id: cleanId,
    name,
    slug,
    role,
    group,
    hub_location: String(raw.hub_location || '').trim().slice(0, 160),
    focus_area: String(raw.focus_area || '').trim().slice(0, 240),
    tenure_label: String(raw.tenure_label || '').trim().slice(0, 80),
    bio: String(raw.bio || '').trim().slice(0, 2400),
    quote: String(raw.quote || '').trim().slice(0, 600),
    image_url:
      String(raw.image_url || '/branding/team/fuad-jamil.webp').trim().slice(0, 500) ||
      '/branding/team/fuad-jamil.webp',
    image_alt:
      String(raw.image_alt || `Studio portrait of ${name}, ${role} at WIJNA`)
        .trim()
        .slice(0, 260) || `Studio portrait of ${name}`,
    image_original_name: String(raw.image_original_name || '').trim().slice(0, 240),
    image_size_original: Math.max(0, Math.round(Number(raw.image_size_original) || 0)),
    image_size_optimized: Math.max(0, Math.round(Number(raw.image_size_optimized) || 0)),
    image_width: Math.max(0, Math.round(Number(raw.image_width) || 520)),
    image_height: Math.max(0, Math.round(Number(raw.image_height) || 580)),
    focal_position:
      String(raw.focal_position || 'bottom-center').trim().slice(0, 40) || 'bottom-center',
    photo_fit,
    status,
    display_order: Math.max(1, Math.round(Number(raw.display_order) || fallbackOrder)),
    created_at: raw.created_at || nowISO,
    updated_at: raw.updated_at || nowISO,
  };
}

function normalizeOurTeamSettings(
  raw: Partial<OurTeamSettingsRecord> | undefined
): OurTeamSettingsRecord {
  const src = raw || {};
  const nowISO = new Date().toISOString();
  return {
    id: 'global',
    hero_eyebrow:
      String(src.hero_eyebrow ?? DEFAULT_OUR_TEAM_SETTINGS.hero_eyebrow).trim().slice(0, 120) ||
      DEFAULT_OUR_TEAM_SETTINGS.hero_eyebrow,
    hero_title:
      String(src.hero_title ?? DEFAULT_OUR_TEAM_SETTINGS.hero_title).trim().slice(0, 220) ||
      DEFAULT_OUR_TEAM_SETTINGS.hero_title,
    hero_description:
      String(src.hero_description ?? DEFAULT_OUR_TEAM_SETTINGS.hero_description)
        .trim()
        .slice(0, 900) || DEFAULT_OUR_TEAM_SETTINGS.hero_description,
    leadership_label:
      String(src.leadership_label ?? DEFAULT_OUR_TEAM_SETTINGS.leadership_label)
        .trim()
        .slice(0, 120) || DEFAULT_OUR_TEAM_SETTINGS.leadership_label,
    leadership_heading:
      String(src.leadership_heading ?? DEFAULT_OUR_TEAM_SETTINGS.leadership_heading)
        .trim()
        .slice(0, 160) || DEFAULT_OUR_TEAM_SETTINGS.leadership_heading,
    leadership_description: String(
      src.leadership_description ?? DEFAULT_OUR_TEAM_SETTINGS.leadership_description
    )
      .trim()
      .slice(0, 600),
    core_staff_label:
      String(src.core_staff_label ?? DEFAULT_OUR_TEAM_SETTINGS.core_staff_label)
        .trim()
        .slice(0, 120) || DEFAULT_OUR_TEAM_SETTINGS.core_staff_label,
    core_staff_heading:
      String(src.core_staff_heading ?? DEFAULT_OUR_TEAM_SETTINGS.core_staff_heading)
        .trim()
        .slice(0, 160) || DEFAULT_OUR_TEAM_SETTINGS.core_staff_heading,
    core_staff_description: String(
      src.core_staff_description ?? DEFAULT_OUR_TEAM_SETTINGS.core_staff_description
    )
      .trim()
      .slice(0, 600),
    board_label:
      String(src.board_label ?? DEFAULT_OUR_TEAM_SETTINGS.board_label).trim().slice(0, 120) ||
      DEFAULT_OUR_TEAM_SETTINGS.board_label,
    board_heading:
      String(src.board_heading ?? DEFAULT_OUR_TEAM_SETTINGS.board_heading).trim().slice(0, 160) ||
      DEFAULT_OUR_TEAM_SETTINGS.board_heading,
    board_description: String(
      src.board_description ?? DEFAULT_OUR_TEAM_SETTINGS.board_description
    )
      .trim()
      .slice(0, 600),
    cta_eyebrow:
      String(src.cta_eyebrow ?? DEFAULT_OUR_TEAM_SETTINGS.cta_eyebrow).trim().slice(0, 120) ||
      DEFAULT_OUR_TEAM_SETTINGS.cta_eyebrow,
    cta_title:
      String(src.cta_title ?? DEFAULT_OUR_TEAM_SETTINGS.cta_title).trim().slice(0, 220) ||
      DEFAULT_OUR_TEAM_SETTINGS.cta_title,
    cta_description: String(src.cta_description ?? DEFAULT_OUR_TEAM_SETTINGS.cta_description)
      .trim()
      .slice(0, 800),
    cta_primary_text:
      String(src.cta_primary_text ?? DEFAULT_OUR_TEAM_SETTINGS.cta_primary_text)
        .trim()
        .slice(0, 100) || DEFAULT_OUR_TEAM_SETTINGS.cta_primary_text,
    cta_primary_page_id:
      src.cta_primary_page_id === null
        ? null
        : String(src.cta_primary_page_id || DEFAULT_OUR_TEAM_SETTINGS.cta_primary_page_id || '')
            .trim()
            .slice(0, 160) || null,
    cta_secondary_text:
      String(src.cta_secondary_text ?? DEFAULT_OUR_TEAM_SETTINGS.cta_secondary_text)
        .trim()
        .slice(0, 100) || DEFAULT_OUR_TEAM_SETTINGS.cta_secondary_text,
    cta_secondary_page_id:
      src.cta_secondary_page_id === null
        ? null
        : String(
            src.cta_secondary_page_id || DEFAULT_OUR_TEAM_SETTINGS.cta_secondary_page_id || ''
          )
            .trim()
            .slice(0, 160) || null,
    is_active: src.is_active !== undefined ? Boolean(src.is_active) : true,
    created_at: src.created_at || DEFAULT_OUR_TEAM_SETTINGS.created_at || nowISO,
    updated_at: src.updated_at || nowISO,
  };
}

function readOurTeamBundle(): OurTeamBundle {
  const rawSettings = readJsonFile<OurTeamSettingsRecord>(
    OUR_TEAM_SETTINGS_FILE,
    DEFAULT_OUR_TEAM_SETTINGS
  );
  const rawMembers = readJsonFile<TeamMemberRecord[]>(OUR_TEAM_MEMBERS_FILE, DEFAULT_TEAM_MEMBERS);
  const members = (Array.isArray(rawMembers) ? rawMembers : DEFAULT_TEAM_MEMBERS)
    .map((m, idx) => normalizeTeamMemberRecord(m, idx + 1))
    .sort((a, b) => a.display_order - b.display_order)
    .map((m, idx) => ({ ...m, display_order: idx + 1 }));

  return {
    settings: normalizeOurTeamSettings(rawSettings),
    members,
  };
}

app.get('/api/our-team-bundle', (_req, res) => {
  const bundle = readOurTeamBundle();
  res.json(bundle);
});

app.put('/api/our-team-section', (req, res) => {
  const current = readOurTeamBundle();
  const body = req.body || {};
  const nowISO = new Date().toISOString();

  const updatedSettings = normalizeOurTeamSettings({
    ...current.settings,
    ...(body.settings || {}),
    id: 'global',
    created_at: current.settings.created_at,
    updated_at: nowISO,
  });
  writeJsonFile(OUR_TEAM_SETTINGS_FILE, updatedSettings);

  if (Array.isArray(body.orderedMemberIds) && body.orderedMemberIds.length > 0) {
    const orderMap = new Map<string, number>();
    body.orderedMemberIds.forEach((id: string, index: number) => {
      orderMap.set(String(id), index + 1);
    });
    const reordered = [...current.members]
      .sort((a, b) => {
        const oa = orderMap.get(a.id) ?? 9999 + a.display_order;
        const ob = orderMap.get(b.id) ?? 9999 + b.display_order;
        return oa - ob;
      })
      .map((m, idx) => ({ ...m, display_order: idx + 1, updated_at: nowISO }));
    writeJsonFile(OUR_TEAM_MEMBERS_FILE, reordered);
  }

  const updatedBundle = readOurTeamBundle();
  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Updated Our Team Page Settings',
    target: 'Our Team Page',
    summary: `Updated Our Team page settings ("${updatedBundle.settings.hero_title}", Active: ${updatedBundle.settings.is_active ? 'Yes' : 'No'}).`,
    publishingStatus: 'published',
  });

  return res.json({
    success: true,
    data: updatedBundle,
  });
});

app.post('/api/our-team/upload-image', async (req, res) => {
  try {
    const { fileName, mimeType, dataBase64, altText } = req.body || {};
    if (!dataBase64 || typeof dataBase64 !== 'string') {
      return res.status(400).json({ error: 'Data gambar tidak ditemukan.' });
    }

    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const cleanMime = String(mimeType || 'image/png').toLowerCase();
    if (!allowedMimes.includes(cleanMime)) {
      return res.status(400).json({
        error: 'Format gambar tidak didukung. Gunakan PNG, WEBP, atau JPG.',
      });
    }

    const base64Payload = dataBase64.includes(',') ? dataBase64.split(',')[1] : dataBase64;
    const inputBuffer = Buffer.from(base64Payload, 'base64');
    if (inputBuffer.length > 15 * 1024 * 1024) {
      return res.status(400).json({ error: 'Ukuran gambar maksimal 15MB.' });
    }

    const safeBase =
      String(fileName || 'team-portrait')
        .replace(/\.[^/.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) || 'team-portrait';
    const stamp = Date.now().toString(36);
    const outFileName = `${safeBase}-${stamp}.webp`;
    const outFilePath = path.join(OUR_TEAM_UPLOADS_DIR, outFileName);

    const optimizedBuffer = await sharp(inputBuffer)
      .rotate()
      .flatten({ background: '#FFFFFF' })
      .resize(800, 900, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 88 })
      .toBuffer();

    fs.writeFileSync(outFilePath, optimizedBuffer);
    const outMeta = await sharp(optimizedBuffer).metadata();

    const publicUrl = `/uploads/our-team/${outFileName}`;
    const result: TeamMemberImageUploadResult = {
      image_url: publicUrl,
      image_original_name: String(fileName || outFileName).slice(0, 240),
      image_size_original: inputBuffer.length,
      image_size_optimized: optimizedBuffer.length,
      image_width: outMeta.width || 520,
      image_height: outMeta.height || 580,
      format: 'webp',
    };

    // Register in Media Library
    const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
    const newMediaItem: MediaItem = {
      id: `media-team-${stamp}`,
      name: outFileName,
      url: publicUrl,
      mimeType: 'image/webp',
      sizeBytes: optimizedBuffer.length,
      width: outMeta.width || 520,
      height: outMeta.height || 580,
      altText: String(altText || safeBase.replace(/-/g, ' ')).slice(0, 240),
      caption: 'WIJNA Our Team Studio Portrait',
      category: 'Organization Branding',
      uploadedAt: new Date().toISOString(),
      usedIn: [],
    };
    mediaList.unshift(newMediaItem);
    writeJsonFile(MEDIA_FILE, mediaList);

    return res.json({
      success: true,
      image: result,
    });
  } catch (err: any) {
    console.error('Error optimizing team portrait:', err);
    return res.status(500).json({
      error: err?.message || 'Gagal mengoptimasi foto tim.',
    });
  }
});

app.post('/api/our-team/select-media', (req, res) => {
  const { mediaId } = req.body || {};
  const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const found = mediaList.find((m) => m.id === mediaId);
  if (!found) {
    return res.status(404).json({ error: 'Item Media Library tidak ditemukan.' });
  }

  const image: TeamMemberImageUploadResult = {
    image_url: found.url,
    image_original_name: found.name,
    image_size_original: found.sizeBytes || 0,
    image_size_optimized: found.sizeBytes || 0,
    image_width: found.width || 520,
    image_height: found.height || 580,
    format: found.mimeType?.includes('webp') ? 'webp' : 'image',
  };

  return res.json({
    success: true,
    image,
    altText: found.altText || '',
  });
});

app.post('/api/our-team/members', (req, res) => {
  const current = readOurTeamBundle();
  const body = (req.body || {}) as Partial<TeamMemberRecord>;
  const rawName = String(body.name || '').trim();
  const rawRole = String(body.role || '').trim();

  if (!rawName) {
    return res.status(400).json({ error: 'Nama anggota tim wajib diisi.' });
  }
  if (!rawRole) {
    return res.status(400).json({ error: 'Jabatan / peran anggota tim wajib diisi.' });
  }

  const baseSlug = slugifyTeamMemberName(body.slug || rawName);
  let uniqueSlug = baseSlug;
  let suffix = 2;
  while (current.members.some((m) => m.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const uniqueId = `team-${uniqueSlug}-${Date.now().toString(36).slice(-4)}`.slice(0, 120);
  const nowISO = new Date().toISOString();
  const desiredOrder =
    body.display_order !== undefined && Number.isFinite(Number(body.display_order))
      ? Math.max(1, Math.min(current.members.length + 1, Math.round(Number(body.display_order))))
      : current.members.length + 1;

  const created = normalizeTeamMemberRecord(
    {
      ...body,
      id: uniqueId,
      name: rawName,
      role: rawRole,
      slug: uniqueSlug,
      display_order: desiredOrder,
      created_at: nowISO,
      updated_at: nowISO,
    },
    desiredOrder
  );

  const list = [...current.members].sort((a, b) => a.display_order - b.display_order);
  list.splice(desiredOrder - 1, 0, created);
  const reindexed = list.map((m, idx) => ({ ...m, display_order: idx + 1 }));

  writeJsonFile(OUR_TEAM_MEMBERS_FILE, reindexed);
  const updatedBundle = readOurTeamBundle();
  const savedMember = updatedBundle.members.find((m) => m.id === uniqueId) || created;

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Added Team Member',
    target: `${savedMember.name} (${savedMember.role})`,
    summary: `Added team member "${savedMember.name}" to ${savedMember.group} (${savedMember.status.toUpperCase()}).`,
    publishingStatus: savedMember.status === 'published' ? 'published' : 'draft',
  });

  return res.json({
    success: true,
    member: savedMember,
    data: updatedBundle,
  });
});

app.put('/api/our-team/members/:id', (req, res) => {
  const { id } = req.params;
  const current = readOurTeamBundle();
  const existing = current.members.find((m) => m.id === id);
  if (!existing) {
    return res.status(404).json({ error: 'Profil anggota tim tidak ditemukan.' });
  }

  const body = (req.body || {}) as Partial<TeamMemberRecord>;
  const nextName = String(body.name !== undefined ? body.name : existing.name).trim();
  const nextRole = String(body.role !== undefined ? body.role : existing.role).trim();

  if (!nextName) {
    return res.status(400).json({ error: 'Nama anggota tim wajib diisi.' });
  }
  if (!nextRole) {
    return res.status(400).json({ error: 'Jabatan / peran anggota tim wajib diisi.' });
  }

  const baseSlug = slugifyTeamMemberName(body.slug || nextName);
  let uniqueSlug = baseSlug;
  let suffix = 2;
  while (current.members.some((m) => m.id !== id && m.slug === uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const others = current.members
    .filter((m) => m.id !== id)
    .sort((a, b) => a.display_order - b.display_order);
  const desiredOrder =
    body.display_order !== undefined && Number.isFinite(Number(body.display_order))
      ? Math.max(1, Math.min(others.length + 1, Math.round(Number(body.display_order))))
      : Math.max(1, Math.min(others.length + 1, existing.display_order));

  const nowISO = new Date().toISOString();
  const updated = normalizeTeamMemberRecord(
    {
      ...existing,
      ...body,
      id: existing.id,
      name: nextName,
      role: nextRole,
      slug: uniqueSlug,
      display_order: desiredOrder,
      created_at: existing.created_at,
      updated_at: nowISO,
    },
    desiredOrder
  );

  others.splice(desiredOrder - 1, 0, updated);
  const reindexed = others.map((m, idx) => ({ ...m, display_order: idx + 1 }));

  writeJsonFile(OUR_TEAM_MEMBERS_FILE, reindexed);
  const updatedBundle = readOurTeamBundle();
  const savedMember = updatedBundle.members.find((m) => m.id === id) || updated;

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Updated Team Member',
    target: `${savedMember.name} (${savedMember.role})`,
    summary: `Updated team member "${savedMember.name}" (${savedMember.group}, ${savedMember.status.toUpperCase()}).`,
    publishingStatus: savedMember.status === 'published' ? 'published' : 'draft',
  });

  return res.json({
    success: true,
    member: savedMember,
    data: updatedBundle,
  });
});

app.delete('/api/our-team/members/:id', (req, res) => {
  const { id } = req.params;
  const current = readOurTeamBundle();
  const target = current.members.find((m) => m.id === id);
  if (!target) {
    return res.status(404).json({ error: 'Profil anggota tim tidak ditemukan.' });
  }

  const remaining = current.members
    .filter((m) => m.id !== id)
    .sort((a, b) => a.display_order - b.display_order)
    .map((m, idx) => ({ ...m, display_order: idx + 1 }));

  writeJsonFile(OUR_TEAM_MEMBERS_FILE, remaining);
  const updatedBundle = readOurTeamBundle();

  const actor = getActorFromRequest(req);
  appendAuditLog({
    actorName: actor.name,
    actorRole: actor.role,
    action: 'Deleted Team Member',
    target: `${target.name} (${target.role})`,
    summary: `Removed team member "${target.name}" from Our Team directory.`,
    publishingStatus: 'published',
  });

  return res.json({
    success: true,
    deletedId: id,
    data: updatedBundle,
  });
});

// ------------------------------------------
// REVISIONS & VERSION RESTORE
// ------------------------------------------
app.get('/api/revisions', authMiddleware, (req, res) => {
  const revisions = readJsonFile<CmsRevisionRecord[]>(REVISIONS_FILE, DEFAULT_REVISIONS);
  res.json(revisions);
});

app.post('/api/revisions/:id/restore', authMiddleware, (req, res) => {
  const { id } = req.params;
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : '';
  const session = activeSessions[token];

  const revisions = readJsonFile<CmsRevisionRecord[]>(REVISIONS_FILE, DEFAULT_REVISIONS);
  const targetRev = revisions.find((r) => r.id === id);
  if (!targetRev) {
    return res.status(404).json({ error: 'Revision not found.' });
  }

  try {
    const restoredContent: HomepageContent = JSON.parse(targetRev.snapshotJson);
    restoredContent.meta = {
      ...restoredContent.meta,
      lastUpdated: new Date().toISOString(),
      isDraft: true,
    };
    writeJsonFile(DRAFT_HOMEPAGE_FILE, restoredContent);

    const newRev = appendRevision({
      targetType: 'homepage',
      targetId: 'homepage_draft',
      versionLabel: `Restored from ${targetRev.versionLabel}`,
      snapshotJson: JSON.stringify(restoredContent),
      authorName: session?.displayName || session?.username || 'Administrator',
      status: 'restored',
    });

    appendAuditLog({
      actorName: session?.displayName || session?.username || 'Administrator',
      actorRole: session?.role || 'admin',
      action: 'Restored Content Revision',
      target: targetRev.versionLabel,
      summary: `Restored homepage snapshot (${targetRev.versionLabel}) into working draft.`,
      publishingStatus: 'restored',
    });

    res.json({ success: true, content: restoredContent, revision: newRev });
  } catch (err) {
    res.status(500).json({ error: 'Failed to parse revision snapshot.' });
  }
});

// ------------------------------------------
// AUDIT LOGS
// ------------------------------------------
app.get('/api/audit-logs', authMiddleware, (req, res) => {
  const logs = readJsonFile<AuditLogRecord[]>(AUDIT_LOGS_FILE, DEFAULT_AUDIT_LOGS);
  res.json(logs);
});

app.post('/api/audit-logs', authMiddleware, (req, res) => {
  const { action, target, summary, publishingStatus } = req.body;
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : '';
  const session = activeSessions[token];

  const log = appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: action || 'Content Update',
    target: target || 'CMS Item',
    summary: summary || 'Updated content via Admin Dashboard.',
    publishingStatus: publishingStatus || 'draft',
  });

  res.status(201).json({ success: true, log });
});

// ------------------------------------------
// ADMIN USERS & RBAC MANAGEMENT
// ------------------------------------------
app.get('/api/admin-users', authMiddleware, (req, res) => {
  const admins = readJsonFile<StoredAdminAccount[]>(ADMINS_FILE, DEFAULT_ADMIN_ACCOUNTS);
  res.json(admins.map(sanitizeAdminForClient));
});

app.post('/api/admin-users', authMiddleware, (req, res) => {
  const session = getSessionFromReq(req);

  if (session?.role !== 'super_admin') {
    return res.status(403).json({ error: 'Only Super Administrators can create new administrator accounts.' });
  }

  const { email, displayName, username, role, password } = req.body || {};
  if (!email || !displayName) {
    return res.status(400).json({ error: 'Email and display name are required.' });
  }

  const admins = readJsonFile<StoredAdminAccount[]>(ADMINS_FILE, DEFAULT_ADMIN_ACCOUNTS);
  if (admins.some((a) => a.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(400).json({ error: 'An administrator account with this email already exists.' });
  }

  const newAccount: StoredAdminAccount = {
    uid: 'admin-' + Date.now().toString(36),
    email: String(email).trim(),
    displayName: String(displayName).trim(),
    username: username ? String(username).trim() : String(email).split('@')[0],
    role: (role as AdminRole) || 'editor',
    createdAt: new Date().toISOString(),
    ...(password && String(password).length >= 8 ? { passwordHash: hashAdminPassword(String(password)) } : {}),
  };

  admins.push(newAccount);
  writeJsonFile(ADMINS_FILE, admins);

  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Super Administrator',
    actorRole: 'super_admin',
    action: 'Created Admin User Account',
    target: `${newAccount.displayName} (${newAccount.email})`,
    summary: `Assigned role "${newAccount.role}" to ${newAccount.email}.`,
    publishingStatus: 'system',
  });

  res.status(201).json({ success: true, account: sanitizeAdminForClient(newAccount) });
});

app.put('/api/admin-users/:uid', authMiddleware, (req, res) => {
  const { uid } = req.params;
  const session = getSessionFromReq(req);

  if (session?.role !== 'super_admin') {
    return res.status(403).json({ error: 'Only Super Administrators can modify administrator roles.' });
  }

  const { role, displayName, email, password } = req.body || {};
  const admins = readJsonFile<StoredAdminAccount[]>(ADMINS_FILE, DEFAULT_ADMIN_ACCOUNTS);
  const idx = admins.findIndex((a) => a.uid === uid);
  if (idx === -1) {
    return res.status(404).json({ error: 'Admin user not found.' });
  }

  admins[idx] = {
    ...admins[idx],
    role: role || admins[idx].role,
    displayName: displayName || admins[idx].displayName,
    email: email || admins[idx].email,
    ...(password && String(password).length >= 8 ? { passwordHash: hashAdminPassword(String(password)) } : {}),
  };
  writeJsonFile(ADMINS_FILE, admins);

  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Super Administrator',
    actorRole: 'super_admin',
    action: 'Updated Admin Role',
    target: `${admins[idx].displayName} (${admins[idx].email})`,
    summary: `Updated role to "${admins[idx].role}".`,
    publishingStatus: 'system',
  });

  res.json({ success: true, account: sanitizeAdminForClient(admins[idx]) });
});

app.delete('/api/admin-users/:uid', authMiddleware, (req, res) => {
  const { uid } = req.params;
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : '';
  const session = activeSessions[token];

  if (session?.role !== 'super_admin') {
    return res.status(403).json({ error: 'Only Super Administrators can remove administrator accounts.' });
  }

  const admins = readJsonFile<AdminAccountRecord[]>(ADMINS_FILE, DEFAULT_ADMIN_ACCOUNTS);
  const target = admins.find((a) => a.uid === uid);
  if (!target) {
    return res.status(404).json({ error: 'Admin user not found.' });
  }
  if (target.email.toLowerCase() === 'youare31@gmail.com' || target.uid === 'super-admin-root') {
    return res.status(400).json({ error: 'Primary Super Administrator account cannot be deleted.' });
  }

  const filtered = admins.filter((a) => a.uid !== uid);
  writeJsonFile(ADMINS_FILE, filtered);

  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Super Administrator',
    actorRole: 'super_admin',
    action: 'Removed Admin User Account',
    target: `${target.displayName} (${target.email})`,
    summary: `Revoked administrative access for ${target.email}.`,
    publishingStatus: 'system',
  });

  res.json({ success: true });
});

// ==========================================
// GIVE PEACE A CHANCE — AUTOMATED EMAIL INQUIRIES
// ==========================================
type InquiryCategoryKey =
  | 'give'
  | 'partner'
  | 'campaigner'
  | 'learning'
  | 'events'
  | 'newsletter'
  | 'policy-request'
  | 'publication-request';

interface InquirySubmissionRecord {
  id: string;
  categoryKey: InquiryCategoryKey;
  categoryTitle: string;
  name: string;
  email: string;
  organization: string;
  phone: string;
  location: string;
  message: string;
  details: Record<string, string>;
  recipientEmail: string;
  emailSent: boolean;
  emailProvider: 'smtp' | 'resend' | 'queued';
  status?: InquiryStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

const INQUIRY_CATEGORY_LABELS: Record<InquiryCategoryKey, string> = {
  give: 'Give & Make a Difference',
  partner: 'Partner for a Better Future',
  campaigner: 'Become a Community Campaigner',
  learning: 'Peace & Community Learning',
  events: 'Join Events & Social Campaigns',
  newsletter: 'Stay Connected Newsletter',
  'policy-request': 'Policy Document Request',
  'publication-request': 'Publication & Report Request',
};

const INQUIRY_RATE_WINDOW_MS = 15 * 60 * 1000;
const INQUIRY_RATE_MAX = 15;
const inquiryRateMap = new Map<string, number[]>();

function isInquiryRateLimited(ipKey: string): boolean {
  const now = Date.now();
  const timestamps = (inquiryRateMap.get(ipKey) || []).filter((ts) => now - ts < INQUIRY_RATE_WINDOW_MS);
  if (timestamps.length >= INQUIRY_RATE_MAX) {
    inquiryRateMap.set(ipKey, timestamps);
    return true;
  }
  timestamps.push(now);
  inquiryRateMap.set(ipKey, timestamps);
  return false;
}

function stripHeaderNewlines(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmailAddress(email: string): boolean {
  if (!email || email.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function resolveInquiryRecipientEmail(): string {
  const envRecipient = stripHeaderNewlines(String(process.env.INQUIRY_RECIPIENT_EMAIL || ''));
  if (isValidEmailAddress(envRecipient)) {
    return envRecipient;
  }
  const contacts = readJsonFile<FooterContactRecord[]>(FOOTER_CONTACTS_FILE, DEFAULT_FOOTER_CONTACTS);
  const officeContact = contacts.find((c) => c.contact_type === 'office' && c.is_active && isValidEmailAddress(c.email));
  return officeContact?.email || 'office@wijna.org';
}

function buildInquiryEmailContent(record: InquirySubmissionRecord) {
  const safeSubject = stripHeaderNewlines(
    `[WIJNA Website] ${record.categoryTitle} — ${record.name}`
  );

  const detailEntries = Object.entries(record.details);
  const plainLines = [
    `New submission from Give Peace a Chance (${record.categoryTitle})`,
    `Reference ID: ${record.id}`,
    `Submitted At: ${record.createdAt}`,
    ``,
    `Name: ${record.name}`,
    `Email: ${record.email}`,
    record.organization ? `Organization / Institution: ${record.organization}` : '',
    record.phone ? `Phone / WhatsApp: ${record.phone}` : '',
    record.location ? `City / Location: ${record.location}` : '',
    ...detailEntries.map(([key, val]) => `${key}: ${val}`),
    record.message ? `\nMessage:\n${record.message}` : '',
  ].filter(Boolean);

  const htmlRows: Array<[string, string]> = [
    ['Category', record.categoryTitle],
    ['Reference ID', record.id],
    ['Full Name', record.name],
    ['Email', record.email],
  ];
  if (record.organization) htmlRows.push(['Organization / Institution', record.organization]);
  if (record.phone) htmlRows.push(['Phone / WhatsApp', record.phone]);
  if (record.location) htmlRows.push(['City / Location', record.location]);
  for (const [k, v] of detailEntries) {
    htmlRows.push([k, v]);
  }
  if (record.message) htmlRows.push(['Message', record.message]);

  const rowsHtml = htmlRows
    .map(
      ([label, value]) =>
        `<tr>
          <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;font-weight:700;color:#165B68;width:36%;vertical-align:top;font-size:13px;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;color:#1A242B;font-size:14px;white-space:pre-line;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#F9F8F4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1A242B;">
    <div style="max-width:640px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E7EB;">
      <div style="background:#165B68;color:#FFFFFF;padding:22px 24px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#FDE047;">GIVE PEACE A CHANCE</div>
        <h2 style="margin:6px 0 0;font-size:20px;line-height:1.25;">${escapeHtml(record.categoryTitle)}</h2>
      </div>
      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;">
          ${rowsHtml}
        </table>
      </div>
      <div style="padding:14px 24px;background:#F3F8F9;color:#57534E;font-size:12px;">
        Yayasan Wahana Wijnamurti Indonesia (WIJNA) · Automated website inquiry dispatch (${escapeHtml(record.createdAt)})
      </div>
    </div>
  </body>
</html>`;

  const ackSubject = stripHeaderNewlines(`Thank you for connecting with WIJNA — ${record.categoryTitle}`);
  const ackText = [
    `Dear ${record.name},`,
    ``,
    `Thank you for reaching out to Yayasan Wahana Wijnamurti Indonesia (WIJNA) through "${record.categoryTitle}".`,
    `We have received your submission (Reference ID: ${record.id}) and our team will follow up with you shortly.`,
    ``,
    `Warm regards,`,
    `Yayasan Wahana Wijnamurti Indonesia (WIJNA)`,
    `Email: ${record.recipientEmail}`,
  ].join('\n');

  const ackHtml = `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#F9F8F4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1A242B;">
    <div style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E7EB;">
      <div style="background:#165B68;color:#FFFFFF;padding:20px 24px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#FDE047;">YAYASAN WAHANA WIJNAMURTI INDONESIA</div>
        <h2 style="margin:6px 0 0;font-size:19px;">Thank you for standing with us</h2>
      </div>
      <div style="padding:22px 24px;font-size:14px;line-height:1.7;color:#334155;">
        <p style="margin:0 0 12px;">Dear ${escapeHtml(record.name)},</p>
        <p style="margin:0 0 12px;">We have received your submission for <strong>${escapeHtml(record.categoryTitle)}</strong> (Reference ID: <strong>${escapeHtml(record.id)}</strong>).</p>
        <p style="margin:0 0 12px;">Our team will review your message and connect with you shortly.</p>
        <p style="margin:16px 0 0;color:#165B68;font-weight:700;">Yayasan Wahana Wijnamurti Indonesia (WIJNA)</p>
      </div>
    </div>
  </body>
</html>`;

  return { safeSubject, text: plainLines.join('\n'), html, ackSubject, ackText, ackHtml };
}

async function dispatchInquiryEmail(
  record: InquirySubmissionRecord
): Promise<{ sent: boolean; provider: 'smtp' | 'resend' | 'queued' }> {
  const { safeSubject, text, html, ackSubject, ackText, ackHtml } = buildInquiryEmailContent(record);
  const smtpHost = String(process.env.SMTP_HOST || '').trim();
  const smtpUser = String(process.env.SMTP_USER || '').trim();
  const smtpPass = String(process.env.SMTP_PASS || '').trim();
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpSecure = String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || smtpPort === 465;
  const fromAddress = stripHeaderNewlines(
    String(process.env.SMTP_FROM || smtpUser || `WIJNA Website <${record.recipientEmail}>`)
  );

  // 1. SMTP transport via nodemailer (if configured)
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number.isFinite(smtpPort) ? smtpPort : 587,
        secure: smtpSecure,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
      });

      await transporter.sendMail({
        from: fromAddress,
        to: record.recipientEmail,
        replyTo: stripHeaderNewlines(record.email),
        subject: safeSubject,
        text,
        html,
      });

      // Best-effort automatic acknowledgment email to the submitter
      try {
        await transporter.sendMail({
          from: fromAddress,
          to: stripHeaderNewlines(record.email),
          replyTo: record.recipientEmail,
          subject: ackSubject,
          text: ackText,
          html: ackHtml,
        });
      } catch (ackErr) {
        console.warn('Submitter auto-acknowledgment email skipped:', ackErr);
      }

      return { sent: true, provider: 'smtp' };
    } catch (err) {
      console.error('SMTP email dispatch failed:', err);
      return { sent: false, provider: 'queued' };
    }
  }

  // 2. Resend HTTPS API fallback (if RESEND_API_KEY configured)
  const resendApiKey = String(process.env.RESEND_API_KEY || '').trim();
  if (resendApiKey) {
    try {
      const resendFrom = stripHeaderNewlines(
        String(process.env.SMTP_FROM || 'WIJNA Website <onboarding@resend.dev>')
      );
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [record.recipientEmail],
          reply_to: stripHeaderNewlines(record.email),
          subject: safeSubject,
          text,
          html,
        }),
      });

      if (response.ok) {
        return { sent: true, provider: 'resend' };
      }
      console.error('Resend email API responded with status:', response.status);
    } catch (err) {
      console.error('Resend email dispatch failed:', err);
    }
  }

  return { sent: false, provider: 'queued' };
}

app.post('/api/inquiries/send-email', async (req, res) => {
  const clientIp =
    (typeof req.headers['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0].trim()
      : req.ip) || 'unknown';

  if (isInquiryRateLimited(clientIp)) {
    return res.status(429).json({
      success: false,
      error: 'Too many submissions in a short period. Please wait a few minutes and try again.',
    });
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const rawCategoryKey = String(body.categoryKey || '').trim().toLowerCase() as InquiryCategoryKey;
  if (!Object.prototype.hasOwnProperty.call(INQUIRY_CATEGORY_LABELS, rawCategoryKey)) {
    return res.status(400).json({ success: false, error: 'Invalid inquiry category.' });
  }

  const email = stripHeaderNewlines(String(body.email || ''));
  if (!isValidEmailAddress(email)) {
    return res.status(400).json({ success: false, error: 'Please provide a valid email address.' });
  }

  const rawName = String(body.name || '').trim();
  const name =
    rawCategoryKey === 'newsletter'
      ? (rawName || 'Newsletter Subscriber').slice(0, 150)
      : rawName.slice(0, 150);

  if (rawCategoryKey !== 'newsletter' && name.length < 2) {
    return res.status(400).json({ success: false, error: 'Please enter your full name.' });
  }

  const organization = String(body.organization || '').trim().slice(0, 200);
  const phone = String(body.phone || '').trim().slice(0, 80);
  const location = String(body.location || '').trim().slice(0, 160);
  const message = String(body.message || '').trim().slice(0, 3000);

  const details: Record<string, string> = {};
  if (body.details && typeof body.details === 'object' && !Array.isArray(body.details)) {
    const entries = Object.entries(body.details).slice(0, 10);
    for (const [k, v] of entries) {
      const cleanKey = String(k || '').trim().slice(0, 60);
      const cleanVal = String(v ?? '').trim().slice(0, 250);
      if (cleanKey && cleanVal) {
        details[cleanKey] = cleanVal;
      }
    }
  }

  const recipientEmail = resolveInquiryRecipientEmail();
  const nowISO = new Date().toISOString();
  const record: InquirySubmissionRecord = {
    id: 'inq-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6),
    categoryKey: rawCategoryKey,
    categoryTitle: INQUIRY_CATEGORY_LABELS[rawCategoryKey],
    name,
    email,
    organization,
    phone,
    location,
    message,
    details,
    recipientEmail,
    emailSent: false,
    emailProvider: 'queued',
    status: 'new',
    adminNotes: '',
    createdAt: nowISO,
    updatedAt: nowISO,
  };

  const dispatchResult = await dispatchInquiryEmail(record);
  record.emailSent = dispatchResult.sent;
  record.emailProvider = dispatchResult.provider;

  const existingInquiries = readJsonFile<InquirySubmissionRecord[]>(INQUIRIES_FILE, []);
  existingInquiries.unshift(record);
  writeJsonFile(INQUIRIES_FILE, existingInquiries.slice(0, 500));

  appendAuditLog({
    actorName: record.name,
    actorRole: 'admin',
    action: `Website Inquiry (${record.categoryTitle})`,
    target: record.recipientEmail,
    summary: `Received ${record.categoryTitle} submission (${record.id}) — email ${
      record.emailSent ? `sent via ${record.emailProvider}` : 'recorded & queued'
    }.`,
    publishingStatus: 'system',
  });

  return res.status(200).json({
    success: true,
    id: record.id,
    categoryTitle: record.categoryTitle,
    recipientEmail: record.recipientEmail,
    emailSent: record.emailSent,
    emailProvider: record.emailProvider,
  });
});

app.get('/api/inquiries', authMiddleware, (req, res) => {
  const inquiries = readJsonFile<InquirySubmissionRecord[]>(INQUIRIES_FILE, []).map((item) => ({
    ...item,
    status: item.status || 'new',
    adminNotes: item.adminNotes || '',
    updatedAt: item.updatedAt || item.createdAt,
  }));
  res.json(inquiries);
});

app.patch('/api/inquiries/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const session = getSessionFromReq(req);
  const { status, adminNotes } = req.body || {};
  const allowedStatuses: InquiryStatus[] = ['new', 'in_review', 'resolved', 'archived'];

  const inquiries = readJsonFile<InquirySubmissionRecord[]>(INQUIRIES_FILE, []);
  const idx = inquiries.findIndex((item) => item.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Inquiry record not found.' });
  }

  const nextStatus: InquiryStatus = allowedStatuses.includes(status)
    ? status
    : inquiries[idx].status || 'new';
  const nextNotes =
    typeof adminNotes === 'string'
      ? adminNotes.trim().slice(0, 2000)
      : inquiries[idx].adminNotes || '';

  inquiries[idx] = {
    ...inquiries[idx],
    status: nextStatus,
    adminNotes: nextNotes,
    updatedAt: new Date().toISOString(),
  };
  writeJsonFile(INQUIRIES_FILE, inquiries);

  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: 'Updated Inquiry Status',
    target: `${inquiries[idx].categoryTitle} (${inquiries[idx].id})`,
    summary: `Set status to "${nextStatus}" for submission by ${inquiries[idx].name}.`,
    publishingStatus: 'system',
  });

  return res.json({ success: true, inquiry: inquiries[idx] });
});

app.delete('/api/inquiries/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const session = getSessionFromReq(req);
  const inquiries = readJsonFile<InquirySubmissionRecord[]>(INQUIRIES_FILE, []);
  const target = inquiries.find((item) => item.id === id);
  if (!target) {
    return res.status(404).json({ error: 'Inquiry record not found.' });
  }

  const updated = inquiries.filter((item) => item.id !== id);
  writeJsonFile(INQUIRIES_FILE, updated);

  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: 'Deleted Inquiry Record',
    target: `${target.categoryTitle} (${target.id})`,
    summary: `Removed inquiry from ${target.name} (${target.email}).`,
    publishingStatus: 'system',
  });

  return res.json({ success: true });
});

// ==========================================
// CENTRALIZED SITE CONTENT CMS (PARTNERS, POLICIES, INSTITUTIONAL WORK, PROGRAMS)
// ==========================================
function readPartnersBundle(): PartnersCmsBundle {
  const raw = readJsonFile<Partial<PartnersCmsBundle>>(PARTNERS_BUNDLE_FILE, DEFAULT_PARTNERS_BUNDLE);
  return {
    settings: { ...DEFAULT_PARTNERS_BUNDLE.settings, ...(raw.settings || {}) },
    categories: Array.isArray(raw.categories) && raw.categories.length > 0 ? raw.categories : DEFAULT_PARTNERS_BUNDLE.categories,
    ngoPartners: Array.isArray(raw.ngoPartners) ? raw.ngoPartners : DEFAULT_PARTNERS_BUNDLE.ngoPartners,
    grantPartners: Array.isArray(raw.grantPartners) ? raw.grantPartners : DEFAULT_PARTNERS_BUNDLE.grantPartners,
    updatedAt: raw.updatedAt || DEFAULT_PARTNERS_BUNDLE.updatedAt,
  };
}

function readPoliciesBundle(): PoliciesCmsBundle {
  const raw = readJsonFile<Partial<PoliciesCmsBundle>>(POLICIES_BUNDLE_FILE, DEFAULT_POLICIES_BUNDLE);
  return {
    settings: { ...DEFAULT_POLICIES_BUNDLE.settings, ...(raw.settings || {}) },
    stats: Array.isArray(raw.stats) ? raw.stats : DEFAULT_POLICIES_BUNDLE.stats,
    policies: Array.isArray(raw.policies) ? raw.policies : DEFAULT_POLICIES_BUNDLE.policies,
    updatedAt: raw.updatedAt || DEFAULT_POLICIES_BUNDLE.updatedAt,
  };
}

function readInstitutionalWorkBundle(): InstitutionalWorkCmsBundle {
  const raw = readJsonFile<Partial<InstitutionalWorkCmsBundle>>(
    INSTITUTIONAL_WORK_FILE,
    DEFAULT_INSTITUTIONAL_WORK_BUNDLE
  );
  return {
    visionStatement:
      typeof raw.visionStatement === 'string' && raw.visionStatement.trim()
        ? raw.visionStatement
        : DEFAULT_INSTITUTIONAL_WORK_BUNDLE.visionStatement,
    missionStatements: Array.isArray(raw.missionStatements)
      ? raw.missionStatements
      : DEFAULT_INSTITUTIONAL_WORK_BUNDLE.missionStatements,
    whatWeDoItems: Array.isArray(raw.whatWeDoItems)
      ? raw.whatWeDoItems
      : DEFAULT_INSTITUTIONAL_WORK_BUNDLE.whatWeDoItems,
    workPillars: Array.isArray(raw.workPillars)
      ? raw.workPillars
      : DEFAULT_INSTITUTIONAL_WORK_BUNDLE.workPillars,
    publications: Array.isArray(raw.publications)
      ? raw.publications
      : DEFAULT_INSTITUTIONAL_WORK_BUNDLE.publications,
    updatedAt: raw.updatedAt || DEFAULT_INSTITUTIONAL_WORK_BUNDLE.updatedAt,
  };
}

function readProgramsBundle(): ProgramsCmsBundle {
  const raw = readJsonFile<Partial<ProgramsCmsBundle>>(PROGRAMS_BUNDLE_FILE, DEFAULT_PROGRAMS_BUNDLE);
  const rawPrograms = Array.isArray(raw.gsl?.programs)
    ? raw.gsl.programs.map((prog) => {
        const defaultProg = DEFAULT_PROGRAMS_BUNDLE.gsl.programs.find((d) => d.id === prog.id);
        return {
          ...defaultProg,
          ...prog,
          imageUrl: prog.imageUrl || defaultProg?.imageUrl || 'asset:gsl-youth-circle',
          focal_position: prog.focal_position || defaultProg?.focal_position || 'center',
        };
      })
    : DEFAULT_PROGRAMS_BUNDLE.gsl.programs;

  return {
    gsl: {
      config: { ...DEFAULT_PROGRAMS_BUNDLE.gsl.config, ...(raw.gsl?.config || {}) },
      programs: rawPrograms,
      incomingChapters: Array.isArray(raw.gsl?.incomingChapters)
        ? raw.gsl.incomingChapters
        : DEFAULT_PROGRAMS_BUNDLE.gsl.incomingChapters,
      outboundChapters: Array.isArray(raw.gsl?.outboundChapters)
        ? raw.gsl.outboundChapters
        : DEFAULT_PROGRAMS_BUNDLE.gsl.outboundChapters,
      selectionCommittee: Array.isArray(raw.gsl?.selectionCommittee)
        ? raw.gsl.selectionCommittee
        : DEFAULT_PROGRAMS_BUNDLE.gsl.selectionCommittee,
    },
    faithBasedPartner: {
      heroSlides: Array.isArray(raw.faithBasedPartner?.heroSlides)
        ? raw.faithBasedPartner.heroSlides
        : DEFAULT_PROGRAMS_BUNDLE.faithBasedPartner.heroSlides,
      whyPillars: Array.isArray(raw.faithBasedPartner?.whyPillars)
        ? raw.faithBasedPartner.whyPillars
        : DEFAULT_PROGRAMS_BUNDLE.faithBasedPartner.whyPillars,
      collaborationPillars: Array.isArray(raw.faithBasedPartner?.collaborationPillars)
        ? raw.faithBasedPartner.collaborationPillars
        : DEFAULT_PROGRAMS_BUNDLE.faithBasedPartner.collaborationPillars,
      communityActions: Array.isArray(raw.faithBasedPartner?.communityActions)
        ? raw.faithBasedPartner.communityActions
        : DEFAULT_PROGRAMS_BUNDLE.faithBasedPartner.communityActions,
      highlightStories: Array.isArray(raw.faithBasedPartner?.highlightStories)
        ? raw.faithBasedPartner.highlightStories
        : DEFAULT_PROGRAMS_BUNDLE.faithBasedPartner.highlightStories,
    },
    updatedAt: raw.updatedAt || DEFAULT_PROGRAMS_BUNDLE.updatedAt,
  };
}

app.get('/api/site-content/all', (_req, res) => {
  res.json({
    partners: readPartnersBundle(),
    policies: readPoliciesBundle(),
    institutionalWork: readInstitutionalWorkBundle(),
    programs: readProgramsBundle(),
  });
});

app.put('/api/site-content/partners', authMiddleware, (req, res) => {
  const session = getSessionFromReq(req);
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const current = readPartnersBundle();
  const next: PartnersCmsBundle = {
    settings: { ...current.settings, ...(body.settings || {}) },
    categories: Array.isArray(body.categories) && body.categories.length > 0 ? body.categories : current.categories,
    ngoPartners: Array.isArray(body.ngoPartners) ? body.ngoPartners : current.ngoPartners,
    grantPartners: Array.isArray(body.grantPartners) ? body.grantPartners : current.grantPartners,
    updatedAt: new Date().toISOString(),
  };

  writeJsonFile(PARTNERS_BUNDLE_FILE, next);
  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: 'Updated Partners & Grant Marquee',
    target: 'Partners & Supporters',
    summary: `Saved ${next.ngoPartners.length} NGO partners and ${next.grantPartners.length} grant partners.`,
    publishingStatus: 'published',
  });

  res.json({ success: true, partners: next });
});

app.put('/api/site-content/policies', authMiddleware, (req, res) => {
  const session = getSessionFromReq(req);
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const current = readPoliciesBundle();
  const next: PoliciesCmsBundle = {
    settings: { ...current.settings, ...(body.settings || {}) },
    stats: Array.isArray(body.stats) ? body.stats : current.stats,
    policies: Array.isArray(body.policies) ? body.policies : current.policies,
    updatedAt: new Date().toISOString(),
  };

  writeJsonFile(POLICIES_BUNDLE_FILE, next);
  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: 'Updated Governance Policies',
    target: 'Our Policy Page',
    summary: `Saved ${next.policies.length} policy documents and ${next.stats.length} institutional stats.`,
    publishingStatus: 'published',
  });

  res.json({ success: true, policies: next });
});

app.put('/api/site-content/institutional-work', authMiddleware, (req, res) => {
  const session = getSessionFromReq(req);
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const current = readInstitutionalWorkBundle();
  const next: InstitutionalWorkCmsBundle = {
    visionStatement:
      typeof body.visionStatement === 'string' ? body.visionStatement : current.visionStatement,
    missionStatements: Array.isArray(body.missionStatements)
      ? body.missionStatements
      : current.missionStatements,
    whatWeDoItems: Array.isArray(body.whatWeDoItems) ? body.whatWeDoItems : current.whatWeDoItems,
    workPillars: Array.isArray(body.workPillars) ? body.workPillars : current.workPillars,
    publications: Array.isArray(body.publications) ? body.publications : current.publications,
    updatedAt: new Date().toISOString(),
  };

  writeJsonFile(INSTITUTIONAL_WORK_FILE, next);
  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: 'Updated Vision, Mission & Publications',
    target: 'Institutional Work & Research',
    summary: `Saved Vision/Mission (${next.missionStatements.length} missions, ${next.publications.length} publications).`,
    publishingStatus: 'published',
  });

  res.json({ success: true, institutionalWork: next });
});

app.put('/api/site-content/programs', authMiddleware, (req, res) => {
  const session = getSessionFromReq(req);
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const current = readProgramsBundle();
  const next: ProgramsCmsBundle = {
    gsl: body.gsl
      ? {
          config: { ...current.gsl.config, ...(body.gsl.config || {}) },
          programs: Array.isArray(body.gsl.programs) ? body.gsl.programs : current.gsl.programs,
          incomingChapters: Array.isArray(body.gsl.incomingChapters)
            ? body.gsl.incomingChapters
            : current.gsl.incomingChapters,
          outboundChapters: Array.isArray(body.gsl.outboundChapters)
            ? body.gsl.outboundChapters
            : current.gsl.outboundChapters,
          selectionCommittee: Array.isArray(body.gsl.selectionCommittee)
            ? body.gsl.selectionCommittee
            : current.gsl.selectionCommittee,
        }
      : current.gsl,
    faithBasedPartner: body.faithBasedPartner
      ? {
          heroSlides: Array.isArray(body.faithBasedPartner.heroSlides)
            ? body.faithBasedPartner.heroSlides
            : current.faithBasedPartner.heroSlides,
          whyPillars: Array.isArray(body.faithBasedPartner.whyPillars)
            ? body.faithBasedPartner.whyPillars
            : current.faithBasedPartner.whyPillars,
          collaborationPillars: Array.isArray(body.faithBasedPartner.collaborationPillars)
            ? body.faithBasedPartner.collaborationPillars
            : current.faithBasedPartner.collaborationPillars,
          communityActions: Array.isArray(body.faithBasedPartner.communityActions)
            ? body.faithBasedPartner.communityActions
            : current.faithBasedPartner.communityActions,
          highlightStories: Array.isArray(body.faithBasedPartner.highlightStories)
            ? body.faithBasedPartner.highlightStories
            : current.faithBasedPartner.highlightStories,
        }
      : current.faithBasedPartner,
    updatedAt: new Date().toISOString(),
  };

  writeJsonFile(PROGRAMS_BUNDLE_FILE, next);
  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: 'Updated Programs (GSL & Faith-Based Partner)',
    target: 'Programs & Collaborations',
    summary: `Updated Global Service Learning & Faith-Based Partner content.`,
    publishingStatus: 'published',
  });

  res.json({ success: true, programs: next });
});

app.post('/api/site-content/upload-image', authMiddleware, async (req, res) => {
  try {
    const { dataUrl, fileName, category, alt } = req.body || {};
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Valid base64 image dataUrl is required.' });
    }

    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Malformed image data URL.' });
    }

    const mimeType = match[1].toLowerCase();
    const rawBuffer = Buffer.from(match[2], 'base64');
    if (rawBuffer.length > 15 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image exceeds maximum allowed size (15 MB).' });
    }

    const safeBase = String(fileName || 'site-asset')
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 48) || 'site-asset';
    const uniqueSuffix = `${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;

    let finalName: string;
    let outBuffer: Buffer;
    let width = 0;
    let height = 0;

    if (mimeType === 'image/svg+xml') {
      const svgText = rawBuffer.toString('utf8');
      if (/<script[\s>]|on\w+\s*=/i.test(svgText)) {
        return res.status(400).json({ error: 'Unsafe SVG content rejected.' });
      }
      finalName = `cms-${safeBase}-${uniqueSuffix}.svg`;
      outBuffer = rawBuffer;
    } else {
      const processed = sharp(rawBuffer)
        .rotate()
        .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82, effort: 4 });
      const { data, info } = await processed.toBuffer({ resolveWithObject: true });
      finalName = `cms-${safeBase}-${uniqueSuffix}.webp`;
      outBuffer = data;
      width = info.width || 0;
      height = info.height || 0;
    }

    const destPath = path.join(UPLOADS_DIR, finalName);
    fs.writeFileSync(destPath, outBuffer);
    const publicUrl = `/uploads/${finalName}`;

    // Register in Media Library
    const validMediaCategories = new Set([
      'Organization Branding',
      'Community Photography',
      'Program Documentation',
      'Volunteer Photography',
      'Stories & Testimonials',
      'Homepage Banners',
      'Publications & Documents',
    ]);
    const rawCategory = String(category || 'Community Photography').slice(0, 60);
    const resolvedCategory = (
      validMediaCategories.has(rawCategory) ? rawCategory : 'Community Photography'
    ) as MediaItem['category'];
    const mediaList = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
    const newMedia: MediaItem = {
      id: 'media-' + Date.now().toString(36) + '-' + crypto.randomBytes(2).toString('hex'),
      name: String(fileName || safeBase).slice(0, 120),
      url: publicUrl,
      mimeType: finalName.endsWith('.webp') ? 'image/webp' : mimeType,
      sizeBytes: outBuffer.length,
      width,
      height,
      altText: String(alt || fileName || safeBase).slice(0, 240),
      category: resolvedCategory,
      uploadedAt: new Date().toISOString(),
      usedIn: [],
    };
    mediaList.unshift(newMedia);
    writeJsonFile(MEDIA_FILE, mediaList);

    res.status(201).json({
      success: true,
      url: publicUrl,
      width,
      height,
      size: outBuffer.length,
      media: newMedia,
    });
  } catch (err) {
    console.error('Site content image upload error:', err);
    res.status(500).json({ error: 'Failed to optimize and save uploaded image.' });
  }
});

// Consolidated CMS JSON Backup Export (Admin only)
app.get('/api/system/export-backup', authMiddleware, (req, res) => {
  const session = getSessionFromReq(req);
  const backup = {
    exportedAt: new Date().toISOString(),
    exportedBy: session?.email || session?.username || 'admin',
    navigationMenus: readJsonFile(NAVIGATION_MENUS_FILE, DEFAULT_NAVIGATION_MENUS),
    heroSections: readJsonFile(HERO_SECTIONS_FILE, DEFAULT_HERO_SECTIONS),
    websiteIdentity: readJsonFile(WEBSITE_IDENTITY_FILE, DEFAULT_WEBSITE_IDENTITY),
    impactThematic: readJsonFile(IMPACT_THEMATIC_FILE, DEFAULT_IMPACT_THEMATIC_BUNDLE),
    stories: readJsonFile(STORIES_FILE, DEFAULT_STORIES),
    featuredStoriesConfig: readJsonFile(FEATURED_STORIES_CONFIG_FILE, {
      section: DEFAULT_FEATURED_STORIES_BUNDLE.section,
      featured_stories: DEFAULT_FEATURED_STORIES_BUNDLE.featured_stories,
    }),
    communityVoices: readJsonFile(COMMUNITY_VOICES_FILE, DEFAULT_COMMUNITY_VOICES),
    communityVoicesConfig: readJsonFile(COMMUNITY_VOICES_CONFIG_FILE, DEFAULT_COMMUNITY_VOICES_SECTION),
    impactProjectsSection: readJsonFile(IMPACT_PROJECTS_SECTION_FILE, DEFAULT_IMPACT_PROJECTS_SECTION),
    strategicPillars: readJsonFile(STRATEGIC_PILLARS_FILE, DEFAULT_STRATEGIC_PILLARS),
    footerSettings: readJsonFile(FOOTER_SETTINGS_FILE, DEFAULT_FOOTER_SETTINGS),
    footerExploreMenus: readJsonFile(FOOTER_EXPLORE_MENUS_FILE, DEFAULT_FOOTER_EXPLORE_MENUS),
    footerContacts: readJsonFile(FOOTER_CONTACTS_FILE, DEFAULT_FOOTER_CONTACTS),
    organizationLocations: readJsonFile(ORGANIZATION_LOCATIONS_FILE, DEFAULT_ORGANIZATION_LOCATIONS),
    volunteers: readJsonFile(VOLUNTEERS_FILE, DEFAULT_VOLUNTEERS),
    volunteerStats: readJsonFile(VOLUNTEER_STATS_FILE, DEFAULT_VOLUNTEER_STATS),
    volunteerSettings: readJsonFile(VOLUNTEER_SECTION_SETTINGS_FILE, DEFAULT_VOLUNTEER_SECTION_SETTINGS),
    ourTeamSettings: readJsonFile(OUR_TEAM_SETTINGS_FILE, DEFAULT_OUR_TEAM_SETTINGS),
    teamMembers: readJsonFile(OUR_TEAM_MEMBERS_FILE, DEFAULT_TEAM_MEMBERS),
    siteContent: {
      partners: readPartnersBundle(),
      policies: readPoliciesBundle(),
      institutionalWork: readInstitutionalWorkBundle(),
      programs: readProgramsBundle(),
    },
    bilingualTranslations: readJsonFile<BilingualContentBundle>(
      BILINGUAL_CONTENT_FILE,
      EMPTY_BILINGUAL_BUNDLE
    ),
    maintenanceConfig: readMaintenanceConfig(),
    media: readJsonFile(MEDIA_FILE, DEFAULT_MEDIA),
    inquiries: readJsonFile(INQUIRIES_FILE, []),
    auditLogs: readJsonFile(AUDIT_LOGS_FILE, DEFAULT_AUDIT_LOGS),
  };

  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: 'Exported Full CMS Backup',
    target: 'System Backup JSON',
    summary: 'Generated full consolidated WIJNA CMS backup archive.',
    publishingStatus: 'system',
  });

  res.json(backup);
});

// ==========================================
// BILINGUAL LANGUAGE SYSTEM (EN / ID) ROUTES
// ==========================================
const FORBIDDEN_OBJECT_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const MAX_I18N_VALUE_LENGTH = 25000;
const MAX_I18N_ENTRIES = 2000;

function isSafeKey(key: string): boolean {
  return (
    typeof key === 'string' &&
    key.length > 0 &&
    key.length <= 120 &&
    !FORBIDDEN_OBJECT_KEYS.has(key)
  );
}

function sanitizeFlatStringMap(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  let count = 0;
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (count >= MAX_I18N_ENTRIES) break;
    if (!isSafeKey(key) || typeof val !== 'string') continue;
    const trimmed = val.slice(0, MAX_I18N_VALUE_LENGTH);
    if (trimmed.trim().length > 0) {
      out[key] = trimmed;
      count++;
    }
  }
  return out;
}

function sanitizeCmsLangMap(
  raw: unknown
): Record<string, Record<string, Record<string, string>>> {
  const out: Record<string, Record<string, Record<string, string>>> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  let totalFields = 0;

  for (const [sectionKey, sectionVal] of Object.entries(raw as Record<string, unknown>)) {
    if (!isSafeKey(sectionKey) || !sectionVal || typeof sectionVal !== 'object' || Array.isArray(sectionVal)) {
      continue;
    }
    const cleanSection: Record<string, Record<string, string>> = {};
    for (const [recordId, recordVal] of Object.entries(sectionVal as Record<string, unknown>)) {
      if (!isSafeKey(recordId) || !recordVal || typeof recordVal !== 'object' || Array.isArray(recordVal)) {
        continue;
      }
      const cleanRecord: Record<string, string> = {};
      for (const [fieldKey, fieldVal] of Object.entries(recordVal as Record<string, unknown>)) {
        if (totalFields >= MAX_I18N_ENTRIES * 2) break;
        if (!isSafeKey(fieldKey) || typeof fieldVal !== 'string') continue;
        const clipped = fieldVal.slice(0, MAX_I18N_VALUE_LENGTH);
        if (clipped.trim().length > 0) {
          cleanRecord[fieldKey] = clipped;
          totalFields++;
        }
      }
      if (Object.keys(cleanRecord).length > 0) {
        cleanSection[recordId] = cleanRecord;
      }
    }
    if (Object.keys(cleanSection).length > 0) {
      out[sectionKey] = cleanSection;
    }
  }
  return out;
}

function sanitizeBilingualBundle(raw: unknown): BilingualContentBundle {
  const input = (raw && typeof raw === 'object' && !Array.isArray(raw)
    ? raw
    : {}) as Partial<BilingualContentBundle>;
  const defaultLanguage: SupportedLanguage =
    input.defaultLanguage === 'id' ? 'id' : 'en';

  return {
    defaultLanguage,
    ui: {
      en: sanitizeFlatStringMap(input.ui?.en),
      id: sanitizeFlatStringMap(input.ui?.id),
    },
    cms: {
      en: sanitizeCmsLangMap(input.cms?.en),
      id: sanitizeCmsLangMap(input.cms?.id),
    },
    updatedAt: new Date().toISOString(),
  };
}

function readBilingualBundle(): BilingualContentBundle {
  const raw = readJsonFile<Partial<BilingualContentBundle>>(
    BILINGUAL_CONTENT_FILE,
    EMPTY_BILINGUAL_BUNDLE
  );
  return {
    defaultLanguage: raw?.defaultLanguage === 'id' ? 'id' : 'en',
    ui: {
      en: raw?.ui?.en && typeof raw.ui.en === 'object' ? raw.ui.en : {},
      id: raw?.ui?.id && typeof raw.ui.id === 'object' ? raw.ui.id : {},
    },
    cms: {
      en: raw?.cms?.en && typeof raw.cms.en === 'object' ? raw.cms.en : {},
      id: raw?.cms?.id && typeof raw.cms.id === 'object' ? raw.cms.id : {},
    },
    updatedAt: typeof raw?.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

app.get('/api/i18n', (_req, res) => {
  res.json(readBilingualBundle());
});

app.put('/api/i18n', authMiddleware, (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ error: 'Invalid bilingual payload.' });
  }
  const session = getSessionFromReq(req);
  const sanitized = sanitizeBilingualBundle(req.body);
  writeJsonFile(BILINGUAL_CONTENT_FILE, sanitized);

  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: 'Updated Bilingual Translations (EN / ID)',
    target: 'Bilingual Language System',
    summary: `Saved bilingual overrides (default language: ${sanitized.defaultLanguage.toUpperCase()}).`,
    publishingStatus: 'published',
  });

  res.json(sanitized);
});

app.patch('/api/i18n/cms', authMiddleware, (req, res) => {
  const rawEntries = req.body?.entries;
  if (!Array.isArray(rawEntries) || rawEntries.length === 0 || rawEntries.length > 250) {
    return res.status(400).json({ error: 'Invalid bilingual entries payload.' });
  }

  const current = readBilingualBundle();
  const next: BilingualContentBundle = {
    defaultLanguage: current.defaultLanguage,
    ui: {
      en: { ...current.ui.en },
      id: { ...current.ui.id },
    },
    cms: {
      en: JSON.parse(JSON.stringify(current.cms.en || {})),
      id: JSON.parse(JSON.stringify(current.cms.id || {})),
    },
    updatedAt: new Date().toISOString(),
  };

  const applyLangFields = (
    lang: SupportedLanguage,
    section: string,
    recordId: string,
    fieldsObj: unknown
  ) => {
    if (!fieldsObj || typeof fieldsObj !== 'object' || Array.isArray(fieldsObj)) return;
    if (!next.cms[lang][section]) next.cms[lang][section] = {};
    if (!next.cms[lang][section][recordId]) next.cms[lang][section][recordId] = {};

    for (const [rawField, rawVal] of Object.entries(fieldsObj as Record<string, unknown>)) {
      const field = typeof rawField === 'string' ? rawField.trim() : '';
      if (!field || !isSafeKey(field) || typeof rawVal !== 'string') continue;
      const cleaned = rawVal.slice(0, MAX_I18N_VALUE_LENGTH);
      if (cleaned.trim().length > 0) {
        next.cms[lang][section][recordId][field] = cleaned;
      } else {
        delete next.cms[lang][section][recordId][field];
      }
    }

    if (Object.keys(next.cms[lang][section][recordId]).length === 0) {
      delete next.cms[lang][section][recordId];
    }
    if (Object.keys(next.cms[lang][section]).length === 0) {
      delete next.cms[lang][section];
    }
  };

  for (const item of rawEntries) {
    if (!item || typeof item !== 'object') continue;
    const rawSection = (item as { section?: unknown }).section;
    const rawRecordId = (item as { recordId?: unknown }).recordId;
    const section = typeof rawSection === 'string' ? rawSection.trim() : '';
    const recordId = typeof rawRecordId === 'string' ? rawRecordId.trim() : '';
    if (!section || !recordId || !isSafeKey(section) || !isSafeKey(recordId)) continue;

    applyLangFields('en', section, recordId, (item as { en?: unknown }).en);
    applyLangFields('id', section, recordId, (item as { id?: unknown }).id);
  }

  const sanitized = sanitizeBilingualBundle(next);
  writeJsonFile(BILINGUAL_CONTENT_FILE, sanitized);
  res.json(sanitized);
});

app.post('/api/i18n/reset', authMiddleware, (req, res) => {
  const session = getSessionFromReq(req);
  const resetBundle: BilingualContentBundle = {
    defaultLanguage: 'en',
    ui: { en: {}, id: {} },
    cms: { en: {}, id: {} },
    updatedAt: new Date().toISOString(),
  };
  writeJsonFile(BILINGUAL_CONTENT_FILE, resetBundle);

  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: 'Reset Bilingual Overrides',
    target: 'Bilingual Language System',
    summary: 'Restored built-in English & Bahasa Indonesia default translations.',
    publishingStatus: 'published',
  });

  res.json(resetBundle);
});

// ==========================================
// WEBSITE MAINTENANCE MODE (PERSISTENT + HTTP 503 SEO)
// ==========================================
function isSafeMaintenanceAssetUrl(raw: string): boolean {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function sanitizeMaintenanceConfig(
  raw: Partial<MaintenanceModeConfig> | null | undefined,
  fallback: MaintenanceModeConfig = DEFAULT_MAINTENANCE_CONFIG
): MaintenanceModeConfig {
  const input = raw && typeof raw === 'object' ? raw : {};
  const styleVal =
    input.illustration_style === 'custom_image' || input.illustration_style === 'default_svg'
      ? input.illustration_style
      : fallback.illustration_style;

  const rawUrl =
    input.illustration_url !== undefined
      ? String(input.illustration_url || '').trim().slice(0, 1000)
      : fallback.illustration_url;
  const safeUrl = isSafeMaintenanceAssetUrl(rawUrl) ? rawUrl : fallback.illustration_url;

  const rawRetry = Number(
    input.retry_after_seconds !== undefined
      ? input.retry_after_seconds
      : fallback.retry_after_seconds
  );
  const retryAfterSeconds = Number.isFinite(rawRetry)
    ? Math.max(60, Math.min(86400, Math.round(rawRetry)))
    : 3600;

  return {
    enabled:
      input.enabled !== undefined ? Boolean(input.enabled) : Boolean(fallback.enabled),
    title_en:
      (input.title_en !== undefined ? String(input.title_en) : fallback.title_en)
        .trim()
        .slice(0, 200) || DEFAULT_MAINTENANCE_CONFIG.title_en,
    title_id:
      (input.title_id !== undefined ? String(input.title_id) : fallback.title_id)
        .trim()
        .slice(0, 200) || DEFAULT_MAINTENANCE_CONFIG.title_id,
    description_en:
      (input.description_en !== undefined
        ? String(input.description_en)
        : fallback.description_en
      )
        .trim()
        .slice(0, 2400) || DEFAULT_MAINTENANCE_CONFIG.description_en,
    description_id:
      (input.description_id !== undefined
        ? String(input.description_id)
        : fallback.description_id
      )
        .trim()
        .slice(0, 2400) || DEFAULT_MAINTENANCE_CONFIG.description_id,
    additional_info_en: (
      input.additional_info_en !== undefined
        ? String(input.additional_info_en)
        : fallback.additional_info_en
    )
      .trim()
      .slice(0, 1000),
    additional_info_id: (
      input.additional_info_id !== undefined
        ? String(input.additional_info_id)
        : fallback.additional_info_id
    )
      .trim()
      .slice(0, 1000),
    estimated_completion_en: (
      input.estimated_completion_en !== undefined
        ? String(input.estimated_completion_en)
        : fallback.estimated_completion_en
    )
      .trim()
      .slice(0, 240),
    estimated_completion_id: (
      input.estimated_completion_id !== undefined
        ? String(input.estimated_completion_id)
        : fallback.estimated_completion_id
    )
      .trim()
      .slice(0, 240),
    show_estimated_completion:
      input.show_estimated_completion !== undefined
        ? Boolean(input.show_estimated_completion)
        : Boolean(fallback.show_estimated_completion),
    footer_text:
      (input.footer_text !== undefined ? String(input.footer_text) : fallback.footer_text)
        .trim()
        .slice(0, 200) || DEFAULT_MAINTENANCE_CONFIG.footer_text,
    illustration_style: styleVal === 'custom_image' && !safeUrl ? 'default_svg' : styleVal,
    illustration_url: safeUrl,
    illustration_alt:
      (input.illustration_alt !== undefined
        ? String(input.illustration_alt)
        : fallback.illustration_alt
      )
        .trim()
        .slice(0, 240) || DEFAULT_MAINTENANCE_CONFIG.illustration_alt,
    retry_after_seconds: retryAfterSeconds,
    updated_at:
      typeof input.updated_at === 'string' && input.updated_at.trim()
        ? input.updated_at
        : fallback.updated_at || new Date().toISOString(),
  };
}

function readMaintenanceConfig(): MaintenanceModeConfig {
  const raw = readJsonFile<Partial<MaintenanceModeConfig>>(
    MAINTENANCE_CONFIG_FILE,
    DEFAULT_MAINTENANCE_CONFIG
  );
  return sanitizeMaintenanceConfig(raw, DEFAULT_MAINTENANCE_CONFIG);
}

function escapeHtmlAttr(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function injectMaintenanceHeadMeta(html: string, maintenance: MaintenanceModeConfig): string {
  const safeTitle = escapeHtmlAttr(`${maintenance.title_en} — WIJNA`);
  const safeDesc = escapeHtmlAttr(
    maintenance.description_en.replace(/\s+/g, ' ').trim().slice(0, 200)
  );
  let out = html.replace(/<html(\s|>)/i, '<html data-wijna-maintenance="true"$1');
  if (/<meta\s+name=["']robots["']/i.test(out)) {
    out = out.replace(
      /<meta\s+name=["']robots["'][^>]*>/i,
      '<meta name="robots" content="noindex, nofollow" />'
    );
  } else {
    out = out.replace(
      /<\/head>/i,
      `  <meta name="robots" content="noindex, nofollow" />\n  <meta name="wijna-maintenance-title" content="${safeTitle}" />\n  <meta name="wijna-maintenance-desc" content="${safeDesc}" />\n</head>`
    );
  }
  return out;
}

app.get('/api/maintenance', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.json(readMaintenanceConfig());
});

app.put('/api/maintenance', authMiddleware, (req, res) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ error: 'Invalid maintenance configuration payload.' });
  }
  const current = readMaintenanceConfig();
  const next = sanitizeMaintenanceConfig(
    {
      ...(req.body as Partial<MaintenanceModeConfig>),
      updated_at: new Date().toISOString(),
    },
    current
  );
  writeJsonFile(MAINTENANCE_CONFIG_FILE, next);

  const session = getSessionFromReq(req);
  appendAuditLog({
    actorName: session?.displayName || session?.username || 'Administrator',
    actorRole: session?.role || 'admin',
    action: next.enabled ? 'Enabled Website Maintenance Mode' : 'Updated Website Maintenance Settings',
    target: 'Website Maintenance Mode',
    summary: `Maintenance mode is now ${next.enabled ? 'ACTIVE (HTTP 503)' : 'DISABLED (Live)'}.`,
    publishingStatus: next.enabled ? 'system' : 'published',
  });

  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  return res.json({ success: true, config: next });
});

app.post('/api/maintenance/upload-illustration', authMiddleware, async (req, res) => {
  try {
    const { fileName, mimeType, dataBase64 } = req.body as {
      fileName?: string;
      mimeType?: string;
      dataBase64?: string;
    };

    if (!fileName || !dataBase64) {
      return res.status(400).json({ error: 'File ilustrasi wajib dipilih terlebih dahulu.' });
    }

    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const cleanMime = String(mimeType || '').toLowerCase();
    const extCheck = path.extname(fileName).toLowerCase();
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];

    if (!allowedMimes.includes(cleanMime) && !allowedExts.includes(extCheck)) {
      return res.status(400).json({
        error: 'Format ilustrasi tidak didukung. Gunakan JPG, JPEG, PNG, atau WEBP.',
      });
    }

    const cleanBase64 = dataBase64.replace(/^data:[^;]+;base64,/, '');
    const originalBuffer = Buffer.from(cleanBase64, 'base64');
    const originalSize = originalBuffer.length;

    if (originalSize <= 0) {
      return res.status(400).json({ error: 'File gambar kosong atau rusak.' });
    }
    if (originalSize > 10 * 1024 * 1024) {
      return res.status(400).json({
        error: 'Ukuran file melebihi batas maksimal 10 MB.',
      });
    }

    const { data: optimizedBuffer, info } = await sharp(originalBuffer)
      .rotate()
      .resize({
        width: 1400,
        height: 1000,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 4 })
      .toBuffer({ resolveWithObject: true });

    const safeBase =
      path
        .basename(fileName, path.extname(fileName))
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 60) || 'maintenance-illustration';

    const outFileName = `maintenance-${Date.now()}-${safeBase}.webp`;
    const resolvedUploadsDir = path.resolve(UPLOADS_DIR);
    const outPath = path.resolve(resolvedUploadsDir, outFileName);
    if (!outPath.startsWith(resolvedUploadsDir + path.sep)) {
      return res.status(400).json({ error: 'Invalid upload file path.' });
    }

    fs.writeFileSync(outPath, optimizedBuffer);
    const imageUrl = `/uploads/${outFileName}`;

    // Register in central Media Library
    const existingMedia = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
    const mediaRecord: MediaItem = {
      id: `media-maint-${Date.now().toString(36)}`,
      name: outFileName,
      url: imageUrl,
      mimeType: 'image/webp',
      sizeBytes: optimizedBuffer.length,
      width: info.width || 1200,
      height: info.height || 800,
      altText: 'WIJNA Website Maintenance Illustration',
      caption: 'Uploaded via Website Maintenance Manager',
      category: 'Organization Branding',
      uploadedAt: new Date().toISOString(),
      usedIn: [{ type: 'maintenance', title: 'Website Maintenance Page', id: 'maintenance' }],
    };
    writeJsonFile(MEDIA_FILE, [mediaRecord, ...existingMedia]);

    return res.json({
      success: true,
      image: {
        image_url: imageUrl,
        image_original_name: fileName,
        image_size_original: originalSize,
        image_size_optimized: optimizedBuffer.length,
        image_width: info.width || 1200,
        image_height: info.height || 800,
        format: 'webp',
      },
    });
  } catch (err) {
    console.error('Maintenance illustration upload failed:', err);
    return res.status(500).json({ error: 'Gagal memproses gambar ilustrasi maintenance.' });
  }
});

// ==========================================
// VITE MIDDLEWARE & SERVER BOOTSTRAP
// ==========================================
const SEED_STORAGE_FILES: Array<{ filePath: string; defaultValue: unknown }> = [
  { filePath: HOMEPAGE_FILE, defaultValue: DEFAULT_HOMEPAGE_CONTENT },
  { filePath: DRAFT_HOMEPAGE_FILE, defaultValue: DEFAULT_HOMEPAGE_CONTENT },
  { filePath: PAGES_FILE, defaultValue: DEFAULT_PAGES },
  { filePath: MEDIA_FILE, defaultValue: DEFAULT_MEDIA },
  { filePath: LABELS_FILE, defaultValue: DEFAULT_STORY_LABELS },
  { filePath: PROJECTS_FILE, defaultValue: DEFAULT_PROJECTS },
  { filePath: SESSIONS_FILE, defaultValue: {} },
  { filePath: ADMINS_FILE, defaultValue: DEFAULT_ADMIN_ACCOUNTS },
  { filePath: REVISIONS_FILE, defaultValue: DEFAULT_REVISIONS },
  { filePath: AUDIT_LOGS_FILE, defaultValue: DEFAULT_AUDIT_LOGS },
  { filePath: NAVIGATION_MENUS_FILE, defaultValue: DEFAULT_NAVIGATION_MENUS },
  { filePath: HERO_SECTIONS_FILE, defaultValue: DEFAULT_HERO_SECTIONS },
  { filePath: WEBSITE_IDENTITY_FILE, defaultValue: DEFAULT_WEBSITE_IDENTITY },
  { filePath: IMPACT_THEMATIC_FILE, defaultValue: DEFAULT_IMPACT_THEMATIC_BUNDLE },
  { filePath: STORIES_FILE, defaultValue: DEFAULT_STORIES },
  {
    filePath: FEATURED_STORIES_CONFIG_FILE,
    defaultValue: {
      section: DEFAULT_FEATURED_STORIES_BUNDLE.section,
      featured_stories: DEFAULT_FEATURED_STORIES_BUNDLE.featured_stories,
    },
  },
  { filePath: COMMUNITY_VOICES_FILE, defaultValue: DEFAULT_COMMUNITY_VOICES },
  { filePath: COMMUNITY_VOICES_CONFIG_FILE, defaultValue: DEFAULT_COMMUNITY_VOICES_SECTION },
  { filePath: IMPACT_PROJECTS_SECTION_FILE, defaultValue: DEFAULT_IMPACT_PROJECTS_SECTION },
  { filePath: STRATEGIC_PILLARS_FILE, defaultValue: DEFAULT_STRATEGIC_PILLARS },
  { filePath: FOOTER_SETTINGS_FILE, defaultValue: DEFAULT_FOOTER_SETTINGS },
  { filePath: FOOTER_EXPLORE_MENUS_FILE, defaultValue: DEFAULT_FOOTER_EXPLORE_MENUS },
  { filePath: FOOTER_CONTACTS_FILE, defaultValue: DEFAULT_FOOTER_CONTACTS },
  { filePath: ORGANIZATION_LOCATIONS_FILE, defaultValue: DEFAULT_ORGANIZATION_LOCATIONS },
  { filePath: VOLUNTEERS_FILE, defaultValue: DEFAULT_VOLUNTEERS },
  { filePath: VOLUNTEER_STATS_FILE, defaultValue: DEFAULT_VOLUNTEER_STATS },
  { filePath: VOLUNTEER_SECTION_SETTINGS_FILE, defaultValue: DEFAULT_VOLUNTEER_SECTION_SETTINGS },
  { filePath: OUR_TEAM_SETTINGS_FILE, defaultValue: DEFAULT_OUR_TEAM_SETTINGS },
  { filePath: OUR_TEAM_MEMBERS_FILE, defaultValue: DEFAULT_TEAM_MEMBERS },
  { filePath: INQUIRIES_FILE, defaultValue: [] },
  { filePath: PARTNERS_BUNDLE_FILE, defaultValue: DEFAULT_PARTNERS_BUNDLE },
  { filePath: POLICIES_BUNDLE_FILE, defaultValue: DEFAULT_POLICIES_BUNDLE },
  { filePath: INSTITUTIONAL_WORK_FILE, defaultValue: DEFAULT_INSTITUTIONAL_WORK_BUNDLE },
  { filePath: PROGRAMS_BUNDLE_FILE, defaultValue: DEFAULT_PROGRAMS_BUNDLE },
  { filePath: BILINGUAL_CONTENT_FILE, defaultValue: EMPTY_BILINGUAL_BUNDLE },
  { filePath: MAINTENANCE_CONFIG_FILE, defaultValue: DEFAULT_MAINTENANCE_CONFIG },
];

async function startServer() {
  // Hydrate persistent MySQL database (when configured on Hostinger) or local persistent JSON store
  await storageEngine.init(SEED_STORAGE_FILES);
  activeSessions = readJsonFile<Record<string, SessionRecord>>(SESSIONS_FILE, {});

  // Ensure official Organization Branding assets exist after MySQL/storage hydration
  const hydratedMedia = readJsonFile<MediaItem[]>(MEDIA_FILE, DEFAULT_MEDIA);
  const hydratedMediaIds = new Set(hydratedMedia.map((m) => m.id));
  const missingBranding = DEFAULT_MEDIA.filter(
    (m) => m.category === 'Organization Branding' && !hydratedMediaIds.has(m.id)
  );
  if (missingBranding.length > 0) {
    writeJsonFile(MEDIA_FILE, [...missingBranding, ...hydratedMedia]);
  }

  // Return JSON 404 for unknown API endpoints instead of falling through to SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    // Dynamic dev-only import so production builds on Hostinger never require vite
    const { createServer: createViteServer } = await import('vite');
    const vitePromise = createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        const isHtmlNavigation =
          req.method === 'GET' &&
          !req.path.startsWith('/api') &&
          !req.path.startsWith('/@') &&
          !req.path.startsWith('/src/') &&
          !req.path.startsWith('/node_modules/') &&
          !req.path.startsWith('/uploads/') &&
          !req.path.startsWith('/assets/') &&
          !req.path.startsWith('/branding/') &&
          !req.path.startsWith('/admin') &&
          !/\.[a-zA-Z0-9]{1,8}$/.test(req.path);

        if (isHtmlNavigation && !getSessionFromReq(req)) {
          const maintenance = readMaintenanceConfig();
          if (maintenance.enabled) {
            const indexPath = path.resolve(APP_ROOT, 'index.html');
            if (fs.existsSync(indexPath)) {
              const rawHtml = fs.readFileSync(indexPath, 'utf-8');
              const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
              const maintenanceHtml = injectMaintenanceHeadMeta(transformed, maintenance);
              res.status(503);
              res.setHeader('Content-Type', 'text/html; charset=utf-8');
              res.setHeader('Retry-After', String(maintenance.retry_after_seconds || 3600));
              res.setHeader('X-Robots-Tag', 'noindex, nofollow');
              res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
              return res.send(maintenanceHtml);
            }
          }
        }

        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.resolve(APP_ROOT, 'dist');
    app.use(
      express.static(distPath, {
        index: false,
        etag: true,
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (/\.(webp|avif|svg|png|jpe?g|woff2?)$/i.test(filePath)) {
            res.setHeader('Cache-Control', 'public, max-age=604800');
          } else if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );

    // Do not serve index.html for missing static assets or uploaded media files
    app.use(['/uploads', '/assets', '/branding'], (_req, res) => {
      res.status(404).send('Asset not found.');
    });

    app.get('*', (req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (!fs.existsSync(indexHtml)) {
        return res
          .status(503)
          .send('Frontend production build missing. Run "npm run build" before starting the server.');
      }

      const maintenance = readMaintenanceConfig();
      const isAdminPath = req.path === '/admin' || req.path.startsWith('/admin/');
      const isAdminAuthenticated = Boolean(getSessionFromReq(req));

      if (maintenance.enabled && !isAdminPath && !isAdminAuthenticated) {
        const rawHtml = fs.readFileSync(indexHtml, 'utf-8');
        const maintenanceHtml = injectMaintenanceHeadMeta(rawHtml, maintenance);
        res.status(503);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Retry-After', String(maintenance.retry_after_seconds || 3600));
        res.setHeader('X-Robots-Tag', 'noindex, nofollow');
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        return res.send(maintenanceHtml);
      }

      res.setHeader('Cache-Control', 'no-cache');
      return res.sendFile(indexHtml);
    });
  }

  // Global Express error handler (prevents raw stack traces & handles DB/JSON/payload errors cleanly)
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) {
      return next(err);
    }
    const isDbError =
      err instanceof DatabaseUnavailableError ||
      err instanceof DatabaseWriteError ||
      err?.code === 'DB_UNAVAILABLE' ||
      err?.code === 'DB_WRITE_FAILED';
    const status = isDbError
      ? 503
      : typeof err?.status === 'number' && err.status >= 400 && err.status < 600
        ? err.status
        : err?.type === 'entity.too.large'
          ? 413
          : err instanceof SyntaxError && 'body' in err
            ? 400
            : 500;
    if (status >= 500) {
      console.error(`[HTTP ${status}] ${req.method} ${req.originalUrl}:`, err?.message || err);
    }
    if (req.path.startsWith('/api')) {
      return res.status(status).json({
        success: false,
        ...(isDbError ? { code: err?.code || 'DB_UNAVAILABLE' } : {}),
        error: isDbError
          ? err.message
          : status === 413
            ? 'Request payload exceeds the maximum allowed size.'
            : status === 400
              ? 'Malformed JSON request body.'
              : 'Internal server error.',
      });
    }
    return res.status(status).send(status >= 500 ? 'Internal server error.' : 'Bad request.');
  });

  const onListening = () => {
    const diag = storageEngine.getDiagnostics();
    const bindLabel = typeof PORT === 'number' ? `http://0.0.0.0:${PORT}` : `socket ${PORT}`;
    console.log(
      `WIJNA Server running on ${bindLabel} [env=${process.env.NODE_ENV || 'development'}, storage=${diag.mode}]`
    );
  };

  const server =
    typeof PORT === 'number'
      ? app.listen(PORT, '0.0.0.0', onListening)
      : app.listen(PORT, onListening);

  server.on('error', (err: any) => {
    console.error('Server listen error:', err);
  });

  let shuttingDown = false;
  const handleShutdown = async (signal: string, exitCode = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}. Flushing database writes and shutting down gracefully...`);
    server.close(async () => {
      await storageEngine.shutdown().catch(() => {});
      process.exit(exitCode);
    });
    setTimeout(async () => {
      await storageEngine.shutdown().catch(() => {});
      process.exit(exitCode);
    }, 8000).unref();
  };

  process.once('SIGTERM', () => void handleShutdown('SIGTERM', 0));
  process.once('SIGINT', () => void handleShutdown('SIGINT', 0));
  process.on('unhandledRejection', (reason) => {
    console.error('[Process] Unhandled promise rejection:', reason);
  });
  process.on('uncaughtException', (err) => {
    console.error('[Process] Uncaught exception:', err);
    void handleShutdown('uncaughtException', 1);
  });
}

startServer().catch((err) => {
  console.error('Fatal error starting WIJNA server:', err);
  process.exit(1);
});
