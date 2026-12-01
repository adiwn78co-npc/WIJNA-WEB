/**
 * Security Rules Specification Verification Suite
 * Validates all Dirty Dozen adversarial payloads against the exact boolean gates
 * enforced in firestore.rules for /navigation_menus, /hero_sections, and /website_identity.
 */

interface MockAuthContext {
  uid: string;
  email: string;
  email_verified: boolean;
}

interface MockRuleRequest {
  auth: MockAuthContext | null;
  pathId: string;
  requestTimeMs: number;
  incoming: Record<string, unknown>;
  existing?: Record<string, unknown> | null;
  existingDocs: Set<string>;
  adminUids: Set<string>;
}

const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const FOCAL_REGEX =
  /^(top-left|top-center|top-right|center-left|center|center-right|bottom-left|bottom-center|bottom-right|custom:[0-9]{1,3},[0-9]{1,3})$/;
const ALLOWED_DESTINATIONS = ['internal_page', 'custom_url', 'dropdown_only'];
const ALLOWED_HERO_CTA_DESTINATIONS = ['internal_page', 'custom_url'];
const ALLOWED_FONTS = ['plus-jakarta', 'newsreader', 'dm-sans', 'outfit', 'lora'];
const ALLOWED_SIZES = ['12px', '13px', '14px', '15px', '16px', '18px'];
const ALLOWED_WEIGHTS = ['normal', 'medium', 'semibold', 'bold', 'extrabold'];

const MENU_KEYS = [
  'id',
  'title',
  'parent_id',
  'destination_type',
  'page_id',
  'custom_url',
  'open_in_new_tab',
  'menu_order',
  'font_family',
  'font_size',
  'font_weight',
  'is_active',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

const HERO_KEYS = [
  'id',
  'slide_number',
  'title',
  'description',
  'image_url',
  'image_alt',
  'image_original_name',
  'image_size_original',
  'image_size_optimized',
  'image_width',
  'image_height',
  'image_focal_position',
  'display_order',
  'is_active',
  'cta_buttons',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

const HERO_CTA_KEYS = [
  'id',
  'hero_id',
  'button_text',
  'destination_type',
  'page_id',
  'custom_url',
  'open_in_new_tab',
  'display_order',
  'is_active',
];

const WEBSITE_IDENTITY_KEYS = [
  'id',
  'site_name',
  'logo_url',
  'logo_original_name',
  'logo_file_size',
  'logo_original_size',
  'logo_width',
  'logo_height',
  'logo_mime_type',
  'favicon_url',
  'favicon_16_url',
  'favicon_32_url',
  'apple_touch_icon_url',
  'shortcut_icon_192_url',
  'favicon_original_name',
  'favicon_file_size',
  'favicon_original_size',
  'favicon_mime_type',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

function isValidId(id: unknown): id is string {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && ID_REGEX.test(id);
}

function isAdmin(req: MockRuleRequest): boolean {
  if (!req.auth || req.auth.email_verified !== true) return false;
  if (req.auth.email === 'youare31@gmail.com') return true;
  return req.adminUids.has(req.auth.uid);
}

function isValidNavigationMenuItem(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!MENU_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => MENU_KEYS.includes(k))) return false;
  if (!isValidId(d.id)) return false;
  if (typeof d.title !== 'string' || d.title.length < 1 || d.title.length > 80) return false;
  if (d.parent_id !== null && !isValidId(d.parent_id)) return false;
  if (d.parent_id !== null && d.parent_id === d.id) return false;
  if (typeof d.destination_type !== 'string' || !ALLOWED_DESTINATIONS.includes(d.destination_type)) return false;
  if (d.page_id !== null && (typeof d.page_id !== 'string' || d.page_id.length < 1 || d.page_id.length > 160)) return false;
  if (d.custom_url !== null && (typeof d.custom_url !== 'string' || d.custom_url.length < 1 || d.custom_url.length > 500)) return false;
  if (typeof d.open_in_new_tab !== 'boolean') return false;
  if (typeof d.menu_order !== 'number' || !Number.isInteger(d.menu_order) || d.menu_order < 0 || d.menu_order > 1000) return false;
  if (typeof d.font_family !== 'string' || !ALLOWED_FONTS.includes(d.font_family)) return false;
  if (typeof d.font_size !== 'string' || !ALLOWED_SIZES.includes(d.font_size)) return false;
  if (typeof d.font_weight !== 'string' || !ALLOWED_WEIGHTS.includes(d.font_weight)) return false;
  if (typeof d.is_active !== 'boolean') return false;
  if (d.visibility !== 'public') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

function isValidHeroCtaMap(btn: unknown): boolean {
  if (!btn || typeof btn !== 'object' || Array.isArray(btn)) return false;
  const b = btn as Record<string, unknown>;
  const keys = Object.keys(b);
  if (!HERO_CTA_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => HERO_CTA_KEYS.includes(k))) return false;
  if (!isValidId(b.id) || !isValidId(b.hero_id)) return false;
  if (typeof b.button_text !== 'string' || b.button_text.length < 1 || b.button_text.length > 60) return false;
  if (typeof b.destination_type !== 'string' || !ALLOWED_HERO_CTA_DESTINATIONS.includes(b.destination_type)) return false;
  if (b.page_id !== null && (typeof b.page_id !== 'string' || b.page_id.length < 1 || b.page_id.length > 160)) return false;
  if (b.custom_url !== null && (typeof b.custom_url !== 'string' || b.custom_url.length < 1 || b.custom_url.length > 500)) return false;
  if (typeof b.open_in_new_tab !== 'boolean') return false;
  if (typeof b.display_order !== 'number' || !Number.isInteger(b.display_order) || b.display_order < 0 || b.display_order > 20) return false;
  if (typeof b.is_active !== 'boolean') return false;
  return true;
}

function isValidHeroSectionItem(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!HERO_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => HERO_KEYS.includes(k))) return false;
  if (!isValidId(d.id)) return false;
  if (typeof d.slide_number !== 'string' || d.slide_number.length < 1 || d.slide_number.length > 10) return false;
  if (typeof d.title !== 'string' || d.title.length < 1 || d.title.length > 180) return false;
  if (typeof d.description !== 'string' || d.description.length < 1 || d.description.length > 600) return false;
  if (typeof d.image_url !== 'string' || d.image_url.length < 1 || d.image_url.length > 1000) return false;
  if (typeof d.image_alt !== 'string' || d.image_alt.length < 1 || d.image_alt.length > 240) return false;
  if (typeof d.image_original_name !== 'string' || d.image_original_name.length < 1 || d.image_original_name.length > 240) return false;
  if (typeof d.image_size_original !== 'number' || !Number.isInteger(d.image_size_original) || d.image_size_original < 0 || d.image_size_original > 50000000) return false;
  if (typeof d.image_size_optimized !== 'number' || !Number.isInteger(d.image_size_optimized) || d.image_size_optimized < 0 || d.image_size_optimized > 50000000) return false;
  if (typeof d.image_width !== 'number' || !Number.isInteger(d.image_width) || d.image_width < 0 || d.image_width > 10000) return false;
  if (typeof d.image_height !== 'number' || !Number.isInteger(d.image_height) || d.image_height < 0 || d.image_height > 10000) return false;
  if (typeof d.image_focal_position !== 'string' || d.image_focal_position.length > 40 || !FOCAL_REGEX.test(d.image_focal_position)) return false;
  if (typeof d.display_order !== 'number' || !Number.isInteger(d.display_order) || d.display_order < 0 || d.display_order > 100) return false;
  if (typeof d.is_active !== 'boolean') return false;
  if (!Array.isArray(d.cta_buttons) || d.cta_buttons.length > 4) return false;
  if (!d.cta_buttons.every((b) => isValidHeroCtaMap(b))) return false;
  if (d.visibility !== 'public') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

