export interface WorkPillar {
  number: string;
  title: string;
  description: string;
  details?: string[];
  color: string;
  accentBg: string;
}

export interface WhatWeDoItem {
  number: string;
  title: string;
  description: string;
}

export interface MissionStatementItem {
  number: string;
  title: string;
  description: string;
}

export const VISION_STATEMENT =
  'WIJNA walks alongside communities affected by climate crisis, conflict, and disaster as they recover, live in peace, and lead their own change.';

export const MISSION_STATEMENTS: MissionStatementItem[] = [
  {
    number: '01',
    title: 'Growing Knowledge Together',
    description:
      'We learn alongside communities, turning shared experience into knowledge that shapes better solutions for peace and resilience.',
  },
  {
    number: '02',
    title: 'Peace with People and Nature',
    description:
      'We work with communities and local governments to keep peace and security and protect nature as the climate and land use change.',
  },
  {
    number: '03',
    title: 'Standing with Communities in Crisis',
    description:
      'We walk alongside crisis-affected communities as they meet urgent needs, rebuild livelihoods, and recover with dignity, with particular attention to women, children, older people, and persons with disabilities.',
  },
  {
    number: '04',
    title: 'Local Leadership, Equal Partnerships',
    description:
      'We strengthen local leaders and civil society, especially women, to stand on their own, partner as equals, and shape policies that support just peace.',
  },
];

export const WHAT_WE_DO_ITEMS: WhatWeDoItem[] = [
  {
    number: '01',
    title: 'Community-Led Inquiry',
    description:
      'We conduct thematic and intersectional research with communities on how climate change, conflict, and disaster affect their lives, generating rich insights into local contexts alongside data-driven analysis, and translating the findings into practical action steps for communities, governments, and partners.',
  },
  {
    number: '02',
    title: 'Shared Programme Design',
    description:
      'We collaborate with key stakeholders, from community members and local organisations to government officials and universities, to design humanitarian, recovery, and peacebuilding programmes that reflect the needs, knowledge, and aspirations of the communities they serve.',
  },
  {
    number: '03',
    title: 'Risk & Conflict Mapping',
    description:
      'We collect current, fit-for-purpose data through participatory methods, working with communities to map local risks, needs, natural resources, and conflict dynamics through maps and visual tools.',
  },
  {
    number: '04',
    title: 'Community Foresight',
    description:
      'We facilitate dialogue between communities, local organisations, and governments to anticipate future risks and build a shared vision for a peaceful and resilient future.',
  },
  {
    number: '05',
    title: 'Leadership Accompaniment',
    description:
      'We walk alongside local leaders, especially women and young people, sharing knowledge and tools to identify, analyse, and address conflict and climate risks, and providing spaces to discuss, connect, and work together to build a future where just peace is possible.',
  },
  {
    number: '06',
    title: 'Community Storytelling',
    description:
      'We bring community stories and perspectives on peace, climate, and humanitarian issues to the wider public, policymakers, and partners, building support for fair, community-led solutions.',
  },
];

export interface PublicationItem {
  id: string;
  projectName: string;
  documentTitle: string;
  reportType: 'impact' | 'meal' | 'project-reports';
  reportTypeLabel: string;
  year: string;
  datePublished: string;
  coverImage: string;
  coverAccent: string;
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
}

export interface WorkProjectItem {
  id: string;
  title: string;
  code: string;
  status: 'Ongoing' | 'Newly Launched' | 'Multi-Year Initiative';
  statusColor: string;
  location: string;
  region: string;
  shortDescription: string;
  fullNarrative: string;
  focusAreas: string[];
  partnerName: string;
  beneficiaries: string;
  timeline: string;
  heroImage: string;
  linkedStorySlug?: string;
  coreModality: '01' | '02' | '03' | '04';
  stats?: { value: string; label: string }[];
}

export const WORK_PILLARS: WorkPillar[] = [
  {
    number: '01',
    title: 'Mobilizing Resources',
    description: 'Connecting resources with locally led solutions.',
    color: '#1565C0',
    accentBg: '#E3F2FD',
  },
  {
    number: '02',
    title: 'Strengthening Capacity',
    description: 'Growing the people and organizations driving change.',
    color: '#00796B',
    accentBg: '#E0F2F1',
  },
  {
    number: '03',
    title: 'Strengthening Systems',
    description: 'Building partnerships and systems that sustain change.',
    color: '#B45309',
    accentBg: '#FEF3C7',
  },
  {
    number: '04',
    title: 'Advancing Learning',
    description: 'Generating evidence that improves impact.',
    color: '#B71C1C',
    accentBg: '#FEE2E2',
  },
];

