import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  deleteDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import {
  NavigationMenuItem,
  HeroSectionRecord,
  HeroCtaButtonRecord,
  WebsiteIdentityRecord,
  ImpactThematicBundle,
  ThematicAreaRecord,
  StoryRecord,
  FeaturedStoriesBundle,
  CommunityVoiceRecord,
  CommunityVoicesBundle,
  IdentityDisplayMode,
  StrategicPillarRecord,
  ImpactProjectsBundle,
  FooterManagementBundle,
  VolunteerRecord,
  VolunteerStatRecord,
  InternationalVolunteersBundle,
  TeamMemberRecord,
  OurTeamSettingsRecord,
  OurTeamBundle,
} from '../types/cms';
import {
  PartnersCmsBundle,
  PoliciesCmsBundle,
  InstitutionalWorkCmsBundle,
  ProgramsCmsBundle,
  SiteContentAggregateBundle,
} from '../types/siteContent';

const app = initializeApp(firebaseConfig);

function createFirestoreInstance() {
  try {
    if (typeof window !== 'undefined') {
      return initializeFirestore(
        app,
        {
          experimentalForceLongPolling: true,
        },
        firebaseConfig.firestoreDatabaseId
      );
    }
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreInstance();
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate connection on boot per Firebase integration guidelines
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'site_config', 'navigation'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

function sanitizeMenuForFirestore(item: NavigationMenuItem, authorUid: string) {
  return {
    id: String(item.id).slice(0, 128),
    title: String(item.title).trim().slice(0, 80) || 'Menu',
    parent_id: item.parent_id ? String(item.parent_id).slice(0, 128) : null,
    destination_type: item.destination_type,
    page_id:
      item.destination_type === 'internal_page' && item.page_id
        ? String(item.page_id).slice(0, 160)
        : null,
    custom_url:
      item.destination_type === 'custom_url' && item.custom_url
        ? String(item.custom_url).slice(0, 500)
        : null,
    open_in_new_tab: Boolean(item.open_in_new_tab),
    menu_order: Math.max(0, Math.min(1000, Math.round(Number(item.menu_order) || 0))),
    font_family: item.font_family || 'plus-jakarta',
    font_size: item.font_size || '14px',
    font_weight: item.font_weight || 'bold',
    is_active: Boolean(item.is_active),
    visibility: 'public' as const,
    authorUid: String(authorUid).slice(0, 128),
  };
}

export async function fetchNavigationMenusFromFirestore(): Promise<NavigationMenuItem[] | null> {
  const indexPath = 'site_config/navigation';
  try {
    const indexSnap = await getDoc(doc(db, 'site_config', 'navigation'));
    if (!indexSnap.exists()) {
      return null;
    }
    const indexData = indexSnap.data();
    const menuIds: string[] = Array.isArray(indexData?.menuIds)
      ? indexData.menuIds.slice(0, 60)
      : [];
    if (menuIds.length === 0) {
      return [];
    }

    const docs = await Promise.all(
      menuIds.map(async (menuId) => {
        const itemPath = `navigation_menus/${menuId}`;
        try {
          const snap = await getDoc(doc(db, 'navigation_menus', menuId));
          if (!snap.exists()) return null;
          const d = snap.data();
          const item: NavigationMenuItem = {
            id: d.id,
            title: d.title,
            parent_id: d.parent_id ?? null,
            destination_type: d.destination_type,
            page_id: d.page_id ?? null,
            custom_url: d.custom_url ?? null,
            open_in_new_tab: Boolean(d.open_in_new_tab),
            menu_order: Number(d.menu_order) || 0,
            font_family: d.font_family || 'plus-jakarta',
            font_size: d.font_size || '14px',
            font_weight: d.font_weight || 'bold',
            is_active: Boolean(d.is_active),
          };
          return item;
        } catch (err) {
          if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
            handleFirestoreError(err, OperationType.GET, itemPath);
          }
          return null;
        }
      })
    );

    return docs.filter((item): item is NavigationMenuItem => item !== null);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.GET, indexPath);
    }
    return null;
  }
}

