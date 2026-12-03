export interface MccProgramInfo {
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

export interface GslPlacementLocation {
  id: string;
  name: string;
  region: string;
  mapX: number; // SVG x coordinate (0..800)
  mapY: number; // SVG y coordinate (0..320)
  communityContext: string;
  volunteerExperience: string;
  relatedVolunteerSlug: string;
  relatedVolunteerName: string;
}

export interface GslJourneyStep {
  number: string;
  title: string;
  description: string;
  careFocus: string;
}

export interface SelectionCommitteeMember {
  id: string;
  name: string;
  committeeRole: string;
  location: string;
  focusNote: string;
  imageUrl: string;
  imageAlt: string;
}

export interface SelectionCommitteeHotspot {
  memberId: string;
  markerNumber: number;
  xPercent: number;
  yPercent: number;
  tooltipAlign: 'left' | 'center' | 'right';
}

export interface SelectionCommitteeGroupSlide {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  imageAlt: string;
  hotspots: SelectionCommitteeHotspot[];
}

/**
 * Editable MCC Official Contact & Program Reference Configuration.
 * Update these official URLs or contact email when MCC updates its GSL channels.
 * All official GSL inquiries and applications must be directed to MCC.
 */
export const GSL_MCC_CONFIG = {
  organizationName: 'Mennonite Central Committee (MCC)',
  partnerStatement: 'Mennonite Central Committee (MCC) in partnership with WIJNA, Indonesia.',
  wijnaRoleLabel: "MCC's International Partner in Indonesia",
  gslOverviewUrl: 'https://mcc.org/get-involved/serve/volunteer',
  mccContactUrl: 'https://mcc.org/about/contact',
  // Optional verified MCC GSL email (leave empty until officially confirmed by MCC)
  mccOfficialEmail: '',
  // Optional official supplied brand logo assets (e.g. '/branding/mcc-logo.svg' / '/branding/mwc-logo.svg')
  // Never redraw or distort official logos; if left empty, clean official typographic lockups are rendered.
  mccLogoUrl: '',
  mwcLogoUrl: '',
  yamenUrl: 'https://mcc.org/get-involved/serve/volunteer/yamen',
  ivepUrl: 'https://mcc.org/get-involved/serve/volunteer/ivep',
  saltUrl: 'https://mcc.org/get-involved/serve/volunteer/salt',
};

export const MCC_OFFICIAL_PROGRAMS: MccProgramInfo[] = [
  {
    id: 'yamen',
    acronym: 'YAMEN',
    fullName: 'Young Anabaptist Mennonite Exchange Network',
    ownershipLabel: 'A joint program of Mennonite Central Committee (MCC) and Mennonite World Conference (MWC)',
    description:
      'YAMEN connects young Anabaptist adults across the global church for one-year cross-cultural service placements outside their home countries, nurturing mutual learning, global Christian fellowship, and leadership within host communities.',
    learnMoreUrl: GSL_MCC_CONFIG.yamenUrl,
    learnMoreLabel: 'Learn More on MCC',
    imageUrl: 'asset:gsl-youth-circle',
    focal_position: 'center',
    imageAlt: 'Young international volunteers and Indonesian youth sharing stories together in a community space',
  },
  {
    id: 'ivep',
    acronym: 'IVEP',
    fullName: 'International Volunteer Exchange Program',
    ownershipLabel: 'An international volunteer exchange program of Mennonite Central Committee (MCC)',
    description:
      'IVEP invites young adults from around the world to spend a year living with host families and serving in communities in Canada and the United States—building cross-cultural understanding, practical skills, and enduring global solidarity.',
    learnMoreUrl: GSL_MCC_CONFIG.ivepUrl,
    learnMoreLabel: 'Learn More on MCC',
    imageUrl: 'asset:gsl-host-meal',
    focal_position: 'center',
    imageAlt: 'International exchange volunteers collaborating with local partners in a rural community setting',
  },
  {
    id: 'salt',
    acronym: 'SALT',
    fullName: 'Serving and Learning Together',
    ownershipLabel: 'An international service and learning program of Mennonite Central Committee (MCC)',
    description:
      'SALT is a year-long cross-cultural service and learning experience for young adults from Canada and the United States to live and serve alongside local communities around the world through MCC partner organizations.',
    learnMoreUrl: GSL_MCC_CONFIG.saltUrl,
    learnMoreLabel: 'Learn More on MCC',
    imageUrl: 'asset:gsl-friendship',
    focal_position: 'center',
    imageAlt: 'Volunteers and community members walking together during a shared local learning initiative',
  },
];

export const VERIFIED_PLACEMENT_LOCATIONS: GslPlacementLocation[] = [
  {
    id: 'west-sumatra',
    name: 'West Sumatra',
    region: 'Sumatra',
    mapX: 146,
    mapY: 164,
    communityContext:
      'Highland nagari communities in West Sumatra weave customary mutual-aid traditions (gotong royong) with grassroots disaster preparedness and youth leadership.',
    volunteerExperience:
      'Volunteers walk alongside local youth preparedness networks—bridging cross-cultural disaster readiness practices with indigenous early-warning traditions such as the wooden kentongan.',
    relatedVolunteerSlug: 'kenji-sato',
    relatedVolunteerName: 'Kenji Sato',
  },
  {
    id: 'yogyakarta',
    name: 'Yogyakarta',
    region: 'Java',
    mapX: 288,
    mapY: 236,
    communityContext:
      'A vibrant cultural and educational center in Java where neighborhood youth collectives, artisans, and civic spaces preserve oral histories and creative community dialogue.',
    volunteerExperience:
      'Living with host families, volunteers practice berdampingan—co-facilitating youth storytelling, creative arts, and intergenerational neighborhood learning circles.',
    relatedVolunteerSlug: 'laura-maria-ferreira-dos-santos',
    relatedVolunteerName: 'Laura Maria Ferreira dos Santos',
  },
  {
    id: 'central-java',
    name: 'Central Java',
    region: 'Java',
    mapX: 274,
    mapY: 222,
    communityContext:
      'Rural farming cooperatives across the terraced foothills of Central Java sustain customary water stewardship, food sovereignty, and consensus-based musyawarah governance.',
    volunteerExperience:
      'Volunteers learn daily from village elders and agrarian cooperatives—supporting youth documentation of seasonal calendars, ecological wisdom, and community-led livelihoods.',
    relatedVolunteerSlug: 'maya-thompson',
    relatedVolunteerName: 'Maya Thompson',
  },
  {
    id: 'flores',
    name: 'Flores',
    region: 'East Nusa Tenggara',
    mapX: 472,
    mapY: 252,
    communityContext:
      'In the volcanic highlands of Flores, women seed guardians and local schools protect heirloom drought-resilient grains, biodiversity, and community ecological education.',
    volunteerExperience:
      'Volunteers join local agroecology initiatives and student eco-clubs—supporting living school gardens, native seed preservation, and climate-resilient learning.',
    relatedVolunteerSlug: 'elena-rossi',
    relatedVolunteerName: 'Elena Rossi',
  },
  {
    id: 'maluku',
    name: 'Maluku',
    region: 'Maluku Islands',
    mapX: 596,
    mapY: 186,
    communityContext:
      'Coastal communities in Ambon and Maluku draw upon ancestral Pela Gandong kinship pacts to strengthen interfaith friendship, reconciliation, and social cohesion.',
    volunteerExperience:
      'Volunteers accompany interfaith youth peace circles through music, community theatre, dialogue, and shared creative spaces that nurture trust across neighborhoods.',
    relatedVolunteerSlug: 'samuel-kwame',
    relatedVolunteerName: 'Samuel Kwame',
  },
];

export const VOLUNTEER_JOURNEY_STEPS: GslJourneyStep[] = [
  {
    number: '01',
    title: 'Discover the Program',
    description:
      'Explore MCC’s Global Service Learning pathways—including YAMEN (with MWC), IVEP, and SALT—and learn how cross-cultural service is rooted in humility and mutuality.',
    careFocus: 'Official program information provided directly through MCC.',
  },
  {
    number: '02',
    title: 'Application & Selection',
    description:
      'Submit inquiries and official applications directly through Mennonite Central Committee (MCC), which coordinates eligibility, discernment, and placement matching.',
    careFocus: 'Transparent screening and safeguarding standards upheld by MCC.',
  },
  {
    number: '03',
    title: 'Orientation & Preparation',
    description:
      'Receive pre-departure preparation through MCC and contextual cultural, language, and community orientation in Indonesia supported in partnership with WIJNA.',
    careFocus: 'Cultural humility, safeguarding training, and wellbeing preparation.',
  },
  {
    number: '04',
    title: 'Community Placement',
    description:
      'Live with host families and walk alongside Indonesian community organizations—sharing gifts, listening deeply, and learning from everyday community life.',
    careFocus: 'Relationship-centered placements coordinated with community hosts.',
  },
  {
    number: '05',
    title: 'Accompaniment & Reflection',
    description:
      'Engage in ongoing mentorship, regular check-ins, and guided reflection circles that support personal growth, intercultural learning, and participant wellbeing.',
    careFocus: 'Continuous pastoral care, safeguarding, and reciprocal feedback.',
  },
  {
    number: '06',
    title: 'Re-entry & Alumni Connection',
    description:
      'Transition thoughtfully back home with debriefing support and remain connected to a lifelong international network of alumni, host communities, and peacebuilders.',
    careFocus: 'Enduring solidarity across borders after placement concludes.',
  },
];

export const SELECTION_COMMITTEE_MEMBERS: SelectionCommitteeMember[] = [
  {
    id: 'sc-gregorius-jasson',
    name: 'Gregorius Jasson',
    committeeRole: 'Selection Committee Chair',
    location: 'Yogyakarta & Flores',
    focusNote: 'Global Service Learning & Volunteer Accompaniment Lead',
    imageUrl: '/branding/team/gregorius-jasson.webp',
    imageAlt: 'Portrait of Gregorius Jasson, Selection Committee Chair',
  },
  {
    id: 'sc-hasanatun-nisa',
    name: 'Hasanatun Nisa Thamrin',
    committeeRole: 'Safeguarding & Wellbeing Lead',
    location: 'Yogyakarta',
    focusNote: 'Participant Care, Safeguarding & Accountability',
    imageUrl: '/branding/team/hasanatun-nisa-thamrin.webp',
    imageAlt: 'Portrait of Hasanatun Nisa Thamrin, Safeguarding & Wellbeing Lead',
  },
  {
    id: 'sc-fuad-jamil',
    name: 'Fuad Jamil',
    committeeRole: 'Institutional Discernment Advisor',
    location: 'Yogyakarta & Jakarta',
    focusNote: 'Executive Stewardship & Partner Network Relations',
    imageUrl: '/branding/team/fuad-jamil.webp',
    imageAlt: 'Portrait of Fuad Jamil, Institutional Discernment Advisor',
  },
  {
    id: 'sc-melania-alvianti',
    name: 'Melania Alvianti Sumaryata',
    committeeRole: 'Community Placement Advisor',
    location: 'Flores & Yogyakarta',
    focusNote: 'Host Community Alignment & Program Accompaniment',
    imageUrl: '/branding/team/melania-alvianti.webp',
    imageAlt: 'Portrait of Melania Alvianti Sumaryata, Community Placement Advisor',
  },
];

export const SELECTION_COMMITTEE_GROUP_SLIDES: SelectionCommitteeGroupSlide[] = [
  {
    id: 'group-portrait',
    title: 'Indonesia Selection Committee · Annual Gathering',
    subtitle: 'Hover or click any numbered marker on the photo to see each committee member and their role.',
    location: 'Joglo Courtyard · Yogyakarta',
    imageAlt: 'Group portrait of the six Indonesia Global Service Learning Selection Committee members standing together at a Javanese wooden veranda',
    hotspots: [
      { memberId: 'sc-gregorius-jasson', markerNumber: 1, xPercent: 17.5, yPercent: 43, tooltipAlign: 'left' },
      { memberId: 'sc-hasanatun-nisa', markerNumber: 2, xPercent: 31, yPercent: 51, tooltipAlign: 'center' },
      { memberId: 'sc-fuad-jamil', markerNumber: 3, xPercent: 44.5, yPercent: 46, tooltipAlign: 'center' },
      { memberId: 'sc-melania-alvianti', markerNumber: 4, xPercent: 58, yPercent: 49, tooltipAlign: 'center' },
      { memberId: 'sc-kirana-putri', markerNumber: 5, xPercent: 71.5, yPercent: 52, tooltipAlign: 'center' },
      { memberId: 'sc-anugrah-salma', markerNumber: 6, xPercent: 84, yPercent: 48, tooltipAlign: 'right' },
    ],
  },
  {
    id: 'discernment-roundtable',
    title: 'Discernment & Orientation Roundtable',
    subtitle: 'Reviewing host-community readiness, safeguarding care, and cross-cultural preparation together.',
    location: 'Committee Pavilion · Yogyakarta',
    imageAlt: 'Six Selection Committee members smiling in warm discussion around a teak wooden table during volunteer discernment planning',
    hotspots: [
      { memberId: 'sc-hasanatun-nisa', markerNumber: 1, xPercent: 14, yPercent: 55, tooltipAlign: 'left' },
      { memberId: 'sc-fuad-jamil', markerNumber: 2, xPercent: 27.5, yPercent: 50, tooltipAlign: 'center' },
      { memberId: 'sc-kirana-putri', markerNumber: 3, xPercent: 45, yPercent: 50, tooltipAlign: 'center' },
      { memberId: 'sc-melania-alvianti', markerNumber: 4, xPercent: 60, yPercent: 50, tooltipAlign: 'center' },
      { memberId: 'sc-gregorius-jasson', markerNumber: 5, xPercent: 75.5, yPercent: 49, tooltipAlign: 'center' },
      { memberId: 'sc-anugrah-salma', markerNumber: 6, xPercent: 88, yPercent: 56, tooltipAlign: 'right' },
    ],
  },
];
