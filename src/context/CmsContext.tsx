import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  HomepageContent,
  HeaderConfig,
  CMSPage,
  MediaItem,
  MediaCategory,
  NavItemConfig,
  NavigationMenuItem,
  AvailableInternalPage,
  NavFontFamily,
  NavFontSize,
  NavFontWeight,
  HeroSectionRecord,
  HeroImageUploadResult,
  WebsiteIdentityRecord,
  WebsiteLogoUploadResult,
  WebsiteFaviconUploadResult,
  MaintenanceModeConfig,
  MaintenanceIllustrationUploadResult,
  ImpactThematicBundle,
  ThematicImageUploadResult,
  StoryRecord,
  FeaturedStoryItemRecord,
  FeaturedStoriesSectionConfig,
  FeaturedStoriesBundle,
  StoryImageUploadResult,
  CommunityVoiceRecord,
  CommunityVoicesSectionConfig,
  CommunityVoicesBundle,
  CommunityVoiceImageUploadResult,
  ImpactProjectsSectionRecord,
  StrategicPillarRecord,
  ImpactProjectsBundle,
  ImpactProjectsImageUploadResult,
  FooterManagementBundle,
  VolunteerRecord,
  VolunteerStatRecord,
  VolunteerSectionSettingsRecord,
  InternationalVolunteersBundle,
  VolunteerImageUploadResult,
  TeamMemberRecord,
  OurTeamSettingsRecord,
  OurTeamBundle,
  TeamMemberImageUploadResult,
  AdminUser,
  StoryLabel,
  CMSProject,
  CmsRevisionRecord,
  AuditLogRecord,
  AdminAccountRecord,
} from '../types/cms';
import {
  DEFAULT_HOMEPAGE_CONTENT,
  DEFAULT_PAGES,
  DEFAULT_MEDIA,
  DEFAULT_STORY_LABELS,
  DEFAULT_PROJECTS,
  DEFAULT_REVISIONS,
  DEFAULT_AUDIT_LOGS,
  DEFAULT_ADMIN_ACCOUNTS,
  DEFAULT_NAVIGATION_MENUS,
  DEFAULT_HERO_SECTIONS,
  DEFAULT_WEBSITE_IDENTITY,
  DEFAULT_MAINTENANCE_CONFIG,
  DEFAULT_IMPACT_THEMATIC_BUNDLE,
  DEFAULT_FEATURED_STORIES_BUNDLE,
  DEFAULT_COMMUNITY_VOICES_BUNDLE,
  DEFAULT_IMPACT_PROJECTS_BUNDLE,
  DEFAULT_FOOTER_BUNDLE,
  DEFAULT_VOLUNTEERS_BUNDLE,
  DEFAULT_OUR_TEAM_BUNDLE,
  CORE_AVAILABLE_PAGES,
} from '../data/defaultContent';
import {
  PartnersCmsBundle,
  PoliciesCmsBundle,
  InstitutionalWorkCmsBundle,
  ProgramsCmsBundle,
  SiteContentAggregateBundle,
  InquirySubmissionRecord,
  InquiryStatus,
} from '../types/siteContent';
import { DEFAULT_SITE_CONTENT_BUNDLE } from '../data/defaultSiteContent';
// Lazy-load Firebase Firestore helpers on demand (only invoked during CMS admin writes)
// so the Firebase SDK is never downloaded or parsed during public visitor page loads.
type FirebaseModule = typeof import('../lib/firebase');
let firebaseModulePromise: Promise<FirebaseModule> | null = null;
const loadFirebase = (): Promise<FirebaseModule> => {
  if (!firebaseModulePromise) {
    firebaseModulePromise = import('../lib/firebase');
  }
  return firebaseModulePromise;
};