export async function syncNavigationMenusToFirestore(
  items: NavigationMenuItem[],
  deletedIds: string[] = []
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const authorUid = currentUser.uid;
  const boundedItems = items.slice(0, 60);
  const parents = boundedItems.filter((i) => i.parent_id === null);
  const children = boundedItems.filter((i) => i.parent_id !== null);

  // Write parents first so parent_id exists() rule passes on children
  for (const item of [...parents, ...children]) {
    const itemPath = `navigation_menus/${item.id}`;
    const existingSnap = await getDoc(doc(db, 'navigation_menus', item.id));
    const sanitized = sanitizeMenuForFirestore(item, authorUid);

    try {
      if (existingSnap.exists()) {
        const existingData = existingSnap.data();
        await setDoc(doc(db, 'navigation_menus', item.id), {
          ...sanitized,
          createdAt: existingData.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'navigation_menus', item.id), {
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(
          error,
          existingSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
          itemPath
        );
      }
      throw error;
    }
  }

  // Remove deleted items
  for (const delId of deletedIds) {
    const delPath = `navigation_menus/${delId}`;
    try {
      await deleteDoc(doc(db, 'navigation_menus', delId));
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(error, OperationType.DELETE, delPath);
      }
    }
  }

  // Update index manifest
  const indexPath = 'site_config/navigation';
  try {
    const indexRef = doc(db, 'site_config', 'navigation');
    const existingIndex = await getDoc(indexRef);
    const menuIds = boundedItems.map((i) => i.id);
    const batch = writeBatch(db);
    if (existingIndex.exists()) {
      const existingData = existingIndex.data();
      batch.set(indexRef, {
        id: 'navigation',
        menuIds,
        visibility: 'public',
        authorUid,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(indexRef, {
        id: 'navigation',
        menuIds,
        visibility: 'public',
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.WRITE, indexPath);
    }
    throw error;
  }
}

function sanitizeHeroCtaForFirestore(btn: HeroCtaButtonRecord, heroId: string, idx: number) {
  const destType = btn.destination_type === 'custom_url' ? 'custom_url' : 'internal_page';
  return {
    id: String(btn.id || `cta-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128),
    hero_id: String(heroId).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128),
    button_text: String(btn.button_text || 'Learn More').trim().slice(0, 60) || 'Learn More',
    destination_type: destType,
    page_id:
      destType === 'internal_page' && btn.page_id
        ? String(btn.page_id).slice(0, 160)
        : destType === 'internal_page'
          ? 'home'
          : null,
    custom_url:
      destType === 'custom_url' && btn.custom_url
        ? String(btn.custom_url).trim().slice(0, 500)
        : null,
    open_in_new_tab: destType === 'custom_url' ? Boolean(btn.open_in_new_tab) : false,
    display_order: Math.max(0, Math.min(20, Math.round(Number(btn.display_order) || idx + 1))),
    is_active: Boolean(btn.is_active),
  };
}

function sanitizeHeroForFirestore(item: HeroSectionRecord, authorUid: string) {
  const cleanId = String(item.id).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const focalRaw = String(item.image_focal_position || 'center').trim();
  const validFocal =
    /^(top-left|top-center|top-right|center-left|center|center-right|bottom-left|bottom-center|bottom-right|custom:[0-9]{1,3},[0-9]{1,3})$/.test(
      focalRaw
    )
      ? focalRaw
      : 'center';

  return {
    id: cleanId,
    slide_number: String(item.slide_number || '01').slice(0, 10),
    title: String(item.title || 'Hero Headline').trim().slice(0, 180) || 'Hero Headline',
    description:
      String(item.description || 'Supporting description.').trim().slice(0, 600) ||
      'Supporting description.',
    image_url: String(item.image_url || '/uploads/hero.webp').trim().slice(0, 1000),
    image_alt: String(item.image_alt || item.title || 'WIJNA Hero').trim().slice(0, 240) || 'WIJNA Hero',
    image_original_name:
      String(item.image_original_name || 'hero-image.webp').trim().slice(0, 240) || 'hero-image.webp',
    image_size_original: Math.max(0, Math.min(50000000, Math.round(Number(item.image_size_original) || 0))),
    image_size_optimized: Math.max(0, Math.min(50000000, Math.round(Number(item.image_size_optimized) || 0))),
    image_width: Math.max(0, Math.min(10000, Math.round(Number(item.image_width) || 0))),
    image_height: Math.max(0, Math.min(10000, Math.round(Number(item.image_height) || 0))),
    image_focal_position: validFocal,
    display_order: Math.max(0, Math.min(100, Math.round(Number(item.display_order) || 1))),
    is_active: Boolean(item.is_active),
    cta_buttons: (item.cta_buttons || [])
      .slice(0, 4)
      .map((btn, idx) => sanitizeHeroCtaForFirestore(btn, cleanId, idx)),
    visibility: 'public' as const,
    authorUid: String(authorUid).slice(0, 128),
  };
}

export async function syncHeroSectionsToFirestore(
  items: HeroSectionRecord[],
  deletedIds: string[] = []
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const authorUid = currentUser.uid;
  const boundedItems = items.slice(0, 30);

  for (const item of boundedItems) {
    const cleanId = String(item.id).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    const itemPath = `hero_sections/${cleanId}`;
    const existingSnap = await getDoc(doc(db, 'hero_sections', cleanId));
    const sanitized = sanitizeHeroForFirestore(item, authorUid);

    try {
      if (existingSnap.exists()) {
        const existingData = existingSnap.data();
        await setDoc(doc(db, 'hero_sections', cleanId), {
          ...sanitized,
          createdAt: existingData.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'hero_sections', cleanId), {
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(
          error,
          existingSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
          itemPath
        );
      }
      throw error;
    }
  }

  for (const delId of deletedIds) {
    const cleanDelId = String(delId).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    const delPath = `hero_sections/${cleanDelId}`;
    try {
      await deleteDoc(doc(db, 'hero_sections', cleanDelId));
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(error, OperationType.DELETE, delPath);
      }
    }
  }

  const indexPath = 'site_config/hero_index';
  try {
    const indexRef = doc(db, 'site_config', 'hero_index');
    const existingIndex = await getDoc(indexRef);
    const menuIds = boundedItems.map((i) =>
      String(i.id).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128)
    );
    const batch = writeBatch(db);
    if (existingIndex.exists()) {
      const existingData = existingIndex.data();
      batch.set(indexRef, {
        id: 'hero_index',
        menuIds,
        visibility: 'public',
        authorUid,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(indexRef, {
        id: 'hero_index',
        menuIds,
        visibility: 'public',
        authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.WRITE, indexPath);
    }
    throw error;
  }
}

function sanitizeWebsiteIdentityForFirestore(item: WebsiteIdentityRecord, authorUid: string) {
  const logoUrl = String(item.logo_url || '').trim().slice(0, 1000);
  const faviconUrl =
    String(item.favicon_url || '/branding/wijna-favicon.svg').trim().slice(0, 1000) ||
    '/branding/wijna-favicon.svg';

  return {
    id: 'global' as const,
    site_name:
      String(item.site_name || 'WIJNA — Wahana Wijnamurti Indonesia').trim().slice(0, 140) ||
      'WIJNA — Wahana Wijnamurti Indonesia',
    logo_url: logoUrl,
    logo_original_name: logoUrl ? String(item.logo_original_name || '').trim().slice(0, 240) : '',
    logo_file_size: logoUrl
      ? Math.max(0, Math.min(20000000, Math.round(Number(item.logo_file_size) || 0)))
      : 0,
    logo_original_size: logoUrl
      ? Math.max(0, Math.min(20000000, Math.round(Number(item.logo_original_size) || 0)))
      : 0,
    logo_width: logoUrl
      ? Math.max(0, Math.min(10000, Math.round(Number(item.logo_width) || 0)))
      : 0,
    logo_height: logoUrl
      ? Math.max(0, Math.min(10000, Math.round(Number(item.logo_height) || 0)))
      : 0,
    logo_mime_type: logoUrl ? String(item.logo_mime_type || '').trim().slice(0, 80) : '',
    favicon_url: faviconUrl,
    favicon_16_url:
      String(item.favicon_16_url || faviconUrl).trim().slice(0, 1000) || faviconUrl,
    favicon_32_url:
      String(item.favicon_32_url || faviconUrl).trim().slice(0, 1000) || faviconUrl,
    apple_touch_icon_url:
      String(item.apple_touch_icon_url || faviconUrl).trim().slice(0, 1000) || faviconUrl,
    shortcut_icon_192_url:
      String(item.shortcut_icon_192_url || faviconUrl).trim().slice(0, 1000) || faviconUrl,
    favicon_original_name:
      String(item.favicon_original_name || 'wijna-favicon.svg').trim().slice(0, 240) ||
      'wijna-favicon.svg',
    favicon_file_size: Math.max(
      0,
      Math.min(10000000, Math.round(Number(item.favicon_file_size) || 0))
    ),
    favicon_original_size: Math.max(
      0,
      Math.min(10000000, Math.round(Number(item.favicon_original_size) || 0))
    ),
    favicon_mime_type:
      String(item.favicon_mime_type || 'image/svg+xml').trim().slice(0, 80) || 'image/svg+xml',
    visibility: 'public' as const,
    authorUid: String(authorUid).slice(0, 128),
  };
}

export async function fetchWebsiteIdentityFromFirestore(): Promise<WebsiteIdentityRecord | null> {
  const identityPath = 'website_identity/global';
  try {
    const snap = await getDoc(doc(db, 'website_identity', 'global'));
    if (!snap.exists()) {
      return null;
    }
    const d = snap.data();
    return {
      id: 'global',
      site_name: d.site_name || 'WIJNA — Wahana Wijnamurti Indonesia',
      logo_url: d.logo_url ?? '',
      logo_original_name: d.logo_original_name ?? '',
      logo_file_size: Number(d.logo_file_size) || 0,
      logo_original_size: Number(d.logo_original_size) || 0,
      logo_width: Number(d.logo_width) || 0,
      logo_height: Number(d.logo_height) || 0,
      logo_mime_type: d.logo_mime_type ?? '',
      favicon_url: d.favicon_url || '/branding/wijna-favicon.svg',
      favicon_16_url: d.favicon_16_url || d.favicon_url || '/branding/wijna-favicon.svg',
      favicon_32_url: d.favicon_32_url || d.favicon_url || '/branding/wijna-favicon.svg',
      apple_touch_icon_url: d.apple_touch_icon_url || d.favicon_url || '/branding/wijna-favicon.svg',
      shortcut_icon_192_url: d.shortcut_icon_192_url || d.favicon_url || '/branding/wijna-favicon.svg',
      favicon_original_name: d.favicon_original_name || 'wijna-favicon.svg',
      favicon_file_size: Number(d.favicon_file_size) || 0,
      favicon_original_size: Number(d.favicon_original_size) || 0,
      favicon_mime_type: d.favicon_mime_type || 'image/svg+xml',
      updated_at:
        d.updatedAt && typeof d.updatedAt.toDate === 'function'
          ? d.updatedAt.toDate().toISOString()
          : new Date().toISOString(),
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.GET, identityPath);
    }
    return null;
  }
}

export async function syncWebsiteIdentityToFirestore(
  identity: WebsiteIdentityRecord
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const identityPath = 'website_identity/global';
  const ref = doc(db, 'website_identity', 'global');
  const existingSnap = await getDoc(ref);
  const sanitized = sanitizeWebsiteIdentityForFirestore(identity, currentUser.uid);

  try {
    if (existingSnap.exists()) {
      const existingData = existingSnap.data();
      await setDoc(ref, {
        ...sanitized,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existingSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
        identityPath
      );
    }
    throw error;
  }
}

export function deriveInitialsFromName(rawName: string): string {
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

export function computeSafeDisplayName(voice: Partial<CommunityVoiceRecord>): {
  mode: IdentityDisplayMode;
  displayName: string;
} {
  const allowReal = Boolean(voice.allow_real_name);
  let mode: IdentityDisplayMode =
    voice.identity_display_mode === 'real_name' ||
    voice.identity_display_mode === 'pseudonym' ||
    voice.identity_display_mode === 'initials' ||
    voice.identity_display_mode === 'hidden'
      ? voice.identity_display_mode
      : allowReal
        ? 'real_name'
        : 'initials';

  if (!allowReal && mode === 'real_name') {
    mode = 'initials';
  }

  const personName = String(voice.person_name || '').trim();
  const explicitDisplay = String(voice.display_name || '').trim();

  if (mode === 'hidden') {
    return { mode, displayName: '' };
  }
  if (mode === 'initials') {
    const computed =
      explicitDisplay && explicitDisplay.toLowerCase() !== personName.toLowerCase()
        ? explicitDisplay
        : deriveInitialsFromName(personName);
    return { mode, displayName: computed.slice(0, 160) };
  }
  if (mode === 'pseudonym') {
    if (
      explicitDisplay &&
      (allowReal || explicitDisplay.toLowerCase() !== personName.toLowerCase())
    ) {
      return { mode, displayName: explicitDisplay.slice(0, 160) };
    }
    return {
      mode,
      displayName: `${deriveInitialsFromName(personName)} (Nama Samaran)`.slice(0, 160),
    };
  }

  // real_name (only reachable when allowReal === true)
  return {
    mode: 'real_name',
    displayName: (explicitDisplay || personName || 'Mitra Komunitas').slice(0, 160),
  };
}

function sanitizeCommunityVoiceForFirestore(voice: CommunityVoiceRecord, authorUid: string) {
  const cleanId = String(voice.id || 'voice-01')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 128);

  const focalRaw = String(voice.focal_position || 'center').trim();
  const validFocal =
    /^(top-left|top-center|top-right|center-left|center|center-right|bottom-left|bottom-center|bottom-right|custom:[0-9]{1,3},[0-9]{1,3})$/.test(
      focalRaw
    )
      ? focalRaw
      : 'center';

  const consentType =
    voice.consent_type === 'written' ||
    voice.consent_type === 'documented_verbal' ||
    voice.consent_type === 'digital_form' ||
    voice.consent_type === 'community_agreement'
      ? voice.consent_type
      : 'none';

  const consentDate = String(voice.consent_date || '').trim().slice(0, 20);
  const consentConfirmed =
    Boolean(voice.consent_confirmed) && consentDate.length >= 1 && consentType !== 'none';

  let statusVal: 'draft' | 'published' | 'archived' =
    voice.status === 'published' || voice.status === 'archived' ? voice.status : 'draft';
  if (statusVal === 'published' && !consentConfirmed) {
    statusVal = 'draft';
  }

  const visibilityVal =
    statusVal === 'published' && consentConfirmed ? ('public' as const) : ('admin' as const);

  const { mode, displayName } = computeSafeDisplayName(voice);
  const anonUrl =
    String(voice.anonymous_image_url || '/branding/community-anon-landscape.svg')
      .trim()
      .slice(0, 1000) || '/branding/community-anon-landscape.svg';

  const allowPhoto = Boolean(voice.allow_photo_display);
  const useAnon = !allowPhoto || Boolean(voice.use_anonymous_photo);
  const rawImgUrl = String(voice.image_url || anonUrl).trim().slice(0, 1000) || anonUrl;
  const safePublicImageUrl = useAnon ? anonUrl : rawImgUrl;

  const publicDoc = {
    id: cleanId,
    quote:
      String(voice.quote || 'Umpan balik komunitas WIJNA.').trim().slice(0, 1200) ||
      'Umpan balik komunitas WIJNA.',
    display_name: displayName,
    identity_display_mode: mode,
    role_description: String(voice.role_description || '').trim().slice(0, 180),
    location: String(voice.location || '').trim().slice(0, 140),
    project_name: String(voice.project_name || '').trim().slice(0, 180),
    image_url: safePublicImageUrl,
    anonymous_image_url: anonUrl,
    image_alt:
      String(voice.image_alt || 'Dokumentasi komunitas WIJNA').trim().slice(0, 240) ||
      'Dokumentasi komunitas WIJNA',
    image_original_name:
      String(voice.image_original_name || 'community-voice.webp').trim().slice(0, 240) ||
      'community-voice.webp',
    image_size_original: Math.max(
      0,
      Math.min(50000000, Math.round(Number(voice.image_size_original) || 0))
    ),
    image_size_optimized: Math.max(
      0,
      Math.min(50000000, Math.round(Number(voice.image_size_optimized) || 0))
    ),
    image_width: Math.max(0, Math.min(10000, Math.round(Number(voice.image_width) || 0))),
    image_height: Math.max(0, Math.min(10000, Math.round(Number(voice.image_height) || 0))),
    focal_position: validFocal,
    show_quote: voice.show_quote !== false,
    show_name: voice.show_name !== false,
    show_role: voice.show_role !== false,
    show_location: voice.show_location !== false,
    show_project: voice.show_project !== false,
    consent_confirmed: consentConfirmed,
    consent_date: consentDate,
    consent_type: consentType,
    allow_real_name: Boolean(voice.allow_real_name),
    allow_photo_display: allowPhoto,
    use_anonymous_photo: useAnon,
    status: statusVal,
    display_order: Math.max(0, Math.min(100, Math.round(Number(voice.display_order) || 1))),
    visibility: visibilityVal,
    authorUid: String(authorUid).slice(0, 128),
  };

  const consentDoc = {
    id: cleanId,
    person_name:
      String(voice.person_name || displayName || 'Pemberi Masukan Komunitas')
        .trim()
        .slice(0, 160) || 'Pemberi Masukan Komunitas',
    publication_permission: String(voice.publication_permission || '').trim().slice(0, 500),
    consent_confirmed: consentConfirmed,
    consent_date: consentDate,
    consent_type: consentType,
    authorUid: String(authorUid).slice(0, 128),
  };

  return { cleanId, publicDoc, consentDoc };
}

export async function syncCommunityVoiceToFirestore(voice: CommunityVoiceRecord): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const { cleanId, publicDoc, consentDoc } = sanitizeCommunityVoiceForFirestore(
    voice,
    currentUser.uid
  );
  const voicePath = `community_voices/${cleanId}`;
  const voiceRef = doc(db, 'community_voices', cleanId);
  const consentRef = doc(db, 'community_voices_consent', cleanId);

  const [existingVoice, existingConsent] = await Promise.all([
    getDoc(voiceRef),
    getDoc(consentRef),
  ]);

  const batch = writeBatch(db);
  if (existingVoice.exists()) {
    const existingData = existingVoice.data();
    batch.set(voiceRef, {
      ...publicDoc,
      createdAt: existingData.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(voiceRef, {
      ...publicDoc,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  if (existingConsent.exists()) {
    const existingConsentData = existingConsent.data();
    batch.set(consentRef, {
      ...consentDoc,
      createdAt: existingConsentData.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(consentRef, {
      ...consentDoc,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existingVoice.exists() ? OperationType.UPDATE : OperationType.CREATE,
        voicePath
      );
    }
    throw error;
  }
}

export async function deleteCommunityVoiceFromFirestore(voiceId: string): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const cleanId = String(voiceId).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const consentPath = `community_voices_consent/${cleanId}`;
  const voicePath = `community_voices/${cleanId}`;

  try {
    await deleteDoc(doc(db, 'community_voices_consent', cleanId));
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.DELETE, consentPath);
    }
  }

  try {
    await deleteDoc(doc(db, 'community_voices', cleanId));
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.DELETE, voicePath);
    }
  }
}

export async function syncCommunityVoicesBundleToFirestore(
  bundle: CommunityVoicesBundle
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const authorUid = currentUser.uid;
  const boundedVoices = (bundle.voices || []).slice(0, 60);

  for (const v of boundedVoices) {
    await syncCommunityVoiceToFirestore(v);
  }

  const configPath = 'community_voices_config/global';
  const configRef = doc(db, 'community_voices_config', 'global');
  const existingConfig = await getDoc(configRef);

  const configPayload = {
    id: 'global' as const,
    section_label:
      String(bundle.section?.section_label || 'COMMUNITY FEEDBACK & BENEFICIARY VOICES')
        .trim()
        .slice(0, 80) || 'COMMUNITY FEEDBACK & BENEFICIARY VOICES',
    section_title:
      String(bundle.section?.section_title || 'The Voices\nThat Shape Our Work')
        .trim()
        .slice(0, 180) || 'The Voices\nThat Shape Our Work',
    section_description:
      String(
        bundle.section?.section_description ||
          'Through our Community Feedback Mechanism (CFM), we listen to community voices and use their feedback to make our work more responsive and accountable.'
      )
        .trim()
        .slice(0, 600) ||
      'Through our Community Feedback Mechanism (CFM), we listen to community voices and use their feedback to make our work more responsive and accountable.',
    is_active: bundle.section?.is_active !== undefined ? Boolean(bundle.section.is_active) : true,
    voiceIds: boundedVoices.map((v) =>
      String(v.id).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128)
    ),
    visibility: 'public' as const,
    authorUid: String(authorUid).slice(0, 128),
  };

  try {
    if (existingConfig.exists()) {
      const existingData = existingConfig.data();
      await setDoc(configRef, {
        ...configPayload,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(configRef, {
        ...configPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existingConfig.exists() ? OperationType.UPDATE : OperationType.CREATE,
        configPath
      );
    }
    throw error;
  }
}


function sanitizeThematicAreaForFirestore(area: ThematicAreaRecord, authorUid: string) {
  const cleanId = String(area.id).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const focalRaw = String(area.focal_position || 'center').trim();
  const validFocal =
    /^(top-left|top-center|top-right|center-left|center|center-right|bottom-left|bottom-center|bottom-right|custom:[0-9]{1,3},[0-9]{1,3})$/.test(
      focalRaw
    )
      ? focalRaw
      : 'center';

  const destType =
    area.destination_type === 'custom_url' || area.destination_type === 'none'
      ? area.destination_type
      : 'internal_page';

  return {
    id: cleanId,
    area_number: String(area.area_number || '01').slice(0, 10),
    label: String(area.label || 'STRATEGIC FOCUS').trim().slice(0, 80) || 'STRATEGIC FOCUS',
    title: String(area.title || 'Thematic Area').trim().slice(0, 180) || 'Thematic Area',
    description:
      String(area.description || 'Strategic focus description.').trim().slice(0, 600) ||
      'Strategic focus description.',
    image_url: String(area.image_url || '/uploads/thematic.webp').trim().slice(0, 1000),
    image_alt:
      String(area.image_alt || area.title || 'WIJNA Thematic Area').trim().slice(0, 240) ||
      'WIJNA Thematic Area',
    image_original_name:
      String(area.image_original_name || 'thematic-image.webp').trim().slice(0, 240) ||
      'thematic-image.webp',
    image_size_original: Math.max(
      0,
      Math.min(50000000, Math.round(Number(area.image_size_original) || 0))
    ),
    image_size_optimized: Math.max(
      0,
      Math.min(50000000, Math.round(Number(area.image_size_optimized) || 0))
    ),
    image_width: Math.max(0, Math.min(10000, Math.round(Number(area.image_width) || 0))),
    image_height: Math.max(0, Math.min(10000, Math.round(Number(area.image_height) || 0))),
    focal_position: validFocal,
    destination_type: destType,
    page_id:
      destType === 'internal_page' && area.page_id
        ? String(area.page_id).slice(0, 160)
        : destType === 'internal_page'
          ? 'our-work'
          : null,
    custom_url:
      destType === 'custom_url' && area.custom_url
        ? String(area.custom_url).trim().slice(0, 500)
        : null,
    open_in_new_tab: destType === 'custom_url' ? Boolean(area.open_in_new_tab) : false,
    display_order: Math.max(0, Math.min(100, Math.round(Number(area.display_order) || 1))),
    is_active: Boolean(area.is_active),
    visibility: 'public' as const,
    authorUid: String(authorUid).slice(0, 128),
  };
}

export async function syncImpactThematicToFirestore(bundle: ImpactThematicBundle): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const authorUid = currentUser.uid;
  const areas = (bundle.thematic_areas || []).slice(0, 10);

  for (const area of areas) {
    const cleanId = String(area.id).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    const areaPath = `thematic_areas/${cleanId}`;
    const ref = doc(db, 'thematic_areas', cleanId);
    const existingSnap = await getDoc(ref);
    const sanitizedArea = sanitizeThematicAreaForFirestore(area, authorUid);

    try {
      if (existingSnap.exists()) {
        const existingData = existingSnap.data();
        await setDoc(ref, {
          ...sanitizedArea,
          createdAt: existingData.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...sanitizedArea,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(
          error,
          existingSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
          areaPath
        );
      }
      throw error;
    }
  }

  const configPath = 'impact_thematic/global';
  const configRef = doc(db, 'impact_thematic', 'global');
  const existingConfig = await getDoc(configRef);

  const sanitizedSdgs = (bundle.sdgs || []).slice(0, 17).map((sdg, idx) => ({
    id: String(sdg.id || `sdg-item-${sdg.sdg_number}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128),
    sdg_number: Math.max(1, Math.min(17, Math.round(Number(sdg.sdg_number) || 16))),
    display_order: Math.max(0, Math.min(50, Math.round(Number(sdg.display_order) || idx + 1))),
    is_active: Boolean(sdg.is_active),
  }));

  const sanitizedRelations = (bundle.sdg_relations || []).slice(0, 51).map((rel, idx) => ({
    id: String(rel.id || `rel-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128),
    thematic_area_id: String(rel.thematic_area_id || 'thematic-area-01')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 128),
    sdg_number: Math.max(1, Math.min(17, Math.round(Number(rel.sdg_number) || 16))),
    display_order: Math.max(0, Math.min(50, Math.round(Number(rel.display_order) || idx + 1))),
    is_active: Boolean(rel.is_active),
  }));

  const configPayload = {
    id: 'global' as const,
    section_title:
      String(bundle.section?.section_title || 'Working with Communities for Sustainable Change')
        .trim()
        .slice(0, 180) || 'Working with Communities for Sustainable Change',
    section_subtitle: String(bundle.section?.section_subtitle || '').trim().slice(0, 360),
    is_active: bundle.section?.is_active !== undefined ? Boolean(bundle.section.is_active) : true,
    areaIds: areas.map((a) => String(a.id).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128)),
    sdgs: sanitizedSdgs,
    sdg_relations: sanitizedRelations,
    visibility: 'public' as const,
    authorUid: String(authorUid).slice(0, 128),
  };

  try {
    if (existingConfig.exists()) {
      const existingData = existingConfig.data();
      await setDoc(configRef, {
        ...configPayload,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(configRef, {
        ...configPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existingConfig.exists() ? OperationType.UPDATE : OperationType.CREATE,
        configPath
      );
    }
    throw error;
  }
}

function sanitizeStoryForFirestore(story: StoryRecord, authorUid: string) {
  const cleanId = String(story.id || 'story-01')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 128);
  const cleanSlug =
    String(story.slug || story.title || 'story')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 180) || 'story';

  const focalRaw = String(story.focal_position || 'center').trim();
  const validFocal =
    /^(top-left|top-center|top-right|center-left|center|center-right|bottom-left|bottom-center|bottom-right|custom:[0-9]{1,3},[0-9]{1,3})$/.test(
      focalRaw
    )
      ? focalRaw
      : 'center';

  const statusVal =
    story.status === 'draft' || story.status === 'archived' ? story.status : 'published';
  const visibilityVal = statusVal === 'published' ? ('public' as const) : ('admin' as const);

  const cleanGallerySlides = Array.isArray(story.gallery_images)
    ? story.gallery_images
        .slice(0, 8)
        .filter((g) => g && typeof g === 'object' && String(g.image_url || '').trim())
        .map((g, idx) => ({
          id:
            String(g.id || `slide-${idx + 1}`)
              .replace(/[^a-zA-Z0-9_-]/g, '-')
              .slice(0, 128) || `slide-${idx + 1}`,
          image_url: String(g.image_url || '').trim().slice(0, 1000),
          image_alt: String(g.image_alt || story.title || 'Story gallery photo')
            .trim()
            .slice(0, 240),
          caption: String(g.caption || '').trim().slice(0, 600),
          credit:
            String(g.credit || 'Photo: WIJNA Field Archive')
              .trim()
              .slice(0, 160) || 'Photo: WIJNA Field Archive',
        }))
    : [];

  const cleanInlineImages = Array.isArray(story.inline_images)
    ? story.inline_images
        .slice(0, 6)
        .filter((img) => img && typeof img === 'object' && String(img.image_url || '').trim())
        .map((img, idx) => ({
          id:
            String(img.id || `inline-${idx + 1}`)
              .replace(/[^a-zA-Z0-9_-]/g, '-')
              .slice(0, 128) || `inline-${idx + 1}`,
          image_url: String(img.image_url || '').trim().slice(0, 1000),
          image_alt: String(img.image_alt || story.title || 'Story inline photo')
            .trim()
            .slice(0, 240),
          caption: String(img.caption || '').trim().slice(0, 800),
          credit:
            String(img.credit || 'WIJNA Field Archive')
              .trim()
              .slice(0, 160) || 'WIJNA Field Archive',
          after_paragraph: Math.max(
            1,
            Math.min(50, Math.round(Number(img.after_paragraph) || 1))
          ),
        }))
    : [];

  return {
    id: cleanId,
    title: String(story.title || 'Field Story').trim().slice(0, 220) || 'Field Story',
    slug: cleanSlug,
    category: String(story.category || 'Peacebuilding').trim().slice(0, 100) || 'Peacebuilding',
    theme: String(story.theme || '').trim().slice(0, 140),
    location: String(story.location || 'Indonesia').trim().slice(0, 140) || 'Indonesia',
    publication_date:
      String(story.publication_date || '2026-08-26').trim().slice(0, 20) || '2026-08-26',
    formatted_date:
      String(story.formatted_date || 'August 2026').trim().slice(0, 60) || 'August 2026',
    short_summary:
      String(story.short_summary || 'Community field story from WIJNA.').trim().slice(0, 1000) ||
      'Community field story from WIJNA.',
    full_content:
      String(story.full_content || story.short_summary || 'Community field story content.')
        .trim()
        .slice(0, 50000) || 'Community field story content.',
    author: String(story.author || 'WIJNA Editorial Desk').trim().slice(0, 160),
    author_role: String(story.author_role || 'Field Facilitator').trim().slice(0, 180),
    story_type: String(story.story_type || 'Field Story').trim().slice(0, 60) || 'Field Story',
    featured_image_url:
      String(story.featured_image_url || '/uploads/story.webp').trim().slice(0, 1000) ||
      '/uploads/story.webp',
    featured_image_caption: String(story.featured_image_caption || '').trim().slice(0, 600),
    featured_image_credit:
      String(story.featured_image_credit || 'Photo: WIJNA Field Archive').trim().slice(0, 160) ||
      'Photo: WIJNA Field Archive',
    image_alt:
      String(story.image_alt || story.title || 'WIJNA Featured Story').trim().slice(0, 240) ||
      'WIJNA Featured Story',
    image_original_name:
      String(story.image_original_name || 'story-image.webp').trim().slice(0, 240) ||
      'story-image.webp',
    image_size_original: Math.max(
      0,
      Math.min(50000000, Math.round(Number(story.image_size_original) || 0))
    ),
    image_size_optimized: Math.max(
      0,
      Math.min(50000000, Math.round(Number(story.image_size_optimized) || 0))
    ),
    image_width: Math.max(0, Math.min(10000, Math.round(Number(story.image_width) || 0))),
    image_height: Math.max(0, Math.min(10000, Math.round(Number(story.image_height) || 0))),
    focal_position: validFocal,
    gallery_images: cleanGallerySlides,
    inline_images: cleanInlineImages,
    status: statusVal,
    visibility: visibilityVal,
    authorUid: String(authorUid).slice(0, 128),
  };
}

export async function syncStoryToFirestore(story: StoryRecord): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const cleanId = String(story.id || 'story-01')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 128);
  const storyPath = `stories/${cleanId}`;
  const ref = doc(db, 'stories', cleanId);
  const existingSnap = await getDoc(ref);
  const sanitized = sanitizeStoryForFirestore(story, currentUser.uid);

  try {
    if (existingSnap.exists()) {
      const existingData = existingSnap.data();
      await setDoc(ref, {
        ...sanitized,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existingSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
        storyPath
      );
    }
    throw error;
  }
}

export async function deleteStoryFromFirestore(storyId: string): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const cleanId = String(storyId).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const delPath = `stories/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'stories', cleanId));
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.DELETE, delPath);
    }
  }
}

export async function syncFeaturedStoriesBundleToFirestore(
  bundle: FeaturedStoriesBundle
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const authorUid = currentUser.uid;
  const boundedStories = (bundle.stories || []).slice(0, 100);

  for (const st of boundedStories) {
    await syncStoryToFirestore(st);
  }

  const configPath = 'featured_stories_config/global';
  const configRef = doc(db, 'featured_stories_config', 'global');
  const existingConfig = await getDoc(configRef);

  const destType =
    bundle.section?.destination_type === 'custom_url' ? 'custom_url' : 'internal_page';

  const sanitizedFeaturedList = (bundle.featured_stories || []).slice(0, 20).map((item, idx) => ({
    id: String(item.id || `featured-item-${idx + 1}`)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 128),
    story_id: String(item.story_id || 'story-01')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 128),
    display_order: Math.max(0, Math.min(100, Math.round(Number(item.display_order) || idx + 1))),
    is_active: Boolean(item.is_active),
  }));

  const configPayload = {
    id: 'global' as const,
    section_label:
      String(bundle.section?.section_label || 'Voices & Dispatches').trim().slice(0, 80) ||
      'Voices & Dispatches',
    section_title:
      String(bundle.section?.section_title || 'Stories of peace and resilience.')
        .trim()
        .slice(0, 180) || 'Stories of peace and resilience.',
    section_description:
      String(
        bundle.section?.section_description ||
          'Listen to inspiring dispatches from the changemakers and grassroots communities we walk alongside across Indonesia.'
      )
        .trim()
        .slice(0, 600) ||
      'Listen to inspiring dispatches from the changemakers and grassroots communities we walk alongside across Indonesia.',
    cta_text:
      String(bundle.section?.cta_text || 'See all stories').trim().slice(0, 80) ||
      'See all stories',
    destination_type: destType,
    page_id:
      destType === 'internal_page'
        ? String(bundle.section?.page_id || 'stories').trim().slice(0, 160) || 'stories'
        : null,
    custom_url:
      destType === 'custom_url' && bundle.section?.custom_url
        ? String(bundle.section.custom_url).trim().slice(0, 500)
        : null,
    open_in_new_tab: destType === 'custom_url' ? Boolean(bundle.section?.open_in_new_tab) : false,
    cta_is_active:
      bundle.section?.cta_is_active !== undefined ? Boolean(bundle.section.cta_is_active) : true,
    is_active: bundle.section?.is_active !== undefined ? Boolean(bundle.section.is_active) : true,
    featured_stories: sanitizedFeaturedList,
    storyIds: boundedStories.map((s) =>
      String(s.id).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128)
    ),
    visibility: 'public' as const,
    authorUid: String(authorUid).slice(0, 128),
  };

  try {
    if (existingConfig.exists()) {
      const existingData = existingConfig.data();
      await setDoc(configRef, {
        ...configPayload,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(configRef, {
        ...configPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existingConfig.exists() ? OperationType.UPDATE : OperationType.CREATE,
        configPath
      );
    }
    throw error;
  }
}

const FOCAL_POS_REGEX =
  /^(top-left|top-center|top-right|center-left|center|center-right|bottom-left|bottom-center|bottom-right|custom:[0-9]{1,3},[0-9]{1,3})$/;

function sanitizeStrategicPillarForFirestore(pillar: StrategicPillarRecord, authorUid: string) {
  const cleanId =
    String(pillar.id || 'pillar-sp-01')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 128) || 'pillar-sp-01';
  const isActive = Boolean(pillar.is_active);
  const rawFocal = String(pillar.focal_position || 'center-right')
    .trim()
    .slice(0, 40);
  const validFocal = FOCAL_POS_REGEX.test(rawFocal) ? rawFocal : 'center-right';
  const desktopImg =
    String(pillar.image_url || '/branding/pillars/pillar-local-action.webp')
      .trim()
      .slice(0, 1000) || '/branding/pillars/pillar-local-action.webp';
  const mobileImg =
    String(pillar.mobile_image_url || desktopImg)
      .trim()
      .slice(0, 1000) || desktopImg;

  return {
    cleanId,
    docPayload: {
      id: cleanId,
      display_number:
        String(pillar.display_number || '01')
          .trim()
          .slice(0, 12) || '01',
      title:
        String(pillar.title || 'STRATEGIC PILLAR')
          .trim()
          .slice(0, 120) || 'STRATEGIC PILLAR',
      description:
        String(pillar.description || 'Strengthening capacity, learning, and accountability.')
          .trim()
          .slice(0, 320) || 'Strengthening capacity, learning, and accountability.',
      image_url: desktopImg,
      mobile_image_url: mobileImg,
      image_alt:
        String(pillar.image_alt || pillar.title || 'WIJNA Strategic Pillar')
          .trim()
          .slice(0, 240) || 'WIJNA Strategic Pillar',
      focal_position: validFocal,
      image_original_name:
        String(pillar.image_original_name || 'pillar-background.webp')
          .trim()
          .slice(0, 240) || 'pillar-background.webp',
      image_size_original: Math.max(
        0,
        Math.min(50000000, Math.round(Number(pillar.image_size_original) || 0))
      ),
      image_size_optimized: Math.max(
        0,
        Math.min(50000000, Math.round(Number(pillar.image_size_optimized) || 0))
      ),
      image_width: Math.max(0, Math.min(10000, Math.round(Number(pillar.image_width) || 1376))),
      image_height: Math.max(0, Math.min(10000, Math.round(Number(pillar.image_height) || 768))),
      display_order: Math.max(0, Math.min(100, Math.round(Number(pillar.display_order) || 1))),
      is_active: isActive,
      visibility: (isActive ? 'public' : 'admin') as 'public' | 'admin',
      authorUid: String(authorUid).slice(0, 128),
    },
  };
}

export async function syncStrategicPillarToFirestore(
  pillar: StrategicPillarRecord
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const { cleanId, docPayload } = sanitizeStrategicPillarForFirestore(pillar, currentUser.uid);
  const docPath = `strategic_pillars/${cleanId}`;
  const docRef = doc(db, 'strategic_pillars', cleanId);
  const existing = await getDoc(docRef);

  try {
    if (existing.exists()) {
      const existingData = existing.data();
      await setDoc(docRef, {
        ...docPayload,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        ...docPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existing.exists() ? OperationType.UPDATE : OperationType.CREATE,
        docPath
      );
    }
    throw error;
  }
}

export async function deleteStrategicPillarFromFirestore(pillarId: string): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const cleanId = String(pillarId).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const docPath = `strategic_pillars/${cleanId}`;

  try {
    await deleteDoc(doc(db, 'strategic_pillars', cleanId));
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }
}

export async function syncImpactProjectsBundleToFirestore(
  bundle: ImpactProjectsBundle
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const authorUid = currentUser.uid;
  const boundedPillars = (bundle.strategic_pillars || []).slice(0, 30);

  for (const pillar of boundedPillars) {
    await syncStrategicPillarToFirestore(pillar);
  }

  const sec = bundle.section;
  const rawFocal = String(sec?.background_focal_position || 'center')
    .trim()
    .slice(0, 40);
  const validFocal = FOCAL_POS_REGEX.test(rawFocal) ? rawFocal : 'center';

  const allowedDestinations = [
    'projects_all',
    'impact_page',
    'project_category',
    'project_detail',
    'internal_page',
    'custom_url',
  ] as const;
  const destType = allowedDestinations.includes(sec?.cta_destination_type as any)
    ? sec.cta_destination_type
    : 'projects_all';

  const ctaTarget = sec?.cta_target === '_blank' ? '_blank' : '_self';
  const desktopBgUrl =
    String(sec?.background_image_url || '/branding/pillars/pillar-local-action.webp')
      .trim()
      .slice(0, 1000) || '/branding/pillars/pillar-local-action.webp';
  const mobileBgUrl =
    String(sec?.background_mobile_image_url || desktopBgUrl)
      .trim()
      .slice(0, 1000) || desktopBgUrl;

  const configPath = 'impact_projects_config/global';
  const configRef = doc(db, 'impact_projects_config', 'global');
  const existingConfig = await getDoc(configRef);

  const configPayload = {
    id: 'global' as const,
    section_label:
      String(sec?.section_label || 'OUR WORK IN ACTION')
        .trim()
        .slice(0, 80) || 'OUR WORK IN ACTION',
    title:
      String(sec?.title || 'See the work. Explore the results.')
        .trim()
        .slice(0, 180) || 'See the work. Explore the results.',
    description:
      String(
        sec?.description ||
          'WIJNA works alongside communities and partners to strengthen locally led initiatives, project quality, learning, and long-term impact.'
      )
        .trim()
        .slice(0, 600) ||
      'WIJNA works alongside communities and partners to strengthen locally led initiatives, project quality, learning, and long-term impact.',
    background_image_url: desktopBgUrl,
    background_mobile_image_url: mobileBgUrl,
    background_image_alt:
      String(sec?.background_image_alt || 'WIJNA community field accompaniment')
        .trim()
        .slice(0, 240) || 'WIJNA community field accompaniment',
    background_focal_position: validFocal,
    image_original_name:
      String(sec?.image_original_name || 'impact-background.webp')
        .trim()
        .slice(0, 240) || 'impact-background.webp',
    image_size_original: Math.max(0, Math.min(50000000, Math.round(Number(sec?.image_size_original) || 0))),
    image_size_optimized: Math.max(0, Math.min(50000000, Math.round(Number(sec?.image_size_optimized) || 0))),
    image_width: Math.max(0, Math.min(10000, Math.round(Number(sec?.image_width) || 1920))),
    image_height: Math.max(0, Math.min(10000, Math.round(Number(sec?.image_height) || 1200))),
    cta_text:
      String(sec?.cta_text || 'EXPLORE IMPACT & ONGOING PROJECTS')
        .trim()
        .slice(0, 100) || 'EXPLORE IMPACT & ONGOING PROJECTS',
    cta_destination_type: destType,
    cta_page_id:
      sec?.cta_page_id && String(sec.cta_page_id).trim()
        ? String(sec.cta_page_id).trim().slice(0, 160)
        : null,
    cta_project_category:
      sec?.cta_project_category && String(sec.cta_project_category).trim()
        ? String(sec.cta_project_category).trim().slice(0, 80)
        : null,
    cta_project_id:
      sec?.cta_project_id && String(sec.cta_project_id).trim()
        ? String(sec.cta_project_id).trim().slice(0, 128)
        : null,
    cta_url:
      sec?.cta_url && String(sec.cta_url).trim()
        ? String(sec.cta_url).trim().slice(0, 500)
        : null,
    cta_target: ctaTarget,
    is_active: sec?.is_active !== undefined ? Boolean(sec.is_active) : true,
    pillarIds: boundedPillars.map((p) =>
      String(p.id).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128)
    ),
    visibility: 'public' as const,
    authorUid: String(authorUid).slice(0, 128),
  };

  try {
    if (existingConfig.exists()) {
      const existingData = existingConfig.data();
      await setDoc(configRef, {
        ...configPayload,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(configRef, {
        ...configPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existingConfig.exists() ? OperationType.UPDATE : OperationType.CREATE,
        configPath
      );
    }
    throw error;
  }
}

export async function syncFooterBundleToFirestore(
  bundle: FooterManagementBundle,
  deletedMenuIds: string[] = [],
  deletedLocationIds: string[] = []
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const authorUid = String(currentUser.uid).slice(0, 128);
  const boundedMenus = (bundle.explore_menus || []).slice(0, 30);
  const boundedContacts = (bundle.contacts || []).slice(0, 10);
  const boundedLocations = (bundle.locations || []).slice(0, 40);

  // 1. Delete any removed Explore Menu documents
  for (const rawId of deletedMenuIds) {
    const cleanId = String(rawId || '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    if (!cleanId) continue;
    const menuPath = `footer_explore_menus/${cleanId}`;
    try {
      await deleteDoc(doc(db, 'footer_explore_menus', cleanId));
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(error, OperationType.DELETE, menuPath);
      }
    }
  }

  // 2. Delete any removed Organization Location documents
  for (const rawId of deletedLocationIds) {
    const cleanId = String(rawId || '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    if (!cleanId) continue;
    const locPath = `organization_locations/${cleanId}`;
    try {
      await deleteDoc(doc(db, 'organization_locations', cleanId));
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(error, OperationType.DELETE, locPath);
      }
    }
  }

  // 3. Upsert Explore Menus
  const syncedMenuIds: string[] = [];
  for (let idx = 0; idx < boundedMenus.length; idx++) {
    const m = boundedMenus[idx];
    const cleanId =
      String(m.id || `footer-menu-${idx + 1}`)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 128) || `footer-menu-${idx + 1}`;
    syncedMenuIds.push(cleanId);

    const destType = (['internal_page', 'page_section', 'custom_url'] as const).includes(
      m.destination_type as any
    )
      ? m.destination_type
      : 'internal_page';
    const isActive = Boolean(m.is_active);
    const menuPath = `footer_explore_menus/${cleanId}`;
    const menuRef = doc(db, 'footer_explore_menus', cleanId);
    const existing = await getDoc(menuRef);

    const payload = {
      id: cleanId,
      label: String(m.label || 'Explore Link').trim().slice(0, 100) || 'Explore Link',
      destination_type: destType,
      page_id:
        m.page_id && String(m.page_id).trim() ? String(m.page_id).trim().slice(0, 160) : null,
      section_anchor:
        m.section_anchor && String(m.section_anchor).trim()
          ? String(m.section_anchor).trim().slice(0, 120)
          : null,
      url: m.url && String(m.url).trim() ? String(m.url).trim().slice(0, 500) : null,
      open_in_new_tab: Boolean(m.open_in_new_tab),
      display_order: Math.max(0, Math.min(100, Math.round(Number(m.display_order) || idx + 1))),
      is_active: isActive,
      visibility: (isActive ? 'public' : 'admin') as 'public' | 'admin',
      authorUid,
    };

    try {
      if (existing.exists()) {
        await setDoc(menuRef, {
          ...payload,
          createdAt: existing.data().createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(menuRef, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(
          error,
          existing.exists() ? OperationType.UPDATE : OperationType.CREATE,
          menuPath
        );
      }
      throw error;
    }
  }

  // 4. Upsert Footer Contacts
  const syncedContactIds: string[] = [];
  for (let idx = 0; idx < boundedContacts.length; idx++) {
    const c = boundedContacts[idx];
    const contactType = c.contact_type === 'safeguarding' ? 'safeguarding' : 'office';
    const cleanId =
      String(c.id || `contact-${contactType}`)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 128) || `contact-${contactType}`;
    syncedContactIds.push(cleanId);

    const isActive = Boolean(c.is_active);
    const scope = c.display_scope === 'all_pages' ? 'all_pages' : 'footer_only';
    const contactPath = `footer_contacts/${cleanId}`;
    const contactRef = doc(db, 'footer_contacts', cleanId);
    const existing = await getDoc(contactRef);

    const payload = {
      id: cleanId,
      contact_type: contactType,
      title: String(c.title || 'WIJNA OFFICE').trim().slice(0, 100) || 'WIJNA OFFICE',
      phone: String(c.phone || '+62-21-3192-4890').trim().slice(0, 60) || '+62-21-3192-4890',
      email: String(c.email || 'office@wijna.org').trim().slice(0, 160) || 'office@wijna.org',
      display_scope: scope,
      is_active: isActive,
      visibility: (isActive ? 'public' : 'admin') as 'public' | 'admin',
      authorUid,
    };

    try {
      if (existing.exists()) {
        await setDoc(contactRef, {
          ...payload,
          createdAt: existing.data().createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(contactRef, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(
          error,
          existing.exists() ? OperationType.UPDATE : OperationType.CREATE,
          contactPath
        );
      }
      throw error;
    }
  }

  // 5. Upsert Organization Locations
  const syncedLocationIds: string[] = [];
  for (let idx = 0; idx < boundedLocations.length; idx++) {
    const loc = boundedLocations[idx];
    const cleanId =
      String(loc.id || `loc-${idx + 1}`)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 128) || `loc-${idx + 1}`;
    syncedLocationIds.push(cleanId);

    const isActive = Boolean(loc.is_active);
    const locPath = `organization_locations/${cleanId}`;
    const locRef = doc(db, 'organization_locations', cleanId);
    const existing = await getDoc(locRef);

    const payload = {
      id: cleanId,
      location_name: String(loc.location_name || 'Jakarta').trim().slice(0, 100) || 'Jakarta',
      region: String(loc.region || '').trim().slice(0, 100),
      display_order: Math.max(0, Math.min(100, Math.round(Number(loc.display_order) || idx + 1))),
      is_active: isActive,
      visibility: (isActive ? 'public' : 'admin') as 'public' | 'admin',
      authorUid,
    };

    try {
      if (existing.exists()) {
        await setDoc(locRef, {
          ...payload,
          createdAt: existing.data().createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(locRef, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(
          error,
          existing.exists() ? OperationType.UPDATE : OperationType.CREATE,
          locPath
        );
      }
      throw error;
    }
  }

  // 6. Upsert Singleton /footer_settings/global
  const s = bundle.settings;
  const ctaDest = (
    ['internal_page', 'contact_page', 'partnership_form', 'custom_url'] as const
  ).includes(s?.cta_destination_type as any)
    ? s.cta_destination_type
    : 'partnership_form';

  const settingsPath = 'footer_settings/global';
  const settingsRef = doc(db, 'footer_settings', 'global');
  const existingSettings = await getDoc(settingsRef);

  const settingsPayload = {
    id: 'global' as const,
    organization_name:
      String(s?.organization_name || 'Wahana Wijnamurti Indonesia')
        .trim()
        .slice(0, 160) || 'Wahana Wijnamurti Indonesia',
    organization_description:
      String(
        s?.organization_description ||
          'An independent Indonesian grassroots NGO walking alongside communities to nurture localized peacebuilding, climate resilience, youth solidarity, and sustainable community transformation.'
      )
        .trim()
        .slice(0, 800) ||
      'An independent Indonesian grassroots NGO walking alongside communities to nurture localized peacebuilding, climate resilience, youth solidarity, and sustainable community transformation.',
    logo_url: String(s?.logo_url || '').trim().slice(0, 1000),
    use_global_logo: s?.use_global_logo !== undefined ? Boolean(s.use_global_logo) : true,
    logo_alt:
      String(s?.logo_alt || 'Wahana Wijnamurti Indonesia (WIJNA)')
        .trim()
        .slice(0, 200) || 'Wahana Wijnamurti Indonesia (WIJNA)',
    logo_original_name: String(s?.logo_original_name || 'wijna-logo.svg').trim().slice(0, 240),
    logo_file_size: Math.max(0, Math.min(20000000, Math.round(Number(s?.logo_file_size) || 0))),
    logo_original_size: Math.max(
      0,
      Math.min(20000000, Math.round(Number(s?.logo_original_size) || 0))
    ),
    logo_width: Math.max(0, Math.min(5000, Math.round(Number(s?.logo_width) || 220))),
    logo_height: Math.max(0, Math.min(5000, Math.round(Number(s?.logo_height) || 56))),
    cta_text: String(s?.cta_text || 'Partner With Us').trim().slice(0, 100) || 'Partner With Us',
    cta_destination_type: ctaDest,
    cta_page_id:
      s?.cta_page_id && String(s.cta_page_id).trim()
        ? String(s.cta_page_id).trim().slice(0, 160)
        : null,
    cta_url:
      s?.cta_url && String(s.cta_url).trim() ? String(s.cta_url).trim().slice(0, 500) : null,
    cta_open_in_new_tab: Boolean(s?.cta_open_in_new_tab),
    cta_is_active: s?.cta_is_active !== undefined ? Boolean(s.cta_is_active) : true,
    legal_information:
      String(
        s?.legal_information ||
          '© 2026 Wahana Wijnamurti Indonesia. All rights reserved. Registered Yayasan in the Republic of Indonesia.'
      )
        .trim()
        .slice(0, 600) ||
      '© 2026 Wahana Wijnamurti Indonesia. All rights reserved.',
    show_admin_link: s?.show_admin_link !== undefined ? Boolean(s.show_admin_link) : true,
    admin_link_label:
      String(s?.admin_link_label || 'Admin Panel').trim().slice(0, 80) || 'Admin Panel',
    exploreMenuIds: syncedMenuIds,
    contactIds: syncedContactIds,
    locationIds: syncedLocationIds,
    visibility: 'public' as const,
    authorUid,
  };

  try {
    if (existingSettings.exists()) {
      await setDoc(settingsRef, {
        ...settingsPayload,
        createdAt: existingSettings.data().createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(settingsRef, {
        ...settingsPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existingSettings.exists() ? OperationType.UPDATE : OperationType.CREATE,
        settingsPath
      );
    }
    throw error;
  }
}

function sanitizeVolunteerPayloadForFirestore(vol: VolunteerRecord, authorUid: string) {
  const cleanId =
    String(vol.id || 'vol-item')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 128) || 'vol-item';
  const name = String(vol.name || 'International Volunteer').trim().slice(0, 160) || 'International Volunteer';
  const rawSlug = String(vol.slug || name)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 160);
  const slug = rawSlug || 'volunteer-story';
  const country = String(vol.country || 'International').trim().slice(0, 100) || 'International';
  const status: 'draft' | 'published' | 'archived' =
    vol.status === 'published' || vol.status === 'archived' ? vol.status : 'draft';
  const visibility: 'public' | 'admin' = status === 'published' ? 'public' : 'admin';

  return {
    cleanId,
    payload: {
      id: cleanId,
      name,
      slug,
      country,
      service_year: String(vol.service_year || '2025–2026').trim().slice(0, 60) || '2025–2026',
      role: String(vol.role || 'Community Volunteer').trim().slice(0, 140) || 'Community Volunteer',
      placement_location:
        String(vol.placement_location || 'Indonesia').trim().slice(0, 140) || 'Indonesia',
      country_pair:
        String(vol.country_pair || `${country} ↔ Indonesia`).trim().slice(0, 140) ||
        `${country} ↔ Indonesia`,
      quote:
        String(vol.quote || 'Walking alongside communities in reciprocal solidarity.')
          .trim()
          .slice(0, 800) || 'Walking alongside communities in reciprocal solidarity.',
      story_title: String(vol.story_title || '').trim().slice(0, 220),
      story_summary: String(vol.story_summary || '').trim().slice(0, 800),
      full_story: String(vol.full_story || '').trim().slice(0, 20000),
      story_link_text:
        String(vol.story_link_text || `Read ${name.split(' ')[0]}'s Story`)
          .trim()
          .slice(0, 120) || 'Read Story',
      story_url:
        vol.story_url && String(vol.story_url).trim()
          ? String(vol.story_url).trim().slice(0, 500)
          : null,
      image_url:
        String(vol.image_url || '/branding/volunteers/volunteer-laura-santos.webp')
          .trim()
          .slice(0, 1000) || '/branding/volunteers/volunteer-laura-santos.webp',
      original_image_url: String(vol.original_image_url || '').trim().slice(0, 1000),
      image_alt: String(vol.image_alt || name).trim().slice(0, 280) || name,
      image_original_name: String(vol.image_original_name || '').trim().slice(0, 240),
      image_size_original: Math.max(
        0,
        Math.min(30000000, Math.round(Number(vol.image_size_original) || 0))
      ),
      image_size_optimized: Math.max(
        0,
        Math.min(20000000, Math.round(Number(vol.image_size_optimized) || 0))
      ),
      image_width: Math.max(0, Math.min(12000, Math.round(Number(vol.image_width) || 1200))),
      image_height: Math.max(0, Math.min(12000, Math.round(Number(vol.image_height) || 900))),
      focal_position: String(vol.focal_position || 'center').trim().slice(0, 40) || 'center',
      focal_position_x: Math.max(0, Math.min(100, Math.round(Number(vol.focal_position_x) ?? 50))),
      focal_position_y: Math.max(0, Math.min(100, Math.round(Number(vol.focal_position_y) ?? 50))),
      status,
      show_on_homepage: Boolean(vol.show_on_homepage),
      display_order: Math.max(0, Math.min(500, Math.round(Number(vol.display_order) || 1))),
      visibility,
      authorUid: String(authorUid).slice(0, 128),
    },
  };
}

export async function syncVolunteerToFirestore(vol: VolunteerRecord): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const { cleanId, payload } = sanitizeVolunteerPayloadForFirestore(vol, currentUser.uid);
  const volPath = `volunteers/${cleanId}`;
  const ref = doc(db, 'volunteers', cleanId);

  let existingSnap;
  try {
    existingSnap = await getDoc(ref);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.GET, volPath);
    }
    throw error;
  }

  try {
    if (existingSnap && existingSnap.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: existingSnap.data().createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existingSnap && existingSnap.exists() ? OperationType.UPDATE : OperationType.CREATE,
        volPath
      );
    }
    throw error;
  }
}

export async function deleteVolunteerFromFirestore(volunteerId: string): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }
  const cleanId = String(volunteerId || '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  if (!cleanId) return;
  const volPath = `volunteers/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'volunteers', cleanId));
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.DELETE, volPath);
    }
  }
}

export async function syncVolunteersBundleToFirestore(
  bundle: InternationalVolunteersBundle,
  deletedStatIds: string[] = []
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const authorUid = String(currentUser.uid).slice(0, 128);
  const boundedVolunteers = (bundle.volunteers || []).slice(0, 100);
  const boundedStats = (bundle.stats || []).slice(0, 20);

  // 1. Delete removed stats
  for (const delId of deletedStatIds) {
    const cleanId = String(delId || '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    if (!cleanId) continue;
    const statPath = `volunteer_stats/${cleanId}`;
    try {
      await deleteDoc(doc(db, 'volunteer_stats', cleanId));
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(error, OperationType.DELETE, statPath);
      }
    }
  }

  // 2. Upsert Volunteers
  const syncedVolunteerIds: string[] = [];
  for (const vol of boundedVolunteers) {
    const { cleanId, payload } = sanitizeVolunteerPayloadForFirestore(vol, authorUid);
    syncedVolunteerIds.push(cleanId);
    const volPath = `volunteers/${cleanId}`;
    const ref = doc(db, 'volunteers', cleanId);
    const existing = await getDoc(ref);

    try {
      if (existing.exists()) {
        await setDoc(ref, {
          ...payload,
          createdAt: existing.data().createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(
          error,
          existing.exists() ? OperationType.UPDATE : OperationType.CREATE,
          volPath
        );
      }
      throw error;
    }
  }

  // 3. Upsert Volunteer Stats
  const syncedStatIds: string[] = [];
  for (let idx = 0; idx < boundedStats.length; idx++) {
    const st: VolunteerStatRecord = boundedStats[idx];
    const cleanId =
      String(st.id || `vstat-${idx + 1}`)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .slice(0, 128) || `vstat-${idx + 1}`;
    syncedStatIds.push(cleanId);

    const isActive = st.is_active !== undefined ? Boolean(st.is_active) : true;
    const statPath = `volunteer_stats/${cleanId}`;
    const ref = doc(db, 'volunteer_stats', cleanId);
    const existing = await getDoc(ref);

    const statPayload = {
      id: cleanId,
      value: String(st.value || '0').trim().slice(0, 40) || '0',
      suffix: String(st.suffix || '').trim().slice(0, 20),
      label: String(st.label || 'METRIC').trim().slice(0, 80) || 'METRIC',
      display_order: Math.max(0, Math.min(100, Math.round(Number(st.display_order) || idx + 1))),
      is_active: isActive,
      visibility: (isActive ? 'public' : 'admin') as 'public' | 'admin',
      authorUid,
    };

    try {
      if (existing.exists()) {
        await setDoc(ref, {
          ...statPayload,
          createdAt: existing.data().createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...statPayload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(
          error,
          existing.exists() ? OperationType.UPDATE : OperationType.CREATE,
          statPath
        );
      }
      throw error;
    }
  }

  // 4. Upsert Singleton /volunteer_section_settings/global
  const s = bundle.settings;
  const allowedDest = [
    'internal_page',
    'volunteer_listing',
    'application_page',
    'form',
    'custom_url',
  ] as const;
  const primaryDest = allowedDest.includes(s?.cta_primary_destination_type as any)
    ? s.cta_primary_destination_type
    : 'volunteer_listing';
  const secondaryDest = allowedDest.includes(s?.cta_secondary_destination_type as any)
    ? s.cta_secondary_destination_type
    : 'application_page';
  const sectionActive = s?.is_active !== undefined ? Boolean(s.is_active) : true;

  const settingsPath = 'volunteer_section_settings/global';
  const settingsRef = doc(db, 'volunteer_section_settings', 'global');
  const existingSettings = await getDoc(settingsRef);

  const settingsPayload = {
    id: 'global' as const,
    section_eyebrow:
      String(s?.section_eyebrow || 'Cross-Cultural Solidarity').trim().slice(0, 120) ||
      'Cross-Cultural Solidarity',
    section_title:
      String(s?.section_title || 'International volunteers walking together.')
        .trim()
        .slice(0, 200) || 'International volunteers walking together.',
    section_description:
      String(
        s?.section_description ||
          'International volunteers walk alongside Indonesian communities—bringing their talents, learning from indigenous wisdom, and building joyful reciprocal friendships.'
      )
        .trim()
        .slice(0, 800) ||
      'International volunteers walk alongside Indonesian communities.',
    cta_primary_text:
      String(s?.cta_primary_text || 'Meet our volunteers').trim().slice(0, 100) ||
      'Meet our volunteers',
    cta_primary_destination_type: primaryDest,
    cta_primary_page_id:
      s?.cta_primary_page_id && String(s.cta_primary_page_id).trim()
        ? String(s.cta_primary_page_id).trim().slice(0, 160)
        : null,
    cta_primary_url:
      s?.cta_primary_url && String(s.cta_primary_url).trim()
        ? String(s.cta_primary_url).trim().slice(0, 500)
        : null,
    cta_primary_open_in_new_tab: Boolean(s?.cta_primary_open_in_new_tab),
    cta_primary_is_active:
      s?.cta_primary_is_active !== undefined ? Boolean(s.cta_primary_is_active) : true,
    cta_secondary_text:
      String(s?.cta_secondary_text || 'Become an International Volunteer')
        .trim()
        .slice(0, 100) || 'Become an International Volunteer',
    cta_secondary_destination_type: secondaryDest,
    cta_secondary_page_id:
      s?.cta_secondary_page_id && String(s.cta_secondary_page_id).trim()
        ? String(s.cta_secondary_page_id).trim().slice(0, 160)
        : null,
    cta_secondary_url:
      s?.cta_secondary_url && String(s.cta_secondary_url).trim()
        ? String(s.cta_secondary_url).trim().slice(0, 500)
        : null,
    cta_secondary_open_in_new_tab: Boolean(s?.cta_secondary_open_in_new_tab),
    cta_secondary_is_active:
      s?.cta_secondary_is_active !== undefined ? Boolean(s.cta_secondary_is_active) : true,
    is_active: sectionActive,
    volunteerIds: syncedVolunteerIds,
    statIds: syncedStatIds,
    visibility: (sectionActive ? 'public' : 'admin') as 'public' | 'admin',
    authorUid,
  };

  try {
    if (existingSettings.exists()) {
      await setDoc(settingsRef, {
        ...settingsPayload,
        createdAt: existingSettings.data().createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(settingsRef, {
        ...settingsPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existingSettings.exists() ? OperationType.UPDATE : OperationType.CREATE,
        settingsPath
      );
    }
    throw error;
  }
}

function sanitizeTeamMemberPayloadForFirestore(member: TeamMemberRecord, authorUid: string) {
  const cleanId =
    String(member.id || 'team-member')
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 128) || 'team-member';

  const rawSlug = String(member.slug || member.name || cleanId)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
  const safeSlug = rawSlug || 'team-member';

  const allowedGroups = ['leadership', 'core_staff', 'board'] as const;
  const safeGroup = allowedGroups.includes(member.group as any) ? member.group : 'core_staff';

  const allowedFits = ['cutout', 'cover'] as const;
  const safeFit = allowedFits.includes(member.photo_fit as any) ? member.photo_fit : 'cutout';

  const allowedStatuses = ['draft', 'published', 'archived'] as const;
  const safeStatus = allowedStatuses.includes(member.status as any) ? member.status : 'published';

  const payload = {
    id: cleanId,
    name: String(member.name || 'Team Member').trim().slice(0, 160) || 'Team Member',
    slug: safeSlug,
    role: String(member.role || 'Staff Practitioner').trim().slice(0, 180) || 'Staff Practitioner',
    group: safeGroup,
    hub_location: String(member.hub_location || '').trim().slice(0, 160),
    focus_area: String(member.focus_area || '').trim().slice(0, 240),
    tenure_label: String(member.tenure_label || '').trim().slice(0, 80),
    bio: String(member.bio || '').trim().slice(0, 2400),
    quote: String(member.quote || '').trim().slice(0, 600),
    image_url:
      String(member.image_url || '/branding/team/fuad-jamil.webp').trim().slice(0, 500) ||
      '/branding/team/fuad-jamil.webp',
    image_alt: String(member.image_alt || '').trim().slice(0, 260),
    image_original_name: String(member.image_original_name || '').trim().slice(0, 240),
    image_size_original: Math.max(
      0,
      Math.min(50000000, Math.round(Number(member.image_size_original) || 0))
    ),
    image_size_optimized: Math.max(
      0,
      Math.min(50000000, Math.round(Number(member.image_size_optimized) || 0))
    ),
    image_width: Math.max(0, Math.min(10000, Math.round(Number(member.image_width) || 520))),
    image_height: Math.max(0, Math.min(10000, Math.round(Number(member.image_height) || 580))),
    focal_position:
      String(member.focal_position || 'bottom-center').trim().slice(0, 40) || 'bottom-center',
    photo_fit: safeFit,
    status: safeStatus,
    display_order: Math.max(0, Math.min(500, Math.round(Number(member.display_order) || 1))),
    visibility: (safeStatus === 'published' ? 'public' : 'admin') as 'public' | 'admin',
    authorUid,
  };

  return { cleanId, payload };
}

export async function syncTeamMemberToFirestore(member: TeamMemberRecord): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const authorUid = String(currentUser.uid).slice(0, 128);
  const { cleanId, payload } = sanitizeTeamMemberPayloadForFirestore(member, authorUid);
  const memberPath = `team_members/${cleanId}`;
  const ref = doc(db, 'team_members', cleanId);
  const existing = await getDoc(ref);

  try {
    if (existing.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: existing.data().createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existing.exists() ? OperationType.UPDATE : OperationType.CREATE,
        memberPath
      );
    }
    throw error;
  }
}

export async function deleteTeamMemberFromFirestore(memberId: string): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const cleanId = String(memberId || '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 128);
  if (!cleanId) return;

  const memberPath = `team_members/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'team_members', cleanId));
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.DELETE, memberPath);
    }
    throw error;
  }
}