export const PUBLICATIONS_DATA: PublicationItem[] = [
  {
    id: 'pub-pela-peace-2026',
    projectName: 'Passo-Batumerah Customary Peace Alliance',
    documentTitle: 'Restoring Ancestral Peace Covenants in the Post-Conflict Moluccan Seas',
    reportType: 'impact',
    reportTypeLabel: 'Impact & Learning Report',
    year: '2026',
    datePublished: 'January 2026',
    coverImage: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=75',
    coverAccent: '#1565C0',
    abstract: 'A comprehensive four-year longitudinal evaluation of inter-village maritime reconciliation, shared cold storage cooperatives, and zero communal conflict relapse across Ambon Bay.',
    executiveSummary: 'This report documents the measurable social cohesion outcomes of institutionalizing traditional Pela Gandong treaties between historically polarized Christian and Muslim fishing communities. Over 48 months, joint economic ventures and regular youth peace voyages reduced localized tensions by 94% while increasing household artisanal fish revenue by 38%.',
    keyFindings: [
      'Zero violent incidents or communal disputes recorded across 14 monitored coastal settlements since joint cooperative establishment.',
      '120 youth boat captains trained as certified customary maritime mediators.',
      'Inter-generational transmission of customary conflict-resolution songs and rituals revitalized in 6 primary village schools.',
    ],
    methodology: 'Mixed-method participatory longitudinal study comprising 180 household interviews, 12 focus group discussions, and community-led story harvesting.',
    leadAuthors: 'Bapak Denny Kristianto, Dr. Irene Salampessy, & WIJNA MEAL Unit',
    partnerOrganizations: ['Passo Fisher Council', 'Batumerah Youth Alliance', 'Universitas Pattimura Ambon'],
    pageCount: 48,
    fileSize: '4.2 MB',
    relatedStorySlug: 'voices-of-peace-ambon',
  },
  {
    id: 'pub-sigi-agroecology-2026',
    projectName: 'Sigi Basin Heirloom Seed Banks',
    documentTitle: 'Community Seed Sovereignty & Soil Regeneration in Post-Disaster Central Sulawesi',
    reportType: 'meal',
    reportTypeLabel: 'MEAL Evaluation Brief',
    year: '2026',
    datePublished: 'March 2026',
    coverImage: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=75',
    coverAccent: '#00796B',
    abstract: 'Field-based MEAL brief assessing agricultural resilience, non-chemical soil restoration, and drought-hardy seed conservation across 420 smallholder farming families.',
    executiveSummary: 'Following the devastating 2018 earthquake and liquefaction in Sigi, farmers experienced widespread topsoil degradation. This MEAL evaluation evaluates the five-year community seed banking initiative that reintroduced 14 native drought-resistant rice and corn varieties alongside collective organic compost hubs.',
    keyFindings: [
      '100% elimination of synthetic chemical pesticides across 85 hectares of community demonstration plots.',
      'Emergency grain reserve currently holds 18 metric tons of food grain, providing 6 months of buffer security.',
      'Women farmer groups control 65% of seed bank governance decisions and grain distribution registries.',
    ],
    methodology: 'Participatory Rural Appraisal (PRA), soil microbial density sampling, and quarterly village grain ledger audits.',
    leadAuthors: 'Siti Rahmawati & WIJNA Agroecology Technical Team',
    partnerOrganizations: ['Kelompok Tani Perempuan Sigi', 'Jaringan Advokasi Tambang & Tani Sulteng'],
    pageCount: 36,
    fileSize: '3.8 MB',
    relatedStorySlug: 'envisioning-better-future',
  },
  {
    id: 'pub-flores-sasi-2025',
    projectName: 'East Flores Customary Sasi Laut',
    documentTitle: 'Customary Marine Governance & Coral Ecosystem Regeneration in East Flores',
    reportType: 'project-reports',
    reportTypeLabel: 'Project & Ecological Report',
    year: '2025',
    datePublished: 'November 2025',
    coverImage: 'https://images.unsplash.com/photo-1544551763-77ef2d0cfc6c?auto=format&fit=crop&w=800&q=75',
    coverAccent: '#1976D2',
    abstract: 'Final project performance and ecological monitoring report analyzing the enforcement of customary seasonal fishing bans (Sasi) and reef biomass recovery.',
    executiveSummary: 'The East Flores Sasi project unified customary village councils (Lembaga Adat) to legally register 42 square kilometers of nearshore reefs under traditional conservation covenants. Reef fish biomass surveys demonstrate a 140% rebound in indicator species inside closed zones.',
    keyFindings: [
      '42 km² of marine commons legally demarcated with customary boundary markers.',
      'Reef fish biomass increased by 140% inside Sasi protected zones compared to baseline 2021 levels.',
      'Zero incursions by destructive blast-fishing vessels observed across 18 consecutive months.',
    ],
    methodology: 'Underwater visual fish census (UVC), coral line-intercept transects, and village council compliance logs.',
    leadAuthors: 'Maria Goreti & Laurensius Fernandez',
    partnerOrganizations: ['Lembaga Adat Nelayan Tradisional Flores Timur', 'Dinas Kelautan dan Perikanan NTT'],
    pageCount: 52,
    fileSize: '6.1 MB',
    relatedStorySlug: 'sasi-laut-flores',
  },
  {
    id: 'pub-marapi-disaster-2026',
    projectName: 'Marapi Youth Volcano Early Warning',
    documentTitle: 'Community VHF Radio, Safe Havens & Disaster Preparedness on Volcano Slopes',
    reportType: 'impact',
    reportTypeLabel: 'Impact & Learning Report',
    year: '2026',
    datePublished: 'February 2026',
    coverImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=75',
    coverAccent: '#E65100',
    abstract: 'Impact analysis of youth-led decentralized early-warning communication networks and community-managed emergency clinics along active volcanic slopes.',
    executiveSummary: 'This study presents empirical data from the 2024–2025 Mount Marapi eruption phases, highlighting how youth volunteers equipped with VHF radio repeaters and pre-mapped customary evacuation routes safely relocated 3,400 livestock and 1,800 vulnerable residents with zero casualties.',
    keyFindings: [
      'Evacuation alert transmission speed reduced from 45 minutes to under 4 minutes across 11 mountain hamlets.',
      '8 customary village safe havens fully equipped with solar power backups and clean rainwater filtration.',
      '45 youth certified in psychological first aid supporting displaced families.',
    ],
    methodology: 'Incident response logs, GPS route timing analysis, and community post-evacuation surveys.',
    leadAuthors: 'Rizal Fahmi & WIJNA Community Resilience Desk',
    partnerOrganizations: ['Jaringan Relawan Siaga Bencana Nagari Marapi', 'PMI Bukittinggi'],
    pageCount: 40,
    fileSize: '4.9 MB',
    relatedStorySlug: 'youth-early-warning-marapi',
  },
  {
    id: 'pub-tenun-gandong-2025',
    projectName: 'Seram Botanical Weaving Collectives',
    documentTitle: 'Women Weavers, Natural Botanical Dyes & Biocultural Heritage Economy',
    reportType: 'project-reports',
    reportTypeLabel: 'Project & Learning Report',
    year: '2025',
    datePublished: 'October 2025',
    coverImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=75',
    coverAccent: '#880E4F',
    abstract: 'Documentation of customary botanical dyeing techniques, living wage standards for indigenous master weavers, and inter-religious women solidarity circles.',
    executiveSummary: 'An exploration of how master weavers in Seram Island restored ancestral botanical recipes using native indigo and mahogany bark, breaking dependence on synthetic imports while creating independent financial streams for women households.',
    keyFindings: [
      '68 master weavers earned stable living-wage incomes 2.4x higher than standard regional agricultural day labor.',
      '14 endangered textile motifs systematically archived in community photo-catalogs and oral history audiobooks.',
      'Community botanical dye garden established over 4 hectares to ensure sustainable seedling propagation.',
    ],
    methodology: 'Ethnobotanical field mapping, fair-wage economic audits, and oral narrative recording.',
    leadAuthors: 'Mama Martha Salampessy & Clara Müller',
    partnerOrganizations: ['Sanggar Tenun Gandong Seram', 'Aliansi Masyarakat Adat Maluku'],
    pageCount: 32,
    fileSize: '3.4 MB',
    relatedStorySlug: 'tenun-gandong-maluku',
  },
  {
    id: 'pub-meal-handbook-2026',
    projectName: 'WIJNA Institutional Quality Desk',
    documentTitle: 'Participatory MEAL in Grassroots Accompaniment: A Practical Field Guide',
    reportType: 'meal',
    reportTypeLabel: 'MEAL Methodology Guide',
    year: '2026',
    datePublished: 'April 2026',
    coverImage: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=75',
    coverAccent: '#2E7D32',
    abstract: 'A practitioner handbook on designing participatory monitoring, evaluation, accountability, and learning systems centered on indigenous wisdom and dignity.',
    executiveSummary: 'This field guide provides open-source tools for community facilitators to gather qualitative impact stories, monitor ecological commons, and ensure downward accountability to village members rather than solely upward compliance to funding donors.',
    keyFindings: [
      'Framework tested across 7 remote island hubs with non-literate community co-researchers.',
      'Integrates oral storytelling protocols with digital mobile offline data harvesting.',
      'Includes practical templates for community feedback and grievance redress mechanisms.',
    ],
    methodology: 'Action-research synthesis of 10 years of WIJNA grassroots accompaniment practice.',
    leadAuthors: 'WIJNA Learning & Quality Directorate',
    partnerOrganizations: ['Jaringan Pendidikan Damai Indonesia', 'Pusat Studi Pedesaan UGM'],
    pageCount: 64,
    fileSize: '5.5 MB',
  },
];