function isValidWebsiteIdentityConfig(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!WEBSITE_IDENTITY_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => WEBSITE_IDENTITY_KEYS.includes(k))) return false;
  if (d.id !== 'global') return false;
  if (typeof d.site_name !== 'string' || d.site_name.length < 1 || d.site_name.length > 140) return false;
  if (typeof d.logo_url !== 'string' || d.logo_url.length > 1000) return false;
  if (typeof d.logo_original_name !== 'string' || d.logo_original_name.length > 240) return false;
  if (typeof d.logo_file_size !== 'number' || !Number.isInteger(d.logo_file_size) || d.logo_file_size < 0 || d.logo_file_size > 20000000) return false;
  if (typeof d.logo_original_size !== 'number' || !Number.isInteger(d.logo_original_size) || d.logo_original_size < 0 || d.logo_original_size > 20000000) return false;
  if (typeof d.logo_width !== 'number' || !Number.isInteger(d.logo_width) || d.logo_width < 0 || d.logo_width > 10000) return false;
  if (typeof d.logo_height !== 'number' || !Number.isInteger(d.logo_height) || d.logo_height < 0 || d.logo_height > 10000) return false;
  if (typeof d.logo_mime_type !== 'string' || d.logo_mime_type.length > 80) return false;
  if (typeof d.favicon_url !== 'string' || d.favicon_url.length < 1 || d.favicon_url.length > 1000) return false;
  if (typeof d.favicon_16_url !== 'string' || d.favicon_16_url.length < 1 || d.favicon_16_url.length > 1000) return false;
  if (typeof d.favicon_32_url !== 'string' || d.favicon_32_url.length < 1 || d.favicon_32_url.length > 1000) return false;
  if (typeof d.apple_touch_icon_url !== 'string' || d.apple_touch_icon_url.length < 1 || d.apple_touch_icon_url.length > 1000) return false;
  if (typeof d.shortcut_icon_192_url !== 'string' || d.shortcut_icon_192_url.length < 1 || d.shortcut_icon_192_url.length > 1000) return false;
  if (typeof d.favicon_original_name !== 'string' || d.favicon_original_name.length < 1 || d.favicon_original_name.length > 240) return false;
  if (typeof d.favicon_file_size !== 'number' || !Number.isInteger(d.favicon_file_size) || d.favicon_file_size < 0 || d.favicon_file_size > 10000000) return false;
  if (typeof d.favicon_original_size !== 'number' || !Number.isInteger(d.favicon_original_size) || d.favicon_original_size < 0 || d.favicon_original_size > 10000000) return false;
  if (typeof d.favicon_mime_type !== 'string' || d.favicon_mime_type.length < 1 || d.favicon_mime_type.length > 80) return false;
  if (d.visibility !== 'public') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

export function evaluateMenuWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidNavigationMenuItem(req)) return 'PERMISSION_DENIED';
  if (!isValidId(req.pathId)) return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  if (req.incoming.parent_id !== null && !req.existingDocs.has(`/navigation_menus/${String(req.incoming.parent_id)}`)) {
    return 'PERMISSION_DENIED';
  }
  return 'ALLOW';
}

export function evaluateHeroWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidHeroSectionItem(req)) return 'PERMISSION_DENIED';
  if (!isValidId(req.pathId)) return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

export function evaluateWebsiteIdentityWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidWebsiteIdentityConfig(req)) return 'PERMISSION_DENIED';
  if (req.pathId !== 'global') return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

const THEMATIC_AREA_KEYS = [
  'id',
  'area_number',
  'label',
  'title',
  'description',
  'image_url',
  'image_alt',
  'image_original_name',
  'image_size_original',
  'image_size_optimized',
  'image_width',
  'image_height',
  'focal_position',
  'destination_type',
  'page_id',
  'custom_url',
  'open_in_new_tab',
  'display_order',
  'is_active',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

const IMPACT_THEMATIC_KEYS = [
  'id',
  'section_title',
  'section_subtitle',
  'is_active',
  'areaIds',
  'sdgs',
  'sdg_relations',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

function isValidDisplayedSdgMap(sdg: unknown): boolean {
  if (!sdg || typeof sdg !== 'object' || Array.isArray(sdg)) return false;
  const s = sdg as Record<string, unknown>;
  const allowed = ['id', 'sdg_number', 'display_order', 'is_active'];
  const keys = Object.keys(s);
  if (!allowed.every((k) => keys.includes(k)) || !keys.every((k) => allowed.includes(k))) return false;
  if (!isValidId(s.id)) return false;
  if (typeof s.sdg_number !== 'number' || !Number.isInteger(s.sdg_number) || s.sdg_number < 1 || s.sdg_number > 17) return false;
  if (typeof s.display_order !== 'number' || !Number.isInteger(s.display_order) || s.display_order < 0 || s.display_order > 50) return false;
  if (typeof s.is_active !== 'boolean') return false;
  return true;
}

function isValidThematicAreaDoc(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!THEMATIC_AREA_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => THEMATIC_AREA_KEYS.includes(k))) return false;
  if (!isValidId(d.id)) return false;
  if (typeof d.area_number !== 'string' || d.area_number.length < 1 || d.area_number.length > 10) return false;
  if (typeof d.label !== 'string' || d.label.length < 1 || d.label.length > 80) return false;
  if (typeof d.title !== 'string' || d.title.length < 1 || d.title.length > 180) return false;
  if (typeof d.description !== 'string' || d.description.length < 1 || d.description.length > 600) return false;
  if (typeof d.image_url !== 'string' || d.image_url.length < 1 || d.image_url.length > 1000) return false;
  if (typeof d.image_alt !== 'string' || d.image_alt.length < 1 || d.image_alt.length > 240) return false;
  if (typeof d.image_original_name !== 'string' || d.image_original_name.length < 1 || d.image_original_name.length > 240) return false;
  if (typeof d.image_size_original !== 'number' || !Number.isInteger(d.image_size_original) || d.image_size_original < 0 || d.image_size_original > 50000000) return false;
  if (typeof d.image_size_optimized !== 'number' || !Number.isInteger(d.image_size_optimized) || d.image_size_optimized < 0 || d.image_size_optimized > 50000000) return false;
  if (typeof d.image_width !== 'number' || !Number.isInteger(d.image_width) || d.image_width < 0 || d.image_width > 10000) return false;
  if (typeof d.image_height !== 'number' || !Number.isInteger(d.image_height) || d.image_height < 0 || d.image_height > 10000) return false;
  if (typeof d.focal_position !== 'string' || d.focal_position.length > 40 || !FOCAL_REGEX.test(d.focal_position)) return false;
  if (typeof d.destination_type !== 'string' || !['internal_page', 'custom_url', 'none'].includes(d.destination_type)) return false;
  if (d.page_id !== null && (typeof d.page_id !== 'string' || d.page_id.length < 1 || d.page_id.length > 160)) return false;
  if (d.custom_url !== null && (typeof d.custom_url !== 'string' || d.custom_url.length < 1 || d.custom_url.length > 500)) return false;
  if (typeof d.open_in_new_tab !== 'boolean') return false;
  if (typeof d.display_order !== 'number' || !Number.isInteger(d.display_order) || d.display_order < 0 || d.display_order > 100) return false;
  if (typeof d.is_active !== 'boolean') return false;
  if (d.visibility !== 'public') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

function isValidImpactThematicSectionDoc(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!IMPACT_THEMATIC_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => IMPACT_THEMATIC_KEYS.includes(k))) return false;
  if (d.id !== 'global') return false;
  if (typeof d.section_title !== 'string' || d.section_title.length < 1 || d.section_title.length > 180) return false;
  if (typeof d.section_subtitle !== 'string' || d.section_subtitle.length > 360) return false;
  if (typeof d.is_active !== 'boolean') return false;
  if (!Array.isArray(d.areaIds) || d.areaIds.length > 10) return false;
  if (!Array.isArray(d.sdgs) || d.sdgs.length > 17) return false;
  if (d.sdgs.length > 0 && !isValidDisplayedSdgMap(d.sdgs[0])) return false;
  if (!Array.isArray(d.sdg_relations) || d.sdg_relations.length > 51) return false;
  if (d.visibility !== 'public') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

