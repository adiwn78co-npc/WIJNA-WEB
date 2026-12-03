import { StorySlideData, FeaturedStoryData, VolunteerStoryData, ActiveDrawer } from '../types';

export interface ImpactSloganSlide {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  imageAlt: string;
  accentColor: string;
}

export interface ImpactSectionData {
  eyebrow?: string;
  title: string;
  highlightedWord: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string; // e.g. 'drawer:impact' or '/pages/our-impact' or custom url
  slogans: ImpactSloganSlide[];
}

export interface StatItem {
  id: string;
  value: string;
  suffix?: string;
  label: string;
  sublabel?: string;
  color?: string;
  reportingPeriod?: string;
  dataSource?: string;
  order?: number;
}

export interface SdgGoalItem {
  id: string;
  number: number;
  code: string; // e.g. 'SDG 16'
  name: string; // e.g. 'Peace, Justice & Strong Institutions'
  description: string;
  color: string;
  iconName?: string;
}

export interface ImpactDrawerData {
  badge: string;
  headline: string;
  introText: string;
  stats: StatItem[];
  impactStreams: {
    id: string;
    title: string;
    description: string;
    color?: string;
  }[];
  sdgGoals?: SdgGoalItem[];
}

export interface AboutDrawerData {
  badge: string;
  headline: string;
  story: string;
  mission: string;
  vision: string;
  coreValues: { title: string; desc: string }[];
  hubs: { name: string; location: string; focus: string }[];
}

export interface WorkPillarItem {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  color: string;
}

export interface WorkDrawerData {
  badge: string;
  headline: string;
  intro: string;
  pillars: WorkPillarItem[];
}

export interface ContactInfoData {
  email: string;
  phone: string;
  address: string;
  offices: string[];
}

export interface NavItemConfig {
  id: string;
  label: string;
  type: 'drawer' | 'page' | 'external';
  targetDrawer?: ActiveDrawer;
  targetPageSlug?: string;
  url?: string;
  isButton?: boolean;
}

export type MenuDestinationType = 'internal_page' | 'custom_url' | 'dropdown_only';

export type NavFontFamily = 'plus-jakarta' | 'newsreader' | 'dm-sans' | 'outfit' | 'lora';

export type NavFontSize = '12px' | '13px' | '14px' | '15px' | '16px' | '18px';

export type NavFontWeight = 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold';