const syncNavigationMenusToFirestore: FirebaseModule['syncNavigationMenusToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncNavigationMenusToFirestore(...args));
const syncHeroSectionsToFirestore: FirebaseModule['syncHeroSectionsToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncHeroSectionsToFirestore(...args));
const syncWebsiteIdentityToFirestore: FirebaseModule['syncWebsiteIdentityToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncWebsiteIdentityToFirestore(...args));
const syncImpactThematicToFirestore: FirebaseModule['syncImpactThematicToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncImpactThematicToFirestore(...args));
const syncStoryToFirestore: FirebaseModule['syncStoryToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncStoryToFirestore(...args));
const deleteStoryFromFirestore: FirebaseModule['deleteStoryFromFirestore'] = (...args) =>
  loadFirebase().then((m) => m.deleteStoryFromFirestore(...args));
const syncFeaturedStoriesBundleToFirestore: FirebaseModule['syncFeaturedStoriesBundleToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncFeaturedStoriesBundleToFirestore(...args));
const syncCommunityVoiceToFirestore: FirebaseModule['syncCommunityVoiceToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncCommunityVoiceToFirestore(...args));
const deleteCommunityVoiceFromFirestore: FirebaseModule['deleteCommunityVoiceFromFirestore'] = (...args) =>
  loadFirebase().then((m) => m.deleteCommunityVoiceFromFirestore(...args));
const syncCommunityVoicesBundleToFirestore: FirebaseModule['syncCommunityVoicesBundleToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncCommunityVoicesBundleToFirestore(...args));
const syncStrategicPillarToFirestore: FirebaseModule['syncStrategicPillarToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncStrategicPillarToFirestore(...args));
const deleteStrategicPillarFromFirestore: FirebaseModule['deleteStrategicPillarFromFirestore'] = (...args) =>
  loadFirebase().then((m) => m.deleteStrategicPillarFromFirestore(...args));
const syncImpactProjectsBundleToFirestore: FirebaseModule['syncImpactProjectsBundleToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncImpactProjectsBundleToFirestore(...args));
const syncFooterBundleToFirestore: FirebaseModule['syncFooterBundleToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncFooterBundleToFirestore(...args));
const syncVolunteerToFirestore: FirebaseModule['syncVolunteerToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncVolunteerToFirestore(...args));
const deleteVolunteerFromFirestore: FirebaseModule['deleteVolunteerFromFirestore'] = (...args) =>
  loadFirebase().then((m) => m.deleteVolunteerFromFirestore(...args));
const syncVolunteersBundleToFirestore: FirebaseModule['syncVolunteersBundleToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncVolunteersBundleToFirestore(...args));
const syncTeamMemberToFirestore: FirebaseModule['syncTeamMemberToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncTeamMemberToFirestore(...args));
const deleteTeamMemberFromFirestore: FirebaseModule['deleteTeamMemberFromFirestore'] = (...args) =>
  loadFirebase().then((m) => m.deleteTeamMemberFromFirestore(...args));
const syncOurTeamBundleToFirestore: FirebaseModule['syncOurTeamBundleToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncOurTeamBundleToFirestore(...args));
const syncSitePageToFirestore: FirebaseModule['syncSitePageToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncSitePageToFirestore(...args));
const syncAllSitePagesToFirestore: FirebaseModule['syncAllSitePagesToFirestore'] = (...args) =>
  loadFirebase().then((m) => m.syncAllSitePagesToFirestore(...args));

export interface StoryFilterParams {
  status?: string;
  category?: string;
  label?: string;
  project?: string;
  year?: string;
  search?: string;
  sort?: string; // 'latest' | 'oldest' | 'a-z'
  placement?: string;
}

export type AdminTabType =
  | 'overview'
  | 'homepage'
  | 'pages'
  | 'programs'
  | 'media'
  | 'navigation'
  | 'revisions'
  | 'users'
  | 'sdgs'
  | 'settings'
  | 'dispatches';

interface CmsContextType {
  content: HomepageContent;
  draftContent: HomepageContent | null;
  isPreviewMode: boolean;
  setIsPreviewMode: (val: boolean) => void;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  user: AdminUser | null;
  isAdminDrawerOpen: boolean;
  setIsAdminDrawerOpen: (val: boolean) => void;
  activeAdminTab: AdminTabType;
  setActiveAdminTab: (tab: AdminTabType) => void;
  pages: CMSPage[];
  media: MediaItem[];
  labels: StoryLabel[];
  projects: CMSProject[];
  revisions: CmsRevisionRecord[];
  auditLogs: AuditLogRecord[];
  adminUsers: AdminAccountRecord[];
  navigationMenus: NavigationMenuItem[];
  availablePages: AvailableInternalPage[];
  isNavLoading: boolean;
  heroSections: HeroSectionRecord[];
  isHeroLoading: boolean;
  websiteIdentity: WebsiteIdentityRecord;
  isIdentityLoading: boolean;
  maintenanceConfig: MaintenanceModeConfig;
  isMaintenanceLoading: boolean;
  impactThematic: ImpactThematicBundle;
  isImpactThematicLoading: boolean;
  featuredStoriesBundle: FeaturedStoriesBundle;
  isFeaturedStoriesLoading: boolean;
  communityVoicesBundle: CommunityVoicesBundle;
  isCommunityVoicesLoading: boolean;
  impactProjectsBundle: ImpactProjectsBundle;
  isImpactProjectsLoading: boolean;
  footerBundle: FooterManagementBundle;
  footerDraftBundle: FooterManagementBundle | null;
  hasFooterUnpublishedDraft: boolean;
  isFooterLoading: boolean;
  volunteersBundle: InternationalVolunteersBundle;
  isVolunteersLoading: boolean;
  ourTeamBundle: OurTeamBundle;
  isOurTeamLoading: boolean;
  siteContent: SiteContentAggregateBundle;
  isSiteContentLoading: boolean;
  inquiries: InquirySubmissionRecord[];
  isInquiriesLoading: boolean;
  isFirebaseCloudConnected: boolean;
  isSafeguardingModalOpen: boolean;
  setIsSafeguardingModalOpen: (val: boolean) => void;
  selectedCmsStory: CMSPage | null;
  setSelectedCmsStory: (story: CMSPage | null) => void;

  // Actions
  login: (u: string, p: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  setupInitialPassword: (
    username: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  changeAdminPassword: (
    newPassword: string,
    targetUid?: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  saveHomepageDraft: (newContent: HomepageContent) => Promise<boolean>;
  publishHomepageToLive: (newContent?: HomepageContent) => Promise<boolean>;
  unpublishHomepageToDraft: () => Promise<boolean>;
  resetHomepageToDefaults: () => Promise<boolean>;
  fetchPages: (filters?: StoryFilterParams) => Promise<void>;
  createPage: (pageData: Partial<CMSPage>) => Promise<{ success: boolean; page?: CMSPage; error?: string }>;
  updatePage: (id: string, pageData: Partial<CMSPage>) => Promise<{ success: boolean; page?: CMSPage; error?: string }>;
  deletePage: (id: string) => Promise<{ success: boolean; warning?: string; error?: string }>;
  duplicatePage: (id: string) => Promise<{ success: boolean; page?: CMSPage; error?: string }>;
  archivePage: (id: string) => Promise<{ success: boolean; page?: CMSPage; error?: string }>;
  restorePage: (id: string) => Promise<{ success: boolean; page?: CMSPage; error?: string }>;
  publishPage: (id: string) => Promise<{ success: boolean; page?: CMSPage; error?: string }>;
  unpublishPage: (id: string) => Promise<{ success: boolean; page?: CMSPage; error?: string }>;

  // Labels actions
  fetchLabels: () => Promise<void>;
  createLabel: (labelData: Partial<StoryLabel>) => Promise<{ success: boolean; label?: StoryLabel; error?: string }>;
  updateLabel: (id: string, labelData: Partial<StoryLabel>) => Promise<{ success: boolean; label?: StoryLabel; error?: string }>;
  deleteLabel: (id: string) => Promise<{ success: boolean; error?: string }>;

  // Projects actions
  fetchProjects: () => Promise<void>;
  createProject: (projectData: Partial<CMSProject>) => Promise<{ success: boolean; project?: CMSProject; error?: string }>;
  updateProject: (id: string, projectData: Partial<CMSProject>) => Promise<{ success: boolean; project?: CMSProject; error?: string }>;
  deleteProject: (id: string) => Promise<{ success: boolean; error?: string }>;

  // Media actions
  fetchMedia: () => Promise<void>;
  uploadMedia: (
    name: string,
    dataBase64: string,
    mimeType: string,
    altText?: string,
    caption?: string,
    category?: MediaCategory
  ) => Promise<{ success: boolean; media?: MediaItem; error?: string }>;
  deleteMedia: (id: string) => Promise<{ success: boolean; error?: string }>;
  updateMediaMeta: (
    id: string,
    altText: string,
    caption?: string,
    category?: MediaCategory,
    replaceFile?: { name: string; dataBase64: string; mimeType: string }
  ) => Promise<boolean>;
  updateNavigation: (items: NavItemConfig[]) => Promise<boolean>;

  // Relational Navigation Bar Management actions
  fetchNavigationMenus: () => Promise<void>;
  fetchAvailablePages: () => Promise<void>;
  createNavigationMenu: (
    data: Partial<NavigationMenuItem>
  ) => Promise<{ success: boolean; item?: NavigationMenuItem; error?: string }>;
  updateNavigationMenu: (
    id: string,
    data: Partial<NavigationMenuItem>
  ) => Promise<{ success: boolean; item?: NavigationMenuItem; error?: string }>;
  deleteNavigationMenu: (
    id: string
  ) => Promise<{ success: boolean; deletedIds?: string[]; error?: string }>;
  reorderNavigationMenus: (
    updates: Array<{ id: string; parent_id: string | null; menu_order: number }>
  ) => Promise<{ success: boolean; error?: string }>;
  bulkUpdateNavigationTypography: (payload: {
    scope: 'all' | 'main' | 'submenu';
    font_family?: NavFontFamily;
    font_size?: NavFontSize;
    font_weight?: NavFontWeight;
  }) => Promise<{ success: boolean; error?: string }>;
  updateHeaderCta: (
    payload: Partial<HeaderConfig>
  ) => Promise<{ success: boolean; headerConfig?: HeaderConfig; error?: string }>;

  // Hero Section Management actions
  fetchHeroSections: () => Promise<void>;
  uploadHeroImage: (
    fileName: string,
    mimeType: string,
    dataBase64: string
  ) => Promise<{ success: boolean; image?: HeroImageUploadResult; error?: string }>;
  selectHeroMediaImage: (
    mediaId: string
  ) => Promise<{ success: boolean; image?: HeroImageUploadResult; error?: string }>;
  createHeroSection: (
    data: Partial<HeroSectionRecord>
  ) => Promise<{ success: boolean; item?: HeroSectionRecord; error?: string }>;
  updateHeroSection: (
    id: string,
    data: Partial<HeroSectionRecord>
  ) => Promise<{ success: boolean; item?: HeroSectionRecord; error?: string }>;
  deleteHeroSection: (id: string) => Promise<{ success: boolean; error?: string }>;
  reorderHeroSections: (orderedIds: string[]) => Promise<{ success: boolean; error?: string }>;

  // Website Identity Management actions (Single Global Active Configuration)
  fetchWebsiteIdentity: () => Promise<void>;
  uploadWebsiteLogo: (
    fileName: string,
    mimeType: string,
    dataBase64: string
  ) => Promise<{ success: boolean; logo?: WebsiteLogoUploadResult; error?: string }>;
  uploadWebsiteFavicon: (
    fileName: string,
    mimeType: string,
    dataBase64: string
  ) => Promise<{ success: boolean; favicon?: WebsiteFaviconUploadResult; error?: string }>;
  selectIdentityFromMedia: (
    mediaId: string,
    target: 'logo' | 'favicon'
  ) => Promise<{
    success: boolean;
    logo?: WebsiteLogoUploadResult;
    favicon?: WebsiteFaviconUploadResult;
    error?: string;
  }>;
  saveWebsiteIdentity: (
    data: Partial<WebsiteIdentityRecord>
  ) => Promise<{ success: boolean; identity?: WebsiteIdentityRecord; error?: string }>;

  // Website Maintenance Mode actions
  fetchMaintenanceConfig: () => Promise<void>;
  saveMaintenanceConfig: (
    data: Partial<MaintenanceModeConfig>
  ) => Promise<{ success: boolean; config?: MaintenanceModeConfig; error?: string }>;
  uploadMaintenanceIllustration: (
    fileName: string,
    mimeType: string,
    dataBase64: string
  ) => Promise<{ success: boolean; image?: MaintenanceIllustrationUploadResult; error?: string }>;

  // Impact & Thematic Areas Management actions ("Working with Communities for Sustainable Change")
  fetchImpactThematic: () => Promise<void>;
  uploadThematicImage: (
    fileName: string,
    mimeType: string,
    dataBase64: string
  ) => Promise<{ success: boolean; image?: ThematicImageUploadResult; error?: string }>;
  selectThematicMediaImage: (
    mediaId: string
  ) => Promise<{
    success: boolean;
    image?: ThematicImageUploadResult;
    altText?: string;
    error?: string;
  }>;
  saveImpactThematic: (
    bundle: Partial<ImpactThematicBundle>
  ) => Promise<{ success: boolean; data?: ImpactThematicBundle; error?: string }>;

  // Featured Stories / Voices & Dispatches + Master Story Management actions
  fetchFeaturedStoriesBundle: () => Promise<void>;
  uploadStoryImage: (
    fileName: string,
    mimeType: string,
    dataBase64: string
  ) => Promise<{ success: boolean; image?: StoryImageUploadResult; error?: string }>;
  selectStoryMediaImage: (
    mediaId: string
  ) => Promise<{
    success: boolean;
    image?: StoryImageUploadResult;
    altText?: string;
    error?: string;
  }>;
  createStoryRecord: (
    data: Partial<StoryRecord> & { markAsFeatured?: boolean }
  ) => Promise<{
    success: boolean;
    story?: StoryRecord;
    data?: FeaturedStoriesBundle;
    error?: string;
  }>;
  updateStoryRecord: (
    id: string,
    data: Partial<StoryRecord> & { markAsFeatured?: boolean }
  ) => Promise<{
    success: boolean;
    story?: StoryRecord;
    data?: FeaturedStoriesBundle;
    error?: string;
  }>;
  deleteStoryRecord: (
    id: string
  ) => Promise<{ success: boolean; deletedId?: string; data?: FeaturedStoriesBundle; error?: string }>;
  saveFeaturedStoriesSection: (payload: {
    section?: Partial<FeaturedStoriesSectionConfig>;
    featured_stories?: Partial<FeaturedStoryItemRecord>[];
  }) => Promise<{ success: boolean; data?: FeaturedStoriesBundle; error?: string }>;

  // Community Feedback & Beneficiary Voices Management actions
  fetchCommunityVoicesBundle: () => Promise<void>;
  uploadCommunityVoiceImage: (
    fileName: string,
    mimeType: string,
    dataBase64: string
  ) => Promise<{ success: boolean; image?: CommunityVoiceImageUploadResult; error?: string }>;
  selectCommunityVoiceMediaImage: (
    mediaId: string
  ) => Promise<{
    success: boolean;
    image?: CommunityVoiceImageUploadResult;
    altText?: string;
    error?: string;
  }>;
  createCommunityVoiceRecord: (
    data: Partial<CommunityVoiceRecord>
  ) => Promise<{
    success: boolean;
    voice?: CommunityVoiceRecord;
    data?: CommunityVoicesBundle;
    error?: string;
  }>;
  updateCommunityVoiceRecord: (
    id: string,
    data: Partial<CommunityVoiceRecord>
  ) => Promise<{
    success: boolean;
    voice?: CommunityVoiceRecord;
    data?: CommunityVoicesBundle;
    error?: string;
  }>;
  deleteCommunityVoiceRecord: (
    id: string
  ) => Promise<{ success: boolean; deletedId?: string; data?: CommunityVoicesBundle; error?: string }>;
  saveCommunityVoicesSection: (payload: {
    section?: Partial<CommunityVoicesSectionConfig>;
    orderedVoiceIds?: string[];
  }) => Promise<{ success: boolean; data?: CommunityVoicesBundle; error?: string }>;

  // Impact & Ongoing Projects Management actions ("OUR WORK IN ACTION")
  fetchImpactProjectsBundle: () => Promise<void>;
  uploadImpactProjectsImage: (
    fileName: string,
    mimeType: string,
    dataBase64: string,
    altText?: string
  ) => Promise<{ success: boolean; image?: ImpactProjectsImageUploadResult; error?: string }>;
  selectImpactProjectsMediaImage: (
    mediaId: string
  ) => Promise<{
    success: boolean;
    image?: ImpactProjectsImageUploadResult;
    altText?: string;
    error?: string;
  }>;
  saveImpactProjectsSection: (payload: {
    section?: Partial<ImpactProjectsSectionRecord>;
    orderedPillarIds?: string[];
  }) => Promise<{ success: boolean; data?: ImpactProjectsBundle; error?: string }>;
  createStrategicPillarRecord: (
    data: Partial<StrategicPillarRecord>
  ) => Promise<{
    success: boolean;
    pillar?: StrategicPillarRecord;
    data?: ImpactProjectsBundle;
    error?: string;
  }>;
  updateStrategicPillarRecord: (
    id: string,
    data: Partial<StrategicPillarRecord>
  ) => Promise<{
    success: boolean;
    pillar?: StrategicPillarRecord;
    data?: ImpactProjectsBundle;
    error?: string;
  }>;
  deleteStrategicPillarRecord: (
    id: string
  ) => Promise<{ success: boolean; deletedId?: string; data?: ImpactProjectsBundle; error?: string }>;

  // Footer & Contact Information Management actions (Global Website Footer)
  fetchFooterBundle: () => Promise<void>;
  uploadFooterLogo: (
    fileName: string,
    mimeType: string,
    dataBase64: string
  ) => Promise<{ success: boolean; logo?: WebsiteLogoUploadResult; error?: string }>;
  selectFooterLogoFromMedia: (
    mediaId: string
  ) => Promise<{
    success: boolean;
    logo?: WebsiteLogoUploadResult;
    altText?: string;
    error?: string;
  }>;
  saveFooterDraft: (
    payload: Partial<FooterManagementBundle>
  ) => Promise<{ success: boolean; draft?: FooterManagementBundle; error?: string }>;
  discardFooterDraft: () => Promise<{
    success: boolean;
    published?: FooterManagementBundle;
    error?: string;
  }>;
  publishFooterBundle: (
    payload?: Partial<FooterManagementBundle>
  ) => Promise<{ success: boolean; data?: FooterManagementBundle; error?: string }>;

  // International Volunteers Section Management actions
  fetchVolunteersBundle: () => Promise<void>;
  uploadVolunteerImage: (
    fileName: string,
    mimeType: string,
    dataBase64: string,
    altText?: string
  ) => Promise<{ success: boolean; image?: VolunteerImageUploadResult; error?: string }>;
  selectVolunteerMediaImage: (
    mediaId: string
  ) => Promise<{
    success: boolean;
    image?: VolunteerImageUploadResult;
    altText?: string;
    error?: string;
  }>;
  saveVolunteersSection: (payload: {
    settings?: Partial<VolunteerSectionSettingsRecord>;
    stats?: Partial<VolunteerStatRecord>[];
    orderedVolunteerIds?: string[];
  }) => Promise<{ success: boolean; data?: InternationalVolunteersBundle; error?: string }>;
  createVolunteerRecord: (
    data: Partial<VolunteerRecord>
  ) => Promise<{
    success: boolean;
    volunteer?: VolunteerRecord;
    data?: InternationalVolunteersBundle;
    error?: string;
  }>;
  updateVolunteerRecord: (
    id: string,
    data: Partial<VolunteerRecord>
  ) => Promise<{
    success: boolean;
    volunteer?: VolunteerRecord;
    data?: InternationalVolunteersBundle;
    error?: string;
  }>;
  deleteVolunteerRecord: (
    id: string
  ) => Promise<{
    success: boolean;
    deletedId?: string;
    data?: InternationalVolunteersBundle;
    error?: string;
  }>;

  // Our Team Management actions
  fetchOurTeamBundle: () => Promise<void>;
  uploadTeamMemberImage: (
    fileName: string,
    mimeType: string,
    dataBase64: string,
    altText?: string
  ) => Promise<{ success: boolean; image?: TeamMemberImageUploadResult; error?: string }>;
  selectTeamMemberMediaImage: (
    mediaId: string
  ) => Promise<{
    success: boolean;
    image?: TeamMemberImageUploadResult;
    altText?: string;
    error?: string;
  }>;
  saveOurTeamSection: (payload: {
    settings?: Partial<OurTeamSettingsRecord>;
    orderedMemberIds?: string[];
  }) => Promise<{ success: boolean; data?: OurTeamBundle; error?: string }>;
  createTeamMemberRecord: (
    data: Partial<TeamMemberRecord>
  ) => Promise<{
    success: boolean;
    member?: TeamMemberRecord;
    data?: OurTeamBundle;
    error?: string;
  }>;
  updateTeamMemberRecord: (
    id: string,
    data: Partial<TeamMemberRecord>
  ) => Promise<{
    success: boolean;
    member?: TeamMemberRecord;
    data?: OurTeamBundle;
    error?: string;
  }>;
  deleteTeamMemberRecord: (
    id: string
  ) => Promise<{
    success: boolean;
    deletedId?: string;
    data?: OurTeamBundle;
    error?: string;
  }>;

  // Revisions, Audit Logs & RBAC actions
  fetchRevisions: () => Promise<void>;
  restoreRevision: (id: string) => Promise<{ success: boolean; content?: HomepageContent; error?: string }>;
  fetchAuditLogs: () => Promise<void>;
  fetchAdminUsers: () => Promise<void>;
  createAdminUser: (data: Partial<AdminAccountRecord> & { password?: string }) => Promise<{ success: boolean; account?: AdminAccountRecord; error?: string }>;
  updateAdminUser: (uid: string, data: Partial<AdminAccountRecord> & { password?: string }) => Promise<{ success: boolean; account?: AdminAccountRecord; error?: string }>;
  deleteAdminUser: (uid: string) => Promise<{ success: boolean; error?: string }>;

  // Centralized Site Content (Partners, Policies, Institutional Work, Programs) & Inquiries
  fetchSiteContent: () => Promise<void>;
  updatePartnersBundle: (
    payload: Partial<PartnersCmsBundle>
  ) => Promise<{ success: boolean; partners?: PartnersCmsBundle; error?: string }>;
  updatePoliciesBundle: (
    payload: Partial<PoliciesCmsBundle>
  ) => Promise<{ success: boolean; policies?: PoliciesCmsBundle; error?: string }>;
  updateInstitutionalWorkBundle: (
    payload: Partial<InstitutionalWorkCmsBundle>
  ) => Promise<{ success: boolean; institutionalWork?: InstitutionalWorkCmsBundle; error?: string }>;
  updateProgramsBundle: (
    payload: Partial<ProgramsCmsBundle>
  ) => Promise<{ success: boolean; programs?: ProgramsCmsBundle; error?: string }>;
  uploadSiteContentImage: (
    fileName: string,
    dataUrl: string,
    category?: string,
    alt?: string
  ) => Promise<{ success: boolean; url?: string; width?: number; height?: number; size?: number; error?: string }>;
  fetchInquiries: () => Promise<void>;
  updateInquiryStatus: (
    id: string,
    status: InquiryStatus,
    adminNotes?: string
  ) => Promise<{ success: boolean; inquiry?: InquirySubmissionRecord; error?: string }>;
  deleteInquiryRecord: (id: string) => Promise<{ success: boolean; error?: string }>;
  syncAllToFirestoreCloud: () => Promise<{ success: boolean; syncedModules: string[]; error?: string }>;
  exportSystemBackup: () => Promise<{ success: boolean; data?: Record<string, unknown>; error?: string }>;

  refreshAll: () => Promise<void>;
}

const CmsContext = createContext<CmsContextType | undefined>(undefined);

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<HomepageContent>(DEFAULT_HOMEPAGE_CONTENT);
  const [draftContent, setDraftContent] = useState<HomepageContent | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isAdminDrawerOpen, setIsAdminDrawerOpen] = useState<boolean>(false);
  const [activeAdminTab, setActiveAdminTab] = useState<AdminTabType>('overview');
  const [pages, setPages] = useState<CMSPage[]>(DEFAULT_PAGES);
  const [media, setMedia] = useState<MediaItem[]>(DEFAULT_MEDIA);
  const [labels, setLabels] = useState<StoryLabel[]>(DEFAULT_STORY_LABELS);
  const [projects, setProjects] = useState<CMSProject[]>(DEFAULT_PROJECTS);
  const [revisions, setRevisions] = useState<CmsRevisionRecord[]>(DEFAULT_REVISIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>(DEFAULT_AUDIT_LOGS);
  const [adminUsers, setAdminUsers] = useState<AdminAccountRecord[]>(DEFAULT_ADMIN_ACCOUNTS);
  const [navigationMenus, setNavigationMenus] = useState<NavigationMenuItem[]>(DEFAULT_NAVIGATION_MENUS);
  const [availablePages, setAvailablePages] = useState<AvailableInternalPage[]>(CORE_AVAILABLE_PAGES);
  const [isNavLoading, setIsNavLoading] = useState<boolean>(true);
  const [heroSections, setHeroSections] = useState<HeroSectionRecord[]>(DEFAULT_HERO_SECTIONS);
  const [isHeroLoading, setIsHeroLoading] = useState<boolean>(true);
  const [websiteIdentity, setWebsiteIdentity] = useState<WebsiteIdentityRecord>(DEFAULT_WEBSITE_IDENTITY);
  const [isIdentityLoading, setIsIdentityLoading] = useState<boolean>(true);
  const [maintenanceConfig, setMaintenanceConfig] = useState<MaintenanceModeConfig>(() => {
    const isServerMaintenance =
      typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-wijna-maintenance') === 'true';
    return {
      ...DEFAULT_MAINTENANCE_CONFIG,
      enabled: isServerMaintenance,
    };
  });
  const [isMaintenanceLoading, setIsMaintenanceLoading] = useState<boolean>(true);
  const [impactThematic, setImpactThematic] = useState<ImpactThematicBundle>(DEFAULT_IMPACT_THEMATIC_BUNDLE);
  const [isImpactThematicLoading, setIsImpactThematicLoading] = useState<boolean>(true);
  const [featuredStoriesBundle, setFeaturedStoriesBundle] = useState<FeaturedStoriesBundle>(
    DEFAULT_FEATURED_STORIES_BUNDLE
  );
  const [isFeaturedStoriesLoading, setIsFeaturedStoriesLoading] = useState<boolean>(true);
  const [communityVoicesBundle, setCommunityVoicesBundle] = useState<CommunityVoicesBundle>(
    DEFAULT_COMMUNITY_VOICES_BUNDLE
  );
  const [isCommunityVoicesLoading, setIsCommunityVoicesLoading] = useState<boolean>(true);
  const [impactProjectsBundle, setImpactProjectsBundle] = useState<ImpactProjectsBundle>(
    DEFAULT_IMPACT_PROJECTS_BUNDLE
  );
  const [isImpactProjectsLoading, setIsImpactProjectsLoading] = useState<boolean>(true);
  const [footerBundle, setFooterBundle] = useState<FooterManagementBundle>(DEFAULT_FOOTER_BUNDLE);
  const [footerDraftBundle, setFooterDraftBundle] = useState<FooterManagementBundle | null>(null);
  const [hasFooterUnpublishedDraft, setHasFooterUnpublishedDraft] = useState<boolean>(false);
  const [isFooterLoading, setIsFooterLoading] = useState<boolean>(true);
  const [volunteersBundle, setVolunteersBundle] = useState<InternationalVolunteersBundle>(
    DEFAULT_VOLUNTEERS_BUNDLE
  );
  const [isVolunteersLoading, setIsVolunteersLoading] = useState<boolean>(true);
  const [ourTeamBundle, setOurTeamBundle] = useState<OurTeamBundle>(DEFAULT_OUR_TEAM_BUNDLE);
  const [isOurTeamLoading, setIsOurTeamLoading] = useState<boolean>(true);
  const [siteContent, setSiteContent] = useState<SiteContentAggregateBundle>(
    DEFAULT_SITE_CONTENT_BUNDLE
  );
  const [isSiteContentLoading, setIsSiteContentLoading] = useState<boolean>(true);
  const [inquiries, setInquiries] = useState<InquirySubmissionRecord[]>([]);
  const [isInquiriesLoading, setIsInquiriesLoading] = useState<boolean>(false);
  const [isFirebaseCloudConnected, setIsFirebaseCloudConnected] = useState<boolean>(false);
  const [isSafeguardingModalOpen, setIsSafeguardingModalOpen] = useState<boolean>(false);
  const [selectedCmsStory, setSelectedCmsStory] = useState<CMSPage | null>(null);

  // Helper to get auth header
  const getAuthHeader = useCallback(() => {
    const token = localStorage.getItem('wijna_admin_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  // Fetch revisions
  const fetchRevisions = useCallback(async () => {
    const token = localStorage.getItem('wijna_admin_token');
    if (!token) return;
    try {
      const res = await fetch('/api/revisions', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setRevisions(data);
      }
    } catch (err) {
      setRevisions(DEFAULT_REVISIONS);
    }
  }, []);

  // Fetch audit logs
  const fetchAuditLogs = useCallback(async () => {
    const token = localStorage.getItem('wijna_admin_token');
    if (!token) return;
    try {
      const res = await fetch('/api/audit-logs', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data);
      }
    } catch (err) {
      setAuditLogs(DEFAULT_AUDIT_LOGS);
    }
  }, []);

  // Fetch admin users
  const fetchAdminUsers = useCallback(async () => {
    const token = localStorage.getItem('wijna_admin_token');
    if (!token) return;
    try {
      const res = await fetch('/api/admin-users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAdminUsers(data);
      }
    } catch (err) {
      setAdminUsers(DEFAULT_ADMIN_ACCOUNTS);
    }
  }, []);

  // Check auth session on load
  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('wijna_admin_token');
      if (!token) return;

      try {
        const res = await fetch('/api/auth/session', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (data.authenticated) {
          setUser({
            username: data.user.username,
            displayName: data.user.displayName,
            email: data.user.email,
            role: data.user.role,
            token,
          });
          const draftRes = await fetch('/api/homepage/draft', {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (draftRes.ok) {
            const draftData = await draftRes.json();
            setDraftContent(draftData);
          }
          await Promise.all([fetchRevisions(), fetchAuditLogs(), fetchAdminUsers()]);
        } else {
          localStorage.removeItem('wijna_admin_token');
        }
      } catch (err) {
        console.warn('Session check failed (running offline/fallback)', err);
      }
    };
    checkSession();
  }, [fetchRevisions, fetchAuditLogs, fetchAdminUsers]);

  // Fetch published or draft homepage content
  const fetchHomepage = useCallback(async (isDraft = false) => {
    setIsLoading(true);
    try {
      const url = isDraft ? '/api/homepage?draft=true' : '/api/homepage';
      const res = await fetch(url);
      if (res.ok) {
        const data: HomepageContent = await res.json();
        setContent(data);
        if (isDraft) {
          setDraftContent(data);
        }
      } else {
        setContent(DEFAULT_HOMEPAGE_CONTENT);
      }
    } catch (err) {
      console.warn('Using client-side seed data for homepage', err);
      setContent(DEFAULT_HOMEPAGE_CONTENT);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Fetch story labels
  const fetchLabels = useCallback(async () => {
    try {
      const res = await fetch('/api/labels');
      if (res.ok) {
        const data = await res.json();
        setLabels(data);
      }
    } catch (err) {
      console.warn('Using default seed story labels', err);
      setLabels(DEFAULT_STORY_LABELS);
    }
  }, []);

  // Fetch projects
  const fetchProjects = useCallback(async () => {
    try {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      }
    } catch (err) {
      console.warn('Using default seed projects', err);
      setProjects(DEFAULT_PROJECTS);
    }
  }, []);

  // Fetch pages
  const fetchPages = useCallback(async (filters?: StoryFilterParams) => {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.set('status', filters.status);
      if (filters?.label) params.set('label', filters.label);
      if (filters?.project) params.set('project', filters.project);
      if (filters?.year) params.set('year', filters.year);
      if (filters?.search) params.set('search', filters.search);
      if (filters?.sort) params.set('sort', filters.sort);
      if (filters?.placement) params.set('placement', filters.placement);

      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await fetch(`/api/pages${qs}`);
      if (res.ok) {
        const data = await res.json();
        setPages(data);
      }
    } catch (err) {
      console.warn('Using default seed pages', err);
      setPages(DEFAULT_PAGES);
    }
  }, []);

  // Fetch media
  const fetchMedia = useCallback(async () => {
    try {
      const res = await fetch('/api/media');
      if (res.ok) {
        const data = await res.json();
        setMedia(data);
      }
    } catch (err) {
      console.warn('Using default seed media', err);
      setMedia(DEFAULT_MEDIA);
    }
  }, []);

  // Fetch relational navigation menus
  const fetchNavigationMenus = useCallback(async () => {
    setIsNavLoading(true);
    try {
      const res = await fetch('/api/navigation-menus');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) {
          setNavigationMenus(data.items);
        }
      }
    } catch (err) {
      console.warn('Using default navigation menus', err);
    } finally {
      setIsNavLoading(false);
    }
  }, []);

  // Fetch available internal pages for Navigation Bar & Hero CTA destination picker
  const fetchAvailablePages = useCallback(async () => {
    try {
      const res = await fetch('/api/available-pages');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.pages)) {
          setAvailablePages(data.pages);
        }
      }
    } catch (err) {
      setAvailablePages(CORE_AVAILABLE_PAGES);
    }
  }, []);

  // Fetch Hero Sections
  const fetchHeroSections = useCallback(async () => {
    setIsHeroLoading(true);
    try {
      const res = await fetch('/api/hero-sections');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items) && data.items.length > 0) {
          setHeroSections(data.items);
        }
      }
    } catch (err) {
      console.warn('Using default Hero sections', err);
    } finally {
      setIsHeroLoading(false);
    }
  }, []);

  // Fetch Global Website Identity (Logo & Multi-Device Favicon)
  const fetchWebsiteIdentity = useCallback(async () => {
    setIsIdentityLoading(true);
    try {
      const res = await fetch('/api/website-identity');
      if (res.ok) {
        const data = await res.json();
        if (data?.identity) {
          setWebsiteIdentity(data.identity);
        }
      }
    } catch (err) {
      console.warn('Using default Website Identity', err);
    } finally {
      setIsIdentityLoading(false);
    }
  }, []);

  // Fetch Website Maintenance Mode Configuration
  const fetchMaintenanceConfig = useCallback(async () => {
    setIsMaintenanceLoading(true);
    try {
      const res = await fetch('/api/maintenance', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as MaintenanceModeConfig;
        if (data && typeof data.enabled === 'boolean') {
          setMaintenanceConfig(data);
        }
      }
    } catch (err) {
      console.warn('Using default Maintenance Mode configuration', err);
    } finally {
      setIsMaintenanceLoading(false);
    }
  }, []);

  const saveMaintenanceConfig = useCallback(
    async (
      data: Partial<MaintenanceModeConfig>
    ): Promise<{ success: boolean; config?: MaintenanceModeConfig; error?: string }> => {
      try {
        const res = await fetch('/api/maintenance', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...getAuthHeader(),
          },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (res.ok && json?.success && json?.config) {
          setMaintenanceConfig(json.config);
          return { success: true, config: json.config };
        }
        return {
          success: false,
          error: json?.error || 'Gagal menyimpan pengaturan Website Maintenance.',
        };
      } catch (err) {
        return {
          success: false,
          error: 'Terjadi kesalahan jaringan saat menyimpan pengaturan maintenance.',
        };
      }
    },
    [getAuthHeader]
  );

  const uploadMaintenanceIllustration = useCallback(
    async (
      fileName: string,
      mimeType: string,
      dataBase64: string
    ): Promise<{
      success: boolean;
      image?: MaintenanceIllustrationUploadResult;
      error?: string;
    }> => {
      try {
        const res = await fetch('/api/maintenance/upload-illustration', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...getAuthHeader(),
          },
          body: JSON.stringify({ fileName, mimeType, dataBase64 }),
        });
        const json = await res.json();
        if (res.ok && json?.success && json?.image) {
          return { success: true, image: json.image };
        }
        return {
          success: false,
          error: json?.error || 'Gagal mengunggah gambar ilustrasi maintenance.',
        };
      } catch (err) {
        return {
          success: false,
          error: 'Terjadi kesalahan jaringan saat mengunggah ilustrasi maintenance.',
        };
      }
    },
    [getAuthHeader]
  );

  // Fetch Impact & Thematic Areas bundle ("Working with Communities for Sustainable Change")
  const fetchImpactThematic = useCallback(async () => {
    setIsImpactThematicLoading(true);
    try {
      const res = await fetch('/api/impact-thematic');
      if (res.ok) {
        const data = await res.json();
        if (data?.section && Array.isArray(data?.thematic_areas)) {
          setImpactThematic(data);
        }
      }
    } catch (err) {
      console.warn('Using default Impact & Thematic Areas bundle', err);
    } finally {
      setIsImpactThematicLoading(false);
    }
  }, []);

  // Fetch Featured Stories / Voices & Dispatches + Master Stories bundle
  const fetchFeaturedStoriesBundle = useCallback(async () => {
    setIsFeaturedStoriesLoading(true);
    try {
      const res = await fetch('/api/featured-stories-bundle');
      if (res.ok) {
        const data = await res.json();
        if (data?.section && Array.isArray(data?.stories)) {
          setFeaturedStoriesBundle(data);
        }
      }
    } catch (err) {
      console.warn('Using default Featured Stories bundle', err);
    } finally {
      setIsFeaturedStoriesLoading(false);
    }
  }, []);

  // Fetch Community Feedback & Beneficiary Voices bundle
  const fetchCommunityVoicesBundle = useCallback(async () => {
    setIsCommunityVoicesLoading(true);
    try {
      const res = await fetch('/api/community-voices-bundle');
      if (res.ok) {
        const data = await res.json();
        if (data?.section && Array.isArray(data?.voices)) {
          setCommunityVoicesBundle(data);
        }
      }
    } catch (err) {
      console.warn('Using default Community Voices bundle', err);
    } finally {
      setIsCommunityVoicesLoading(false);
    }
  }, []);

  // Fetch Impact & Ongoing Projects bundle ("OUR WORK IN ACTION")
  const fetchImpactProjectsBundle = useCallback(async () => {
    setIsImpactProjectsLoading(true);
    try {
      const res = await fetch('/api/impact-projects-bundle');
      if (res.ok) {
        const data = await res.json();
        if (data?.section && Array.isArray(data?.strategic_pillars)) {
          setImpactProjectsBundle(data);
        }
      }
    } catch (err) {
      console.warn('Using default Impact & Ongoing Projects bundle', err);
    } finally {
      setIsImpactProjectsLoading(false);
    }
  }, []);

  // Fetch Global Footer & Contact Management bundle (plus staged Admin draft if present)
  const fetchFooterBundle = useCallback(async () => {
    setIsFooterLoading(true);
    try {
      const res = await fetch('/api/footer-bundle?mode=admin');
      if (res.ok) {
        const data = await res.json();
        if (data?.published?.settings) {
          setFooterBundle(data.published);
          setFooterDraftBundle(data.draft || null);
          setHasFooterUnpublishedDraft(Boolean(data.hasUnpublishedDraft && data.draft));
        } else if (data?.settings) {
          setFooterBundle(data);
          setFooterDraftBundle(null);
          setHasFooterUnpublishedDraft(false);
        }
      }
    } catch (err) {
      console.warn('Using default Footer bundle', err);
    } finally {
      setIsFooterLoading(false);
    }
  }, []);

  // Fetch International Volunteers Management bundle
  const fetchVolunteersBundle = useCallback(async () => {
    setIsVolunteersLoading(true);
    try {
      const res = await fetch('/api/volunteers-bundle');
      if (res.ok) {
        const data = await res.json();
        if (data?.settings && Array.isArray(data?.volunteers)) {
          setVolunteersBundle(data);
        }
      }
    } catch (err) {
      console.warn('Using default International Volunteers bundle', err);
    } finally {
      setIsVolunteersLoading(false);
    }
  }, []);

  // Fetch Our Team Management bundle
  const fetchOurTeamBundle = useCallback(async () => {
    setIsOurTeamLoading(true);
    try {
      const res = await fetch('/api/our-team-bundle');
      if (res.ok) {
        const data = await res.json();
        if (data?.settings && Array.isArray(data?.members)) {
          setOurTeamBundle(data);
        }
      }
    } catch (err) {
      console.warn('Using default Our Team bundle', err);
    } finally {
      setIsOurTeamLoading(false);
    }
  }, []);

  // Fetch centralized Site Content bundle (Partners, Policies, Institutional Work, Programs)
  const fetchSiteContent = useCallback(async () => {
    setIsSiteContentLoading(true);
    try {
      const res = await fetch('/api/site-content/all');
      if (res.ok) {
        const data = await res.json();
        if (data?.partners && data?.policies && data?.institutionalWork && data?.programs) {
          setSiteContent(data);
        }
      }
    } catch (err) {
      console.warn('Using default Site Content bundle', err);
    } finally {
      setIsSiteContentLoading(false);
    }
  }, []);

  // Fetch Website Inquiries Inbox (Admin authenticated only)
  const fetchInquiries = useCallback(async () => {
    const token = localStorage.getItem('wijna_admin_token');
    if (!token) return;
    setIsInquiriesLoading(true);
    try {
      const res = await fetch('/api/inquiries', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setInquiries(data);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch inquiries', err);
    } finally {
      setIsInquiriesLoading(false);
    }
  }, []);

  // Synchronize active Website Icon / Favicon tags in document.head across browser tabs, bookmarks & shortcuts
  useEffect(() => {
    if (typeof document === 'undefined' || !websiteIdentity) return;

    const versionStamp = encodeURIComponent(websiteIdentity.updated_at || 'v1');
    const withVersion = (rawHref: string) => {
      const href = String(rawHref || '/branding/wijna-favicon.svg').trim();
      const sep = href.includes('?') ? '&' : '?';
      return `${href}${sep}v=${versionStamp}`;
    };

    const upsertHeadLink = (
      id: string,
      rel: string,
      href: string,
      opts?: { sizes?: string; type?: string }
    ) => {
      let linkEl = document.getElementById(id) as HTMLLinkElement | null;
      if (!linkEl) {
        linkEl = document.createElement('link');
        linkEl.id = id;
        document.head.appendChild(linkEl);
      }
      linkEl.rel = rel;
      if (opts?.sizes) linkEl.sizes = opts.sizes;
      if (opts?.type) linkEl.type = opts.type;
      linkEl.href = withVersion(href);
    };

    const mainFav = websiteIdentity.favicon_url || '/branding/wijna-favicon.svg';
    const mainType =
      websiteIdentity.favicon_mime_type ||
      (mainFav.endsWith('.svg')
        ? 'image/svg+xml'
        : mainFav.endsWith('.ico')
          ? 'image/x-icon'
          : 'image/png');

    upsertHeadLink('site-favicon-main', 'icon', mainFav, { type: mainType });
    upsertHeadLink('site-favicon-32', 'icon', websiteIdentity.favicon_32_url || mainFav, {
      sizes: '32x32',
    });
    upsertHeadLink('site-favicon-16', 'icon', websiteIdentity.favicon_16_url || mainFav, {
      sizes: '16x16',
    });
    upsertHeadLink('site-shortcut-icon', 'shortcut icon', websiteIdentity.favicon_32_url || mainFav);
    upsertHeadLink(
      'site-apple-touch-icon',
      'apple-touch-icon',
      websiteIdentity.apple_touch_icon_url || mainFav,
      { sizes: '180x180' }
    );
    upsertHeadLink(
      'site-shortcut-192',
      'icon',
      websiteIdentity.shortcut_icon_192_url || mainFav,
      { sizes: '192x192', type: 'image/png' }
    );
  }, [websiteIdentity]);

  const refreshAll = useCallback(async () => {
    const hasAdminSession =
      typeof window !== 'undefined' && Boolean(localStorage.getItem('wijna_admin_token'));

    const tasks: Promise<void>[] = [
      fetchHomepage(isPreviewMode),
      fetchNavigationMenus(),
      fetchHeroSections(),
      fetchWebsiteIdentity(),
      fetchMaintenanceConfig(),
      fetchImpactThematic(),
      fetchFeaturedStoriesBundle(),
      fetchCommunityVoicesBundle(),
      fetchImpactProjectsBundle(),
      fetchFooterBundle(),
      fetchVolunteersBundle(),
      fetchOurTeamBundle(),
      fetchSiteContent(),
      fetchAvailablePages(),
      fetchPages({ status: 'all' }),
      fetchLabels(),
      fetchProjects(),
    ];

    if (hasAdminSession) {
      tasks.push(
        fetchMedia(),
        fetchRevisions(),
        fetchAuditLogs(),
        fetchAdminUsers(),
        fetchInquiries()
      );
    }

    await Promise.all(tasks);
  }, [
    fetchHomepage,
    fetchNavigationMenus,
    fetchHeroSections,
    fetchWebsiteIdentity,
    fetchMaintenanceConfig,
    fetchImpactThematic,
    fetchFeaturedStoriesBundle,
    fetchCommunityVoicesBundle,
    fetchImpactProjectsBundle,
    fetchFooterBundle,
    fetchVolunteersBundle,
    fetchOurTeamBundle,
    fetchSiteContent,
    fetchAvailablePages,
    fetchPages,
    fetchLabels,
    fetchProjects,
    fetchMedia,
    fetchRevisions,
    fetchAuditLogs,
    fetchAdminUsers,
    fetchInquiries,
    isPreviewMode,
  ]);

  // Initial load
  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Handle preview toggle (skip initial mount since refreshAll already calls fetchHomepage)
  const isFirstPreviewEffectRef = useRef(true);
  useEffect(() => {
    if (isFirstPreviewEffectRef.current) {
      isFirstPreviewEffectRef.current = false;
      return;
    }
    fetchHomepage(isPreviewMode);
  }, [isPreviewMode, fetchHomepage]);

  // Login
  const login = async (u: string, p: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: u, password: p }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        localStorage.setItem('wijna_admin_token', data.token);
        setUser({
          uid: data.user.uid,
          email: data.user.email,
          username: data.user.username,
          displayName: data.user.displayName,
          role: data.user.role,
          token: data.token,
        });
        const draftRes = await fetch('/api/homepage/draft', {
          headers: { Authorization: `Bearer ${data.token}` },
        });
        if (draftRes.ok) {
          const draftData = await draftRes.json();
          setDraftContent(draftData);
        }
        await refreshAll();
        return { success: true };
      }
      return { success: false, error: data.error || 'Login failed' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error' };
    }
  };

  // Google Sign-In via Firebase Auth (unlocks both Admin API + live Firestore Cloud Sync)
  const loginWithGoogle = async () => {
    try {
      const [{ signInWithPopup }, fb] = await Promise.all([
        import('firebase/auth'),
        loadFirebase(),
      ]);
      const result = await signInWithPopup(fb.auth, fb.googleAuthProvider);
      const fbUser = result.user;
      if (!fbUser || !fbUser.email) {
        return { success: false, error: 'Google sign-in did not return a verified email address.' };
      }

      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firebaseUid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName || fbUser.email,
        }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        localStorage.setItem('wijna_admin_token', data.token);
        setIsFirebaseCloudConnected(Boolean(fbUser.emailVerified));
        setUser({
          uid: data.user.uid,
          email: data.user.email,
          username: data.user.username,
          displayName: data.user.displayName,
          role: data.user.role,
          token: data.token,
        });
        await refreshAll();
        return { success: true };
      }
      return { success: false, error: data.error || 'Google account is not authorized for Admin access.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Google Sign-In cancelled or failed.' };
    }
  };

  // First-run password initialization (only when no admin password has been set yet)
  const setupInitialPassword = async (username: string, password: string) => {
    try {
      const res = await fetch('/api/auth/setup-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        localStorage.setItem('wijna_admin_token', data.token);
        setUser({
          uid: data.user.uid,
          email: data.user.email,
          username: data.user.username,
          displayName: data.user.displayName,
          role: data.user.role,
          token: data.token,
        });
        await refreshAll();
        return { success: true };
      }
      return { success: false, error: data.error || 'Failed to initialize password.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' };
    }
  };

  const changeAdminPassword = async (newPassword: string, targetUid?: string) => {
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(getAuthHeader() as Record<string, string>),
        },
        body: JSON.stringify({ newPassword, targetUid }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchAuditLogs();
        return { success: true };
      }
      return { success: false, error: data.error || 'Failed to update password.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' };
    }
  };

  // Logout
  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: getAuthHeader() as Record<string, string>,
      });
    } catch (e) {
      // ignore
    }
    try {
      if (firebaseModulePromise) {
        const [{ signOut }, fb] = await Promise.all([import('firebase/auth'), loadFirebase()]);
        if (fb.auth.currentUser) {
          await signOut(fb.auth);
        }
      }
    } catch {
      // ignore
    }
    localStorage.removeItem('wijna_admin_token');
    setIsFirebaseCloudConnected(false);
    setUser(null);
    setIsAdminDrawerOpen(false);
    setIsPreviewMode(false);
  };

  // Save draft
  const saveHomepageDraft = async (newContent: HomepageContent): Promise<boolean> => {
    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/homepage', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(newContent),
      });
      const data = await res.json();
      if (data.success) {
        setDraftContent(data.content);
        if (isPreviewMode) {
          setContent(data.content);
        }
        await Promise.all([fetchRevisions(), fetchAuditLogs()]);
        return true;
      } else {
        setError(data.error || 'Failed to save draft');
        return false;
      }
    } catch (err: any) {
      setError(err.message || 'Error connecting to server');
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Publish to live
  const publishHomepageToLive = async (newContent?: HomepageContent): Promise<boolean> => {
    setIsSaving(true);
    setError(null);
    try {
      const payload = newContent || draftContent || content;
      const res = await fetch('/api/homepage/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setContent(data.content);
        setDraftContent(data.content);
        await Promise.all([fetchRevisions(), fetchAuditLogs()]);
        return true;
      } else {
        setError(data.error || 'Failed to publish');
        return false;
      }
    } catch (err: any) {
      setError(err.message || 'Error publishing content');
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Unpublish homepage to draft mode
  const unpublishHomepageToDraft = async (): Promise<boolean> => {
    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/homepage/unpublish', {
        method: 'POST',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (data.success) {
        setDraftContent(data.content);
        await fetchAuditLogs();
        return true;
      }
      setError(data.error || 'Failed to unpublish');
      return false;
    } catch (err: any) {
      setError(err.message || 'Error unpublishing');
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to seed defaults
  const resetHomepageToDefaults = async (): Promise<boolean> => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/homepage/reset', {
        method: 'POST',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (data.success) {
        setContent(DEFAULT_HOMEPAGE_CONTENT);
        setDraftContent(DEFAULT_HOMEPAGE_CONTENT);
        await Promise.all([fetchRevisions(), fetchAuditLogs()]);
        return true;
      }
      return false;
    } catch (err) {
      setContent(DEFAULT_HOMEPAGE_CONTENT);
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  // Create page
  const createPage = async (pageData: Partial<CMSPage>) => {
    try {
      const res = await fetch('/api/pages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(pageData),
      });
      const data = await res.json();
      if (data.success && data.page) {
        await Promise.all([fetchPages({ status: 'all' }), fetchAuditLogs()]);
        return { success: true, page: data.page };
      }
      return { success: false, error: data.error || 'Failed to create story' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Update page
  const updatePage = async (id: string, pageData: Partial<CMSPage>) => {
    try {
      const res = await fetch(`/api/pages/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(pageData),
      });
      const data = await res.json();
      if (data.success && data.page) {
        await Promise.all([fetchPages({ status: 'all' }), fetchAuditLogs()]);
        return { success: true, page: data.page };
      }
      return { success: false, error: data.error || 'Failed to update story' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Duplicate page
  const duplicatePage = async (id: string) => {
    try {
      const res = await fetch(`/api/pages/${id}/duplicate`, {
        method: 'POST',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (data.success && data.page) {
        await Promise.all([fetchPages({ status: 'all' }), fetchAuditLogs()]);
        return { success: true, page: data.page };
      }
      return { success: false, error: data.error || 'Failed to duplicate' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Archive page
  const archivePage = async (id: string) => {
    try {
      const res = await fetch(`/api/pages/${id}/archive`, {
        method: 'POST',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (data.success && data.page) {
        await Promise.all([fetchPages({ status: 'all' }), fetchAuditLogs()]);
        return { success: true, page: data.page };
      }
      return { success: false, error: data.error || 'Failed to archive' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Restore page
  const restorePage = async (id: string) => {
    try {
      const res = await fetch(`/api/pages/${id}/restore`, {
        method: 'POST',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (data.success && data.page) {
        await Promise.all([fetchPages({ status: 'all' }), fetchAuditLogs()]);
        return { success: true, page: data.page };
      }
      return { success: false, error: data.error || 'Failed to restore' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Publish page
  const publishPage = async (id: string) => {
    try {
      const res = await fetch(`/api/pages/${id}/publish`, {
        method: 'POST',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (data.success && data.page) {
        await Promise.all([fetchPages({ status: 'all' }), fetchAuditLogs()]);
        return { success: true, page: data.page };
      }
      return { success: false, error: data.error || 'Failed to publish' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Unpublish page
  const unpublishPage = async (id: string) => {
    try {
      const res = await fetch(`/api/pages/${id}/unpublish`, {
        method: 'POST',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (data.success && data.page) {
        await Promise.all([fetchPages({ status: 'all' }), fetchAuditLogs()]);
        return { success: true, page: data.page };
      }
      return { success: false, error: data.error || 'Failed to unpublish' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Delete page
  const deletePage = async (id: string) => {
    try {
      const res = await fetch(`/api/pages/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (data.success) {
        await Promise.all([fetchPages({ status: 'all' }), fetchAuditLogs()]);
        return { success: true, warning: data.warning };
      }
      return { success: false, error: data.error || 'Failed to delete' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Labels
  const createLabel = async (labelData: Partial<StoryLabel>) => {
    try {
      const res = await fetch('/api/labels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(labelData),
      });
      const data = await res.json();
      if (data.success && data.label) {
        await fetchLabels();
        return { success: true, label: data.label };
      }
      return { success: false, error: data.error || 'Failed to create label' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateLabel = async (id: string, labelData: Partial<StoryLabel>) => {
    try {
      const res = await fetch(`/api/labels/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(labelData),
      });
      const data = await res.json();
      if (data.success && data.label) {
        await fetchLabels();
        return { success: true, label: data.label };
      }
      return { success: false, error: data.error || 'Failed to update label' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deleteLabel = async (id: string) => {
    try {
      const res = await fetch(`/api/labels/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (data.success) {
        await fetchLabels();
        return { success: true };
      }
      return { success: false, error: data.error || 'Failed to delete label' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Projects
  const createProject = async (projectData: Partial<CMSProject>) => {
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(projectData),
      });
      const data = await res.json();
      if (data.success && data.project) {
        await Promise.all([fetchProjects(), fetchAuditLogs()]);
        return { success: true, project: data.project };
      }
      return { success: false, error: data.error || 'Failed to create project' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateProject = async (id: string, projectData: Partial<CMSProject>) => {
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(projectData),
      });
      const data = await res.json();
      if (data.success && data.project) {
        await Promise.all([fetchProjects(), fetchAuditLogs()]);
        return { success: true, project: data.project };
      }
      return { success: false, error: data.error || 'Failed to update project' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deleteProject = async (id: string) => {
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (data.success) {
        await Promise.all([fetchProjects(), fetchAuditLogs()]);
        return { success: true };
      }
      return { success: false, error: data.error || 'Failed to delete project' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Upload Media
  const uploadMedia = async (
    name: string,
    dataBase64: string,
    mimeType: string,
    altText?: string,
    caption?: string,
    category?: MediaCategory
  ) => {
    try {
      const res = await fetch('/api/media/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ name, dataBase64, mimeType, altText, caption, category }),
      });
      const data = await res.json();
      if (data.success && data.media) {
        await Promise.all([fetchMedia(), fetchAuditLogs()]);
        return { success: true, media: data.media };
      }
      return { success: false, error: data.error || 'Failed to upload image' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Update media meta or replace file
  const updateMediaMeta = async (
    id: string,
    altText: string,
    caption?: string,
    category?: MediaCategory,
    replaceFile?: { name: string; dataBase64: string; mimeType: string }
  ) => {
    try {
      const res = await fetch(`/api/media/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({
          altText,
          caption,
          category,
          ...(replaceFile || {}),
        }),
      });
      if (res.ok) {
        await Promise.all([fetchMedia(), fetchAuditLogs()]);
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  };

  // Delete media
  const deleteMedia = async (id: string) => {
    try {
      const res = await fetch(`/api/media/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (data.success) {
        await Promise.all([fetchMedia(), fetchAuditLogs()]);
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Update navigation (legacy)
  const updateNavigation = async (items: NavItemConfig[]) => {
    try {
      const res = await fetch('/api/navigation', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(items),
      });
      if (res.ok) {
        if (content) {
          setContent({ ...content, navigation: items });
        }
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  };

  // Create relational navigation menu / submenu
  const createNavigationMenu = async (data: Partial<NavigationMenuItem>) => {
    try {
      const res = await fetch('/api/navigation-menus', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && Array.isArray(resData.items)) {
        setNavigationMenus(resData.items);
        syncNavigationMenusToFirestore(resData.items).catch(() => {});
        return { success: true, item: resData.item };
      }
      return { success: false, error: resData.error || 'Gagal menambahkan menu.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Kesalahan jaringan saat menyimpan menu.' };
    }
  };

  // Update relational navigation menu / submenu
  const updateNavigationMenu = async (id: string, data: Partial<NavigationMenuItem>) => {
    try {
      const res = await fetch(`/api/navigation-menus/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && Array.isArray(resData.items)) {
        setNavigationMenus(resData.items);
        syncNavigationMenusToFirestore(resData.items).catch(() => {});
        return { success: true, item: resData.item };
      }
      return { success: false, error: resData.error || 'Gagal memperbarui menu.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Kesalahan jaringan saat memperbarui menu.' };
    }
  };

  // Delete relational navigation menu / submenu
  const deleteNavigationMenu = async (id: string) => {
    try {
      const res = await fetch(`/api/navigation-menus/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const resData = await res.json();
      if (res.ok && resData.success && Array.isArray(resData.items)) {
        setNavigationMenus(resData.items);
        syncNavigationMenusToFirestore(resData.items, resData.deletedIds || [id]).catch(() => {});
        return { success: true, deletedIds: resData.deletedIds };
      }
      return { success: false, error: resData.error || 'Gagal menghapus menu.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Kesalahan jaringan saat menghapus menu.' };
    }
  };

  // Reorder / move relational navigation menus
  const reorderNavigationMenus = async (
    updates: Array<{ id: string; parent_id: string | null; menu_order: number }>
  ) => {
    try {
      const res = await fetch('/api/navigation-menus/reorder', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ updates }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && Array.isArray(resData.items)) {
        setNavigationMenus(resData.items);
        syncNavigationMenusToFirestore(resData.items).catch(() => {});
        return { success: true };
      }
      return { success: false, error: resData.error || 'Gagal mengubah urutan menu.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Kesalahan jaringan saat mengubah urutan.' };
    }
  };

  // Bulk update typography across menus
  const bulkUpdateNavigationTypography = async (payload: {
    scope: 'all' | 'main' | 'submenu';
    font_family?: NavFontFamily;
    font_size?: NavFontSize;
    font_weight?: NavFontWeight;
  }) => {
    try {
      const res = await fetch('/api/navigation-menus/typography', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(payload),
      });
      const resData = await res.json();
      if (res.ok && resData.success && Array.isArray(resData.items)) {
        setNavigationMenus(resData.items);
        syncNavigationMenusToFirestore(resData.items).catch(() => {});
        return { success: true };
      }
      return { success: false, error: resData.error || 'Gagal memperbarui pengaturan huruf.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Kesalahan jaringan.' };
    }
  };

  // Update top-right Header CTA button settings (unified Give Peace a Chance / Contact button)
  const updateHeaderCta = async (payload: Partial<HeaderConfig>) => {
    try {
      const res = await fetch('/api/header-cta', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(payload),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.headerConfig) {
        const nextHeaderConfig = resData.headerConfig as HeaderConfig;
        setContent((prev) => ({
          ...prev,
          headerConfig: {
            ...prev.headerConfig,
            ...nextHeaderConfig,
          },
        }));
        setDraftContent((prev) => ({
          ...prev,
          headerConfig: {
            ...prev.headerConfig,
            ...nextHeaderConfig,
          },
        }));
        return { success: true, headerConfig: nextHeaderConfig };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menyimpan pengaturan tombol pojok atas.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menyimpan pengaturan tombol pojok atas.',
      };
    }
  };

  // Upload & optimize Hero image to WebP
  const uploadHeroImage = async (fileName: string, mimeType: string, dataBase64: string) => {
    try {
      const res = await fetch('/api/hero-sections/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ fileName, mimeType, dataBase64 }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        fetchMedia().catch(() => {});
        return { success: true, image: resData.image as HeroImageUploadResult };
      }
      return { success: false, error: resData.error || 'Gagal mengunggah dan mengoptimalkan gambar.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Kesalahan jaringan saat mengunggah gambar.' };
    }
  };

  // Select existing Media Library image for Hero Slider
  const selectHeroMediaImage = async (mediaId: string) => {
    try {
      const res = await fetch('/api/hero-sections/select-media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ mediaId }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        return { success: true, image: resData.image as HeroImageUploadResult };
      }
      return { success: false, error: resData.error || 'Gagal memilih gambar dari Media Library.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Kesalahan jaringan saat memilih gambar.' };
    }
  };

  // Create new Hero section slide
  const createHeroSection = async (data: Partial<HeroSectionRecord>) => {
    try {
      const res = await fetch('/api/hero-sections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && Array.isArray(resData.items)) {
        setHeroSections(resData.items);
        syncHeroSectionsToFirestore(resData.items).catch(() => {});
        return { success: true, item: resData.item };
      }
      return { success: false, error: resData.error || 'Gagal menambahkan konten Hero.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Kesalahan jaringan saat menambahkan Hero.' };
    }
  };

  // Update & publish Hero section slide
  const updateHeroSection = async (id: string, data: Partial<HeroSectionRecord>) => {
    try {
      const res = await fetch(`/api/hero-sections/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && Array.isArray(resData.items)) {
        setHeroSections(resData.items);
        syncHeroSectionsToFirestore(resData.items).catch(() => {});
        return { success: true, item: resData.item };
      }
      return { success: false, error: resData.error || 'Gagal menyimpan dan mempublikasikan Hero.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Kesalahan jaringan saat menyimpan Hero.' };
    }
  };

  // Delete Hero section slide
  const deleteHeroSection = async (id: string) => {
    try {
      const res = await fetch(`/api/hero-sections/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const resData = await res.json();
      if (res.ok && resData.success && Array.isArray(resData.items)) {
        setHeroSections(resData.items);
        syncHeroSectionsToFirestore(resData.items, [id]).catch(() => {});
        return { success: true };
      }
      return { success: false, error: resData.error || 'Gagal menghapus slide Hero.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Kesalahan jaringan saat menghapus slide Hero.' };
    }
  };

  // Reorder Hero section slides
  const reorderHeroSections = async (orderedIds: string[]) => {
    try {
      const res = await fetch('/api/hero-sections/reorder', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ orderedIds }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && Array.isArray(resData.items)) {
        setHeroSections(resData.items);
        syncHeroSectionsToFirestore(resData.items).catch(() => {});
        return { success: true };
      }
      return { success: false, error: resData.error || 'Gagal mengubah urutan slide Hero.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Kesalahan jaringan saat mengubah urutan Hero.' };
    }
  };

  // Upload & optimize Website Logo (SVG prioritized, or PNG/WEBP/JPG -> alpha WebP)
  const uploadWebsiteLogo = async (fileName: string, mimeType: string, dataBase64: string) => {
    try {
      const res = await fetch('/api/website-identity/upload-logo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ fileName, mimeType, dataBase64 }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.logo) {
        fetchMedia().catch(() => {});
        return { success: true, logo: resData.logo as WebsiteLogoUploadResult };
      }
      return {
        success: false,
        error: resData.error || 'Gagal mengunggah dan mengoptimalkan logo website.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat mengunggah logo website.',
      };
    }
  };

  // Upload & generate multi-device Website Icon / Favicon (PNG, ICO, SVG)
  const uploadWebsiteFavicon = async (fileName: string, mimeType: string, dataBase64: string) => {
    try {
      const res = await fetch('/api/website-identity/upload-favicon', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ fileName, mimeType, dataBase64 }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.favicon) {
        fetchMedia().catch(() => {});
        return { success: true, favicon: resData.favicon as WebsiteFaviconUploadResult };
      }
      return {
        success: false,
        error: resData.error || 'Gagal mengunggah dan mengoptimalkan Website Icon.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat mengunggah Website Icon.',
      };
    }
  };

  // Select & optimize Logo or Favicon directly from Media Library
  const selectIdentityFromMedia = async (mediaId: string, target: 'logo' | 'favicon') => {
    try {
      const res = await fetch('/api/website-identity/select-media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ mediaId, target }),
      });
      const resData = await res.json();
      if (res.ok && resData.success) {
        return {
          success: true,
          logo: resData.logo as WebsiteLogoUploadResult | undefined,
          favicon: resData.favicon as WebsiteFaviconUploadResult | undefined,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memilih aset dari Media Library.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memilih aset dari Media Library.',
      };
    }
  };

  // Save & publish global Website Identity to database & public site
  const saveWebsiteIdentity = async (data: Partial<WebsiteIdentityRecord>) => {
    try {
      const res = await fetch('/api/website-identity', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.identity) {
        const saved: WebsiteIdentityRecord = resData.identity;
        setWebsiteIdentity(saved);
        setFooterBundle((prev) => ({
          ...prev,
          website_branding: {
            id: 'global',
            primary_logo_url: saved.logo_url,
            favicon_url: saved.favicon_url,
            updated_at: saved.updated_at,
          },
        }));
        setContent((prev) => ({
          ...prev,
          headerConfig: {
            ...prev.headerConfig,
            logoUrl: saved.logo_url,
          },
        }));
        syncWebsiteIdentityToFirestore(saved).catch(() => {});
        Promise.all([fetchMedia(), fetchAuditLogs()]).catch(() => {});
        return { success: true, identity: saved };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menyimpan dan mempublikasikan Website Identity.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menyimpan Website Identity.',
      };
    }
  };

  // Upload & optimize Thematic Area card image to WebP
  const uploadThematicImage = async (fileName: string, mimeType: string, dataBase64: string) => {
    try {
      const res = await fetch('/api/impact-thematic/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ fileName, mimeType, dataBase64 }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        fetchMedia().catch(() => {});
        return { success: true, image: resData.image as ThematicImageUploadResult };
      }
      return {
        success: false,
        error: resData.error || 'Gagal mengunggah dan mengoptimalkan gambar Thematic Area.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat mengunggah gambar Thematic Area.',
      };
    }
  };

  // Select & optimize Thematic Area card image from Media Library
  const selectThematicMediaImage = async (mediaId: string) => {
    try {
      const res = await fetch('/api/impact-thematic/select-media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ mediaId }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        return {
          success: true,
          image: resData.image as ThematicImageUploadResult,
          altText: resData.altText as string | undefined,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memilih gambar dari Media Library.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memilih gambar dari Media Library.',
      };
    }
  };

  // Save & publish Impact & Thematic Areas bundle to database & public website
  const saveImpactThematic = async (bundle: Partial<ImpactThematicBundle>) => {
    try {
      const res = await fetch('/api/impact-thematic', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(bundle),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const saved: ImpactThematicBundle = resData.data;
        setImpactThematic(saved);
        syncImpactThematicToFirestore(saved).catch(() => {});
        Promise.all([fetchMedia(), fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return { success: true, data: saved };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menyimpan dan mempublikasikan Impact & Thematic Areas.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menyimpan Impact & Thematic Areas.',
      };
    }
  };

  // Upload & optimize Story featured image to WebP
  const uploadStoryImage = async (fileName: string, mimeType: string, dataBase64: string) => {
    try {
      const res = await fetch('/api/stories/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ fileName, mimeType, dataBase64 }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        fetchMedia().catch(() => {});
        return { success: true, image: resData.image as StoryImageUploadResult };
      }
      return {
        success: false,
        error: resData.error || 'Gagal mengunggah dan mengoptimalkan gambar Story.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat mengunggah gambar Story.',
      };
    }
  };

  // Select & optimize Story image from Media Library
  const selectStoryMediaImage = async (mediaId: string) => {
    try {
      const res = await fetch('/api/stories/select-media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ mediaId }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        return {
          success: true,
          image: resData.image as StoryImageUploadResult,
          altText: resData.altText as string | undefined,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memilih gambar dari Media Library.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memilih gambar dari Media Library.',
      };
    }
  };

  // Create new Story record in Master Story Management
  const createStoryRecord = async (
    data: Partial<StoryRecord> & { markAsFeatured?: boolean }
  ) => {
    try {
      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.story && resData.data) {
        const savedBundle: FeaturedStoriesBundle = resData.data;
        const savedStory: StoryRecord = resData.story;
        setFeaturedStoriesBundle(savedBundle);
        syncStoryToFirestore(savedStory).catch(() => {});
        syncFeaturedStoriesBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([
          fetchAvailablePages(),
          fetchMedia(),
          fetchAuditLogs(),
          fetchHomepage(isPreviewMode),
        ]).catch(() => {});
        return { success: true, story: savedStory, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menyimpan story baru.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat membuat story baru.',
      };
    }
  };

  // Update existing Story record in Master Story Management
  const updateStoryRecord = async (
    id: string,
    data: Partial<StoryRecord> & { markAsFeatured?: boolean }
  ) => {
    try {
      const res = await fetch(`/api/stories/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.story && resData.data) {
        const savedBundle: FeaturedStoriesBundle = resData.data;
        const savedStory: StoryRecord = resData.story;
        setFeaturedStoriesBundle(savedBundle);
        syncStoryToFirestore(savedStory).catch(() => {});
        syncFeaturedStoriesBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([
          fetchAvailablePages(),
          fetchMedia(),
          fetchAuditLogs(),
          fetchHomepage(isPreviewMode),
        ]).catch(() => {});
        return { success: true, story: savedStory, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memperbarui story.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memperbarui story.',
      };
    }
  };

  // Delete Story record & clean up Featured Stories references
  const deleteStoryRecord = async (id: string) => {
    try {
      const res = await fetch(`/api/stories/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: FeaturedStoriesBundle = resData.data;
        setFeaturedStoriesBundle(savedBundle);
        deleteStoryFromFirestore(id).catch(() => {});
        syncFeaturedStoriesBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([
          fetchAvailablePages(),
          fetchMedia(),
          fetchAuditLogs(),
          fetchHomepage(isPreviewMode),
        ]).catch(() => {});
        return { success: true, deletedId: id, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menghapus story.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menghapus story.',
      };
    }
  };

  // Save & publish Featured Stories section configuration + curated display order
  const saveFeaturedStoriesSection = async (payload: {
    section?: Partial<FeaturedStoriesSectionConfig>;
    featured_stories?: Partial<FeaturedStoryItemRecord>[];
  }) => {
    try {
      const res = await fetch('/api/featured-stories-section', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(payload),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: FeaturedStoriesBundle = resData.data;
        setFeaturedStoriesBundle(savedBundle);
        syncFeaturedStoriesBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return { success: true, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menyimpan dan mempublikasikan Featured Stories.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menyimpan Featured Stories.',
      };
    }
  };

  // Upload & optimize Community Voice image to WebP via Sharp
  const uploadCommunityVoiceImage = async (
    fileName: string,
    mimeType: string,
    dataBase64: string
  ) => {
    try {
      const res = await fetch('/api/community-voices/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ fileName, mimeType, dataBase64 }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        fetchMedia().catch(() => {});
        return { success: true, image: resData.image as CommunityVoiceImageUploadResult };
      }
      return {
        success: false,
        error: resData.error || 'Gagal mengunggah dan mengoptimalkan gambar Community Voice.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat mengunggah gambar Community Voice.',
      };
    }
  };

  // Select & optimize Community Voice image from Media Library
  const selectCommunityVoiceMediaImage = async (mediaId: string) => {
    try {
      const res = await fetch('/api/community-voices/select-media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ mediaId }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        return {
          success: true,
          image: resData.image as CommunityVoiceImageUploadResult,
          altText: resData.altText as string | undefined,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memilih gambar dari Media Library.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memilih gambar dari Media Library.',
      };
    }
  };

  // Create new Community Voice record
  const createCommunityVoiceRecord = async (data: Partial<CommunityVoiceRecord>) => {
    try {
      const res = await fetch('/api/community-voices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.voice && resData.data) {
        const savedBundle: CommunityVoicesBundle = resData.data;
        const savedVoice: CommunityVoiceRecord = resData.voice;
        setCommunityVoicesBundle(savedBundle);
        syncCommunityVoiceToFirestore(savedVoice).catch(() => {});
        syncCommunityVoicesBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([fetchMedia(), fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return { success: true, voice: savedVoice, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menyimpan suara komunitas baru.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menyimpan suara komunitas.',
      };
    }
  };

  // Update existing Community Voice record
  const updateCommunityVoiceRecord = async (
    id: string,
    data: Partial<CommunityVoiceRecord>
  ) => {
    try {
      const res = await fetch(`/api/community-voices/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.voice && resData.data) {
        const savedBundle: CommunityVoicesBundle = resData.data;
        const savedVoice: CommunityVoiceRecord = resData.voice;
        setCommunityVoicesBundle(savedBundle);
        syncCommunityVoiceToFirestore(savedVoice).catch(() => {});
        syncCommunityVoicesBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([fetchMedia(), fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return { success: true, voice: savedVoice, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memperbarui suara komunitas.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memperbarui suara komunitas.',
      };
    }
  };

  // Delete Community Voice record
  const deleteCommunityVoiceRecord = async (id: string) => {
    try {
      const res = await fetch(`/api/community-voices/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: CommunityVoicesBundle = resData.data;
        setCommunityVoicesBundle(savedBundle);
        deleteCommunityVoiceFromFirestore(id).catch(() => {});
        syncCommunityVoicesBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([fetchMedia(), fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return { success: true, deletedId: id, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menghapus suara komunitas.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menghapus suara komunitas.',
      };
    }
  };

  // Save & publish Community Voices section heading + slider display order
  const saveCommunityVoicesSection = async (payload: {
    section?: Partial<CommunityVoicesSectionConfig>;
    orderedVoiceIds?: string[];
  }) => {
    try {
      const res = await fetch('/api/community-voices-section', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(payload),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: CommunityVoicesBundle = resData.data;
        setCommunityVoicesBundle(savedBundle);
        syncCommunityVoicesBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return { success: true, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menyimpan pengaturan section Community Voices.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menyimpan section Community Voices.',
      };
    }
  };

  // Upload & optimize Impact & Ongoing Projects background image (Desktop + Mobile WebP) via Sharp
  const uploadImpactProjectsImage = async (
    fileName: string,
    mimeType: string,
    dataBase64: string,
    altText?: string
  ) => {
    try {
      const res = await fetch('/api/impact-projects/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ fileName, mimeType, dataBase64, altText }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        fetchMedia().catch(() => {});
        return { success: true, image: resData.image as ImpactProjectsImageUploadResult };
      }
      return {
        success: false,
        error: resData.error || 'Gagal mengunggah dan mengoptimalkan gambar background.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat mengunggah gambar background.',
      };
    }
  };

  // Select & optimize Impact & Ongoing Projects background image from Media Library
  const selectImpactProjectsMediaImage = async (mediaId: string) => {
    try {
      const res = await fetch('/api/impact-projects/select-media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ mediaId }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        return {
          success: true,
          image: resData.image as ImpactProjectsImageUploadResult,
          altText: resData.altText as string | undefined,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memilih gambar dari Media Library.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memilih gambar dari Media Library.',
      };
    }
  };

  // Save & publish Impact & Ongoing Projects section + optional Strategic Pillars order
  const saveImpactProjectsSection = async (payload: {
    section?: Partial<ImpactProjectsSectionRecord>;
    orderedPillarIds?: string[];
  }) => {
    try {
      const res = await fetch('/api/impact-projects-section', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(payload),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: ImpactProjectsBundle = resData.data;
        setImpactProjectsBundle(savedBundle);
        syncImpactProjectsBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return { success: true, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menyimpan pengaturan section Impact & Ongoing Projects.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menyimpan section Impact & Ongoing Projects.',
      };
    }
  };

  // Create new Strategic Pillar record
  const createStrategicPillarRecord = async (data: Partial<StrategicPillarRecord>) => {
    try {
      const res = await fetch('/api/strategic-pillars', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.pillar && resData.data) {
        const savedBundle: ImpactProjectsBundle = resData.data;
        const savedPillar: StrategicPillarRecord = resData.pillar;
        setImpactProjectsBundle(savedBundle);
        syncStrategicPillarToFirestore(savedPillar).catch(() => {});
        syncImpactProjectsBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return { success: true, pillar: savedPillar, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menambahkan Strategic Pillar baru.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menambahkan Strategic Pillar.',
      };
    }
  };

  // Update existing Strategic Pillar record
  const updateStrategicPillarRecord = async (
    id: string,
    data: Partial<StrategicPillarRecord>
  ) => {
    try {
      const res = await fetch(`/api/strategic-pillars/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.pillar && resData.data) {
        const savedBundle: ImpactProjectsBundle = resData.data;
        const savedPillar: StrategicPillarRecord = resData.pillar;
        setImpactProjectsBundle(savedBundle);
        syncStrategicPillarToFirestore(savedPillar).catch(() => {});
        syncImpactProjectsBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return { success: true, pillar: savedPillar, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memperbarui Strategic Pillar.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memperbarui Strategic Pillar.',
      };
    }
  };

  // Delete Strategic Pillar record
  const deleteStrategicPillarRecord = async (id: string) => {
    try {
      const res = await fetch(`/api/strategic-pillars/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: ImpactProjectsBundle = resData.data;
        setImpactProjectsBundle(savedBundle);
        deleteStrategicPillarFromFirestore(id).catch(() => {});
        syncImpactProjectsBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return { success: true, deletedId: id, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menghapus Strategic Pillar.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menghapus Strategic Pillar.',
      };
    }
  };

  // Upload & optimize Organization Logo for Footer (SVG, PNG, WEBP, JPG)
  const uploadFooterLogo = async (fileName: string, mimeType: string, dataBase64: string) => {
    try {
      const res = await fetch('/api/footer/upload-logo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ fileName, mimeType, dataBase64 }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.logo) {
        fetchMedia().catch(() => {});
        return { success: true, logo: resData.logo as WebsiteLogoUploadResult };
      }
      return {
        success: false,
        error: resData.error || 'Gagal mengunggah dan mengoptimalkan logo organisasi.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat mengunggah logo organisasi.',
      };
    }
  };

  // Select & optimize Organization Logo from Media Library for Footer
  const selectFooterLogoFromMedia = async (mediaId: string) => {
    try {
      const res = await fetch('/api/footer/select-media-logo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ mediaId }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.logo) {
        return {
          success: true,
          logo: resData.logo as WebsiteLogoUploadResult,
          altText: resData.altText as string | undefined,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memilih logo dari Media Library.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memilih logo dari Media Library.',
      };
    }
  };

  // Save staged Footer draft (Edit -> Preview -> Save step before Publish)
  const saveFooterDraft = async (payload: Partial<FooterManagementBundle>) => {
    try {
      const res = await fetch('/api/footer-bundle/draft', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(payload),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.draft) {
        setFooterDraftBundle(resData.draft);
        setHasFooterUnpublishedDraft(true);
        fetchAuditLogs().catch(() => {});
        return { success: true, draft: resData.draft as FooterManagementBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menyimpan draft Footer & Contact.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menyimpan draft Footer.',
      };
    }
  };

  // Discard staged Footer draft
  const discardFooterDraft = async () => {
    try {
      const res = await fetch('/api/footer-bundle/draft', {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.published) {
        setFooterBundle(resData.published);
        setFooterDraftBundle(null);
        setHasFooterUnpublishedDraft(false);
        return { success: true, published: resData.published as FooterManagementBundle };
      }
      return { success: false, error: resData.error || 'Gagal membatalkan draft.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Kesalahan jaringan.' };
    }
  };

  // Publish Global Footer & Contact settings across the entire website
  const publishFooterBundle = async (payload?: Partial<FooterManagementBundle>) => {
    try {
      const res = await fetch('/api/footer-bundle/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(payload || {}),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const publishedData: FooterManagementBundle = resData.data;
        setFooterBundle(publishedData);
        setFooterDraftBundle(null);
        setHasFooterUnpublishedDraft(false);
        syncFooterBundleToFirestore(
          publishedData,
          resData.deletedMenuIds || [],
          resData.deletedLocationIds || []
        ).catch(() => {});
        Promise.all([fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return { success: true, data: publishedData };
      }
      return {
        success: false,
        error: resData.error || 'Gagal mempublikasikan Footer & Contact ke website.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat mempublikasikan Footer.',
      };
    }
  };

  // Upload & optimize Volunteer photo (JPG, PNG, WEBP -> WebP + Original Archive)
  const uploadVolunteerImage = async (
    fileName: string,
    mimeType: string,
    dataBase64: string,
    altText?: string
  ) => {
    try {
      const res = await fetch('/api/volunteers/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ fileName, mimeType, dataBase64, altText }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        fetchMedia().catch(() => {});
        return { success: true, image: resData.image as VolunteerImageUploadResult };
      }
      return {
        success: false,
        error: resData.error || 'Gagal mengunggah dan mengoptimasi foto volunteer.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat mengunggah foto volunteer.',
      };
    }
  };

  // Select Volunteer photo from Media Library
  const selectVolunteerMediaImage = async (mediaId: string) => {
    try {
      const res = await fetch('/api/volunteers/select-media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ mediaId }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        return {
          success: true,
          image: resData.image as VolunteerImageUploadResult,
          altText: resData.altText as string | undefined,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memilih foto dari Media Library.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memilih foto dari Media Library.',
      };
    }
  };

  // Save & publish International Volunteers Section Settings, Statistics & Carousel Order
  const saveVolunteersSection = async (payload: {
    settings?: Partial<VolunteerSectionSettingsRecord>;
    stats?: Partial<VolunteerStatRecord>[];
    orderedVolunteerIds?: string[];
  }) => {
    try {
      const res = await fetch('/api/volunteers-section', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(payload),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: InternationalVolunteersBundle = resData.data;
        setVolunteersBundle(savedBundle);
        syncVolunteersBundleToFirestore(savedBundle, resData.deletedStatIds || []).catch(() => {});
        Promise.all([fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return { success: true, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menyimpan pengaturan International Volunteers Section.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menyimpan International Volunteers Section.',
      };
    }
  };

  // Create new Volunteer Profile
  const createVolunteerRecord = async (data: Partial<VolunteerRecord>) => {
    try {
      const res = await fetch('/api/volunteers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: InternationalVolunteersBundle = resData.data;
        setVolunteersBundle(savedBundle);
        if (resData.volunteer) {
          syncVolunteerToFirestore(resData.volunteer).catch(() => {});
        }
        syncVolunteersBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return {
          success: true,
          volunteer: resData.volunteer as VolunteerRecord,
          data: savedBundle,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menambahkan profil volunteer baru.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menambahkan volunteer.',
      };
    }
  };

  // Update existing Volunteer Profile
  const updateVolunteerRecord = async (id: string, data: Partial<VolunteerRecord>) => {
    try {
      const res = await fetch(`/api/volunteers/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: InternationalVolunteersBundle = resData.data;
        setVolunteersBundle(savedBundle);
        if (resData.volunteer) {
          syncVolunteerToFirestore(resData.volunteer).catch(() => {});
        }
        syncVolunteersBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return {
          success: true,
          volunteer: resData.volunteer as VolunteerRecord,
          data: savedBundle,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memperbarui profil volunteer.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memperbarui volunteer.',
      };
    }
  };

  // Delete Volunteer Profile
  const deleteVolunteerRecord = async (id: string) => {
    try {
      const res = await fetch(`/api/volunteers/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: InternationalVolunteersBundle = resData.data;
        setVolunteersBundle(savedBundle);
        deleteVolunteerFromFirestore(id).catch(() => {});
        syncVolunteersBundleToFirestore(savedBundle).catch(() => {});
        Promise.all([fetchAuditLogs(), fetchHomepage(isPreviewMode)]).catch(() => {});
        return {
          success: true,
          deletedId: id,
          data: savedBundle,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menghapus profil volunteer.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menghapus volunteer.',
      };
    }
  };

  // Upload & optimize Our Team studio portrait (PNG/WEBP/JPG -> white-flattened WebP)
  const uploadTeamMemberImage = async (
    fileName: string,
    mimeType: string,
    dataBase64: string,
    altText?: string
  ) => {
    try {
      const res = await fetch('/api/our-team/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ fileName, mimeType, dataBase64, altText }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        fetchMedia().catch(() => {});
        return { success: true, image: resData.image as TeamMemberImageUploadResult };
      }
      return {
        success: false,
        error: resData.error || 'Gagal mengunggah dan mengoptimasi foto tim.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat mengunggah foto tim.',
      };
    }
  };

  // Select Our Team portrait from Media Library
  const selectTeamMemberMediaImage = async (mediaId: string) => {
    try {
      const res = await fetch('/api/our-team/select-media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify({ mediaId }),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.image) {
        return {
          success: true,
          image: resData.image as TeamMemberImageUploadResult,
          altText: resData.altText as string | undefined,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memilih foto dari Media Library.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memilih foto dari Media Library.',
      };
    }
  };

  // Save Our Team Page Settings & Member Ordering
  const saveOurTeamSection = async (payload: {
    settings?: Partial<OurTeamSettingsRecord>;
    orderedMemberIds?: string[];
  }) => {
    try {
      const res = await fetch('/api/our-team-section', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(payload),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: OurTeamBundle = resData.data;
        setOurTeamBundle(savedBundle);
        syncOurTeamBundleToFirestore(savedBundle).catch(() => {});
        fetchAuditLogs().catch(() => {});
        return { success: true, data: savedBundle };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menyimpan pengaturan halaman Our Team.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menyimpan halaman Our Team.',
      };
    }
  };

  // Create new Team Member
  const createTeamMemberRecord = async (data: Partial<TeamMemberRecord>) => {
    try {
      const res = await fetch('/api/our-team/members', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: OurTeamBundle = resData.data;
        setOurTeamBundle(savedBundle);
        if (resData.member) {
          syncTeamMemberToFirestore(resData.member).catch(() => {});
        }
        syncOurTeamBundleToFirestore(savedBundle).catch(() => {});
        fetchAuditLogs().catch(() => {});
        return {
          success: true,
          member: resData.member as TeamMemberRecord,
          data: savedBundle,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menambahkan anggota tim baru.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menambahkan anggota tim.',
      };
    }
  };

  // Update existing Team Member
  const updateTeamMemberRecord = async (id: string, data: Partial<TeamMemberRecord>) => {
    try {
      const res = await fetch(`/api/our-team/members/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: OurTeamBundle = resData.data;
        setOurTeamBundle(savedBundle);
        if (resData.member) {
          syncTeamMemberToFirestore(resData.member).catch(() => {});
        }
        syncOurTeamBundleToFirestore(savedBundle).catch(() => {});
        fetchAuditLogs().catch(() => {});
        return {
          success: true,
          member: resData.member as TeamMemberRecord,
          data: savedBundle,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal memperbarui profil anggota tim.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat memperbarui anggota tim.',
      };
    }
  };

  // Delete Team Member
  const deleteTeamMemberRecord = async (id: string) => {
    try {
      const res = await fetch(`/api/our-team/members/${id}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const resData = await res.json();
      if (res.ok && resData.success && resData.data) {
        const savedBundle: OurTeamBundle = resData.data;
        setOurTeamBundle(savedBundle);
        deleteTeamMemberFromFirestore(id).catch(() => {});
        syncOurTeamBundleToFirestore(savedBundle).catch(() => {});
        fetchAuditLogs().catch(() => {});
        return {
          success: true,
          deletedId: id,
          data: savedBundle,
        };
      }
      return {
        success: false,
        error: resData.error || 'Gagal menghapus anggota tim.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err.message || 'Kesalahan jaringan saat menghapus anggota tim.',
      };
    }
  };

  // Restore revision
  const restoreRevision = async (id: string) => {
    try {
      const res = await fetch(`/api/revisions/${id}/restore`, {
        method: 'POST',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (data.success && data.content) {
        setDraftContent(data.content);
        if (isPreviewMode) {
          setContent(data.content);
        }
        await Promise.all([fetchRevisions(), fetchAuditLogs()]);
        return { success: true, content: data.content };
      }
      return { success: false, error: data.error || 'Failed to restore revision' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  // Admin Users RBAC
  const createAdminUser = async (data: Partial<AdminAccountRecord>) => {
    try {
      const res = await fetch('/api/admin-users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (resData.success && resData.account) {
        await Promise.all([fetchAdminUsers(), fetchAuditLogs()]);
        return { success: true, account: resData.account };
      }
      return { success: false, error: resData.error || 'Failed to create admin user' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updateAdminUser = async (uid: string, data: Partial<AdminAccountRecord>) => {
    try {
      const res = await fetch(`/api/admin-users/${uid}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader(),
        },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (resData.success && resData.account) {
        await Promise.all([fetchAdminUsers(), fetchAuditLogs()]);
        return { success: true, account: resData.account };
      }
      return { success: false, error: resData.error || 'Failed to update admin user' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const deleteAdminUser = async (uid: string) => {
    try {
      const res = await fetch(`/api/admin-users/${uid}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const resData = await res.json();
      if (resData.success) {
        await Promise.all([fetchAdminUsers(), fetchAuditLogs()]);
        return { success: true };
      }
      return { success: false, error: resData.error || 'Failed to remove admin user' };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  };

  const updatePartnersBundle = async (payload: Partial<PartnersCmsBundle>) => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/site-content/partners', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(getAuthHeader() as Record<string, string>),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success && data.partners) {
        setSiteContent((prev) => ({ ...prev, partners: data.partners }));
        syncSitePageToFirestore('partners', data.partners).catch((err) =>
          console.warn('Firestore partners cloud sync skipped:', err)
        );
        await fetchAuditLogs();
        return { success: true, partners: data.partners as PartnersCmsBundle };
      }
      return { success: false, error: data.error || 'Failed to update Partners content.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' };
    } finally {
      setIsSaving(false);
    }
  };

  const updatePoliciesBundle = async (payload: Partial<PoliciesCmsBundle>) => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/site-content/policies', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(getAuthHeader() as Record<string, string>),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success && data.policies) {
        setSiteContent((prev) => ({ ...prev, policies: data.policies }));
        syncSitePageToFirestore('policies', data.policies).catch((err) =>
          console.warn('Firestore policies cloud sync skipped:', err)
        );
        await fetchAuditLogs();
        return { success: true, policies: data.policies as PoliciesCmsBundle };
      }
      return { success: false, error: data.error || 'Failed to update Policies content.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' };
    } finally {
      setIsSaving(false);
    }
  };

  const updateInstitutionalWorkBundle = async (payload: Partial<InstitutionalWorkCmsBundle>) => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/site-content/institutional-work', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(getAuthHeader() as Record<string, string>),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success && data.institutionalWork) {
        setSiteContent((prev) => ({ ...prev, institutionalWork: data.institutionalWork }));
        syncSitePageToFirestore('institutional_work', data.institutionalWork).catch((err) =>
          console.warn('Firestore institutional work cloud sync skipped:', err)
        );
        await fetchAuditLogs();
        return { success: true, institutionalWork: data.institutionalWork as InstitutionalWorkCmsBundle };
      }
      return { success: false, error: data.error || 'Failed to update Institutional Work content.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' };
    } finally {
      setIsSaving(false);
    }
  };

  const updateProgramsBundle = async (payload: Partial<ProgramsCmsBundle>) => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/site-content/programs', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(getAuthHeader() as Record<string, string>),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.success && data.programs) {
        setSiteContent((prev) => ({ ...prev, programs: data.programs }));
        syncSitePageToFirestore('programs', data.programs).catch((err) =>
          console.warn('Firestore programs cloud sync skipped:', err)
        );
        await fetchAuditLogs();
        return { success: true, programs: data.programs as ProgramsCmsBundle };
      }
      return { success: false, error: data.error || 'Failed to update Programs content.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' };
    } finally {
      setIsSaving(false);
    }
  };

  const uploadSiteContentImage = async (
    fileName: string,
    dataUrl: string,
    category?: string,
    alt?: string
  ) => {
    try {
      const res = await fetch('/api/site-content/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(getAuthHeader() as Record<string, string>),
        },
        body: JSON.stringify({ fileName, dataUrl, category, alt }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.url) {
        await fetchMedia();
        return {
          success: true,
          url: data.url as string,
          width: data.width as number,
          height: data.height as number,
          size: data.size as number,
        };
      }
      return { success: false, error: data.error || 'Failed to upload image.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' };
    }
  };

  const updateInquiryStatus = async (id: string, status: InquiryStatus, adminNotes?: string) => {
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(getAuthHeader() as Record<string, string>),
        },
        body: JSON.stringify({ status, adminNotes }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.inquiry) {
        setInquiries((prev) => prev.map((item) => (item.id === id ? data.inquiry : item)));
        await fetchAuditLogs();
        return { success: true, inquiry: data.inquiry as InquirySubmissionRecord };
      }
      return { success: false, error: data.error || 'Failed to update inquiry.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' };
    }
  };

  const deleteInquiryRecord = async (id: string) => {
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeader() as Record<string, string>,
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setInquiries((prev) => prev.filter((item) => item.id !== id));
        await fetchAuditLogs();
        return { success: true };
      }
      return { success: false, error: data.error || 'Failed to delete inquiry.' };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' };
    }
  };

  const syncAllToFirestoreCloud = async () => {
    const syncedModules: string[] = [];
    try {
      const fb = await loadFirebase();
      if (!fb.auth.currentUser || !fb.auth.currentUser.emailVerified) {
        return {
          success: false,
          syncedModules,
          error: 'Sign in with Google first to authorize live Firestore Cloud Database sync.',
        };
      }
      await syncNavigationMenusToFirestore(navigationMenus);
      syncedModules.push('Navigation Menus');
      await syncHeroSectionsToFirestore(heroSections);
      syncedModules.push('Hero Sections');
      await syncWebsiteIdentityToFirestore(websiteIdentity);
      syncedModules.push('Website Identity');
      await syncImpactThematicToFirestore(impactThematic);
      syncedModules.push('Impact & Thematic Areas');
      await syncFeaturedStoriesBundleToFirestore(featuredStoriesBundle);
      syncedModules.push('Stories & Featured');
      await syncCommunityVoicesBundleToFirestore(communityVoicesBundle);
      syncedModules.push('Community Voices');
      await syncImpactProjectsBundleToFirestore(impactProjectsBundle);
      syncedModules.push('Impact Projects & Pillars');
      await syncFooterBundleToFirestore(footerBundle);
      syncedModules.push('Footer & Contacts');
      await syncVolunteersBundleToFirestore(volunteersBundle);
      syncedModules.push('International Volunteers');
      await syncOurTeamBundleToFirestore(ourTeamBundle);
      syncedModules.push('Our Team');
      await syncAllSitePagesToFirestore(siteContent);
      syncedModules.push('Partners, Policies, Work & Programs');
      setIsFirebaseCloudConnected(true);
      return { success: true, syncedModules };
    } catch (err: any) {
      return {
        success: false,
        syncedModules,
        error: err?.message || 'Cloud sync failed.',
      };
    }
  };

  const exportSystemBackup = async () => {
    try {
      const res = await fetch('/api/system/export-backup', {
        headers: getAuthHeader() as Record<string, string>,
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        return { success: false, error: errData.error || 'Failed to export backup.' };
      }
      const data = await res.json();
      await fetchAuditLogs();
      return { success: true, data };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Network error' };
    }
  };

  return (
    <CmsContext.Provider
      value={{
        content,
        draftContent,
        isPreviewMode,
        setIsPreviewMode,
        isLoading,
        isSaving,
        error,
        user,
        isAdminDrawerOpen,
        setIsAdminDrawerOpen,
        activeAdminTab,
        setActiveAdminTab,
        pages,
        media,
        labels,
        projects,
        revisions,
        auditLogs,
        adminUsers,
        navigationMenus,
        availablePages,
        isNavLoading,
        heroSections,
        isHeroLoading,
        websiteIdentity,
        isIdentityLoading,
        impactThematic,
        isImpactThematicLoading,
        featuredStoriesBundle,
        isFeaturedStoriesLoading,
        communityVoicesBundle,
        isCommunityVoicesLoading,
        impactProjectsBundle,
        isImpactProjectsLoading,
        footerBundle,
        footerDraftBundle,
        hasFooterUnpublishedDraft,
        isFooterLoading,
        volunteersBundle,
        isVolunteersLoading,
        ourTeamBundle,
        isOurTeamLoading,
        siteContent,
        isSiteContentLoading,
        inquiries,
        isInquiriesLoading,
        isFirebaseCloudConnected,
        isSafeguardingModalOpen,
        setIsSafeguardingModalOpen,
        selectedCmsStory,
        setSelectedCmsStory,
        login,
        loginWithGoogle,
        setupInitialPassword,
        changeAdminPassword,
        logout,
        saveHomepageDraft,
        publishHomepageToLive,
        unpublishHomepageToDraft,
        resetHomepageToDefaults,
        fetchPages,
        createPage,
        updatePage,
        deletePage,
        duplicatePage,
        archivePage,
        restorePage,
        publishPage,
        unpublishPage,
        fetchLabels,
        createLabel,
        updateLabel,
        deleteLabel,
        fetchProjects,
        createProject,
        updateProject,
        deleteProject,
        fetchMedia,
        uploadMedia,
        deleteMedia,
        updateMediaMeta,
        updateNavigation,
        fetchNavigationMenus,
        fetchAvailablePages,
        createNavigationMenu,
        updateNavigationMenu,
        deleteNavigationMenu,
        reorderNavigationMenus,
        bulkUpdateNavigationTypography,
        updateHeaderCta,
        fetchHeroSections,
        uploadHeroImage,
        selectHeroMediaImage,
        createHeroSection,
        updateHeroSection,
        deleteHeroSection,
        reorderHeroSections,
        fetchWebsiteIdentity,
        uploadWebsiteLogo,
        uploadWebsiteFavicon,
        selectIdentityFromMedia,
        saveWebsiteIdentity,
        maintenanceConfig,
        isMaintenanceLoading,
        fetchMaintenanceConfig,
        saveMaintenanceConfig,
        uploadMaintenanceIllustration,
        fetchImpactThematic,
        uploadThematicImage,
        selectThematicMediaImage,
        saveImpactThematic,
        fetchFeaturedStoriesBundle,
        uploadStoryImage,
        selectStoryMediaImage,
        createStoryRecord,
        updateStoryRecord,
        deleteStoryRecord,
        saveFeaturedStoriesSection,
        fetchCommunityVoicesBundle,
        uploadCommunityVoiceImage,
        selectCommunityVoiceMediaImage,
        createCommunityVoiceRecord,
        updateCommunityVoiceRecord,
        deleteCommunityVoiceRecord,
        saveCommunityVoicesSection,
        fetchImpactProjectsBundle,
        uploadImpactProjectsImage,
        selectImpactProjectsMediaImage,
        saveImpactProjectsSection,
        createStrategicPillarRecord,
        updateStrategicPillarRecord,
        deleteStrategicPillarRecord,
        fetchFooterBundle,
        uploadFooterLogo,
        selectFooterLogoFromMedia,
        saveFooterDraft,
        discardFooterDraft,
        publishFooterBundle,
        fetchVolunteersBundle,
        uploadVolunteerImage,
        selectVolunteerMediaImage,
        saveVolunteersSection,
        createVolunteerRecord,
        updateVolunteerRecord,
        deleteVolunteerRecord,
        fetchOurTeamBundle,
        uploadTeamMemberImage,
        selectTeamMemberMediaImage,
        saveOurTeamSection,
        createTeamMemberRecord,
        updateTeamMemberRecord,
        deleteTeamMemberRecord,
        fetchRevisions,
        restoreRevision,
        fetchAuditLogs,
        fetchAdminUsers,
        createAdminUser,
        updateAdminUser,
        deleteAdminUser,
        fetchSiteContent,
        updatePartnersBundle,
        updatePoliciesBundle,
        updateInstitutionalWorkBundle,
        updateProgramsBundle,
        uploadSiteContentImage,
        fetchInquiries,
        updateInquiryStatus,
        deleteInquiryRecord,
        syncAllToFirestoreCloud,
        exportSystemBackup,
        refreshAll,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
};

export const useCms = (): CmsContextType => {
  const context = useContext(CmsContext);
  if (!context) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return context;
};