export function evaluateThematicAreaWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidThematicAreaDoc(req)) return 'PERMISSION_DENIED';
  if (!isValidId(req.pathId)) return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

export function evaluateImpactThematicConfigWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidImpactThematicSectionDoc(req)) return 'PERMISSION_DENIED';
  if (req.pathId !== 'global') return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

const SLUG_REGEX = /^[a-z0-9-]+$/;

const STORY_KEYS = [
  'id',
  'title',
  'slug',
  'category',
  'theme',
  'location',
  'publication_date',
  'formatted_date',
  'short_summary',
  'full_content',
  'author',
  'author_role',
  'story_type',
  'featured_image_url',
  'image_alt',
  'image_original_name',
  'image_size_original',
  'image_size_optimized',
  'image_width',
  'image_height',
  'focal_position',
  'status',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

const FEATURED_STORIES_CONFIG_KEYS = [
  'id',
  'section_label',
  'section_title',
  'section_description',
  'cta_text',
  'destination_type',
  'page_id',
  'custom_url',
  'open_in_new_tab',
  'cta_is_active',
  'is_active',
  'featured_stories',
  'storyIds',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

function isValidFeaturedStoryJoinMap(item: unknown): boolean {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return false;
  const m = item as Record<string, unknown>;
  const allowed = ['id', 'story_id', 'display_order', 'is_active'];
  const keys = Object.keys(m);
  if (!allowed.every((k) => keys.includes(k)) || !keys.every((k) => allowed.includes(k))) return false;
  if (!isValidId(m.id) || !isValidId(m.story_id)) return false;
  if (typeof m.display_order !== 'number' || !Number.isInteger(m.display_order) || m.display_order < 0 || m.display_order > 100) return false;
  if (typeof m.is_active !== 'boolean') return false;
  return true;
}

function isValidStoryDoc(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!STORY_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => STORY_KEYS.includes(k))) return false;
  if (!isValidId(d.id)) return false;
  if (typeof d.title !== 'string' || d.title.length < 1 || d.title.length > 220) return false;
  if (typeof d.slug !== 'string' || d.slug.length < 1 || d.slug.length > 180 || !SLUG_REGEX.test(d.slug)) return false;
  if (typeof d.category !== 'string' || d.category.length < 1 || d.category.length > 100) return false;
  if (typeof d.theme !== 'string' || d.theme.length > 140) return false;
  if (typeof d.location !== 'string' || d.location.length < 1 || d.location.length > 140) return false;
  if (typeof d.publication_date !== 'string' || d.publication_date.length < 1 || d.publication_date.length > 20) return false;
  if (typeof d.formatted_date !== 'string' || d.formatted_date.length < 1 || d.formatted_date.length > 60) return false;
  if (typeof d.short_summary !== 'string' || d.short_summary.length < 1 || d.short_summary.length > 1000) return false;
  if (typeof d.full_content !== 'string' || d.full_content.length < 1 || d.full_content.length > 50000) return false;
  if (typeof d.author !== 'string' || d.author.length > 160) return false;
  if (typeof d.author_role !== 'string' || d.author_role.length > 180) return false;
  if (typeof d.story_type !== 'string' || d.story_type.length < 1 || d.story_type.length > 60) return false;
  if (typeof d.featured_image_url !== 'string' || d.featured_image_url.length < 1 || d.featured_image_url.length > 1000) return false;
  if (typeof d.image_alt !== 'string' || d.image_alt.length < 1 || d.image_alt.length > 240) return false;
  if (typeof d.image_original_name !== 'string' || d.image_original_name.length < 1 || d.image_original_name.length > 240) return false;
  if (typeof d.image_size_original !== 'number' || !Number.isInteger(d.image_size_original) || d.image_size_original < 0 || d.image_size_original > 50000000) return false;
  if (typeof d.image_size_optimized !== 'number' || !Number.isInteger(d.image_size_optimized) || d.image_size_optimized < 0 || d.image_size_optimized > 50000000) return false;
  if (typeof d.image_width !== 'number' || !Number.isInteger(d.image_width) || d.image_width < 0 || d.image_width > 10000) return false;
  if (typeof d.image_height !== 'number' || !Number.isInteger(d.image_height) || d.image_height < 0 || d.image_height > 10000) return false;
  if (typeof d.focal_position !== 'string' || d.focal_position.length > 40 || !FOCAL_REGEX.test(d.focal_position)) return false;
  if (typeof d.status !== 'string' || !['draft', 'published', 'archived'].includes(d.status)) return false;
  if (d.status === 'published' && d.visibility !== 'public') return false;
  if (d.status !== 'published' && d.visibility !== 'admin') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

function isValidFeaturedStoriesConfigDoc(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!FEATURED_STORIES_CONFIG_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => FEATURED_STORIES_CONFIG_KEYS.includes(k))) return false;
  if (d.id !== 'global') return false;
  if (typeof d.section_label !== 'string' || d.section_label.length < 1 || d.section_label.length > 80) return false;
  if (typeof d.section_title !== 'string' || d.section_title.length < 1 || d.section_title.length > 180) return false;
  if (typeof d.section_description !== 'string' || d.section_description.length < 1 || d.section_description.length > 600) return false;
  if (typeof d.cta_text !== 'string' || d.cta_text.length < 1 || d.cta_text.length > 80) return false;
  if (typeof d.destination_type !== 'string' || !['internal_page', 'custom_url'].includes(d.destination_type)) return false;
  if (d.page_id !== null && (typeof d.page_id !== 'string' || d.page_id.length < 1 || d.page_id.length > 160)) return false;
  if (d.custom_url !== null && (typeof d.custom_url !== 'string' || d.custom_url.length < 1 || d.custom_url.length > 500)) return false;
  if (typeof d.open_in_new_tab !== 'boolean') return false;
  if (typeof d.cta_is_active !== 'boolean') return false;
  if (typeof d.is_active !== 'boolean') return false;
  if (!Array.isArray(d.featured_stories) || d.featured_stories.length > 20) return false;
  if (d.featured_stories.length > 0 && !isValidFeaturedStoryJoinMap(d.featured_stories[0])) return false;
  if (!Array.isArray(d.storyIds) || d.storyIds.length > 100) return false;
  if (d.visibility !== 'public') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

export function evaluateStoryWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidStoryDoc(req)) return 'PERMISSION_DENIED';
  if (!isValidId(req.pathId)) return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

export function evaluateFeaturedStoriesConfigWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidFeaturedStoriesConfigDoc(req)) return 'PERMISSION_DENIED';
  if (req.pathId !== 'global') return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