export const ONGOING_PROJECTS_DATA: WorkProjectItem[] = [
  {
    id: 'proj-pela-peace',
    title: 'Customary Peace Circles & Inter-Village Maritime Alliances',
    code: 'PEACE-2026',
    status: 'Ongoing',
    statusColor: '#1565C0',
    location: 'Ambon Bay & Lease Islands, Maluku',
    region: 'Maluku',
    shortDescription: 'Revitalizing ancestral peace covenants (Pela Gandong) through shared cold storage facilities and youth mediation boat patrols across divided maritime hamlets.',
    fullNarrative: 'Walking alongside Christian and Muslim coastal settlements in Ambon Bay to institutionalize collaborative fisheries management, revive customary peace ceremonies, and train young boat captains in peaceful dialogue and crisis de-escalation.',
    focusAreas: ['Customary Pela Revival', 'Joint Fishing Cooperatives', 'Youth Peace Navigators', 'Inter-faith Dialogue'],
    partnerName: 'Passo-Batumerah Alliance & Lembaga Adat Maluku',
    beneficiaries: '2,800 coastal residents and 14 fishing hamlets',
    timeline: '2021 – 2027 (Phase II)',
    heroImage: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1200&q=75',
    linkedStorySlug: 'voices-of-peace-ambon',
    coreModality: '03',
    stats: [
      { value: '0', label: 'Communal Disputes' },
      { value: '120', label: 'Youth Mediators' },
      { value: '14', label: 'Partner Villages' },
    ],
  },
  {
    id: 'proj-agroecology-sigi',
    title: 'Customary Agroecology & Sigi Basin Restoration',
    code: 'AGRO-2026',
    status: 'Ongoing',
    statusColor: '#00796B',
    location: 'Sigi Valley & Palu Basin, Central Sulawesi',
    region: 'Central Sulawesi',
    shortDescription: 'Revitalizing native heirloom seeds, living soil microbiology, and women-led emergency grain reserves resilient to extreme weather anomalies without synthetic inputs.',
    fullNarrative: 'Supporting smallholder farming families across the Palu-Koro fault basin to rehabilitate agricultural soils degraded by disaster through bio-fermented compost, heirloom seed banking, and women-led village granaries.',
    focusAreas: ['Heirloom Seed Banking', 'Bio-fertilizer Stewardship', 'Women Collective Granaries', 'Living Soil Ecology'],
    partnerName: 'Kelompok Tani Perempuan Sigi & Sulteng Agroecology Network',
    beneficiaries: '420 smallholder farming families across 5 village hubs',
    timeline: '2019 – 2026 (Active)',
    heroImage: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=1200&q=75',
    linkedStorySlug: 'envisioning-better-future',
    coreModality: '01',
    stats: [
      { value: '14', label: 'Heirloom Varieties' },
      { value: '85 Ha', label: 'Organic Cultivation' },
      { value: '18 Tons', label: 'Grain Reserves' },
    ],
  },
  {
    id: 'proj-sasi-marine-flores',
    title: 'Customary Sasi Laut & Marine Commons Stewardship',
    code: 'SASI-2026',
    status: 'Ongoing',
    statusColor: '#1976D2',
    location: 'East Flores & Solor Strait, Nusa Tenggara Timur',
    region: 'Nusa Tenggara Timur',
    shortDescription: 'Re-activating traditional seasonal fishing bans (Sasi) and communal marine sanctuaries to restore coral reefs and reef fish biomass.',
    fullNarrative: 'Unifying customary village elders, youth marine rangers, and artisanal fishers in East Flores to enforce customary seasonal closure periods, protect endangered dugong and turtle nesting beaches, and manage sustainable artisanal fisheries.',
    focusAreas: ['Customary Sasi Enforcement', 'Coral Reef Monitoring', 'Artisanal Fisheries', 'Mangrove Regeneration'],
    partnerName: 'Lembaga Adat Nelayan Tradisional Flores Timur',
    beneficiaries: '1,200 artisanal fisher households',
    timeline: '2021 – 2028 (Ongoing)',
    heroImage: 'https://images.unsplash.com/photo-1544551763-77ef2d0cfc6c?auto=format&fit=crop&w=1200&q=75',
    linkedStorySlug: 'sasi-laut-flores',
    coreModality: '03',
    stats: [
      { value: '42 km²', label: 'Marine Commons' },
      { value: '+140%', label: 'Fish Biomass' },
      { value: '18 Mos', label: 'Zero Blast Fishing' },
    ],
  },
  {
    id: 'proj-volcano-early-warning',
    title: 'Youth Volcano Early Warning & Disaster Resilience',
    code: 'DIS-2026',
    status: 'Newly Launched',
    statusColor: '#E65100',
    location: 'Mount Marapi (West Sumatra) & Mount Lewotobi (Flores)',
    region: 'Sumatra & NTT',
    shortDescription: 'Empowering village youth with community-managed VHF radio repeaters, pre-mapped customary evacuation routes, and rapid trauma-healing circles.',
    fullNarrative: 'Training grassroots disaster response squads in high-risk volcano slope villages. By combining customary safe haven locations with modern solar-powered radio infrastructure, mountain hamlets can evacuate safely even when commercial cell networks collapse.',
    focusAreas: ['Community VHF Radio Repeaters', 'Customary Safe Havens', 'Psychosocial First Aid', 'Youth Drone Mapping'],
    partnerName: 'Jaringan Relawan Siaga Bencana Nagari Marapi & BPBD',
    beneficiaries: '6,500 residents across 8 slope villages',
    timeline: '2023 – 2027 (Scaling)',
    heroImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=75',
    linkedStorySlug: 'youth-early-warning-marapi',
    coreModality: '02',
    stats: [
      { value: '<4 Min', label: 'Alert Speed' },
      { value: '8', label: 'Safe Havens' },
      { value: '3,400', label: 'Safely Relocated' },
    ],
  },
  {
    id: 'proj-tenun-culture',
    title: 'Indigenous Botanical Weaving & Biocultural Heritage',
    code: 'CULT-2026',
    status: 'Ongoing',
    statusColor: '#880E4F',
    location: 'Seram Island (Maluku) & Sikka (Flores)',
    region: 'Maluku & NTT',
    shortDescription: 'Supporting master weavers to cultivate organic indigo plants, preserve ancestral motifs, and secure living wage standards for women artisans.',
    fullNarrative: 'Revitalizing customary back-strap weaving traditions by creating botanical dye nurseries, establishing fair-trade community cooperatives, and documenting the sacred meanings behind ancestral textile geometries.',
    focusAreas: ['Botanical Dyes Cultivation', 'Master Weaver Guilds', 'Living Wage Standards', 'Inter-religious Solidarity'],
    partnerName: 'Sanggar Tenun Gandong & Aliansi Perempuan Adat',
    beneficiaries: '150 master weavers and their apprentice circles',
    timeline: '2022 – Ongoing',
    heroImage: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=75',
    linkedStorySlug: 'tenun-gandong-maluku',
    coreModality: '02',
    stats: [
      { value: '68', label: 'Master Weavers' },
      { value: '2.4x', label: 'Income Growth' },
      { value: '14', label: 'Archived Motifs' },
    ],
  },
  {
    id: 'proj-papua-agroecology',
    title: 'Customary Forest Stewardship & Indigenous Agroecology',
    code: 'PAP-2026',
    status: 'Newly Launched',
    statusColor: '#2E7D32',
    location: 'Keerom Valley & Jayapura Highlands, Papua',
    region: 'Papua',
    shortDescription: 'Safeguarding ancestral rainforest boundaries through participatory community mapping, sago grove stewardship, and agroforestry seed banks.',
    fullNarrative: 'Accompanying indigenous youth and customary clan leaders in Keerom to map ancestral forest zones, protect native sago biodiversity, and strengthen community resilience against industrial land concessions.',
    focusAreas: ['Customary Land Mapping', 'Native Sago Restoration', 'Indigenous Clan Governance', 'Youth Forest Rangers'],
    partnerName: 'Dewan Adat Keerom & Koalisi Hutan Adat Papua',
    beneficiaries: '850 indigenous clan members',
    timeline: '2024 – 2029 (Phase I)',
    heroImage: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1200&q=75',
    linkedStorySlug: 'indigenous-agroecology-papua',
    coreModality: '03',
    stats: [
      { value: '12,000 Ha', label: 'Customary Forest' },
      { value: '6', label: 'Clan Coalitions' },
      { value: '24', label: 'Youth Rangers' },
    ],
  },
];