export interface NavigationMenuItem {
  id: string;
  title: string;
  parent_id: string | null;
  destination_type: MenuDestinationType;
  page_id: string | null;
  custom_url: string | null;
  open_in_new_tab: boolean;
  menu_order: number;
  font_family: NavFontFamily;
  font_size: NavFontSize;
  font_weight: NavFontWeight;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface AvailableInternalPage {
  id: string;
  title: string;
  path: string;
  group: 'Halaman Utama Website' | 'Halaman Cerita & Artikel' | 'Cerita Volunteer Internasional';
}

export type HeroFocalPreset =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'
  | 'custom';

export type HeroCtaDestinationType = 'internal_page' | 'custom_url';

export interface HeroCtaButtonRecord {
  id: string;
  hero_id: string;
  button_text: string;
  destination_type: HeroCtaDestinationType;
  page_id: string | null;
  custom_url: string | null;
  open_in_new_tab: boolean;
  display_order: number;
  is_active: boolean;
}

export interface HeroSectionRecord {
  id: string;
  slide_number: string; // '01', '02', etc. (locked to WIJNA theme rotation)
  title: string;
  description: string;
  image_url: string;
  image_alt: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  image_focal_position: string; // preset key or 'custom:X,Y' (0-100)
  display_order: number;
  is_active: boolean;
  cta_buttons: HeroCtaButtonRecord[];
  created_at?: string;
  updated_at?: string;
}

export interface HeroImageUploadResult {
  image_url: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  format: string;
}

export interface WebsiteIdentityRecord {
  id: string; // Always 'global' — single active configuration
  site_name: string;
  logo_url: string;
  logo_original_name: string;
  logo_file_size: number;
  logo_original_size: number;
  logo_width: number;
  logo_height: number;
  logo_mime_type: string;
  favicon_url: string;
  favicon_16_url: string;
  favicon_32_url: string;
  apple_touch_icon_url: string;
  shortcut_icon_192_url: string;
  favicon_original_name: string;
  favicon_file_size: number;
  favicon_original_size: number;
  favicon_mime_type: string;
  updated_at: string;
}

export interface WebsiteLogoUploadResult {
  logo_url: string;
  logo_original_name: string;
  logo_file_size: number;
  logo_original_size: number;
  logo_width: number;
  logo_height: number;
  logo_mime_type: string;
  format: string;
}

export interface WebsiteFaviconUploadResult {
  favicon_url: string;
  favicon_16_url: string;
  favicon_32_url: string;
  apple_touch_icon_url: string;
  shortcut_icon_192_url: string;
  favicon_original_name: string;
  favicon_file_size: number;
  favicon_original_size: number;
  favicon_mime_type: string;
  format: string;
}

export interface HeaderConfig {
  logoMark?: string;
  logoText?: string;
  logoUrl?: string;
  partnerButtonText?: string;
  partnerButtonTarget?: ActiveDrawer | string;
  partnerButtonDestinationType?: 'internal_page' | 'custom_url';
  partnerButtonCustomUrl?: string;
  partnerButtonOpenInNewTab?: boolean;
  showPartnerButton?: boolean;
  showHeader?: boolean;
}

export interface ThematicPillarCardData {
  id: string;
  number: string;
  tag: string;
  title: string;
  description: string;
  imageUrl: string;
  overlayClass: string;
  patternVariant?: 1 | 2 | 3 | 4;
  detailLink?: string;
}

export interface ThematicPillarsSectionData {
  headline: string;
  pillars: ThematicPillarCardData[];
}

export type ThematicDestinationType = 'internal_page' | 'custom_url' | 'none';

export interface ImpactSectionHeadingConfig {
  id: string; // 'global'
  section_title: string;
  section_subtitle: string;
  is_active: boolean;
  updated_at: string;
}

export interface ThematicAreaRecord {
  id: string;
  area_number: string; // '01', '02', '03'
  label: string;
  title: string;
  description: string;
  image_url: string;
  image_alt: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  focal_position: string; // preset key or 'custom:X,Y'
  destination_type: ThematicDestinationType;
  page_id: string | null;
  custom_url: string | null;
  open_in_new_tab: boolean;
  display_order: number;
  is_active: boolean;
  updated_at: string;
}

export interface DisplayedSdgRecord {
  id: string;
  sdg_number: number; // 1..17 (official UN SDG catalog)
  display_order: number;
  is_active: boolean;
}

export interface ThematicSdgRelationRecord {
  id: string;
  thematic_area_id: string;
  sdg_number: number; // 1..17
  display_order: number;
  is_active: boolean;
}

export interface ImpactThematicBundle {
  section: ImpactSectionHeadingConfig;
  thematic_areas: ThematicAreaRecord[];
  sdgs: DisplayedSdgRecord[];
  sdg_relations: ThematicSdgRelationRecord[];
}

export interface ThematicImageUploadResult {
  image_url: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  format: string;
}

export type StoryStatus = 'draft' | 'published' | 'archived';

export type FeaturedCtaDestinationType = 'internal_page' | 'custom_url';

export interface StoryGallerySlide {
  id: string;
  image_url: string;
  image_alt: string;
  caption: string;
  credit: string;
}

export interface StoryInlineImage {
  id: string;
  image_url: string;
  image_alt: string;
  caption: string;
  credit: string;
  after_paragraph: number; // 1-based paragraph index after which the photo appears
}

export interface StoryPullQuote {
  id: string;
  quote: string;
  after_paragraph: number; // 0 = top of story (before paragraph 1), 1..N = after paragraph N
  display_order: number;
}

export interface StoryRecord {
  id: string;
  title: string;
  slug: string;
  category: string;
  theme: string;
  location: string;
  publication_date: string; // YYYY-MM-DD
  formatted_date: string; // e.g. 'August 2026'
  short_summary: string;
  full_content: string;
  author: string;
  author_role: string;
  story_type: string; // e.g. 'Field Story', 'Impact Story', 'Community Dispatch'
  featured_image_url: string;
  featured_image_caption?: string;
  featured_image_credit?: string;
  image_alt: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  focal_position: string; // preset key or 'custom:X,Y'
  gallery_images?: StoryGallerySlide[];
  inline_images?: StoryInlineImage[];
  pull_quotes?: StoryPullQuote[];
  status: StoryStatus;
  created_at: string;
  updated_at: string;
}

export interface FeaturedStoryItemRecord {
  id: string;
  story_id: string;
  display_order: number;
  is_active: boolean;
}

export interface FeaturedStoriesSectionConfig {
  id: string; // 'global'
  section_label: string;
  section_title: string;
  section_description: string;
  cta_text: string;
  destination_type: FeaturedCtaDestinationType;
  page_id: string | null;
  custom_url: string | null;
  open_in_new_tab: boolean;
  cta_is_active: boolean;
  is_active: boolean;
  updated_at: string;
}

export interface FeaturedStoriesBundle {
  section: FeaturedStoriesSectionConfig;
  featured_stories: FeaturedStoryItemRecord[];
  stories: StoryRecord[];
}

export interface StoryImageUploadResult {
  image_url: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  format: string;
}

export type CommunityVoiceStatus = 'draft' | 'published' | 'archived';

export type CommunityConsentType =
  | 'written'
  | 'documented_verbal'
  | 'digital_form'
  | 'community_agreement'
  | 'none';

export type IdentityDisplayMode = 'real_name' | 'pseudonym' | 'initials' | 'hidden';

export interface CommunityVoiceRecord {
  id: string;
  quote: string;
  person_name: string;
  display_name: string;
  identity_display_mode: IdentityDisplayMode;
  role_description: string;
  location: string;
  project_name: string;
  image_url: string;
  anonymous_image_url: string;
  image_alt: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  focal_position: string; // preset key or 'custom:X,Y'
  show_quote: boolean;
  show_name: boolean;
  show_role: boolean;
  show_location: boolean;
  show_project: boolean;
  consent_confirmed: boolean;
  consent_date: string; // YYYY-MM-DD or ''
  consent_type: CommunityConsentType;
  publication_permission: string;
  allow_real_name: boolean;
  allow_photo_display: boolean;
  use_anonymous_photo: boolean;
  status: CommunityVoiceStatus;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface CommunityVoicesSectionConfig {
  id: string; // 'global'
  section_label: string;
  section_title: string;
  section_description: string;
  is_active: boolean;
  updated_at: string;
}

export interface CommunityVoicesBundle {
  section: CommunityVoicesSectionConfig;
  voices: CommunityVoiceRecord[];
}

export interface CommunityVoiceImageUploadResult {
  image_url: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  format: string;
}

export type ImpactProjectsCtaDestinationType =
  | 'projects_all'
  | 'impact_page'
  | 'project_category'
  | 'project_detail'
  | 'internal_page'
  | 'custom_url';

export type ImpactProjectsCtaTarget = '_self' | '_blank';

export interface StrategicPillarRecord {
  id: string;
  display_number: string; // e.g. '01', '02', '03'
  title: string;
  description: string;
  image_url: string;
  mobile_image_url: string;
  image_alt: string;
  focal_position: string; // preset key or 'custom:X,Y'
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ImpactProjectsSectionRecord {
  id: string; // 'global'
  section_label: string;
  title: string;
  description: string;
  background_image_url: string;
  background_mobile_image_url: string;
  background_image_alt: string;
  background_focal_position: string; // preset key or 'custom:X,Y'
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  cta_text: string;
  cta_destination_type: ImpactProjectsCtaDestinationType;
  cta_page_id: string | null;
  cta_project_category: string | null;
  cta_project_id: string | null;
  cta_url: string | null;
  cta_target: ImpactProjectsCtaTarget;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ImpactProjectCatalogItem {
  id: string;
  code: string;
  title: string;
  status: string;
  location: string;
}

export interface ImpactProjectsBundle {
  section: ImpactProjectsSectionRecord;
  strategic_pillars: StrategicPillarRecord[];
  projects_catalog: ImpactProjectCatalogItem[];
  project_categories: string[];
}

export interface ImpactProjectsImageUploadResult {
  background_image_url: string;
  background_mobile_image_url: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  mobile_size_optimized: number;
  image_width: number;
  image_height: number;
  format: string;
}

export interface TestimonyItemData {
  id: string;
  quote: string;
  name: string;
  role: string;
  location: string;
  feedbackSource: string;
  associatedProject?: string;
  avatarUrl: string;
  activityImageUrl: string;
  activityCaption: string;
}

export interface TestimoniesSectionData {
  eyebrow: string;
  heading: string;
  description: string;
  items: TestimonyItemData[];
}

export type FooterCtaDestinationType =
  | 'internal_page'
  | 'contact_page'
  | 'partnership_form'
  | 'custom_url';

export type FooterExploreDestinationType =
  | 'internal_page'
  | 'page_section'
  | 'custom_url';

export type FooterContactType = 'office' | 'safeguarding';

export type FooterSafeguardingDisplayScope = 'all_pages' | 'footer_only';

export interface FooterSettingsRecord {
  id: string; // 'global'
  organization_name: string;
  organization_description: string;
  logo_url: string;
  use_global_logo: boolean;
  logo_alt: string;
  logo_original_name: string;
  logo_file_size: number;
  logo_original_size: number;
  logo_width: number;
  logo_height: number;
  cta_text: string;
  cta_destination_type: FooterCtaDestinationType;
  cta_page_id: string | null;
  cta_url: string | null;
  cta_open_in_new_tab: boolean;
  cta_is_active: boolean;
  legal_information: string;
  show_admin_link: boolean;
  admin_link_label: string;
  created_at: string;
  updated_at: string;
}

export interface FooterExploreMenuRecord {
  id: string;
  label: string;
  destination_type: FooterExploreDestinationType;
  page_id: string | null;
  section_anchor: string | null;
  url: string | null;
  open_in_new_tab: boolean;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface FooterContactRecord {
  id: string;
  contact_type: FooterContactType;
  title: string;
  phone: string;
  email: string;
  display_scope: FooterSafeguardingDisplayScope;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrganizationLocationRecord {
  id: string;
  location_name: string;
  region: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WebsiteBrandingSummary {
  id: string; // 'global'
  primary_logo_url: string;
  favicon_url: string;
  updated_at: string;
}

export interface FooterManagementBundle {
  settings: FooterSettingsRecord;
  explore_menus: FooterExploreMenuRecord[];
  contacts: FooterContactRecord[];
  locations: OrganizationLocationRecord[];
  website_branding: WebsiteBrandingSummary;
  has_unpublished_draft?: boolean;
  draft_saved_at?: string | null;
}

export type VolunteerStatus = 'draft' | 'published' | 'archived';

export type VolunteerCtaDestinationType =
  | 'internal_page'
  | 'volunteer_listing'
  | 'application_page'
  | 'form'
  | 'custom_url';

export interface VolunteerRecord {
  id: string;
  name: string;
  slug: string;
  country: string;
  service_year: string;
  role: string;
  placement_location: string;
  country_pair: string;
  quote: string;
  story_title: string;
  story_summary: string;
  full_story: string;
  story_link_text: string;
  story_url: string | null;
  image_url: string;
  original_image_url: string;
  image_alt: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  focal_position: string;
  focal_position_x: number;
  focal_position_y: number;
  status: VolunteerStatus;
  show_on_homepage: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface VolunteerStatRecord {
  id: string;
  value: string;
  suffix: string;
  label: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface VolunteerSectionSettingsRecord {
  id: string; // 'global'
  section_eyebrow: string;
  section_title: string;
  section_description: string;
  cta_primary_text: string;
  cta_primary_destination_type: VolunteerCtaDestinationType;
  cta_primary_page_id: string | null;
  cta_primary_url: string | null;
  cta_primary_open_in_new_tab: boolean;
  cta_primary_is_active: boolean;
  cta_secondary_text: string;
  cta_secondary_destination_type: VolunteerCtaDestinationType;
  cta_secondary_page_id: string | null;
  cta_secondary_url: string | null;
  cta_secondary_open_in_new_tab: boolean;
  cta_secondary_is_active: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface InternationalVolunteersBundle {
  settings: VolunteerSectionSettingsRecord;
  stats: VolunteerStatRecord[];
  volunteers: VolunteerRecord[];
}

export interface VolunteerImageUploadResult {
  image_url: string;
  original_image_url: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  format: string;
}

export type TeamMemberGroup = 'leadership' | 'core_staff' | 'board';

export type TeamMemberStatus = 'draft' | 'published' | 'archived';

export type TeamPhotoFitMode = 'cutout' | 'cover';

export interface TeamMemberRecord {
  id: string;
  name: string;
  slug: string;
  role: string;
  group: TeamMemberGroup;
  hub_location: string;
  focus_area: string;
  tenure_label: string;
  bio: string;
  quote: string;
  image_url: string;
  image_alt: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  focal_position: string;
  photo_fit: TeamPhotoFitMode;
  status: TeamMemberStatus;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface OurTeamSettingsRecord {
  id: string; // 'global'
  hero_eyebrow: string;
  hero_title: string;
  hero_description: string;
  leadership_label: string;
  leadership_heading: string;
  leadership_description: string;
  core_staff_label: string;
  core_staff_heading: string;
  core_staff_description: string;
  board_label: string;
  board_heading: string;
  board_description: string;
  cta_eyebrow: string;
  cta_title: string;
  cta_description: string;
  cta_primary_text: string;
  cta_primary_page_id: string | null;
  cta_secondary_text: string;
  cta_secondary_page_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OurTeamBundle {
  settings: OurTeamSettingsRecord;
  members: TeamMemberRecord[];
}

export interface TeamMemberImageUploadResult {
  image_url: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  format: string;
}

export interface FooterHotlineButton {
  id: string;
  title: string;
  phone: string;
  email: string;
  actionType?: 'contact_drawer' | 'safeguarding_modal' | 'external';
}

export interface FooterConfig {
  organizationName?: string;
  logoMark?: string;
  logoUrl?: string;
  tagline: string;
  legalText: string;
  copyrightYear: string;
  partnerButtonText?: string;
  exploreLinks?: { id: string; label: string; targetDrawer: ActiveDrawer }[];
  socialLinks: { platform: string; url: string }[];
  hotlineButtons?: FooterHotlineButton[];
  hubs: string[];
  staffCmsLabel?: string;
}

export interface HomepageContent {
  meta: {
    siteTitle: string;
    tagline: string;
    lastUpdated: string;
    version: number;
    isDraft?: boolean;
  };
  headerConfig?: HeaderConfig;
  navigation: NavItemConfig[];
  heroSlides: StorySlideData[];
  thematicPillarsSection?: ThematicPillarsSectionData;
  impactSection: ImpactSectionData;
  featuredStoriesSection: {
    badge: string;
    heading: string;
    highlightWord: string;
    description: string;
    seeAllLinkText: string;
    stories: FeaturedStoryData[];
  };
  testimoniesSection?: TestimoniesSectionData;
  volunteersSection: {
    badge: string;
    heading: string;
    highlightWord: string;
    description: string;
    stats: StatItem[];
    meetAllLinkText: string;
    becomeVolunteerLinkText: string;
    volunteers: VolunteerStoryData[];
  };
  drawers: {
    about: AboutDrawerData;
    work: WorkDrawerData;
    impact: ImpactDrawerData;
    contact: ContactInfoData;
  };
  footer: FooterConfig;
}

export interface StoryLabel {
  id: string;
  name: string;
  slug: string;
  description?: string;
  color?: string; // e.g. '#1565C0', '#00796B', '#92400E', '#E64A38', '#E5B83B'
  isArchived?: boolean;
}

export interface CMSProject {
  id: string;
  title: string;
  slug: string;
  code?: string;
  description?: string;
  location?: string;
  status: 'active' | 'completed' | 'ongoing';
  focusPillars?: string[];
  partnerName?: string;
  beneficiaries?: string;
  duration?: string;
  sdgs?: { code: string; name: string }[];
}

export interface CMSContentBlock {
  id: string;
  type: 'heading' | 'paragraph' | 'blockquote' | 'image' | 'list' | 'pillars' | 'keyTakeaways';
  content?: string;
  headingLevel?: 'h2' | 'h3' | 'h4';
  quoteAuthor?: string;
  quoteRole?: string;
  imageUrl?: string;
  imageAlt?: string;
  imageCaption?: string;
  imageCredit?: string;
  items?: string[];
  pillars?: { number: string; title: string; text: string }[];
}

export type PageCategory =
  | 'Field Dispatch'
  | 'Community Story'
  | 'Project Story'
  | 'Impact Story'
  | 'Volunteer Story'
  | 'Learning'
  | 'Reflection'
  | 'Update'
  | 'Knowledge & Learning'
  | 'Policy & Practice'
  | 'News & Dispatches'
  | 'General Page';

export type PagePlacement =
  | 'homepage_featured'
  | 'stories_drawer'
  | 'volunteers_section'
  | 'impact_section'
  | 'navigation'
  | 'standalone';

export interface CMSPage {
  id: string;
  title: string;
  slug: string;
  category: PageCategory | string;
  labelId?: string;
  labelName?: string;
  projectId?: string;
  projectName?: string;
  excerpt: string;
  featuredImage: string;
  featuredImageAlt: string;
  featuredImageCaption?: string;
  featuredImageCredit?: string;
  author: string;
  authorRole?: string;
  authorAvatarUrl?: string;
  authorBio?: string;
  photographerName?: string;
  photographerCredit?: string;
  organization?: string;
  location?: string;
  region?: string;
  country?: string;
  date: string; // Formatted display date, e.g. "26 August 2026"
  publishedDateISO: string; // Stored date for sorting, e.g. "2026-08-26"
  readTimeMinutes?: number;
  status: 'published' | 'draft' | 'archived';
  featured: boolean;
  placements: PagePlacement[];
  blocks: CMSContentBlock[];
  relatedPageIds?: string[];
  relatedStorySlugs?: string[];
  tags?: string[];
  externalReference?: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
}

export type MediaCategory =
  | 'Organization Branding'
  | 'Community Photography'
  | 'Program Documentation'
  | 'Volunteer Photography'
  | 'Stories & Testimonials'
  | 'Homepage Banners'
  | 'Publications & Documents';

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  altText: string;
  caption?: string;
  category?: MediaCategory;
  uploadedAt: string;
  usedIn: { type: string; title: string; id: string }[];
}

export type AdminRole = 'super_admin' | 'admin' | 'editor';

export interface AdminUser {
  uid?: string;
  email?: string;
  username: string;
  displayName?: string;
  role: AdminRole;
  token: string;
}

export interface AdminAccountRecord {
  uid: string;
  email: string;
  displayName: string;
  username?: string;
  role: AdminRole;
  createdAt: string;
}

export interface CmsRevisionRecord {
  id: string;
  targetType: 'homepage' | 'page' | 'project';
  targetId: string;
  versionLabel: string;
  snapshotJson: string;
  authorName: string;
  status: 'draft' | 'published' | 'restored';
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorName: string;
  actorRole: AdminRole;
  action: string;
  target: string;
  summary: string;
  publishingStatus: 'draft' | 'published' | 'unpublished' | 'archived' | 'restored' | 'system';
  createdAt: string;
}

export type MaintenanceIllustrationStyle = 'default_svg' | 'custom_image';

export interface MaintenanceModeConfig {
  enabled: boolean;
  title_en: string;
  title_id: string;
  description_en: string;
  description_id: string;
  additional_info_en: string;
  additional_info_id: string;
  estimated_completion_en: string;
  estimated_completion_id: string;
  show_estimated_completion: boolean;
  footer_text: string;
  illustration_style: MaintenanceIllustrationStyle;
  illustration_url: string;
  illustration_alt: string;
  retry_after_seconds: number;
  updated_at: string;
}

export interface MaintenanceIllustrationUploadResult {
  image_url: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  format: string;
}