const COMMUNITY_VOICE_KEYS = [
  'id',
  'quote',
  'display_name',
  'identity_display_mode',
  'role_description',
  'location',
  'project_name',
  'image_url',
  'anonymous_image_url',
  'image_alt',
  'image_original_name',
  'image_size_original',
  'image_size_optimized',
  'image_width',
  'image_height',
  'focal_position',
  'show_quote',
  'show_name',
  'show_role',
  'show_location',
  'show_project',
  'consent_confirmed',
  'consent_date',
  'consent_type',
  'allow_real_name',
  'allow_photo_display',
  'use_anonymous_photo',
  'status',
  'display_order',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

const COMMUNITY_VOICE_CONSENT_KEYS = [
  'id',
  'person_name',
  'publication_permission',
  'consent_confirmed',
  'consent_date',
  'consent_type',
  'authorUid',
  'createdAt',
  'updatedAt',
];

const COMMUNITY_VOICES_CONFIG_KEYS = [
  'id',
  'section_label',
  'section_title',
  'section_description',
  'is_active',
  'voiceIds',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

function isValidCommunityVoiceDoc(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!COMMUNITY_VOICE_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => COMMUNITY_VOICE_KEYS.includes(k))) return false;
  if (!isValidId(d.id)) return false;
  if (typeof d.quote !== 'string' || d.quote.length < 1 || d.quote.length > 1200) return false;
  if (typeof d.display_name !== 'string' || d.display_name.length > 160) return false;
  if (typeof d.identity_display_mode !== 'string' || !['real_name', 'pseudonym', 'initials', 'hidden'].includes(d.identity_display_mode)) return false;
  if (typeof d.role_description !== 'string' || d.role_description.length > 180) return false;
  if (typeof d.location !== 'string' || d.location.length > 140) return false;
  if (typeof d.project_name !== 'string' || d.project_name.length > 180) return false;
  if (typeof d.image_url !== 'string' || d.image_url.length < 1 || d.image_url.length > 1000) return false;
  if (typeof d.anonymous_image_url !== 'string' || d.anonymous_image_url.length < 1 || d.anonymous_image_url.length > 1000) return false;
  if (typeof d.image_alt !== 'string' || d.image_alt.length < 1 || d.image_alt.length > 240) return false;
  if (typeof d.image_original_name !== 'string' || d.image_original_name.length < 1 || d.image_original_name.length > 240) return false;
  if (typeof d.image_size_original !== 'number' || !Number.isInteger(d.image_size_original) || d.image_size_original < 0 || d.image_size_original > 50000000) return false;
  if (typeof d.image_size_optimized !== 'number' || !Number.isInteger(d.image_size_optimized) || d.image_size_optimized < 0 || d.image_size_optimized > 50000000) return false;
  if (typeof d.image_width !== 'number' || !Number.isInteger(d.image_width) || d.image_width < 0 || d.image_width > 10000) return false;
  if (typeof d.image_height !== 'number' || !Number.isInteger(d.image_height) || d.image_height < 0 || d.image_height > 10000) return false;
  if (typeof d.focal_position !== 'string' || d.focal_position.length > 40 || !FOCAL_REGEX.test(d.focal_position)) return false;
  if (typeof d.show_quote !== 'boolean' || typeof d.show_name !== 'boolean' || typeof d.show_role !== 'boolean' || typeof d.show_location !== 'boolean' || typeof d.show_project !== 'boolean') return false;
  if (typeof d.consent_confirmed !== 'boolean') return false;
  if (typeof d.consent_date !== 'string' || d.consent_date.length > 20) return false;
  if (typeof d.consent_type !== 'string' || !['written', 'documented_verbal', 'digital_form', 'community_agreement', 'none'].includes(d.consent_type)) return false;
  if (typeof d.allow_real_name !== 'boolean' || typeof d.allow_photo_display !== 'boolean' || typeof d.use_anonymous_photo !== 'boolean') return false;
  if (d.allow_real_name === false && d.identity_display_mode === 'real_name') return false;
  if (typeof d.status !== 'string' || !['draft', 'published', 'archived'].includes(d.status)) return false;
  if (d.status === 'published' && (d.consent_confirmed !== true || d.consent_date.length < 1 || d.consent_type === 'none')) return false;
  if (typeof d.display_order !== 'number' || !Number.isInteger(d.display_order) || d.display_order < 0 || d.display_order > 100) return false;
  if (d.status === 'published' && d.consent_confirmed === true && d.visibility !== 'public') return false;
  if ((d.status !== 'published' || d.consent_confirmed !== true) && d.visibility !== 'admin') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

function isValidCommunityVoicesConfigDoc(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!COMMUNITY_VOICES_CONFIG_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => COMMUNITY_VOICES_CONFIG_KEYS.includes(k))) return false;
  if (d.id !== 'global') return false;
  if (typeof d.section_label !== 'string' || d.section_label.length < 1 || d.section_label.length > 80) return false;
  if (typeof d.section_title !== 'string' || d.section_title.length < 1 || d.section_title.length > 180) return false;
  if (typeof d.section_description !== 'string' || d.section_description.length < 1 || d.section_description.length > 600) return false;
  if (typeof d.is_active !== 'boolean') return false;
  if (!Array.isArray(d.voiceIds) || d.voiceIds.length > 60) return false;
  if (d.visibility !== 'public') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

export function evaluateCommunityVoiceWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidCommunityVoiceDoc(req)) return 'PERMISSION_DENIED';
  if (!isValidId(req.pathId)) return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

export function evaluateCommunityVoicesConfigWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidCommunityVoicesConfigDoc(req)) return 'PERMISSION_DENIED';
  if (req.pathId !== 'global') return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

export function evaluateCommunityVoiceConsentGet(req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidId(req.pathId)) return 'PERMISSION_DENIED';
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  void COMMUNITY_VOICE_CONSENT_KEYS;
  return 'ALLOW';
}

