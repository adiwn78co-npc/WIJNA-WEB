export type PartnerCategoryId =
  | 'international-ngo'
  | 'peace-interfaith'
  | 'humanitarian-climate'
  | 'civil-indigenous';

export interface PartnerCategoryOptionRecord {
  id: PartnerCategoryId;
  label: string;
}

export interface NgoPartnerRecord {
  id: string;
  name: string;
  category: PartnerCategoryId;
  categoryLabel: string;
  region: string;
  partnerIn: string;
  highlights: string[];
  description: string;
  logo_url?: string;
  logo_alt?: string;
  website_url?: string;
  display_order: number;
  is_active: boolean;
}

export type GrantLogoVariant =
  | 'multiplier'
  | 'mcc'
  | 'greengrants'
  | 'misereor'
  | 'asia-foundation'
  | 'ford';

export interface GrantPartnerRecord {
  id: string;
  supporter: string;
  programFocus: string;
  budget: string;
  period: string;
  accentColor: string;
  logoVariant: GrantLogoVariant;
  logo_url?: string;
  logo_alt?: string;
  display_order: number;
  is_active: boolean;
}

export interface PartnersPageSettingsRecord {
  hero_eyebrow: string;
  hero_title: string;
  hero_description: string;
  marquee_eyebrow: string;
  marquee_title: string;
  marquee_subtitle: string;
  cta_eyebrow: string;
  cta_title: string;
  cta_description: string;
  cta_button_label: string;
}

export interface PartnersCmsBundle {
  settings: PartnersPageSettingsRecord;
  categories: PartnerCategoryOptionRecord[];
  ngoPartners: NgoPartnerRecord[];
  grantPartners: GrantPartnerRecord[];
  updatedAt: string;
}

export type PolicyCategoryId = 'safeguarding' | 'governance' | 'operations';

export interface PolicyStatRecord {
  id: string;
  value: string;
  suffix: string;
  label: string;
  sublabel: string;
}

export interface PolicyDocumentRecord {
  id: string;
  code: string;
  category: PolicyCategoryId;
  policyTypeLabel: string;
  year: string;
  pageCount: number;
  fileSize: string;
  dateEffective: string;
  title: string;
  documentTitle: string;
  abstract: string;
  purposeSummary: string;
  coreCommitments: string[];
  applicability: string;
  reviewCycle: string;
  coverImage: string;
  coverAlt: string;
  coverAccent: string;
  focal_position?: string;
  documentUrl?: string;
  display_order: number;
  is_active: boolean;
}

export interface PoliciesPageSettingsRecord {
  hero_eyebrow: string;
  hero_title: string;
  hero_description: string;
  library_eyebrow: string;
  library_title: string;
  library_description: string;
  request_recipient_note: string;
}

export interface PoliciesCmsBundle {
  settings: PoliciesPageSettingsRecord;
  stats: PolicyStatRecord[];
  policies: PolicyDocumentRecord[];
  updatedAt: string;
}

export interface MissionStatementRecord {
  number: string;
  title: string;
  description: string;
}

export interface WhatWeDoRecord {
  number: string;
  title: string;
  description: string;
}

export interface WorkPillarRecord {
  number: string;
  title: string;
  description: string;
  color: string;
  accentBg: string;
}

export interface PublicationCmsRecord {
  id: string;
  projectName: string;
  documentTitle: string;
  reportType: 'impact' | 'meal' | 'project-reports';
  reportTypeLabel: string;
  year: string;
  datePublished: string;
  coverImage: string;
  coverAlt?: string;
  coverAccent: string;
  focal_position?: string;
  abstract: string;
  executiveSummary: string;
  keyFindings: string[];
  methodology: string;
  leadAuthors: string;
  partnerOrganizations: string[];
  pageCount: number;
  fileSize: string;
  downloadUrl?: string;
  relatedStorySlug?: string;
  display_order: number;
  is_active: boolean;
}

export interface InstitutionalWorkCmsBundle {
  visionStatement: string;
  missionStatements: MissionStatementRecord[];
  whatWeDoItems: WhatWeDoRecord[];
  workPillars: WorkPillarRecord[];
  publications: PublicationCmsRecord[];
  updatedAt: string;
}