export async function syncOurTeamBundleToFirestore(bundle: OurTeamBundle): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const authorUid = String(currentUser.uid).slice(0, 128);
  const boundedMembers = (bundle.members || []).slice(0, 150);

  const syncedMemberIds: string[] = [];
  for (const member of boundedMembers) {
    const { cleanId, payload } = sanitizeTeamMemberPayloadForFirestore(member, authorUid);
    syncedMemberIds.push(cleanId);
    const memberPath = `team_members/${cleanId}`;
    const ref = doc(db, 'team_members', cleanId);
    const existing = await getDoc(ref);

    try {
      if (existing.exists()) {
        await setDoc(ref, {
          ...payload,
          createdAt: existing.data().createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
        handleFirestoreError(
          error,
          existing.exists() ? OperationType.UPDATE : OperationType.CREATE,
          memberPath
        );
      }
      throw error;
    }
  }

  const s: Partial<OurTeamSettingsRecord> = bundle.settings || {};
  const isActive = s.is_active !== undefined ? Boolean(s.is_active) : true;
  const settingsPath = 'our_team_settings/global';
  const settingsRef = doc(db, 'our_team_settings', 'global');
  const existingSettings = await getDoc(settingsRef);

  const settingsPayload = {
    id: 'global' as const,
    hero_eyebrow:
      String(s.hero_eyebrow || 'About WIJNA · Our People').trim().slice(0, 120) ||
      'About WIJNA · Our People',
    hero_title:
      String(s.hero_title || 'The People Walking Alongside Communities Across Indonesia')
        .trim()
        .slice(0, 220) || 'The People Walking Alongside Communities Across Indonesia',
    hero_description:
      String(
        s.hero_description ||
          'WIJNA is stewarded by interdisciplinary Indonesian practitioners working side by side with grassroots partners across the archipelago.'
      )
        .trim()
        .slice(0, 900) ||
      'WIJNA is stewarded by interdisciplinary Indonesian practitioners across Indonesia.',
    leadership_label:
      String(s.leadership_label || '01 · Executive & Program Leadership').trim().slice(0, 120) ||
      '01 · Executive & Program Leadership',
    leadership_heading:
      String(s.leadership_heading || 'Leadership').trim().slice(0, 160) || 'Leadership',
    leadership_description: String(s.leadership_description || '').trim().slice(0, 600),
    core_staff_label:
      String(s.core_staff_label || '02 · Field & Institutional Practitioners')
        .trim()
        .slice(0, 120) || '02 · Field & Institutional Practitioners',
    core_staff_heading:
      String(s.core_staff_heading || 'Core Staff').trim().slice(0, 160) || 'Core Staff',
    core_staff_description: String(s.core_staff_description || '').trim().slice(0, 600),
    board_label:
      String(s.board_label || '03 · Governance & Stewardship').trim().slice(0, 120) ||
      '03 · Governance & Stewardship',
    board_heading:
      String(s.board_heading || 'Board & Advisors').trim().slice(0, 160) || 'Board & Advisors',
    board_description: String(s.board_description || '').trim().slice(0, 600),
    cta_eyebrow:
      String(s.cta_eyebrow || 'Cross-Cultural & Institutional Solidarity').trim().slice(0, 120) ||
      'Cross-Cultural & Institutional Solidarity',
    cta_title:
      String(s.cta_title || 'Walk Together with Our Team and Partner Communities')
        .trim()
        .slice(0, 220) || 'Walk Together with Our Team and Partner Communities',
    cta_description: String(s.cta_description || '').trim().slice(0, 800),
    cta_primary_text:
      String(s.cta_primary_text || 'Meet International Volunteers').trim().slice(0, 100) ||
      'Meet International Volunteers',
    cta_primary_page_id:
      s.cta_primary_page_id && String(s.cta_primary_page_id).trim()
        ? String(s.cta_primary_page_id).trim().slice(0, 160)
        : null,
    cta_secondary_text:
      String(s.cta_secondary_text || 'Contact Our Hubs').trim().slice(0, 100) || 'Contact Our Hubs',
    cta_secondary_page_id:
      s.cta_secondary_page_id && String(s.cta_secondary_page_id).trim()
        ? String(s.cta_secondary_page_id).trim().slice(0, 160)
        : null,
    is_active: isActive,
    memberIds: syncedMemberIds,
    visibility: (isActive ? 'public' : 'admin') as 'public' | 'admin',
    authorUid,
  };

  try {
    if (existingSettings.exists()) {
      await setDoc(settingsRef, {
        ...settingsPayload,
        createdAt: existingSettings.data().createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(settingsRef, {
        ...settingsPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existingSettings.exists() ? OperationType.UPDATE : OperationType.CREATE,
        settingsPath
      );
    }
    throw error;
  }
}

export type FirestoreSitePageKey = 'partners' | 'policies' | 'institutional_work' | 'programs';

type SitePagePayloadByKey = {
  partners: PartnersCmsBundle;
  policies: PoliciesCmsBundle;
  institutional_work: InstitutionalWorkCmsBundle;
  programs: ProgramsCmsBundle;
};

function stripUndefinedDeep<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export async function fetchSitePageFromFirestore<K extends FirestoreSitePageKey>(
  pageKey: K
): Promise<SitePagePayloadByKey[K] | null> {
  const docPath = `site_pages/${pageKey}`;
  try {
    const snap = await getDoc(doc(db, 'site_pages', pageKey));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (!data || typeof data.content !== 'object' || !data.content) return null;
    return data.content as SitePagePayloadByKey[K];
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(error, OperationType.GET, docPath);
    }
    return null;
  }
}

export async function syncSitePageToFirestore<K extends FirestoreSitePageKey>(
  pageKey: K,
  content: SitePagePayloadByKey[K]
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }

  const docPath = `site_pages/${pageKey}`;
  const ref = doc(db, 'site_pages', pageKey);
  const existing = await getDoc(ref);
  const prevVersion =
    existing.exists() && typeof existing.data().version === 'number'
      ? Math.max(1, Math.min(99999, Math.round(existing.data().version)))
      : 0;
  const cleanContent = stripUndefinedDeep(content);

  try {
    if (existing.exists()) {
      await setDoc(ref, {
        id: pageKey,
        page_key: pageKey,
        version: prevVersion + 1,
        content: cleanContent,
        visibility: 'public',
        authorUid: String(currentUser.uid).slice(0, 128),
        createdAt: existing.data().createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: pageKey,
        page_key: pageKey,
        version: 1,
        content: cleanContent,
        visibility: 'public',
        authorUid: String(currentUser.uid).slice(0, 128),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message.includes('Missing or insufficient permissions')) {
      handleFirestoreError(
        error,
        existing.exists() ? OperationType.UPDATE : OperationType.CREATE,
        docPath
      );
    }
    throw error;
  }
}

export async function syncAllSitePagesToFirestore(
  bundle: SiteContentAggregateBundle
): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    return;
  }
  await syncSitePageToFirestore('partners', bundle.partners);
  await syncSitePageToFirestore('policies', bundle.policies);
  await syncSitePageToFirestore('institutional_work', bundle.institutionalWork);
  await syncSitePageToFirestore('programs', bundle.programs);
}