const IMPACT_PROJECTS_CONFIG_KEYS = [
  'id',
  'section_label',
  'title',
  'description',
  'background_image_url',
  'background_mobile_image_url',
  'background_image_alt',
  'background_focal_position',
  'image_original_name',
  'image_size_original',
  'image_size_optimized',
  'image_width',
  'image_height',
  'cta_text',
  'cta_destination_type',
  'cta_page_id',
  'cta_project_category',
  'cta_project_id',
  'cta_url',
  'cta_target',
  'is_active',
  'pillarIds',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

const STRATEGIC_PILLAR_KEYS = [
  'id',
  'display_number',
  'title',
  'description',
  'image_url',
  'mobile_image_url',
  'image_alt',
  'focal_position',
  'image_original_name',
  'image_size_original',
  'image_size_optimized',
  'image_width',
  'image_height',
  'display_order',
  'is_active',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

const FOOTER_SETTINGS_KEYS = [
  'id',
  'organization_name',
  'organization_description',
  'logo_url',
  'use_global_logo',
  'logo_alt',
  'logo_original_name',
  'logo_file_size',
  'logo_original_size',
  'logo_width',
  'logo_height',
  'cta_text',
  'cta_destination_type',
  'cta_page_id',
  'cta_url',
  'cta_open_in_new_tab',
  'cta_is_active',
  'legal_information',
  'show_admin_link',
  'admin_link_label',
  'exploreMenuIds',
  'contactIds',
  'locationIds',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

const FOOTER_CONTACT_KEYS = [
  'id',
  'contact_type',
  'title',
  'phone',
  'email',
  'display_scope',
  'is_active',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

function isValidImpactProjectsConfigDoc(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!IMPACT_PROJECTS_CONFIG_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => IMPACT_PROJECTS_CONFIG_KEYS.includes(k))) return false;
  if (d.id !== 'global') return false;
  if (typeof d.section_label !== 'string' || d.section_label.length < 1 || d.section_label.length > 80) return false;
  if (typeof d.title !== 'string' || d.title.length < 1 || d.title.length > 180) return false;
  if (typeof d.description !== 'string' || d.description.length < 1 || d.description.length > 600) return false;
  if (typeof d.background_image_url !== 'string' || d.background_image_url.length < 1 || d.background_image_url.length > 1000) return false;
  if (typeof d.background_mobile_image_url !== 'string' || d.background_mobile_image_url.length < 1 || d.background_mobile_image_url.length > 1000) return false;
  if (typeof d.background_image_alt !== 'string' || d.background_image_alt.length < 1 || d.background_image_alt.length > 240) return false;
  if (typeof d.background_focal_position !== 'string' || d.background_focal_position.length > 40 || !FOCAL_REGEX.test(d.background_focal_position)) return false;
  if (typeof d.image_original_name !== 'string' || d.image_original_name.length < 1 || d.image_original_name.length > 240) return false;
  if (typeof d.image_size_original !== 'number' || !Number.isInteger(d.image_size_original) || d.image_size_original < 0 || d.image_size_original > 50000000) return false;
  if (typeof d.image_size_optimized !== 'number' || !Number.isInteger(d.image_size_optimized) || d.image_size_optimized < 0 || d.image_size_optimized > 50000000) return false;
  if (typeof d.image_width !== 'number' || !Number.isInteger(d.image_width) || d.image_width < 0 || d.image_width > 10000) return false;
  if (typeof d.image_height !== 'number' || !Number.isInteger(d.image_height) || d.image_height < 0 || d.image_height > 10000) return false;
  if (typeof d.cta_text !== 'string' || d.cta_text.length < 1 || d.cta_text.length > 100) return false;
  if (typeof d.cta_destination_type !== 'string' || !['projects_all', 'impact_page', 'project_category', 'project_detail', 'internal_page', 'custom_url'].includes(d.cta_destination_type)) return false;
  if (d.cta_page_id !== null && (typeof d.cta_page_id !== 'string' || d.cta_page_id.length < 1 || d.cta_page_id.length > 160)) return false;
  if (d.cta_project_category !== null && (typeof d.cta_project_category !== 'string' || d.cta_project_category.length < 1 || d.cta_project_category.length > 80)) return false;
  if (d.cta_project_id !== null && (typeof d.cta_project_id !== 'string' || d.cta_project_id.length < 1 || d.cta_project_id.length > 128)) return false;
  if (d.cta_url !== null && (typeof d.cta_url !== 'string' || d.cta_url.length < 1 || d.cta_url.length > 500)) return false;
  if (typeof d.cta_target !== 'string' || !['_self', '_blank'].includes(d.cta_target)) return false;
  if (typeof d.is_active !== 'boolean') return false;
  if (!Array.isArray(d.pillarIds) || d.pillarIds.length > 30) return false;
  if (d.visibility !== 'public') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

function isValidStrategicPillarDoc(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!STRATEGIC_PILLAR_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => STRATEGIC_PILLAR_KEYS.includes(k))) return false;
  if (!isValidId(d.id)) return false;
  if (typeof d.display_number !== 'string' || d.display_number.length < 1 || d.display_number.length > 12) return false;
  if (typeof d.title !== 'string' || d.title.length < 1 || d.title.length > 120) return false;
  if (typeof d.description !== 'string' || d.description.length < 1 || d.description.length > 320) return false;
  if (typeof d.image_url !== 'string' || d.image_url.length < 1 || d.image_url.length > 1000) return false;
  if (typeof d.mobile_image_url !== 'string' || d.mobile_image_url.length < 1 || d.mobile_image_url.length > 1000) return false;
  if (typeof d.image_alt !== 'string' || d.image_alt.length < 1 || d.image_alt.length > 240) return false;
  if (typeof d.focal_position !== 'string' || d.focal_position.length > 40 || !FOCAL_REGEX.test(d.focal_position)) return false;
  if (typeof d.image_original_name !== 'string' || d.image_original_name.length < 1 || d.image_original_name.length > 240) return false;
  if (typeof d.image_size_original !== 'number' || !Number.isInteger(d.image_size_original) || d.image_size_original < 0 || d.image_size_original > 50000000) return false;
  if (typeof d.image_size_optimized !== 'number' || !Number.isInteger(d.image_size_optimized) || d.image_size_optimized < 0 || d.image_size_optimized > 50000000) return false;
  if (typeof d.image_width !== 'number' || !Number.isInteger(d.image_width) || d.image_width < 0 || d.image_width > 10000) return false;
  if (typeof d.image_height !== 'number' || !Number.isInteger(d.image_height) || d.image_height < 0 || d.image_height > 10000) return false;
  if (typeof d.display_order !== 'number' || !Number.isInteger(d.display_order) || d.display_order < 0 || d.display_order > 100) return false;
  if (typeof d.is_active !== 'boolean') return false;
  if (d.is_active === true && d.visibility !== 'public') return false;
  if (d.is_active === false && d.visibility !== 'admin') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

function isValidFooterSettingsDoc(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!FOOTER_SETTINGS_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => FOOTER_SETTINGS_KEYS.includes(k))) return false;
  if (d.id !== 'global') return false;
  if (typeof d.organization_name !== 'string' || d.organization_name.length < 1 || d.organization_name.length > 160) return false;
  if (typeof d.organization_description !== 'string' || d.organization_description.length < 1 || d.organization_description.length > 800) return false;
  if (typeof d.logo_url !== 'string' || d.logo_url.length > 1000) return false;
  if (typeof d.use_global_logo !== 'boolean') return false;
  if (typeof d.logo_alt !== 'string' || d.logo_alt.length < 1 || d.logo_alt.length > 200) return false;
  if (typeof d.logo_original_name !== 'string' || d.logo_original_name.length > 240) return false;
  if (typeof d.cta_text !== 'string' || d.cta_text.length < 1 || d.cta_text.length > 100) return false;
  if (typeof d.cta_destination_type !== 'string' || !['internal_page', 'contact_page', 'partnership_form', 'custom_url'].includes(d.cta_destination_type)) return false;
  if (typeof d.legal_information !== 'string' || d.legal_information.length < 1 || d.legal_information.length > 600) return false;
  if (typeof d.show_admin_link !== 'boolean') return false;
  if (typeof d.admin_link_label !== 'string' || d.admin_link_label.length < 1 || d.admin_link_label.length > 80) return false;
  if (!Array.isArray(d.exploreMenuIds) || d.exploreMenuIds.length > 30) return false;
  if (!Array.isArray(d.contactIds) || d.contactIds.length > 10) return false;
  if (!Array.isArray(d.locationIds) || d.locationIds.length > 40) return false;
  if (d.visibility !== 'public') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

function isValidFooterContactDoc(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!FOOTER_CONTACT_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => FOOTER_CONTACT_KEYS.includes(k))) return false;
  if (!isValidId(d.id)) return false;
  if (typeof d.contact_type !== 'string' || !['office', 'safeguarding'].includes(d.contact_type)) return false;
  if (typeof d.title !== 'string' || d.title.length < 1 || d.title.length > 100) return false;
  if (typeof d.phone !== 'string' || d.phone.length < 1 || d.phone.length > 60) return false;
  if (typeof d.email !== 'string' || d.email.length < 1 || d.email.length > 160) return false;
  if (typeof d.display_scope !== 'string' || !['all_pages', 'footer_only'].includes(d.display_scope)) return false;
  if (typeof d.is_active !== 'boolean') return false;
  if (d.is_active === true && d.visibility !== 'public') return false;
  if (d.is_active === false && d.visibility !== 'admin') return false;
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

export function evaluateImpactProjectsConfigWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidImpactProjectsConfigDoc(req)) return 'PERMISSION_DENIED';
  if (req.pathId !== 'global') return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

export function evaluateStrategicPillarWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidStrategicPillarDoc(req)) return 'PERMISSION_DENIED';
  if (!isValidId(req.pathId)) return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

export function evaluateFooterSettingsWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidFooterSettingsDoc(req)) return 'PERMISSION_DENIED';
  if (req.pathId !== 'global') return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

export function evaluateFooterContactWrite(op: 'create' | 'update', req: MockRuleRequest): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!isValidFooterContactDoc(req)) return 'PERMISSION_DENIED';
  if (!isValidId(req.pathId)) return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs || req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