export interface GslMccConfigRecord {
  organizationName: string;
  partnerStatement: string;
  wijnaRoleLabel: string;
  gslOverviewUrl: string;
  mccContactUrl: string;
  mccOfficialEmail: string;
  mccLogoUrl: string;
  mwcLogoUrl: string;
  yamenUrl: string;
  ivepUrl: string;
  saltUrl: string;
}

export interface GslProgramRecord {
  id: 'yamen' | 'ivep' | 'salt';
  acronym: string;
  fullName: string;
  ownershipLabel: string;
  description: string;
  learnMoreUrl: string;
  learnMoreLabel: string;
  imageUrl?: string;
  focal_position?: string;
  imageAlt: string;
}

export interface GslExperienceChapterRecord {
  index: string;
  title: string;
  subtitle: string;
  shortTag: string;
  photo: string;
  photoAlt: string;
  photoCaption: string;
  photoLocation: string;
  focal_position?: string;
  summary: string;
}

export interface GslSelectionCommitteeMemberRecord {
  id: string;
  name: string;
  committeeRole: string;
  location: string;
  focusNote: string;
  imageUrl: string;
  imageAlt: string;
  focal_position?: string;
}

export interface FaithHeroSlideRecord {
  id: string;
  title: string;
  description: string;
  photo: string;
  photoAlt: string;
  focal_position?: string;
  primaryCtaLabel: string;
  primaryScrollTarget: string;
  secondaryCtaLabel: string;
  secondaryDrawer: 'partner' | 'contact' | 'about' | 'impact';
}

export interface FaithWhyPillarRecord {
  index: string;
  title: string;
  shortTitle: string;
  locationTag: string;
  description: string;
  photo: string;
  photoAlt: string;
  photoCaption: string;
  photoLocation: string;
  focal_position?: string;
}

export interface FaithCollaborationRecord {
  index: string;
  title: string;
  subtitle: string;
  shortTag: string;
  description: string;
  photo: string;
  photoAlt: string;
  photoCaption: string;
  photoLocation: string;
  focal_position?: string;
}

export interface FaithActionRecord {
  id: string;
  title: string;
  description: string;
  ctaLine1: string;
  ctaLine2: string;
  targetDrawer: 'partner' | 'contact' | 'about' | 'impact';
  photo: string;
  photoAlt: string;
  photoCaption: string;
  photoLocation: string;
  focal_position?: string;
}

export interface FaithHighlightStoryRecord {
  id: string;
  category: string;
  location: string;
  date: string;
  title: string;
  excerpt: string;
  ctaLabel: string;
  photo: string;
  photoAlt: string;
  focal_position?: string;
  quote: {
    text: string;
    author: string;
    role: string;
  };
  narrative: string[];
  keyInsights: string[];
}

export interface ProgramsCmsBundle {
  gsl: {
    config: GslMccConfigRecord;
    programs: GslProgramRecord[];
    incomingChapters: GslExperienceChapterRecord[];
    outboundChapters: GslExperienceChapterRecord[];
    selectionCommittee: GslSelectionCommitteeMemberRecord[];
  };
  faithBasedPartner: {
    heroSlides: FaithHeroSlideRecord[];
    whyPillars: FaithWhyPillarRecord[];
    collaborationPillars: FaithCollaborationRecord[];
    communityActions: FaithActionRecord[];
    highlightStories: FaithHighlightStoryRecord[];
  };
  updatedAt: string;
}

export interface SiteContentAggregateBundle {
  partners: PartnersCmsBundle;
  policies: PoliciesCmsBundle;
  institutionalWork: InstitutionalWorkCmsBundle;
  programs: ProgramsCmsBundle;
}

export type InquiryStatus = 'new' | 'in_review' | 'resolved' | 'archived';

export interface InquirySubmissionRecord {
  id: string;
  categoryKey: string;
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
  emailProvider: string;
  status?: InquiryStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt?: string;
}