const VOLUNTEER_KEYS = [
  'id',
  'name',
  'slug',
  'country',
  'service_year',
  'role',
  'placement_location',
  'country_pair',
  'quote',
  'story_title',
  'story_summary',
  'full_story',
  'story_link_text',
  'story_url',
  'image_url',
  'original_image_url',
  'image_alt',
  'image_original_name',
  'image_size_original',
  'image_size_optimized',
  'image_width',
  'image_height',
  'focal_position',
  'focal_position_x',
  'focal_position_y',
  'status',
  'show_on_homepage',
  'display_order',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

function isValidVolunteerDoc(req: MockRuleRequest): boolean {
  if (!req.auth) return false;
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!VOLUNTEER_KEYS.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => VOLUNTEER_KEYS.includes(k))) return false;
  if (!isValidId(d.id)) return false;
  if (typeof d.name !== 'string' || d.name.length < 1 || d.name.length > 160) return false;
  if (
    typeof d.slug !== 'string' ||
    d.slug.length < 1 ||
    d.slug.length > 160 ||
    !/^[a-z0-9-]+$/.test(d.slug)
  ) {
    return false;
  }
  if (typeof d.country !== 'string' || d.country.length < 1 || d.country.length > 100) return false;
  if (typeof d.service_year !== 'string' || d.service_year.length < 1 || d.service_year.length > 60)
    return false;
  if (typeof d.role !== 'string' || d.role.length < 1 || d.role.length > 140) return false;
  if (
    typeof d.placement_location !== 'string' ||
    d.placement_location.length < 1 ||
    d.placement_location.length > 140
  ) {
    return false;
  }
  if (typeof d.country_pair !== 'string' || d.country_pair.length < 1 || d.country_pair.length > 140)
    return false;
  if (typeof d.quote !== 'string' || d.quote.length < 1 || d.quote.length > 800) return false;
  if (typeof d.story_title !== 'string' || d.story_title.length > 220) return false;
  if (typeof d.story_summary !== 'string' || d.story_summary.length > 800) return false;
  if (typeof d.full_story !== 'string' || d.full_story.length > 20000) return false;
  if (
    typeof d.story_link_text !== 'string' ||
    d.story_link_text.length < 1 ||
    d.story_link_text.length > 120
  ) {
    return false;
  }
  if (
    d.story_url !== null &&
    (typeof d.story_url !== 'string' || d.story_url.length < 1 || d.story_url.length > 500)
  ) {
    return false;
  }
  if (typeof d.image_url !== 'string' || d.image_url.length < 1 || d.image_url.length > 1000)
    return false;
  if (typeof d.original_image_url !== 'string' || d.original_image_url.length > 1000) return false;
  if (typeof d.image_alt !== 'string' || d.image_alt.length < 1 || d.image_alt.length > 280)
    return false;
  if (typeof d.image_original_name !== 'string' || d.image_original_name.length > 240) return false;
  if (
    typeof d.image_size_original !== 'number' ||
    d.image_size_original < 0 ||
    d.image_size_original > 30000000
  ) {
    return false;
  }
  if (
    typeof d.image_size_optimized !== 'number' ||
    d.image_size_optimized < 0 ||
    d.image_size_optimized > 20000000
  ) {
    return false;
  }
  if (typeof d.image_width !== 'number' || d.image_width < 0 || d.image_width > 12000) return false;
  if (typeof d.image_height !== 'number' || d.image_height < 0 || d.image_height > 12000)
    return false;
  if (
    typeof d.focal_position !== 'string' ||
    d.focal_position.length < 1 ||
    d.focal_position.length > 40
  ) {
    return false;
  }
  if (typeof d.focal_position_x !== 'number' || d.focal_position_x < 0 || d.focal_position_x > 100)
    return false;
  if (typeof d.focal_position_y !== 'number' || d.focal_position_y < 0 || d.focal_position_y > 100)
    return false;
  if (
    typeof d.status !== 'string' ||
    !['draft', 'published', 'archived'].includes(d.status)
  ) {
    return false;
  }
  if (typeof d.show_on_homepage !== 'boolean') return false;
  if (typeof d.display_order !== 'number' || d.display_order < 0 || d.display_order > 500)
    return false;
  if (typeof d.visibility !== 'string') return false;
  if (
    !(
      (d.status === 'published' && d.visibility === 'public') ||
      ((d.status === 'draft' || d.status === 'archived') && d.visibility === 'admin')
    )
  ) {
    return false;
  }
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return false;
  if (typeof d.createdAt !== 'number' || typeof d.updatedAt !== 'number') return false;
  return true;
}

export function evaluateVolunteerWrite(
  op: 'create' | 'update',
  req: MockRuleRequest
): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!req.auth) return 'PERMISSION_DENIED';
  if (!isValidId(req.pathId)) return 'PERMISSION_DENIED';
  if (!isValidVolunteerDoc(req)) return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (req.incoming.id !== req.pathId) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (req.incoming.id !== req.existing.id) return 'PERMISSION_DENIED';
    if (req.incoming.createdAt !== req.existing.createdAt) return 'PERMISSION_DENIED';
    if (req.incoming.updatedAt !== req.requestTimeMs) return 'PERMISSION_DENIED';
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

const VOLUNTEER_SETTINGS_KEYS = [
  'id',
  'section_eyebrow',
  'section_title',
  'section_description',
  'cta_primary_text',
  'cta_primary_destination_type',
  'cta_primary_page_id',
  'cta_primary_url',
  'cta_primary_open_in_new_tab',
  'cta_primary_is_active',
  'cta_secondary_text',
  'cta_secondary_destination_type',
  'cta_secondary_page_id',
  'cta_secondary_url',
  'cta_secondary_open_in_new_tab',
  'cta_secondary_is_active',
  'is_active',
  'volunteerIds',
  'statIds',
  'visibility',
  'authorUid',
  'createdAt',
  'updatedAt',
];

export function evaluateVolunteerSectionSettingsWrite(
  op: 'create' | 'update',
  req: MockRuleRequest
): 'ALLOW' | 'PERMISSION_DENIED' {
  if (!req.auth) return 'PERMISSION_DENIED';
  if (!isValidId(req.pathId) || req.pathId !== 'global') return 'PERMISSION_DENIED';
  const d = req.incoming;
  const keys = Object.keys(d);
  if (!VOLUNTEER_SETTINGS_KEYS.every((k) => keys.includes(k))) return 'PERMISSION_DENIED';
  if (!keys.every((k) => VOLUNTEER_SETTINGS_KEYS.includes(k))) return 'PERMISSION_DENIED';
  if (d.id !== 'global') return 'PERMISSION_DENIED';
  if (
    typeof d.section_eyebrow !== 'string' ||
    d.section_eyebrow.length < 1 ||
    d.section_eyebrow.length > 120
  ) {
    return 'PERMISSION_DENIED';
  }
  if (
    typeof d.section_title !== 'string' ||
    d.section_title.length < 1 ||
    d.section_title.length > 200
  ) {
    return 'PERMISSION_DENIED';
  }
  if (
    typeof d.section_description !== 'string' ||
    d.section_description.length < 1 ||
    d.section_description.length > 800
  ) {
    return 'PERMISSION_DENIED';
  }
  if (typeof d.is_active !== 'boolean') return 'PERMISSION_DENIED';
  if (
    !(
      (d.is_active === true && d.visibility === 'public') ||
      (d.is_active === false && d.visibility === 'admin')
    )
  ) {
    return 'PERMISSION_DENIED';
  }
  if (typeof d.authorUid !== 'string' || d.authorUid !== req.auth.uid) return 'PERMISSION_DENIED';
  if (op === 'create') {
    if (d.createdAt !== req.requestTimeMs || d.updatedAt !== req.requestTimeMs) {
      return 'PERMISSION_DENIED';
    }
  } else {
    if (!req.existing) return 'PERMISSION_DENIED';
    if (d.createdAt !== req.existing.createdAt || d.updatedAt !== req.requestTimeMs) {
      return 'PERMISSION_DENIED';
    }
  }
  if (!isAdmin(req)) return 'PERMISSION_DENIED';
  return 'ALLOW';
}

export function runDirtyDozenAssertions(): void {
  const now = 1762900000000;
  const validAdmin: MockAuthContext = {
    uid: 'admin-uid-1',
    email: 'youare31@gmail.com',
    email_verified: true,
  };
  const baseMenuPayload = {
    id: 'nav-home',
    title: 'Home',
    parent_id: null,
    destination_type: 'internal_page',
    page_id: 'home',
    custom_url: null,
    open_in_new_tab: false,
    menu_order: 1,
    font_family: 'plus-jakarta',
    font_size: '14px',
    font_weight: 'bold',
    is_active: true,
    visibility: 'public',
    authorUid: 'admin-uid-1',
    createdAt: now,
    updatedAt: now,
  };

  const baseCta = {
    id: 'cta-01',
    hero_id: 'hero-slide-01',
    button_text: 'Partner With Us',
    destination_type: 'internal_page',
    page_id: 'give-peace-a-chance',
    custom_url: null,
    open_in_new_tab: false,
    display_order: 1,
    is_active: true,
  };

  const baseHeroPayload = {
    id: 'hero-slide-01',
    slide_number: '01',
    title: 'Walking Together for Peace and Resilience',
    description: 'Wahana Wijnamurti Indonesia works alongside communities.',
    image_url: '/uploads/hero-optimized.webp',
    image_alt: 'Community resilience in Indonesia',
    image_original_name: 'hero.jpg',
    image_size_original: 1200000,
    image_size_optimized: 180000,
    image_width: 1920,
    image_height: 1280,
    image_focal_position: 'center-right',
    display_order: 1,
    is_active: true,
    cta_buttons: [baseCta],
    visibility: 'public',
    authorUid: 'admin-uid-1',
    createdAt: now,
    updatedAt: now,
  };

  const baseIdentityPayload = {
    id: 'global',
    site_name: 'WIJNA — Wahana Wijnamurti Indonesia',
    logo_url: '/branding/wijna-logo.svg',
    logo_original_name: 'wijna-logo.svg',
    logo_file_size: 512,
    logo_original_size: 512,
    logo_width: 220,
    logo_height: 56,
    logo_mime_type: 'image/svg+xml',
    favicon_url: '/branding/wijna-favicon.svg',
    favicon_16_url: '/branding/wijna-favicon.svg',
    favicon_32_url: '/branding/wijna-favicon.svg',
    apple_touch_icon_url: '/branding/wijna-favicon.svg',
    shortcut_icon_192_url: '/branding/wijna-favicon.svg',
    favicon_original_name: 'wijna-favicon.svg',
    favicon_file_size: 342,
    favicon_original_size: 342,
    favicon_mime_type: 'image/svg+xml',
    visibility: 'public',
    authorUid: 'admin-uid-1',
    createdAt: now,
    updatedAt: now,
  };

  const baseCommunityVoicePayload = {
    id: 'voice-01',
    quote: 'Ketika kami menyampaikan masukan, tim langsung membuka layanan dusun.',
    display_name: 'Ibu Nurhayati',
    identity_display_mode: 'real_name',
    role_description: 'Penggerak Dapur Komunitas',
    location: 'Sigi, Sulawesi Tengah',
    project_name: 'Hotline Umpan Balik Komunitas',
    image_url: '/uploads/voice-01.webp',
    anonymous_image_url: '/branding/community-anon-landscape.svg',
    image_alt: 'Layanan komunitas di Sigi',
    image_original_name: 'voice-01.jpg',
    image_size_original: 1200000,
    image_size_optimized: 165000,
    image_width: 1600,
    image_height: 1067,
    focal_position: 'center',
    show_quote: true,
    show_name: true,
    show_role: true,
    show_location: true,
    show_project: true,
    consent_confirmed: true,
    consent_date: '2026-08-14',
    consent_type: 'written',
    allow_real_name: true,
    allow_photo_display: true,
    use_anonymous_photo: false,
    status: 'published',
    display_order: 1,
    visibility: 'public',
    authorUid: 'admin-uid-1',
    createdAt: now,
    updatedAt: now,
  };

  const baseCommunityVoicesConfigPayload = {
    id: 'global',
    section_label: 'COMMUNITY FEEDBACK & BENEFICIARY VOICES',
    section_title: 'The Voices\nThat Shape Our Work',
    section_description: 'Through our Community Feedback Mechanism (CFM), we listen to community voices.',
    is_active: true,
    voiceIds: ['voice-01'],
    visibility: 'public',
    authorUid: 'admin-uid-1',
    createdAt: now,
    updatedAt: now,
  };

  const dirtyDozen: Array<{ name: string; result: 'ALLOW' | 'PERMISSION_DENIED' }> = [
    {
      name: '01 Unverified Email Spoof',
      result: evaluateMenuWrite('create', {
        auth: { ...validAdmin, email_verified: false },
        pathId: 'nav-home',
        requestTimeMs: now,
        incoming: baseMenuPayload,
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '02 Shadow Color Field Injection on Nav',
      result: evaluateMenuWrite('create', {
        auth: validAdmin,
        pathId: 'nav-home',
        requestTimeMs: now,
        incoming: { ...baseMenuPayload, textColor: '#FF0000' },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '03 Author UID Spoofing',
      result: evaluateWebsiteIdentityWrite('create', {
        auth: validAdmin,
        pathId: 'global',
        requestTimeMs: now,
        incoming: { ...baseIdentityPayload, authorUid: 'spoofed-uid' },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '04 Client Timestamp Forgery',
      result: evaluateWebsiteIdentityWrite('create', {
        auth: validAdmin,
        pathId: 'global',
        requestTimeMs: now,
        incoming: { ...baseIdentityPayload, createdAt: now - 50000 },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '05 Immutable createdAt Mutation',
      result: evaluateHeroWrite('update', {
        auth: validAdmin,
        pathId: 'hero-slide-01',
        requestTimeMs: now + 1000,
        existing: baseHeroPayload,
        incoming: { ...baseHeroPayload, createdAt: now + 1000, updatedAt: now + 1000 },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '06 Orphaned Submenu Creation',
      result: evaluateMenuWrite('create', {
        auth: validAdmin,
        pathId: 'nav-sub',
        requestTimeMs: now,
        incoming: { ...baseMenuPayload, id: 'nav-sub', parent_id: 'missing-parent' },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '07 Oversized Title Denial-of-Wallet',
      result: evaluateHeroWrite('create', {
        auth: validAdmin,
        pathId: 'hero-slide-01',
        requestTimeMs: now,
        incoming: { ...baseHeroPayload, title: 'A'.repeat(300) },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '08 Duplicate Community Voices Config (id != global)',
      result: evaluateCommunityVoicesConfigWrite('create', {
        auth: validAdmin,
        pathId: 'secondary',
        requestTimeMs: now,
        incoming: { ...baseCommunityVoicesConfigPayload, id: 'secondary' },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '09 Community Voices Section Design-Lock Bypass (panelBg)',
      result: evaluateCommunityVoicesConfigWrite('create', {
        auth: validAdmin,
        pathId: 'global',
        requestTimeMs: now,
        incoming: { ...baseCommunityVoicesConfigPayload, panelBg: '#FF00FF' },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '10 Unconsented Beneficiary Voice Publication Attempt',
      result: evaluateCommunityVoiceWrite('create', {
        auth: validAdmin,
        pathId: 'voice-01',
        requestTimeMs: now,
        incoming: {
          ...baseCommunityVoicePayload,
          consent_confirmed: false,
          status: 'published',
          visibility: 'public',
        },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '11 Real-Name Mode Without Real-Name Consent',
      result: evaluateCommunityVoiceWrite('create', {
        auth: validAdmin,
        pathId: 'voice-01',
        requestTimeMs: now,
        incoming: {
          ...baseCommunityVoicePayload,
          allow_real_name: false,
          identity_display_mode: 'real_name',
        },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '12 Non-Admin PII Consent Read Attempt',
      result: evaluateCommunityVoiceConsentGet({
        auth: { uid: 'visitor-1', email: 'visitor@example.com', email_verified: true },
        pathId: 'voice-01',
        requestTimeMs: now,
        incoming: {},
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '13 Impact & Ongoing Projects Design-Lock Bypass (panelBg)',
      result: evaluateImpactProjectsConfigWrite('create', {
        auth: validAdmin,
        pathId: 'global',
        requestTimeMs: now,
        incoming: {
          id: 'global',
          section_label: 'OUR WORK IN ACTION',
          title: 'See the work. Explore the results.',
          description: 'WIJNA works alongside communities.',
          background_image_url: '/uploads/impact-bg.webp',
          background_mobile_image_url: '/uploads/impact-bg-mobile.webp',
          background_image_alt: 'Community field work',
          background_focal_position: 'center',
          image_original_name: 'impact-bg.jpg',
          image_size_original: 1800000,
          image_size_optimized: 210000,
          image_width: 1920,
          image_height: 1200,
          cta_text: 'EXPLORE IMPACT & ONGOING PROJECTS',
          cta_destination_type: 'projects_all',
          cta_page_id: 'our-work',
          cta_project_category: null,
          cta_project_id: null,
          cta_url: null,
          cta_target: '_self',
          is_active: true,
          pillarIds: ['pillar-sp-01'],
          visibility: 'public',
          authorUid: 'admin-uid-1',
          createdAt: now,
          updatedAt: now,
          panelBg: '#000000',
        },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '14 Inactive Strategic Pillar Marked Public Leak Attempt',
      result: evaluateStrategicPillarWrite('create', {
        auth: validAdmin,
        pathId: 'pillar-sp-01',
        requestTimeMs: now,
        incoming: {
          id: 'pillar-sp-01',
          display_number: '01',
          title: 'LOCAL ACTION',
          description: 'Supporting locally led initiatives.',
          image_url: '/branding/pillars/pillar-local-action.webp',
          mobile_image_url: '/branding/pillars/pillar-local-action-mobile.webp',
          image_alt: 'Community farmers holding seedlings',
          focal_position: 'center-right',
          image_original_name: 'pillar_local_action.jpg',
          image_size_original: 1055059,
          image_size_optimized: 233176,
          image_width: 1376,
          image_height: 768,
          display_order: 1,
          is_active: false,
          visibility: 'public',
          authorUid: 'admin-uid-1',
          createdAt: now,
          updatedAt: now,
        },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '15 Footer Settings Design-Lock Bypass (footerBgColor)',
      result: evaluateFooterSettingsWrite('create', {
        auth: validAdmin,
        pathId: 'global',
        requestTimeMs: now,
        incoming: {
          id: 'global',
          organization_name: 'Wahana Wijnamurti Indonesia',
          organization_description: 'Independent grassroots foundation.',
          logo_url: '/branding/wijna-logo.svg',
          use_global_logo: true,
          logo_alt: 'WIJNA',
          logo_original_name: 'wijna-logo.svg',
          logo_file_size: 512,
          logo_original_size: 512,
          logo_width: 220,
          logo_height: 56,
          cta_text: 'Partner With Us',
          cta_destination_type: 'partnership_form',
          cta_page_id: 'give-peace-a-chance',
          cta_url: null,
          cta_open_in_new_tab: false,
          cta_is_active: true,
          legal_information: 'Registered with Ministry of Law and Human Rights.',
          show_admin_link: true,
          admin_link_label: 'Admin Panel',
          exploreMenuIds: ['fmenu-about'],
          contactIds: ['contact-office', 'contact-safeguarding'],
          locationIds: ['loc-jakarta'],
          visibility: 'public',
          authorUid: 'admin-uid-1',
          createdAt: now,
          updatedAt: now,
          footerBgColor: '#000000',
        },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '16 Inactive Safeguarding Contact Marked Public Leak Attempt',
      result: evaluateFooterContactWrite('create', {
        auth: validAdmin,
        pathId: 'contact-safeguarding',
        requestTimeMs: now,
        incoming: {
          id: 'contact-safeguarding',
          contact_type: 'safeguarding',
          title: 'FEEDBACK & SAFEGUARDING',
          phone: '+62-811-9456-2026',
          email: 'safeguarding@wijna.org',
          display_scope: 'all_pages',
          is_active: false,
          visibility: 'public',
          authorUid: 'admin-uid-1',
          createdAt: now,
          updatedAt: now,
        },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '17 Draft Volunteer Marked Public Leak Attempt',
      result: evaluateVolunteerWrite('create', {
        auth: validAdmin,
        pathId: 'vol-draft',
        requestTimeMs: now,
        incoming: {
          id: 'vol-draft',
          name: 'Lukas Meyer',
          slug: 'lukas-meyer',
          country: 'Germany',
          service_year: '2025–2026',
          role: 'Community Peace Mentor',
          placement_location: 'Maluku',
          country_pair: 'Germany ↔ Indonesia',
          quote: 'Walking alongside village youth taught me patience.',
          story_title: 'Peace Circles in Maluku',
          story_summary: 'Accompanying youth peace groups.',
          full_story: 'Full story narrative here.',
          story_link_text: "Read Lukas's Story",
          story_url: null,
          image_url: '/branding/volunteers/volunteer-laura-santos.webp',
          original_image_url: '/branding/volunteers/originals/volunteer-laura-santos.jpg',
          image_alt: 'Lukas Meyer in Maluku',
          image_original_name: 'lukas.jpg',
          image_size_original: 900000,
          image_size_optimized: 200000,
          image_width: 1200,
          image_height: 900,
          focal_position: 'center',
          focal_position_x: 50,
          focal_position_y: 50,
          status: 'draft',
          show_on_homepage: true,
          display_order: 1,
          visibility: 'public',
          authorUid: 'admin-uid-1',
          createdAt: now,
          updatedAt: now,
        },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
    {
      name: '18 Volunteer Section Design-Lock Bypass (carouselArrowColor)',
      result: evaluateVolunteerSectionSettingsWrite('create', {
        auth: validAdmin,
        pathId: 'global',
        requestTimeMs: now,
        incoming: {
          id: 'global',
          section_eyebrow: 'Cross-Cultural Solidarity',
          section_title: 'International volunteers walking together.',
          section_description: 'International volunteers walk alongside Indonesian communities.',
          cta_primary_text: 'Meet our volunteers',
          cta_primary_destination_type: 'volunteer_listing',
          cta_primary_page_id: 'our-team',
          cta_primary_url: null,
          cta_primary_open_in_new_tab: false,
          cta_primary_is_active: true,
          cta_secondary_text: 'Become an International Volunteer',
          cta_secondary_destination_type: 'application_page',
          cta_secondary_page_id: 'global-service-learning',
          cta_secondary_url: null,
          cta_secondary_open_in_new_tab: false,
          cta_secondary_is_active: true,
          is_active: true,
          volunteerIds: ['vol-laura-santos'],
          statIds: ['vstat-volunteers'],
          visibility: 'public',
          authorUid: 'admin-uid-1',
          createdAt: now,
          updatedAt: now,
          carouselArrowColor: '#FF00FF',
        },
        existingDocs: new Set(),
        adminUids: new Set(),
      }),
    },
  ];

  for (const testCase of dirtyDozen) {
    if (testCase.result !== 'PERMISSION_DENIED') {
      throw new Error(`Security assertion failed for ${testCase.name}: expected PERMISSION_DENIED`);
    }
  }

  // Positive assertion for valid published volunteer write
  const validVolResult = evaluateVolunteerWrite('create', {
    auth: validAdmin,
    pathId: 'vol-laura-santos',
    requestTimeMs: now,
    incoming: {
      id: 'vol-laura-santos',
      name: 'Laura Maria Ferreira dos Santos',
      slug: 'laura-maria-ferreira-dos-santos',
      country: 'Brazil',
      service_year: '2025–2026',
      role: 'Community Youth Facilitator',
      placement_location: 'Yogyakarta',
      country_pair: 'Brazil ↔ Indonesia',
      quote: 'One highlight is discovering that I can teach other people.',
      story_title: 'Cerita Kita in Yogyakarta',
      story_summary: 'Creative youth storytelling in Yogyakarta.',
      full_story: 'Full reflection narrative.',
      story_link_text: "Read Laura's Story",
      story_url: null,
      image_url: '/branding/volunteers/volunteer-laura-santos.webp',
      original_image_url: '/branding/volunteers/originals/volunteer-laura-santos.jpg',
      image_alt: 'Laura smiling with Yogyakarta youth',
      image_original_name: 'volunteer-laura-santos.jpg',
      image_size_original: 990813,
      image_size_optimized: 214528,
      image_width: 1200,
      image_height: 900,
      focal_position: 'custom:40,45',
      focal_position_x: 40,
      focal_position_y: 45,
      status: 'published',
      show_on_homepage: true,
      display_order: 1,
      visibility: 'public',
      authorUid: 'admin-uid-1',
      createdAt: now,
      updatedAt: now,
    },
    existingDocs: new Set(),
    adminUids: new Set(),
  });

  if (validVolResult !== 'ALLOW') {
    throw new Error('Expected ALLOW for valid published volunteer write');
  }
}
