import { BilingualContentBundle, BilingualSectionMeta, SupportedLanguage } from '../types/i18n';

export const BILINGUAL_SECTIONS_META: BilingualSectionMeta[] = [
  {
    key: 'navigation',
    labelEn: 'Navigation & Header',
    labelId: 'Navigasi & Header',
    descriptionEn: 'Top navigation menu items, dropdown links, and header CTA button.',
    descriptionId: 'Menu navigasi atas, tautan dropdown, dan tombol CTA di header.',
  },
  {
    key: 'hero',
    labelEn: 'Homepage Hero Slides',
    labelId: 'Slide Hero Beranda',
    descriptionEn: 'Hero headlines, descriptions, and call-to-action buttons across all slides.',
    descriptionId: 'Judul utama, deskripsi, dan tombol aksi pada seluruh slide hero beranda.',
  },
  {
    key: 'thematic',
    labelEn: 'Thematic Areas',
    labelId: 'Area Tematik',
    descriptionEn: 'Working with Communities section heading and thematic area cards.',
    descriptionId: 'Judul bagian Bekerja Bersama Komunitas dan kartu area tematik.',
  },
  {
    key: 'stories',
    labelEn: 'Stories & Articles',
    labelId: 'Cerita & Artikel',
    descriptionEn: 'Featured stories section header, categories, summaries, and full stories.',
    descriptionId: 'Header cerita pilihan, kategori, ringkasan, dan artikel lengkap.',
  },
  {
    key: 'voices',
    labelEn: 'Community Voices',
    labelId: 'Suara Komunitas',
    descriptionEn: 'Community Feedback Mechanism header, beneficiary quotes, and roles.',
    descriptionId: 'Header Mekanisme Umpan Balik Komunitas, kutipan penerima manfaat, dan peran.',
  },
  {
    key: 'volunteers',
    labelEn: 'International Volunteers',
    labelId: 'Relawan Internasional',
    descriptionEn: 'Volunteer showcase headings, statistics, quotes, and volunteer stories.',
    descriptionId: 'Judul bagian relawan, statistik, kutipan, dan cerita relawan internasional.',
  },
  {
    key: 'impact',
    labelEn: 'Impact & Strategic Pillars',
    labelId: 'Dampak & Pilar Strategis',
    descriptionEn: 'Our Work in Action section, CTA button, and strategic pillars.',
    descriptionId: 'Bagian Karya Kami dalam Aksi, tombol CTA, dan pilar strategis.',
  },
  {
    key: 'institutional',
    labelEn: 'Vision, Mission & Publications',
    labelId: 'Visi, Misi & Publikasi',
    descriptionEn: 'Vision statement, mission pillars, What We Do, and publication reports.',
    descriptionId: 'Pernyataan visi, pilar misi, Apa yang Kami Lakukan, dan laporan publikasi.',
  },
  {
    key: 'team',
    labelEn: 'Our Team',
    labelId: 'Tim Kami',
    descriptionEn: 'Team page headings, group introductions, member roles, focus areas, and bios.',
    descriptionId: 'Judul halaman tim, pengantar kelompok, peran anggota, bidang fokus, dan biografi.',
  },
  {
    key: 'policies',
    labelEn: 'Our Policy',
    labelId: 'Kebijakan Kami',
    descriptionEn: 'Policy page headers, governance stats, policy titles, abstracts, and commitments.',
    descriptionId: 'Header halaman kebijakan, statistik tata kelola, judul kebijakan, abstrak, dan komitmen.',
  },
  {
    key: 'partners',
    labelEn: 'Partners & Grant Supporters',
    labelId: 'Mitra & Pendukung Hibah',
    descriptionEn: 'Partner directory headings, categories, NGO profiles, and grant supporters.',
    descriptionId: 'Judul direktori mitra, kategori, profil NGO mitra, dan pendukung hibah.',
  },
  {
    key: 'gsl',
    labelEn: 'Global Service Learning',
    labelId: 'Global Service Learning',
    descriptionEn: 'YAMEN, IVEP, SALT programs, incoming/outbound chapters, and selection committee.',
    descriptionId: 'Program YAMEN, IVEP, SALT, bab relawan masuk/keluar, dan komite seleksi.',
  },
  {
    key: 'faithPartner',
    labelEn: 'Faith-Based Partner',
    labelId: 'Mitra Berbasis Iman',
    descriptionEn: 'Hero slides, partnership pillars, collaboration modes, actions, and highlight stories.',
    descriptionId: 'Slide hero, pilar kemitraan, cara kolaborasi, aksi komunitas, dan cerita sorotan.',
  },
  {
    key: 'footer',
    labelEn: 'Footer & Contact',
    labelId: 'Footer & Kontak',
    descriptionEn: 'Footer organization description, Explore links, contact titles, and legal notice.',
    descriptionId: 'Deskripsi organisasi di footer, tautan jelajah, judul kontak, dan info legal.',
  },
  {
    key: 'ui',
    labelEn: 'Global Interface Labels',
    labelId: 'Label Antarmuka Global',
    descriptionEn: 'Shared buttons, form labels, drawers, Give Peace a Chance panel, and safeguarding modal.',
    descriptionId: 'Tombol umum, label formulir, panel samping, Give Peace a Chance, dan modal perlindungan.',
  },
];

export const DEFAULT_UI_TRANSLATIONS: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    // Language Switcher
    'lang.switcher.label': 'Switch language',
    'lang.en.short': 'EN',
    'lang.id.short': 'ID',
    'lang.en.full': 'English',
    'lang.id.full': 'Bahasa Indonesia',

    // Header & Mobile Navigation
    'header.navigation': 'Navigation',
    'header.menu': 'Menu',
    'header.close': 'Close',
    'header.homeAria': 'WIJNA Home',
    'header.languageLabel': 'Language',

    // Common Buttons & Navigation
    'common.backToHome': 'Back to Homepage',
    'common.backToStories': 'Back to Stories',
    'common.backToVolunteers': 'Back to Volunteer Stories',
    'common.learnMore': 'Learn More',
    'common.readMore': 'Read More',
    'common.readStory': 'Read Story',
    'common.exploreAll': 'Explore All',
    'common.previous': 'Previous',
    'common.next': 'Next',
    'common.close': 'Close',
    'common.cancel': 'Cancel',
    'common.submit': 'Submit',
    'common.sending': 'Sending...',
    'common.minRead': 'min read',
    'common.by': 'By',
    'common.share': 'Share',
    'common.copyLink': 'Copy Link',
    'common.linkCopied': 'Link Copied',
    'common.search': 'Search',
    'common.clearFilters': 'Clear filters',
    'common.noResults': 'No matching items found.',
    'common.partnerWithUs': 'Partner With Us',
    'common.contactUs': 'Contact Us',
    'common.givePeace': 'Give Peace a Chance',

    // Hero Carousel
    'hero.prevSlide': 'Previous story slide',
    'hero.nextSlide': 'Next story slide',
    'hero.goToSlide': 'Go to slide {num}',

    // Core Pillars / Thematic Strip
    'thematic.explore': 'Explore',
    'thematic.sdgLabel': 'Aligned Sustainable Development Goals',

    // Featured Stories Section
    'featured.featuredLabel': 'Featured Story',
    'featured.readFullStory': 'Read Full Story',

    // Community Voices & Give Peace Carousel
    'voices.prevVoice': 'Previous community voice',
    'voices.nextVoice': 'Next community voice',
    'voices.givePeaceEyebrow': 'VOICES FROM THE COMMUNITIES WE WALK WITH',
    'voices.givePeaceHeading': 'Give Peace a Chance.',
    'voices.givePeaceSubtitle': 'A little act of solidarity can ripple far beyond what we see—nurturing peace, dignity, and community resilience across Indonesia.',
    'voices.givePeaceCta': 'Give Peace a Chance',
    'voices.cfmHighlight': 'Community Feedback Mechanism (CFM)',

    // International Volunteers Section
    'volunteers.readStory': "Read Volunteer's Story",
    'volunteers.prevVolunteer': 'Previous volunteer',
    'volunteers.nextVolunteer': 'Next volunteer',
    'volunteers.placement': 'Placement',
    'volunteers.from': 'From',
    'volunteers.serviceYear': 'Service Year',
    'volunteers.allStoriesTitle': 'International Volunteer Stories',
    'volunteers.allStoriesEyebrow': 'GLOBAL SERVICE LEARNING · VOLUNTEER REFLECTIONS',
    'volunteers.allStoriesSubtitle': 'Firsthand reflections from international volunteers who lived, served, and learned alongside Indonesian host communities across the archipelago.',
    'volunteers.searchPlaceholder': 'Search volunteer name, country, or placement...',
    'volunteers.allCountries': 'All Countries',
    'volunteers.emptyTitle': 'Volunteer Story Not Available',
    'volunteers.emptyDesc': 'The volunteer reflection you are looking for could not be found or has been moved.',
    'volunteers.railHeading': 'About Volunteer Stories',
    'volunteers.railDesc': 'Volunteer stories are authentic personal reflections from international participants walking alongside Indonesian host families and community partners.',
    'volunteers.moreStories': 'More Volunteer Reflections',
    'volunteers.browseCommunityStories': 'Browse Community Stories',
    'volunteers.exploreGsl': 'Explore Global Service Learning',

    // Stories Directory & Article Page
    'stories.eyebrow': 'FIELD DISPATCHES · COMMUNITY VOICES',
    'stories.title': 'Stories of Change',
    'stories.subtitle': 'Field dispatches, community reflections, and lessons learned alongside local partners advancing peace, ecological stewardship, and resilience across Indonesia.',
    'stories.searchPlaceholder': 'Search stories, themes, or locations...',
    'stories.allCategories': 'All Categories',
    'stories.sortLatest': 'Latest First',
    'stories.sortOldest': 'Oldest First',
    'stories.sortAZ': 'Title (A–Z)',
    'stories.showingCount': 'Showing {shown} of {total} stories',
    'stories.photoLabel': 'PHOTO',
    'stories.slideOf': 'Slide {current} of {total}',
    'stories.prevPhoto': 'Previous photo',
    'stories.nextPhoto': 'Next photo',
    'stories.defaultCredit': 'WIJNA Local Partner Communities',
    'stories.previousStory': 'Previous Story',
    'stories.nextStory': 'Next Story',
    'stories.exploreMore': 'Explore More Stories',
    'stories.ctaEyebrow': 'WALK TOGETHER WITH COMMUNITIES',
    'stories.ctaTitle': 'Every story grows stronger through shared solidarity.',
    'stories.ctaDesc': 'Partner with WIJNA or support locally led peacebuilding, climate stewardship, and humanitarian resilience across Indonesia.',
    'stories.exploreVolunteers': 'Explore Volunteer Stories',

    // Vision & Mission Showcase
    'vision.eyebrow': 'ABOUT WIJNA · INSTITUTIONAL COMPASS',
    'vision.pageTitle': 'Our Vision, Mission & What We Do',
    'vision.visionTag': '01 · Our Vision',
    'vision.missionTag': '02 · Our Mission',
    'vision.missionHeading': 'Four Commitments Guiding Every Partnership',
    'vision.aboutMissionTag': '03 · About Our Mission',
    'vision.aboutMissionP1': 'WIJNA’s mission grows from years of walking closely alongside communities across Indonesia facing climate uncertainty, disaster risk, and social fragmentation. Rather than imposing short-term external blueprints, we listen first, strengthen local knowledge, and co-create durable pathways for recovery and peace.',
    'vision.aboutMissionP2': 'Through participatory accompaniment, equitable partnerships, and shared learning, we work so local leaders—especially women, youth, and customary custodians—have the space, voice, and institutional backing to lead change in their own communities.',
    'vision.whatWeDoTag': '04 · What We Do',
    'vision.whatWeDoHeading': 'How We Accompany Communities in Practice',
    'vision.expandAll': 'Expand all',
    'vision.collapseAll': 'Collapse all',

    // Our Team Page
    'team.allTeam': 'All Team',
    'team.leadership': 'Leadership',
    'team.coreStaff': 'Core Staff',
    'team.board': 'Board & Advisors',
    'team.searchPlaceholder': 'Search name, role, or regional hub...',
    'team.peopleCount': '{shown} of {total} people',
    'team.focusArea': 'Focus Area',
    'team.hub': 'Regional Hub',
    'team.noMatch': 'No team members match your search criteria.',

    // Our Policy Page
    'policy.allPolicies': 'All Policies',
    'policy.safeguarding': 'Safeguarding & Protection',
    'policy.governance': 'Governance & Ethics',
    'policy.operations': 'Operations & Data',
    'policy.pages': 'pages',
    'policy.effective': 'Effective',
    'policy.requestViaEmail': 'Request via Email',
    'policy.viewDetails': 'View Summary & Request',
    'policy.purposeTitle': 'Policy Purpose & Scope',
    'policy.commitmentsTitle': 'Core Institutional Commitments',
    'policy.applicabilityTitle': 'Applicability',
    'policy.reviewCycleTitle': 'Governance & Review Cycle',
    'policy.requestFormTitle': 'Request Full Policy Document',
    'policy.requestFormSubtitle': 'Enter your details below and our Governance & Safeguarding Desk will send the official PDF document directly to your email.',
    'policy.nameLabel': 'Full Name',
    'policy.namePlaceholder': 'Your full name',
    'policy.emailLabel': 'Email Address',
    'policy.emailPlaceholder': 'name@organization.org',
    'policy.orgLabel': 'Organization / Affiliation',
    'policy.orgPlaceholder': 'Organization, community, or university',
    'policy.purposeLabel': 'Purpose of Request (Optional)',
    'policy.purposePlaceholder': 'e.g., Partnership due diligence, safeguarding reference, academic review',
    'policy.submitRequest': 'Send Policy Request',
    'policy.requestSuccessTitle': 'Policy Request Received',
    'policy.requestSuccessDesc': 'Thank you. Our Governance & Safeguarding Desk has logged your request for {title} and will respond shortly.',
    'policy.bottomEyebrow': 'SAFEGUARDING & ACCOUNTABILITY',
    'policy.bottomTitle': 'Need to report a safeguarding concern or request compliance verification?',
    'policy.bottomDesc': 'WIJNA maintains confidential, survivor-centered reporting channels accessible to all community members, partners, volunteers, and donors.',
    'policy.bottomCta': 'Open Safeguarding Channel',

    // Partners & Grant Marquee
    'partners.allCategories': 'All Categories',
    'partners.category': 'Category',
    'partners.region': 'Region',
    'partners.partnerIn': 'Partner In',
    'partners.keyAreas': 'Key Areas of Collaboration',
    'partners.visitWebsite': 'Visit Partner Website',
    'partners.closeProfile': 'Close Partner Profile',
    'partners.supporter': 'Supporter',
    'partners.budget': 'Grant Value',
    'partners.period': 'Period',
    'partners.pause': 'Pause',
    'partners.resume': 'Resume',
    'partners.grantBannerSubtitle': "Partners Supporting WIJNA's Grants & Programs.",

    // Global Service Learning Page
    'gsl.heroEyebrow': 'GLOBAL SERVICE LEARNING · IN PARTNERSHIP WITH MCC',
    'gsl.heroTitle': 'Walk Alongside Communities. Learn Across Borders.',
    'gsl.heroSubtitle': 'In partnership with Mennonite Central Committee (MCC), WIJNA accompanies international volunteers serving in Indonesia and Indonesian young adults serving around the world.',
    'gsl.heroPrimaryCta': 'Explore Official Programs',
    'gsl.heroSecondaryCta': 'Meet Volunteer Stories',
    'gsl.polaroid1': 'Living with Indonesian host families',
    'gsl.polaroid2': 'Everyday conversations in Bahasa Indonesia',
    'gsl.polaroid3': 'Serving alongside local youth & peacebuilders',
    'gsl.numbersEyebrow': 'GLOBAL SOLIDARITY IN NUMBERS',
    'gsl.numbersHeading': 'More Than a Year of Service—A Lifetime of Mutual Kinship',
    'gsl.numbersDesc': 'Each placement is rooted in humble accompaniment, host-family hospitality, and reciprocal learning between Indonesian communities and the global Anabaptist network.',
    'gsl.officialProgramsBadge': 'MCC Official Programs',
    'gsl.officialProgramsTitle': 'Three Pathways of Cross-Cultural Service',
    'gsl.officialProgramsSubtitle': 'YAMEN, IVEP, and SALT are official international exchange programs of Mennonite Central Committee (MCC) and Mennonite World Conference (MWC), locally accompanied in Indonesia by WIJNA.',
    'gsl.exploreAtMcc': 'Explore {program} at MCC',
    'gsl.nextProgram': 'Next Program',
    'gsl.incomingEyebrow': 'INCOMING EXCHANGE · SERVING IN INDONESIA',
    'gsl.incomingTitle': 'What International Volunteers Experience in Indonesia',
    'gsl.incomingIntro': 'Through SALT and YAMEN, young adults from around the world spend 11 months living with Indonesian host families, learning Bahasa Indonesia, and serving alongside local churches, schools, and grassroots partners.',
    'gsl.outboundEyebrow': 'OUTBOUND EXCHANGE · INDONESIANS SERVING GLOBALLY',
    'gsl.outboundTitle': 'Indonesian Young Adults Serving Around the World',
    'gsl.outboundIntro': 'Through YAMEN and IVEP, young Indonesian leaders are placed in host communities across Latin America, South Korea, Africa, Canada, and the United States—carrying the spirit of Gotong Royong across continents.',
    'gsl.storiesEyebrow': 'REFLECTIONS FROM THE FIELD',
    'gsl.storiesTitle': 'Voices of Our Exchange Volunteers',
    'gsl.storiesSubtitle': 'Read firsthand stories from young adults who walked alongside communities in Indonesia and abroad.',
    'gsl.storiesCta': 'Read All Volunteer Stories',
    'gsl.committeeEyebrow': 'DISCERNMENT & CARE',
    'gsl.committeeTitle': 'Indonesia Selection & Accompaniment Committee',
    'gsl.committeeSubtitle': 'Our committee accompanies applicants through discernment, cross-cultural preparation, safeguarding orientation, and ongoing pastoral care throughout placement.',
    'gsl.finalEyebrow': 'READY TO EXPLORE A YEAR OF SERVICE?',
    'gsl.finalTitle': 'Begin Your Cross-Cultural Service Journey',
    'gsl.finalDesc': 'Whether you are an Indonesian young adult discerning YAMEN or IVEP, an international applicant interested in SALT, or a local community interested in hosting a volunteer, we would love to walk with you.',
    'gsl.finalPrimaryCta': 'Inquire About GSL with WIJNA',
    'gsl.finalSecondaryCta': 'Visit Official MCC GSL Portal',

    // Faith-Based Partner Page
    'fbp.whyEyebrow': 'WHY FAITH-BASED PARTNERSHIPS MATTER',
    'fbp.whyTitle': 'Faith Communities Are Anchors of Trust, Compassion & Collective Action',
    'fbp.whyIntro': 'Across Indonesia, churches, mosques, pesantren, temples, and grassroots religious fellowships are often the first responders in times of crisis and the steady weavers of neighborhood reconciliation.',
    'fbp.collabEyebrow': 'HOW WE COLLABORATE',
    'fbp.collabTitle': 'Practical, Respectful Accompaniment Tailored to Your Context',
    'fbp.collabIntro': 'WIJNA walks alongside faith institutions as an equal learning partner—never imposing external agendas, always strengthening locally rooted leadership and accountability.',
    'fbp.engageEyebrow': 'ENGAGE YOUR FAITH COMMUNITY',
    'fbp.engageTitle': 'Ways Your Congregation or Fellowship Can Walk With Us',
    'fbp.engageIntro': 'From hosting a solidarity day or prayer reflection to inviting a WIJNA field practitioner to speak, every gathering widens the circle of peace.',
    'fbp.storiesEyebrow': 'PARTNERSHIP HIGHLIGHTS',
    'fbp.storiesTitle': 'Stories of Faith Communities Building Peace Together',
    'fbp.storiesIntro': 'Explore how local faith-based partners across Indonesia are advancing safeguarding, interfaith trust, and dignified crisis response.',
    'fbp.modalLearningsTitle': 'Key Partnership Learnings',
    'fbp.modalPartnerCta': 'Partner with WIJNA',
    'fbp.closingEyebrow': 'WALK TOGETHER IN SOLIDARITY',
    'fbp.closingTitle': 'Let’s Build Safer, More Compassionate Communities Together',
    'fbp.closingDesc': 'Connect with WIJNA’s partnership desk to explore capacity strengthening, safeguarding workshops, interfaith dialogues, or community solidarity initiatives.',
    'fbp.closingPrimaryCta': 'Start a Partnership Conversation',
    'fbp.closingSecondaryCta': 'Contact WIJNA Desk',

    // Editorial Drawers (Impact, Give Peace a Chance, About, Contact, Publications)
    'drawer.close': 'Close panel',
    'drawer.impact.tabOverview': 'Impact Overview',
    'drawer.impact.tabPublications': 'Publications & Reports',
    'drawer.impact.tabProjects': 'Ongoing Projects',
    'drawer.impact.allReports': 'All Reports',
    'drawer.impact.impactReports': 'Impact Reports',
    'drawer.impact.mealBriefs': 'MEAL Briefs',
    'drawer.impact.projectReports': 'Project Reports',
    'drawer.impact.viewBrief': 'Read Brief & Request',
    'drawer.impact.execSummary': 'Executive Summary',
    'drawer.impact.keyFindings': 'Key Findings',
    'drawer.impact.methodology': 'Methodology',
    'drawer.impact.authors': 'Authors & MEAL Team',
    'drawer.impact.partners': 'Partner Organizations',
    'drawer.impact.requestPublication': 'Request Full Publication via Email',
    'drawer.impact.downloadPdf': 'Open Publication PDF',
    'drawer.impact.sdgHeading': 'Sustainable Development Goals Alignment',
    'drawer.impact.streamsHeading': 'How Impact Takes Root',
    'drawer.givePeace.badge': 'GIVE PEACE A CHANCE · SOLIDARITY & PARTNERSHIP',
    'drawer.givePeace.headline': 'Walk With Communities Building Just Peace',
    'drawer.givePeace.intro': 'Choose how you would like to stand alongside local peacebuilders, women collectives, youth facilitators, and resilient villages across Indonesia.',
    'drawer.givePeace.opt1Title': 'Give & Make a Difference',
    'drawer.givePeace.opt1Sub': 'Support locally led peacebuilding, climate resilience, and crisis recovery.',
    'drawer.givePeace.opt2Title': 'Partner for a Better Future',
    'drawer.givePeace.opt2Sub': 'Co-design grants, research, safeguarding, or faith-based collaborations.',
    'drawer.givePeace.opt3Title': 'Become a Community Campaigner',
    'drawer.givePeace.opt3Sub': 'Host a solidarity gathering, awareness circle, or campus campaign.',
    'drawer.givePeace.opt4Title': 'Peace & Community Learning',
    'drawer.givePeace.opt4Sub': 'Invite WIJNA practitioners for workshops, seminars, or field learning.',
    'drawer.givePeace.opt5Title': 'Join Events & Social Campaigns',
    'drawer.givePeace.opt5Sub': 'Participate in interfaith dialogues, webinars, and seasonal peace actions.',
    'drawer.givePeace.destLabel': 'Designate Support Area',
    'drawer.givePeace.destGeneral': 'Where Most Needed (WIJNA Solidarity Fund)',
    'drawer.givePeace.destPeace': 'Interfaith Peacebuilding & Youth Dialogue',
    'drawer.givePeace.destClimate': 'Climate Resilience & Customary Ecology',
    'drawer.givePeace.destHumanitarian': 'Emergency Response & Livelihood Recovery',
    'drawer.givePeace.destGsl': 'Global Service Learning & Youth Exchange',
    'drawer.givePeace.amountLabel': 'Suggested Contribution',
    'drawer.givePeace.customAmount': 'Custom amount',
    'drawer.givePeace.learningTopicLabel': 'Learning Topic of Interest',
    'drawer.givePeace.topicSafeguarding': 'Safeguarding & Community Accountability (CFM)',
    'drawer.givePeace.topicPeace': 'Conflict Transformation & Interfaith Dialogue',
    'drawer.givePeace.topicClimate': 'Community-Led Climate & Disaster Readiness',
    'drawer.givePeace.topicMeal': 'Participatory MEAL & Ethical Storytelling',
    'drawer.givePeace.stayConnectedTitle': 'Stay Connected with WIJNA Dispatches',
    'drawer.givePeace.stayConnectedDesc': 'Receive seasonal field stories, publication briefs, and invitations to peace learning circles.',
    'drawer.givePeace.subscribeBtn': 'Subscribe to Dispatches',
    'drawer.givePeace.subscribedMsg': 'Thank you for subscribing to WIJNA field dispatches.',
    'drawer.form.name': 'Full Name',
    'drawer.form.email': 'Email Address',
    'drawer.form.organization': 'Organization / Community (Optional)',
    'drawer.form.phone': 'WhatsApp / Phone (Optional)',
    'drawer.form.location': 'City / Country',
    'drawer.form.message': 'How would you like to collaborate or connect?',
    'drawer.form.submit': 'Send Message to WIJNA',
    'drawer.form.successTitle': 'Thank You — Your Message Has Been Received',
    'drawer.form.successDesc': 'Our team has received your submission and will follow up via email shortly.',
    'drawer.form.errorRequired': 'Please provide your name, a valid email address, and a brief message.',
    'drawer.contact.badge': 'CONNECT WITH WIJNA',
    'drawer.contact.headline': 'We Would Love to Hear From You',
    'drawer.contact.intro': 'Reach out to our team for institutional partnerships, Global Service Learning inquiries, media requests, or community collaborations.',
    'drawer.contact.officeInfo': 'Direct Office Channels',
    'drawer.about.badge': 'ABOUT WIJNA',
    'drawer.about.visionLabel': 'Our Vision',
    'drawer.about.missionLabel': 'Our Mission',
    'drawer.about.valuesLabel': 'Core Values',
    'drawer.about.hubsLabel': 'Regional Accompaniment Hubs',

    // Footer & Safeguarding Modal
    'footer.exploreHeading': 'Explore',
    'footer.whereWeWalk': 'Where We Walk Alongside Communities',
    'footer.safeguardingBannerLabel': 'Accountability & Protection Channel',
    'footer.safeguardingBannerText': 'Confidential reporting channel for safeguarding concerns, feedback, and community accountability (CFM).',
    'footer.safeguardingBannerCta': 'Submit Feedback / Safe Report',
    'footer.officeLabel': 'WIJNA OFFICE',
    'footer.safeguardingCardLabel': 'FEEDBACK & SAFEGUARDING',
    'footer.modalBadge': 'CONFIDENTIAL · COMMUNITY FEEDBACK & SAFEGUARDING',
    'footer.modalTitle': 'Feedback Mechanism & Safeguarding',
    'footer.modalIntro': 'Every voice matters. Use this confidential channel to share program feedback, appreciation, complaints, or urgent safeguarding concerns. Reports are handled directly by WIJNA’s Safeguarding & Accountability Officer.',
    'footer.modalCategoryLabel': 'Type of Submission',
    'footer.modalCatFeedback': 'General Program Feedback / Suggestion',
    'footer.modalCatSafeguarding': 'Safeguarding / Protection Concern (Urgent)',
    'footer.modalCatEthics': 'Integrity, Ethics, or Financial Concern',
    'footer.modalCatAppreciation': 'Appreciation / Community Reflection',
    'footer.modalAnonToggle': 'Submit anonymously (hide my name and contact details)',
    'footer.modalNameLabel': 'Your Name (Optional if anonymous)',
    'footer.modalNamePlaceholder': 'Full name or preferred name',
    'footer.modalContactLabel': 'Email or WhatsApp (Optional for follow-up)',
    'footer.modalContactPlaceholder': 'name@email.com or +62...',
    'footer.modalLocationLabel': 'Village / Region / Program Site',
    'footer.modalLocationPlaceholder': 'e.g., Ambon, Flores, Sigi, Yogyakarta',
    'footer.modalDetailsLabel': 'Your Feedback or Report Details',
    'footer.modalDetailsPlaceholder': 'Please share what happened, when, or how we can serve communities more safely and effectively...',
    'footer.modalSubmitBtn': 'Submit Confidential Report',
    'footer.modalSuccessTitle': 'Report Received Safely',
    'footer.modalSuccessDesc': 'Thank you for speaking up. Your submission has been logged confidentially with WIJNA’s Safeguarding & Accountability Desk.',
    'footer.modalPrivacyNote': 'Protected under WIJNA Safeguarding & Data Protection Policy (UU PDP). Zero retaliation.',
    'footer.adminPanel': 'Admin Panel',
    'footer.copyright': 'All rights reserved.',
  },

  id: {
    // Language Switcher
    'lang.switcher.label': 'Ganti bahasa',
    'lang.en.short': 'EN',
    'lang.id.short': 'ID',
    'lang.en.full': 'English',
    'lang.id.full': 'Bahasa Indonesia',

    // Header & Mobile Navigation
    'header.navigation': 'Navigasi',
    'header.menu': 'Menu',
    'header.close': 'Tutup',
    'header.homeAria': 'Beranda WIJNA',
    'header.languageLabel': 'Bahasa',

    // Common Buttons & Navigation
    'common.backToHome': 'Kembali ke Beranda',
    'common.backToStories': 'Kembali ke Cerita',
    'common.backToVolunteers': 'Kembali ke Cerita Relawan',
    'common.learnMore': 'Pelajari Lebih Lanjut',
    'common.readMore': 'Baca Selengkapnya',
    'common.readStory': 'Baca Cerita',
    'common.exploreAll': 'Jelajahi Semua',
    'common.previous': 'Sebelumnya',
    'common.next': 'Berikutnya',
    'common.close': 'Tutup',
    'common.cancel': 'Batal',
    'common.submit': 'Kirim',
    'common.sending': 'Mengirim...',
    'common.minRead': 'menit baca',
    'common.by': 'Oleh',
    'common.share': 'Bagikan',
    'common.copyLink': 'Salin Tautan',
    'common.linkCopied': 'Tautan Disalin',
    'common.search': 'Cari',
    'common.clearFilters': 'Hapus filter',
    'common.noResults': 'Tidak ada data yang cocok.',
    'common.partnerWithUs': 'Bermitra dengan Kami',
    'common.contactUs': 'Hubungi Kami',
    'common.givePeace': 'Give Peace a Chance',

    // Hero Carousel
    'hero.prevSlide': 'Slide cerita sebelumnya',
    'hero.nextSlide': 'Slide cerita berikutnya',
    'hero.goToSlide': 'Ke slide {num}',

    // Core Pillars / Thematic Strip
    'thematic.explore': 'Jelajahi',
    'thematic.sdgLabel': 'Tujuan Pembangunan Berkelanjutan (SDGs) Terkait',

    // Featured Stories Section
    'featured.featuredLabel': 'Cerita Pilihan',
    'featured.readFullStory': 'Baca Cerita Lengkap',

    // Community Voices & Give Peace Carousel
    'voices.prevVoice': 'Suara komunitas sebelumnya',
    'voices.nextVoice': 'Suara komunitas berikutnya',
    'voices.givePeaceEyebrow': 'SUARA DARI KOMUNITAS YANG KAMI DAMPINGI',
    'voices.givePeaceHeading': 'Give Peace a Chance.',
    'voices.givePeaceSubtitle': 'Tindakan solidaritas sederhana dapat membawa dampak jauh melampaui yang kita lihat—merawat perdamaian, martabat, dan ketangguhan komunitas di seluruh Indonesia.',
    'voices.givePeaceCta': 'Give Peace a Chance',
    'voices.cfmHighlight': 'Mekanisme Umpan Balik Komunitas (CFM)',

    // International Volunteers Section
    'volunteers.readStory': 'Baca Cerita Relawan',
    'volunteers.prevVolunteer': 'Relawan sebelumnya',
    'volunteers.nextVolunteer': 'Relawan berikutnya',
    'volunteers.placement': 'Penempatan',
    'volunteers.from': 'Asal Negara',
    'volunteers.serviceYear': 'Tahun Pengabdian',
    'volunteers.allStoriesTitle': 'Cerita Relawan Internasional',
    'volunteers.allStoriesEyebrow': 'GLOBAL SERVICE LEARNING · REFLEKSI RELAWAN',
    'volunteers.allStoriesSubtitle': 'Refleksi langsung dari para relawan internasional yang tinggal, melayani, dan belajar bersama komunitas tuan rumah di berbagai penjuru Indonesia.',
    'volunteers.searchPlaceholder': 'Cari nama relawan, negara, atau lokasi penempatan...',
    'volunteers.allCountries': 'Semua Negara',
    'volunteers.emptyTitle': 'Cerita Relawan Belum Tersedia',
    'volunteers.emptyDesc': 'Refleksi relawan yang Anda cari tidak ditemukan atau telah dipindahkan.',
    'volunteers.railHeading': 'Tentang Cerita Relawan',
    'volunteers.railDesc': 'Cerita relawan merupakan refleksi autentik para peserta internasional yang berjalan bersama keluarga angkat dan mitra komunitas lokal di Indonesia.',
    'volunteers.moreStories': 'Refleksi Relawan Lainnya',
    'volunteers.browseCommunityStories': 'Jelajahi Cerita Komunitas',
    'volunteers.exploreGsl': 'Jelajahi Global Service Learning',

    // Stories Directory & Article Page
    'stories.eyebrow': 'CATATAN LAPANGAN · SUARA KOMUNITAS',
    'stories.title': 'Cerita Perubahan',
    'stories.subtitle': 'Catatan lapangan, refleksi komunitas, dan pembelajaran bersama mitra lokal yang memajukan perdamaian, penjagaan ekologi, dan ketangguhan di seluruh Indonesia.',
    'stories.searchPlaceholder': 'Cari cerita, tema, atau lokasi...',
    'stories.allCategories': 'Semua Kategori',
    'stories.sortLatest': 'Terbaru',
    'stories.sortOldest': 'Terlama',
    'stories.sortAZ': 'Judul (A–Z)',
    'stories.showingCount': 'Menampilkan {shown} dari {total} cerita',
    'stories.photoLabel': 'FOTO',
    'stories.slideOf': 'Slide {current} dari {total}',
    'stories.prevPhoto': 'Foto sebelumnya',
    'stories.nextPhoto': 'Foto berikutnya',
    'stories.defaultCredit': 'Komunitas Mitra Lokal WIJNA',
    'stories.previousStory': 'Cerita Sebelumnya',
    'stories.nextStory': 'Cerita Berikutnya',
    'stories.exploreMore': 'Jelajahi Cerita Lainnya',
    'stories.ctaEyebrow': 'BERJALAN BERSAMA KOMUNITAS',
    'stories.ctaTitle': 'Setiap cerita tumbuh lebih kuat melalui solidaritas bersama.',
    'stories.ctaDesc': 'Bermitra bersama WIJNA atau dukung inisiatif perdamaian, penjagaan iklim, dan ketangguhan kemanusiaan yang dipimpin komunitas di seluruh Indonesia.',
    'stories.exploreVolunteers': 'Jelajahi Cerita Relawan',

    // Vision & Mission Showcase
    'vision.eyebrow': 'TENTANG WIJNA · KOMPAS KELEMBAGAAN',
    'vision.pageTitle': 'Visi, Misi & Apa yang Kami Lakukan',
    'vision.visionTag': '01 · Visi Kami',
    'vision.missionTag': '02 · Misi Kami',
    'vision.missionHeading': 'Empat Komitmen yang Memandu Setiap Kemitraan',
    'vision.aboutMissionTag': '03 · Tentang Misi Kami',
    'vision.aboutMissionP1': 'Misi WIJNA tumbuh dari perjalanan panjang mendampingi komunitas di seluruh Indonesia yang menghadapi ketidakpastian iklim, risiko bencana, dan keretakan sosial. Alih-alih membawa cetak biru jangka pendek dari luar, kami memilih mendengar terlebih dahulu, memperkuat pengetahuan lokal, dan merancang jalan pemulihan serta perdamaian yang berkelanjutan bersama warga.',
    'vision.aboutMissionP2': 'Melalui pendampingan partisipatif, kemitraan yang setara, dan pembelajaran bersama, kami bekerja agar pemimpin lokal—khususnya perempuan, kaum muda, dan penjaga adat—memiliki ruang, suara, dan dukungan kelembagaan untuk memimpin perubahan di komunitas mereka sendiri.',
    'vision.whatWeDoTag': '04 · Apa yang Kami Lakukan',
    'vision.whatWeDoHeading': 'Bagaimana Kami Mendampingi Komunitas dalam Praktik',
    'vision.expandAll': 'Buka semua',
    'vision.collapseAll': 'Tutup semua',

    // Our Team Page
    'team.allTeam': 'Seluruh Tim',
    'team.leadership': 'Pimpinan',
    'team.coreStaff': 'Staf Inti',
    'team.board': 'Dewan & Penasihat',
    'team.searchPlaceholder': 'Cari nama, peran, atau wilayah kerja...',
    'team.peopleCount': '{shown} dari {total} orang',
    'team.focusArea': 'Bidang Fokus',
    'team.hub': 'Wilayah Kerja',
    'team.noMatch': 'Tidak ada anggota tim yang cocok dengan pencarian Anda.',

    // Our Policy Page
    'policy.allPolicies': 'Semua Kebijakan',
    'policy.safeguarding': 'Perlindungan & Safeguarding',
    'policy.governance': 'Tata Kelola & Etika',
    'policy.operations': 'Operasional & Data',
    'policy.pages': 'halaman',
    'policy.effective': 'Berlaku',
    'policy.requestViaEmail': 'Minta via Email',
    'policy.viewDetails': 'Lihat Ringkasan & Minta',
    'policy.purposeTitle': 'Tujuan & Ruang Lingkup Kebijakan',
    'policy.commitmentsTitle': 'Komitmen Inti Kelembagaan',
    'policy.applicabilityTitle': 'Keberlakuan',
    'policy.reviewCycleTitle': 'Tata Kelola & Siklus Peninjauan',
    'policy.requestFormTitle': 'Minta Dokumen Kebijakan Lengkap',
    'policy.requestFormSubtitle': 'Isi data Anda di bawah ini dan Meja Tata Kelola & Safeguarding WIJNA akan mengirimkan dokumen PDF resmi langsung ke email Anda.',
    'policy.nameLabel': 'Nama Lengkap',
    'policy.namePlaceholder': 'Nama lengkap Anda',
    'policy.emailLabel': 'Alamat Email',
    'policy.emailPlaceholder': 'nama@organisasi.org',
    'policy.orgLabel': 'Organisasi / Afiliasi',
    'policy.orgPlaceholder': 'Organisasi, komunitas, atau universitas',
    'policy.purposeLabel': 'Tujuan Permintaan (Opsional)',
    'policy.purposePlaceholder': 'mis., Uji tuntas kemitraan, referensi safeguarding, kajian akademik',
    'policy.submitRequest': 'Kirim Permintaan Kebijakan',
    'policy.requestSuccessTitle': 'Permintaan Kebijakan Diterima',
    'policy.requestSuccessDesc': 'Terima kasih. Meja Tata Kelola & Safeguarding kami telah mencatat permintaan Anda untuk {title} dan akan segera merespons.',
    'policy.bottomEyebrow': 'PERLINDUNGAN & AKUNTABILITAS',
    'policy.bottomTitle': 'Perlu melaporkan kekhawatiran perlindungan atau meminta verifikasi kepatuhan?',
    'policy.bottomDesc': 'WIJNA menyediakan saluran pelaporan rahasia yang berpusat pada penyintas dan dapat diakses oleh seluruh warga komunitas, mitra, relawan, maupun donor.',
    'policy.bottomCta': 'Buka Saluran Safeguarding',

    // Partners & Grant Marquee
    'partners.allCategories': 'Semua Kategori',
    'partners.category': 'Kategori',
    'partners.region': 'Wilayah',
    'partners.partnerIn': 'Bidang Kemitraan',
    'partners.keyAreas': 'Fokus Utama Kolaborasi',
    'partners.visitWebsite': 'Kunjungi Situs Mitra',
    'partners.closeProfile': 'Tutup Profil Mitra',
    'partners.supporter': 'Pendukung',
    'partners.budget': 'Anggaran',
    'partners.period': 'Periode',
    'partners.pause': 'Jeda',
    'partners.resume': 'Lanjutkan',
    'partners.grantBannerSubtitle': 'Mitra yang Mendukung Hibah & Program WIJNA.',

    // Global Service Learning Page
    'gsl.heroEyebrow': 'GLOBAL SERVICE LEARNING · KEMITRAAN BERSAMA MCC',
    'gsl.heroTitle': 'Berjalan Bersama Komunitas. Belajar Melampaui Batas.',
    'gsl.heroSubtitle': 'Bekerja sama dengan Mennonite Central Committee (MCC), WIJNA mendampingi relawan internasional yang melayani di Indonesia serta kaum muda Indonesia yang mengabdi di berbagai negara.',
    'gsl.heroPrimaryCta': 'Jelajahi Program Resmi',
    'gsl.heroSecondaryCta': 'Baca Cerita Relawan',
    'gsl.polaroid1': 'Tinggal bersama keluarga angkat Indonesia',
    'gsl.polaroid2': 'Percakapan sehari-hari dalam Bahasa Indonesia',
    'gsl.polaroid3': 'Melayani bersama pemuda & penggerak damai lokal',
    'gsl.numbersEyebrow': 'SOLIDARITAS GLOBAL DALAM ANGKA',
    'gsl.numbersHeading': 'Lebih dari Satu Tahun Pengabdian—Persaudaraan Sepanjang Hayat',
    'gsl.numbersDesc': 'Setiap penempatan berakar pada pendampingan yang rendah hati, keramahan keluarga angkat, dan pembelajaran timbal balik antara komunitas Indonesia dan jaringan Anabaptis global.',
    'gsl.officialProgramsBadge': 'Program Resmi MCC',
    'gsl.officialProgramsTitle': 'Tiga Jalur Pengabdian Lintas Budaya',
    'gsl.officialProgramsSubtitle': 'YAMEN, IVEP, dan SALT adalah program pertukaran internasional resmi dari Mennonite Central Committee (MCC) dan Mennonite World Conference (MWC) yang didampingi secara lokal di Indonesia oleh WIJNA.',
    'gsl.exploreAtMcc': 'Jelajahi {program} di MCC',
    'gsl.nextProgram': 'Program Berikutnya',
    'gsl.incomingEyebrow': 'PERTUKARAN MASUK · MELAYANI DI INDONESIA',
    'gsl.incomingTitle': 'Pengalaman Relawan Internasional di Indonesia',
    'gsl.incomingIntro': 'Melalui SALT dan YAMEN, kaum muda dari berbagai belahan dunia tinggal selama 11 bulan bersama keluarga angkat Indonesia, belajar Bahasa Indonesia, dan melayani bersama gereja, sekolah, serta mitra akar rumput.',
    'gsl.outboundEyebrow': 'PERTUKARAN KELUAR · KAUM MUDA INDONESIA DI DUNIA',
    'gsl.outboundTitle': 'Kaum Muda Indonesia Melayani di Berbagai Belahan Dunia',
    'gsl.outboundIntro': 'Melalui YAMEN dan IVEP, pemimpin muda Indonesia ditempatkan di komunitas tuan rumah di Amerika Latin, Korea Selatan, Afrika, Kanada, dan Amerika Serikat—membawa semangat Gotong Royong lintas benua.',
    'gsl.storiesEyebrow': 'REFLEKSI DARI LAPANGAN',
    'gsl.storiesTitle': 'Suara Para Relawan Pertukaran',
    'gsl.storiesSubtitle': 'Baca kisah langsung dari kaum muda yang berjalan bersama komunitas di Indonesia maupun di luar negeri.',
    'gsl.storiesCta': 'Baca Semua Cerita Relawan',
    'gsl.committeeEyebrow': 'PENJAJAKAN & PENDAMPINGAN',
    'gsl.committeeTitle': 'Komite Seleksi & Pendampingan Indonesia',
    'gsl.committeeSubtitle': 'Komite kami mendampingi pendaftar melalui proses penjajakan, persiapan lintas budaya, orientasi safeguarding, serta pendampingan berkelanjutan selama masa penempatan.',
    'gsl.finalEyebrow': 'SIAP MENJELAJAHI SATU TAHUN PENGABDIAN?',
    'gsl.finalTitle': 'Mulai Perjalanan Pengabdian Lintas Budaya Anda',
    'gsl.finalDesc': 'Baik Anda kaum muda Indonesia yang tertarik pada YAMEN atau IVEP, pendaftar internasional untuk SALT, maupun komunitas lokal yang ingin menerima relawan, kami siap berjalan bersama Anda.',
    'gsl.finalPrimaryCta': 'Tanyakan Program GSL ke WIJNA',
    'gsl.finalSecondaryCta': 'Kunjungi Portal Resmi GSL MCC',

    // Faith-Based Partner Page
    'fbp.whyEyebrow': 'MENGAPA KEMITRAAN BERBASIS IMAN PENTING',
    'fbp.whyTitle': 'Komunitas Iman Adalah Jangkar Kepercayaan, Welas Asih & Aksi Kolektif',
    'fbp.whyIntro': 'Di seluruh Indonesia, gereja, masjid, pesantren, pura, wihara, dan persekutuan iman akar rumput sering kali menjadi penolong pertama saat krisis sekaligus perajut rekonsiliasi antarwarga.',
    'fbp.collabEyebrow': 'BAGAIMANA KAMI BERKOLABORASI',
    'fbp.collabTitle': 'Pendampingan Praktis dan Saling Menghormati Sesuai Konteks Anda',
    'fbp.collabIntro': 'WIJNA berjalan bersama lembaga keagamaan sebagai mitra belajar yang setara—tidak pernah memaksakan agenda luar, selalu memperkuat kepemimpinan dan akuntabilitas yang berakar lokal.',
    'fbp.engageEyebrow': 'LIBATKAN KOMUNITAS IMAN ANDA',
    'fbp.engageTitle': 'Cara Jemaat atau Komunitas Anda Dapat Berjalan Bersama Kami',
    'fbp.engageIntro': 'Mulai dari menyelenggarakan hari solidaritas atau doa refleksi hingga mengundang praktisi lapangan WIJNA sebagai pembicara, setiap pertemuan memperluas lingkaran perdamaian.',
    'fbp.storiesEyebrow': 'SOROTAN KEMITRAAN',
    'fbp.storiesTitle': 'Kisah Komunitas Iman Membangun Perdamaian Bersama',
    'fbp.storiesIntro': 'Jelajahi bagaimana mitra berbasis iman di berbagai wilayah Indonesia memajukan perlindungan (safeguarding), kepercayaan lintas iman, dan respons krisis yang bermartabat.',
    'fbp.modalLearningsTitle': 'Pembelajaran Utama Kemitraan',
    'fbp.modalPartnerCta': 'Bermitra dengan WIJNA',
    'fbp.closingEyebrow': 'BERJALAN BERSAMA DALAM SOLIDARITAS',
    'fbp.closingTitle': 'Mari Bangun Komunitas yang Lebih Aman dan Penuh Welas Asih Bersama',
    'fbp.closingDesc': 'Hubungi meja kemitraan WIJNA untuk menjajaki penguatan kapasitas, lokakarya safeguarding, dialog lintas iman, atau inisiatif solidaritas komunitas.',
    'fbp.closingPrimaryCta': 'Mulai Percakapan Kemitraan',
    'fbp.closingSecondaryCta': 'Hubungi Tim WIJNA',

    // Editorial Drawers
    'drawer.close': 'Tutup panel',
    'drawer.impact.tabOverview': 'Ringkasan Dampak',
    'drawer.impact.tabPublications': 'Publikasi & Laporan',
    'drawer.impact.tabProjects': 'Proyek Berjalan',
    'drawer.impact.allReports': 'Semua Laporan',
    'drawer.impact.impactReports': 'Laporan Dampak',
    'drawer.impact.mealBriefs': 'Ringkasan MEAL',
    'drawer.impact.projectReports': 'Laporan Proyek',
    'drawer.impact.viewBrief': 'Baca Ringkasan & Minta',
    'drawer.impact.execSummary': 'Ringkasan Eksekutif',
    'drawer.impact.keyFindings': 'Temuan Utama',
    'drawer.impact.methodology': 'Metodologi',
    'drawer.impact.authors': 'Penulis & Tim MEAL',
    'drawer.impact.partners': 'Organisasi Mitra',
    'drawer.impact.requestPublication': 'Minta Publikasi Lengkap via Email',
    'drawer.impact.downloadPdf': 'Buka PDF Publikasi',
    'drawer.impact.sdgHeading': 'Keselarasan Tujuan Pembangunan Berkelanjutan (SDGs)',
    'drawer.impact.streamsHeading': 'Bagaimana Dampak Bertumbuh',
    'drawer.givePeace.badge': 'GIVE PEACE A CHANCE · SOLIDARITAS & KEMITRAAN',
    'drawer.givePeace.headline': 'Berjalan Bersama Komunitas Membangun Perdamaian yang Adil',
    'drawer.givePeace.intro': 'Pilih cara Anda untuk berdiri bersama para penggerak damai lokal, kelompok perempuan, fasilitator muda, dan desa tangguh di seluruh Indonesia.',
    'drawer.givePeace.opt1Title': 'Berbagi & Hadirkan Perubahan',
    'drawer.givePeace.opt1Sub': 'Dukung inisiatif perdamaian, ketangguhan iklim, dan pemulihan krisis yang dipimpin komunitas.',
    'drawer.givePeace.opt2Title': 'Bermitra untuk Masa Depan Lebih Baik',
    'drawer.givePeace.opt2Sub': 'Rancang bersama hibah, riset, safeguarding, atau kolaborasi berbasis iman.',
    'drawer.givePeace.opt3Title': 'Menjadi Penggerak Kampanye Komunitas',
    'drawer.givePeace.opt3Sub': 'Selenggarakan pertemuan solidaritas, ruang berbagi cerita, atau kampanye kampus.',
    'drawer.givePeace.opt4Title': 'Pembelajaran Perdamaian & Komunitas',
    'drawer.givePeace.opt4Sub': 'Undang praktisi WIJNA untuk lokakarya, seminar, atau pembelajaran lapangan.',
    'drawer.givePeace.opt5Title': 'Ikuti Acara & Kampanye Sosial',
    'drawer.givePeace.opt5Sub': 'Berpartisipasi dalam dialog lintas iman, webinar, dan aksi perdamaian berkala.',
    'drawer.givePeace.destLabel': 'Pilih Fokus Dukungan',
    'drawer.givePeace.destGeneral': 'Sesuai Kebutuhan Mendesak (Dana Solidaritas WIJNA)',
    'drawer.givePeace.destPeace': 'Perdamaian Lintas Iman & Dialog Pemuda',
    'drawer.givePeace.destClimate': 'Ketangguhan Iklim & Ekologi Adat',
    'drawer.givePeace.destHumanitarian': 'Respons Darurat & Pemulihan Penghidupan',
    'drawer.givePeace.destGsl': 'Global Service Learning & Pertukaran Pemuda',
    'drawer.givePeace.amountLabel': 'Usulan Kontribusi',
    'drawer.givePeace.customAmount': 'Nominal lainnya',
    'drawer.givePeace.learningTopicLabel': 'Topik Pembelajaran yang Diminati',
    'drawer.givePeace.topicSafeguarding': 'Safeguarding & Akuntabilitas Komunitas (CFM)',
    'drawer.givePeace.topicPeace': 'Transformasi Konflik & Dialog Lintas Iman',
    'drawer.givePeace.topicClimate': 'Kesiapsiagaan Iklim & Bencana Berbasis Komunitas',
    'drawer.givePeace.topicMeal': 'MEAL Partisipatif & Cerita yang Bermartabat',
    'drawer.givePeace.stayConnectedTitle': 'Tetap Terhubung dengan Kabar Lapangan WIJNA',
    'drawer.givePeace.stayConnectedDesc': 'Terima cerita lapangan berkala, ringkasan publikasi, dan undangan ruang belajar perdamaian.',
    'drawer.givePeace.subscribeBtn': 'Berlangganan Kabar Lapangan',
    'drawer.givePeace.subscribedMsg': 'Terima kasih telah berlangganan kabar lapangan WIJNA.',
    'drawer.form.name': 'Nama Lengkap',
    'drawer.form.email': 'Alamat Email',
    'drawer.form.organization': 'Organisasi / Komunitas (Opsional)',
    'drawer.form.phone': 'WhatsApp / Telepon (Opsional)',
    'drawer.form.location': 'Kota / Negara',
    'drawer.form.message': 'Bagaimana Anda ingin berkolaborasi atau terhubung?',
    'drawer.form.submit': 'Kirim Pesan ke WIJNA',
    'drawer.form.successTitle': 'Terima Kasih — Pesan Anda Telah Diterima',
    'drawer.form.successDesc': 'Tim kami telah menerima kiriman Anda dan akan segera menghubungi Anda melalui email.',
    'drawer.form.errorRequired': 'Mohon lengkapi nama, alamat email yang valid, dan pesan singkat Anda.',
    'drawer.contact.badge': 'HUBUNGI WIJNA',
    'drawer.contact.headline': 'Kami Senang Mendengar dari Anda',
    'drawer.contact.intro': 'Hubungi tim kami untuk kemitraan kelembagaan, informasi Global Service Learning, permintaan media, atau kolaborasi komunitas.',
    'drawer.contact.officeInfo': 'Saluran Resmi Kantor',
    'drawer.about.badge': 'TENTANG WIJNA',
    'drawer.about.visionLabel': 'Visi Kami',
    'drawer.about.missionLabel': 'Misi Kami',
    'drawer.about.valuesLabel': 'Nilai Inti',
    'drawer.about.hubsLabel': 'Wilayah Pendampingan Regional',

    // Footer & Safeguarding Modal
    'footer.exploreHeading': 'Jelajahi',
    'footer.whereWeWalk': 'Wilayah Pendampingan Komunitas',
    'footer.safeguardingBannerLabel': 'Saluran Akuntabilitas & Perlindungan',
    'footer.safeguardingBannerText': 'Saluran pelaporan rahasia untuk masukan program, perlindungan (safeguarding), dan akuntabilitas komunitas (CFM).',
    'footer.safeguardingBannerCta': 'Sampaikan Masukan / Laporan Aman',
    'footer.officeLabel': 'KANTOR WIJNA',
    'footer.safeguardingCardLabel': 'UMPAN BALIK & SAFEGUARDING',
    'footer.modalBadge': 'RAHASIA · UMPAN BALIK KOMUNITAS & SAFEGUARDING',
    'footer.modalTitle': 'Mekanisme Umpan Balik & Safeguarding',
    'footer.modalIntro': 'Setiap suara berarti. Gunakan saluran rahasia ini untuk menyampaikan masukan program, apresiasi, keluhan, atau kekhawatiran perlindungan (safeguarding) yang mendesak. Laporan ditangani langsung oleh Petugas Safeguarding & Akuntabilitas WIJNA.',
    'footer.modalCategoryLabel': 'Jenis Laporan / Masukan',
    'footer.modalCatFeedback': 'Masukan / Saran Program Umum',
    'footer.modalCatSafeguarding': 'Kekhawatiran Safeguarding / Perlindungan (Mendesak)',
    'footer.modalCatEthics': 'Integritas, Etika, atau Transparansi Keuangan',
    'footer.modalCatAppreciation': 'Apresiasi / Refleksi Komunitas',
    'footer.modalAnonToggle': 'Kirim secara anonim (sembunyikan nama dan kontak saya)',
    'footer.modalNameLabel': 'Nama Anda (Opsional jika anonim)',
    'footer.modalNamePlaceholder': 'Nama lengkap atau nama panggilan',
    'footer.modalContactLabel': 'Email atau WhatsApp (Opsional untuk tindak lanjut)',
    'footer.modalContactPlaceholder': 'nama@email.com atau +62...',
    'footer.modalLocationLabel': 'Desa / Wilayah / Lokasi Program',
    'footer.modalLocationPlaceholder': 'mis., Ambon, Flores, Sigi, Yogyakarta',
    'footer.modalDetailsLabel': 'Detail Masukan atau Laporan Anda',
    'footer.modalDetailsPlaceholder': 'Ceritakan kejadian, waktu, atau hal yang dapat kami perbaiki agar pendampingan lebih aman dan bermanfaat...',
    'footer.modalSubmitBtn': 'Kirim Laporan Rahasia',
    'footer.modalSuccessTitle': 'Laporan Diterima dengan Aman',
    'footer.modalSuccessDesc': 'Terima kasih telah bersuara. Kiriman Anda telah dicatat secara rahasia oleh Meja Safeguarding & Akuntabilitas WIJNA.',
    'footer.modalPrivacyNote': 'Dilindungi oleh Kebijakan Safeguarding & Perlindungan Data WIJNA (UU PDP). Tanpa pembalasan.',
    'footer.adminPanel': 'Panel Admin',
    'footer.copyright': 'Seluruh hak cipta dilindungi.',
  },
};

/**
 * Built-in translations for live CMS records.
 * - `en` supplies clean English translations for records whose canonical database entry is Indonesian
 *   (e.g., thematic area descriptions, community voices quotes, Give Peace testimonies, partner grant marquee).
 * - `id` supplies complete, idiomatic Bahasa Indonesia translations for all default English CMS records.
 */
export const DEFAULT_CMS_TRANSLATIONS: Record<
  SupportedLanguage,
  Record<string, Record<string, Record<string, string>>>
> = {
  en: {
    thematic: {
      'thematic-area-01': {
        description:
          'Conflict transformation, social cohesion, environmental peacebuilding, and equitable natural resource governance.',
      },
      'thematic-area-02': {
        description:
          'Humanitarian response, disaster preparedness, livelihood recovery, safe shelter, and psychosocial support.',
      },
      'thematic-area-03': {
        description:
          'Local organizational capacity strengthening, equitable partnerships, transparent grant management, and financial accountability.',
      },
    },
    voices: {
      'voice-01': {
        role_description: 'Community Participant · Women Weavers Collective',
        project_name: 'Community Feedback Forum',
        quote:
          'Through the village feedback mechanism, our voices as women weavers were genuinely heard from the planning stage. The dialogue spaces helped restore trust between neighboring villages that had once been broken.',
      },
      'voice-02': {
        role_description: 'Farmer & Village Disaster Readiness Group',
        project_name: 'Community Feedback Post',
        quote:
          'During post-disaster recovery, we suggested through the community feedback box that seed assistance match local crop varieties. The team responded quickly and walked with us until harvest.',
      },
      'voice-03': {
        role_description: 'Youth Network Coordinator',
        project_name: 'Participatory Partner Evaluation',
        quote:
          'We are not merely program recipients. Through regular reflection sessions and equal partnership, our local youth organization was trusted to manage initiatives independently with transparent governance.',
      },
      'voice-04': {
        role_description: 'Customary Fisher & Sasi Laut Guardian',
        project_name: 'Village Feedback Deliberation',
        quote:
          'Input from customary elders and small-scale fishers regarding fishing zone boundaries and the Sasi Laut calendar was taken seriously. Today fish stocks are thriving again and our coastline is protected together.',
      },
      'voice-05': {
        role_description: 'Community Kitchen Mobilizer',
        project_name: 'Community Feedback Hotline',
        quote:
          'When we shared that older residents and pregnant mothers struggled to reach the main distribution point, the team immediately opened outreach to remote hamlets and provided regular psychosocial care.',
      },
      'voice-06': {
        role_description: 'Village Women’s Group Member',
        project_name: 'Safe Community Voice Box',
        quote:
          'Accompaniment for women’s safe spaces in our village helped residents speak openly about child protection and clean water access without fear.',
      },
      'gp-extra-1': {
        person_name: 'Ibu Maria N.',
        role_description: 'Village Peace Circle Facilitator',
        location: 'Maluku',
        quote:
          'Small solidarity gatherings brought mothers from neighboring villages back to the same kitchen table. Peace began when we listened to each other’s hopes for our children.',
        activity_caption: 'Inter-village women’s dialogue and community solidarity circle in Maluku.',
      },
      'gp-extra-2': {
        person_name: 'Pak Hendra S.',
        role_description: 'Youth Early Warning Volunteer',
        location: 'West Sumatra',
        quote:
          'Simple tools like community radios and village hazard maps mean our elderly neighbors are never left behind when heavy rain or eruptions threaten the valley.',
        activity_caption: 'Youth disaster preparedness mapping and VHF communication check.',
      },
      'gp-extra-3': {
        person_name: 'Ibu Yuliana K.',
        role_description: 'Heirloom Seed Guardian',
        location: 'Central Sulawesi',
        quote:
          'Preserving local seeds together gave our farming families confidence to rebuild our harvests with dignity after years of climate disruption.',
        activity_caption: 'Community heirloom seed bank and agroecology exchange in Sigi.',
      },
      'gp-extra-4': {
        person_name: 'Pdt. Lukas T.',
        role_description: 'Interfaith Community Partner',
        location: 'Central Java',
        quote:
          'Walking alongside WIJNA showed our congregation that safeguarding and interfaith hospitality are living expressions of neighborly love.',
        activity_caption: 'Interfaith fellowship and community safeguarding learning session.',
      },
      'gp-extra-5': {
        person_name: 'Sdr. Arfan M.',
        role_description: 'Coastal Youth Steward',
        location: 'East Flores, NTT',
        quote:
          'When young people are trusted to protect customary Sasi Laut waters alongside elders, the ocean heals and our coastal villages grow stronger together.',
        activity_caption: 'Coastal youth and customary elders monitoring marine conservation zones.',
      },
    },
    partners: {
      settings: {
        marquee_title: 'WIJNA Grant Partners & Funding Supporters',
        marquee_subtitle:
          'Transparent multi-year funding collaborations with international grant partners accompanying grassroots communities across Indonesia.',
      },
      'grant-multiplier': { period: '1 October 2021 – 15 December 2023' },
      'grant-mcc': { period: '1 January 2023 – 31 December 2025' },
      'grant-greengrants': { period: '1 March 2022 – 28 February 2024' },
      'grant-misereor': { period: '1 July 2022 – 30 June 2025' },
      'grant-asia-foundation': { period: '15 April 2023 – 31 March 2025' },
      'grant-ford': { period: '1 September 2023 – 31 August 2026' },
    },
  },

  id: {
    navigation: {
      'nav-home': { title: 'Beranda' },
      'nav-about': { title: 'Tentang Kami' },
      'nav-impact': { title: 'Dampak' },
      'nav-gsl': { title: 'Global Service Learning' },
      'nav-faith-partner': { title: 'Mitra Berbasis Iman' },
      'nav-partners': { title: 'Mitra' },
      'nav-about-vision': { title: 'Visi & Misi Kami' },
      'nav-about-team': { title: 'Tim Kami' },
      'nav-about-policy': { title: 'Kebijakan Kami' },
      'nav-impact-stories': { title: 'Cerita Perubahan' },
      'nav-impact-reports': { title: 'Laporan Publikasi' },
      'nav-gsl-alumni': { title: 'Alumni & Relawan' },
    },
    header: {
      global: {
        partnerButtonText: 'Give Peace a Chance',
      },
    },
    hero: {
      'hero-slide-01': {
        title: 'Berjalan Bersama untuk Perdamaian dan Ketangguhan',
        description:
          'Wahana Wijnamurti Indonesia berjalan bersama komunitas dan mitra di seluruh Indonesia untuk memperkuat perdamaian, ketangguhan, martabat, dan perubahan berkelanjutan.',
        cta_0: 'Bermitra dengan Kami',
        cta_1: 'Visi & Misi Kami',
      },
      'hero-slide-02': {
        title: 'Kami Berjalan Bersama Komunitas Lokal',
        description:
          'WIJNA bekerja berdampingan dengan komunitas, organisasi lokal, komunitas iman, dan mitra untuk memahami realitas setempat, memperkuat kepemimpinan lokal, serta membangun respons yang berkelanjutan.',
        cta_0: 'Bermitra dengan Kami',
        cta_1: 'Pelajari Lebih Lanjut',
      },
      'hero-slide-03': {
        title: 'Dari Respons Krisis Menuju Perdamaian Berkelanjutan',
        description:
          'WIJNA berkarya dalam respons kemanusiaan, pembangunan perdamaian, pengembangan komunitas, penguatan kapasitas, serta riset dan pembelajaran.',
        cta_0: 'Bermitra dengan Kami',
        cta_1: 'Apa yang Kami Lakukan',
      },
      'hero-slide-04': {
        title: 'Perdamaian Dimulai dari Keberanian untuk Mendengar',
        description:
          'Perubahan berawal ketika setiap orang memiliki ruang untuk menuturkan kisahnya, saling mendengarkan, dan merumuskan solusi bersama.',
        cta_0: 'Bermitra dengan Kami',
        cta_1: 'Baca Cerita Kami',
      },
      'hero-slide-05': {
        title: 'Kami Percaya Melangkah Lebih Jauh Bersama',
        description:
          'Perubahan berkelanjutan dibangun melalui relasi bersama komunitas, organisasi lokal, komunitas iman, mitra internasional, donor, pemerintah, peneliti, dan masyarakat sipil.',
        cta_0: 'Bermitra dengan Kami',
        cta_1: 'Jelajahi Kemitraan',
      },
    },
    thematic: {
      section: {
        section_title: 'Bekerja Bersama Komunitas untuk Perubahan Berkelanjutan',
        section_subtitle: '',
      },
      'thematic-area-01': {
        label: 'PERDAMAIAN & EKOLOGI',
        title: 'Iklim, Perdamaian & Keamanan',
        description:
          'Transformasi konflik, kohesi sosial, pembangunan perdamaian berbasis lingkungan, dan tata kelola sumber daya alam yang adil.',
      },
      'thematic-area-02': {
        label: 'KEMANUSIAAN & PEMULIHAN',
        title: 'Respons Kemanusiaan, Pemulihan Penghidupan & Ketangguhan Komunitas',
        description:
          'Respons kemanusiaan, kesiapsiagaan bencana, pemulihan penghidupan, hunian aman, dan dukungan psikososial.',
      },
      'thematic-area-03': {
        label: 'KEPEMIMPINAN LOKAL',
        title: 'Pembangunan Dipimpin Lokal & Kemitraan Setara',
        description:
          'Penguatan kapasitas organisasi lokal, kemitraan setara, pengelolaan hibah, dan akuntabilitas pendanaan.',
      },
    },
    stories: {
      section: {
        section_label: 'CERITA DARI LAPANGAN',
        section_title: 'Kisah Ketangguhan & Perdamaian',
        section_description:
          'Ikuti kisah nyata para penggerak komunitas, pemimpin perempuan, dan generasi muda yang membangun perubahan berkelanjutan di seluruh Nusantara.',
        cta_text: 'Lihat Semua Cerita',
      },
      'story-01': {
        title: 'Mereka membangun masa depan bersama.',
        category: 'Perdamaian · Pengembangan Komunitas',
        theme: 'Agroekologi & Pengelolaan Air Bersama',
        location: 'Sulawesi Tengah, Indonesia',
        formatted_date: 'Agustus 2026',
        story_type: 'Cerita Lapangan',
        short_summary:
          'Di perbukitan Sulawesi Tengah, desa-desa bertetangga yang pernah mengalami ketegangan kini berkumpul secara rutin mengelola jaringan air bersih bersama, bank benih lokal, dan lumbung pangan warga.',
      },
      'story-02': {
        title: 'Memulihkan terumbu karang dan kepercayaan nelayan desa.',
        category: 'Iklim & Ketangguhan Ekologi',
        theme: 'Tata Kelola Laut Adat',
        location: 'Nusa Tenggara Timur, Indonesia',
        formatted_date: 'Juli 2026',
        story_type: 'Cerita Dampak',
        short_summary:
          'Dewan adat pesisir di Flores menetapkan zona perlindungan laut adat (Sasi Laut) yang meningkatkan populasi ikan karang hingga 40% sekaligus menjaga perairan pesisir.',
      },
      'story-03': {
        title: 'Perempuan penenun merajut kembali narasi perdamaian tradisi.',
        category: 'Perempuan & Warisan Budaya',
        theme: 'Tenun Adat & Perdamaian Dipimpin Perempuan',
        location: 'Kepulauan Maluku, Indonesia',
        formatted_date: 'Juni 2026',
        story_type: 'Cerita Lapangan',
        short_summary:
          'Melalui motif tenun sakral yang memadukan tradisi Kristen dan Muslim, para perempuan penenun di Maluku menciptakan kain Tenun Gandong sebagai ikatan perdamaian yang hidup.',
      },
      'story-04': {
        title: 'Lingkar peringatan dini dipimpin pemuda di zona rawan bencana.',
        category: 'Respons Kemanusiaan & Pemuda',
        theme: 'Ketangguhan Bencana & Relawan Tanggap',
        location: 'Sumatera Barat, Indonesia',
        formatted_date: 'Mei 2026',
        story_type: 'Catatan Komunitas',
        short_summary:
          'Di lembah rawan longsor sekitar Gunung Marapi, relawan muda memetakan jalur evakuasi inklusif dan mengoperasikan jaringan radio VHF bertenaga surya yang melindungi 12 dusun pegunungan.',
      },
      'story-05': {
        title: 'Dari benih menuju kedaulatan: Agroekologi masyarakat adat.',
        category: 'Kedaulatan Pangan & Perdamaian',
        theme: 'Hutan Adat & Bank Benih Umbi',
        location: 'Papua Barat, Indonesia',
        formatted_date: 'April 2026',
        story_type: 'Cerita Lapangan',
        short_summary:
          'Marga adat menjaga kebun hutan polikultur warisan leluhur serta melestarikan 28 varietas umbi lokal demi menjaga kemandirian gizi dan perdamaian ekologis.',
      },
      'story-06': {
        title: 'Perdamaian dimulai dari keberanian mendengar: Koperasi Maritim Ambon.',
        category: 'Perdamaian & Pemuda',
        theme: 'Solidaritas Maritim Lintas Iman',
        location: 'Teluk Ambon, Maluku',
        formatted_date: 'Februari 2026',
        story_type: 'Cerita Lapangan',
        short_summary:
          'Nahkoda muda Kristen dan Muslim di sepanjang Teluk Ambon mendirikan pusat pendingin ikan bertenaga surya bersama, menghidupkan kembali ikatan Pela Gandong melalui penghidupan maritim.',
      },
    },
    voices: {
      section: {
        section_label: 'UMPAN BALIK KOMUNITAS & SUARA PENERIMA MANFAAT',
        section_title: 'Suara yang\nMembentuk Karya Kami',
        section_description:
          'Melalui Mekanisme Umpan Balik Komunitas (CFM), kami mendengarkan suara warga dan menjadikan masukan mereka dasar agar kerja kami semakin responsif dan akuntabel.',
      },
      'gp-extra-1': {
        person_name: 'Ibu Maria N.',
        role_description: 'Fasilitator Lingkar Damai Desa',
        location: 'Maluku',
        quote:
          'Pertemuan solidaritas sederhana mempertemukan kembali para ibu dari desa bertetangga di meja dapur yang sama. Perdamaian dimulai saat kami saling mendengarkan harapan bagi anak-anak kami.',
        activity_caption: 'Dialog perempuan antardesa dan lingkar solidaritas komunitas di Maluku.',
      },
      'gp-extra-2': {
        person_name: 'Pak Hendra S.',
        role_description: 'Relawan Pemuda Peringatan Dini',
        location: 'Sumatera Barat',
        quote:
          'Alat sederhana seperti radio komunitas dan peta risiko desa memastikan warga lansia tidak pernah tertinggal ketika hujan deras atau ancaman erupsi melanda lembah.',
        activity_caption: 'Pemetaan kesiapsiagaan bencana pemuda dan uji komunikasi radio VHF.',
      },
      'gp-extra-3': {
        person_name: 'Ibu Yuliana K.',
        role_description: 'Penjaga Benih Lokal',
        location: 'Sulawesi Tengah',
        quote:
          'Merawat benih lokal bersama memberi keluarga petani keyakinan untuk membangun kembali panen secara bermartabat setelah bertahun-tahun menghadapi perubahan iklim.',
        activity_caption: 'Bank benih lokal komunitas dan pertukaran agroekologi di Sigi.',
      },
      'gp-extra-4': {
        person_name: 'Pdt. Lukas T.',
        role_description: 'Mitra Komunitas Lintas Iman',
        location: 'Jawa Tengah',
        quote:
          'Berjalan bersama WIJNA menunjukkan kepada jemaat kami bahwa safeguarding dan keramahtamahan lintas iman adalah wujud nyata kasih kepada sesama.',
        activity_caption: 'Persekutuan lintas iman dan sesi belajar safeguarding komunitas.',
      },
      'gp-extra-5': {
        person_name: 'Sdr. Arfan M.',
        role_description: 'Pemuda Penjaga Pesisir',
        location: 'Flores Timur, NTT',
        quote:
          'Ketika kaum muda dipercaya menjaga laut adat Sasi Laut bersama tetua, laut pun pulih dan kampung pesisir kami tumbuh lebih kuat bersama.',
        activity_caption: 'Pemuda pesisir dan tetua adat memantau zona konservasi laut.',
      },
    },
    volunteers: {
      settings: {
        section_eyebrow: 'Solidaritas Lintas Budaya',
        section_title: 'Relawan internasional berjalan bersama.',
        section_description:
          'Relawan internasional berjalan berdampingan dengan komunitas Indonesia—membawa talenta mereka, belajar dari kearifan lokal, dan membangun persahabatan timbal balik yang penuh sukacita.',
        cta_primary_text: 'Kenali Relawan Kami',
        cta_secondary_text: 'Menjadi Relawan Internasional',
      },
      'vstat-volunteers': { label: 'RELAWAN' },
      'vstat-countries': { label: 'NEGARA' },
      'vstat-solidarity': { suffix: 'THN', label: 'SOLIDARITAS' },
      'vol-laura-santos': {
        country: 'Brasil',
        role: 'Fasilitator Pemuda Komunitas',
        story_title: 'Cerita Kita: Belajar Kepemimpinan Timbal Balik Bersama Pemuda Yogyakarta',
        story_link_text: 'Baca Cerita Laura',
        quote:
          'Salah satu hal paling berkesan adalah menemukan bahwa saya mampu mengajar orang lain—sesuatu yang dulu selalu saya kira tidak bisa saya lakukan! Lebih dari itu, saya belajar bertanggung jawab dan mandiri di negara yang benar-benar baru.',
        story_summary:
          'Tinggal bersama kolektif pemuda akar rumput di Yogyakarta, Laura menemukan bagaimana bercerita secara kreatif dan keramahan sehari-hari warga Indonesia mengubah keraguan diri menjadi rasa percaya diri bersama.',
      },
      'vol-maya-thompson': {
        country: 'Amerika Serikat',
        role: 'Relawan Pengembangan Komunitas',
        story_title: 'Saluran Bambu & Musyawarah: Berjalan Bersama Koperasi Tani di Jawa Tengah',
        story_link_text: 'Baca Cerita Maya',
        quote:
          'Saya datang ke Indonesia dengan mengira saya akan membawa sesuatu. Saya pulang dengan menyadari betapa banyak hal yang saya pelajari dari para pelajar dan sesepuh desa setiap hari.',
        story_summary:
          'Ditempatkan bersama koperasi petani pedesaan di lereng Jawa Tengah, Maya mempelajari tata kelola air adat, dialog musyawarah, dan kearifan ekologi lintas generasi.',
      },
      'vol-kenji-sato': {
        country: 'Jepang',
        role: 'Mentor Kesiapsiagaan Bencana & Pemuda',
        story_title: 'Bunyi Kentongan: Kesiapsiagaan Bencana Pemuda di Sumatera Barat',
        story_link_text: 'Baca Cerita Kenji',
        quote:
          'Ketangguhan sejati bukan sekadar soal teknik. Ia adalah tawa dan ikatan mendalam antar kaum muda ketika kita bekerja bahu-membahu melindungi komunitas kita.',
        story_summary:
          'Tumbuh dengan latihan gempa di Jepang, Kenji bermitra bersama relawan pemuda Nagari di Sumatera Barat untuk memadukan irama peringatan dini lokal dengan pemetaan evakuasi warga.',
      },
      'vol-samuel-kwame': {
        country: 'Ghana',
        role: 'Mentor Perdamaian Pemuda',
        story_title: 'Nyanyian Lintas Teluk: Lingkar Damai Pemuda Lintas Iman di Ambon',
        story_link_text: 'Baca Cerita Samuel',
        quote:
          'Ketika kaum muda dari lingkungan yang pernah terpisah berkarya lewat musik, teater, dan olahraga bersama, tembok lama perlahan runtuh lewat senyuman yang dibagi bersama.',
        story_summary:
          'Di Ambon, Maluku, Samuel mendampingi musisi dan pencerita muda lintas iman yang menenun persaudaraan adat Pela Gandong ke dalam gerakan perdamaian masa kini.',
      },
      'vol-elena-rossi': {
        country: 'Italia',
        role: 'Relawan Agroekologi & Pendidikan Lingkungan',
        story_title: 'Benih Warisan & Tanah Hidup: Pendidikan Lingkungan Dataran Tinggi Flores',
        story_link_text: 'Baca Cerita Elena',
        quote:
          'Rasa ingin tahu para pelajar di sini tak pernah habis. Mengajar lokakarya lingkungan di Flores mengubah cara saya memandang tanggung jawab global kita bersama.',
        story_summary:
          'Bekerja bersama perempuan penjaga benih dan klub ekologi pelajar di Flores, Elena membantu mendokumentasikan biji-bijian lokal tahan kekeringan serta merawat kebun belajar sekolah.',
      },
    },
    impact: {
      section: {
        section_label: 'KARYA KAMI DALAM AKSI',
        title: 'Lihat karyanya. Jelajahi hasilnya.',
        description:
          'WIJNA bekerja bersama komunitas dan mitra untuk memperkuat inisiatif yang dipimpin lokal, mutu program, pembelajaran, dan dampak jangka panjang.',
        cta_text: 'JELAJAHI DAMPAK & PROYEK BERJALAN',
      },
      'pillar-sp-01': {
        title: 'AKSI LOKAL',
        description: 'Mendukung inisiatif yang dipimpin warga dan prioritas komunitas setempat.',
      },
      'pillar-sp-02': {
        title: 'MUTU PROYEK',
        description: 'Memperkuat kapasitas, pembelajaran berkelanjutan, dan akuntabilitas.',
      },
      'pillar-sp-03': {
        title: 'DARI PEMBELAJARAN KE DAMPAK',
        description: 'Menggunakan bukti dan pengalaman lapangan untuk terus menyempurnakan praktik.',
      },
    },
    institutional: {
      vision: {
        visionStatement:
          'WIJNA berjalan bersama komunitas yang terdampak krisis iklim, konflik, dan bencana saat mereka pulih, hidup dalam damai, dan memimpin perubahan mereka sendiri.',
      },
      'mission-01': {
        title: 'Menumbuhkan Pengetahuan Bersama',
        description:
          'Kami belajar berdampingan bersama komunitas, mengubah pengalaman bersama menjadi pengetahuan yang melahirkan solusi lebih baik bagi perdamaian dan ketangguhan.',
      },
      'mission-02': {
        title: 'Damai Bersama Manusia dan Alam',
        description:
          'Kami bekerja sama dengan komunitas dan pemerintah daerah untuk menjaga perdamaian, rasa aman, serta kelestarian alam di tengah perubahan iklim dan tata guna lahan.',
      },
      'mission-03': {
        title: 'Berdiri Bersama Komunitas dalam Krisis',
        description:
          'Kami mendampingi komunitas terdampak krisis saat mereka memenuhi kebutuhan mendesak, membangun kembali penghidupan, dan pulih secara bermartabat—dengan perhatian khusus bagi perempuan, anak, lansia, dan penyandang disabilitas.',
      },
      'mission-04': {
        title: 'Kepemimpinan Lokal, Kemitraan Setara',
        description:
          'Kami memperkuat pemimpin lokal dan masyarakat sipil—khususnya perempuan—agar mampu berdiri mandiri, bermitra secara setara, dan membentuk kebijakan yang mendukung perdamaian yang adil.',
      },
      'wwd-01': {
        title: 'Riset & Kajian Dipimpin Komunitas',
        description:
          'Kami melaksanakan riset tematik dan interseksional bersama warga tentang bagaimana perubahan iklim, konflik, dan bencana memengaruhi kehidupan mereka, memadukan wawasan lokal dengan analisis berbasis data menjadi langkah aksi nyata bagi komunitas, pemerintah, dan mitra.',
      },
      'wwd-02': {
        title: 'Perancangan Program Bersama',
        description:
          'Kami berkolaborasi dengan para pemangku kepentingan utama—mulai dari warga komunitas dan organisasi lokal hingga pejabat pemerintah dan universitas—untuk merancang program kemanusiaan, pemulihan, dan perdamaian yang mencerminkan kebutuhan, pengetahuan, dan aspirasi komunitas.',
      },
      'wwd-03': {
        title: 'Pemetaan Risiko & Konflik',
        description:
          'Kami mengumpulkan data terkini yang sesuai kebutuhan melalui metode partisipatif, bekerja bersama komunitas memetakan risiko lokal, kebutuhan, sumber daya alam, dan dinamika konflik lewat peta serta perangkat visual.',
      },
      'wwd-04': {
        title: 'Wawasan Masa Depan Komunitas',
        description:
          'Kami memfasilitasi dialog antara komunitas, organisasi lokal, dan pemerintah untuk mengantisipasi risiko masa depan serta membangun visi bersama menuju masa depan yang damai dan tangguh.',
      },
      'wwd-05': {
        title: 'Pendampingan Kepemimpinan',
        description:
          'Kami berjalan bersama pemimpin lokal—terutama perempuan dan kaum muda—berbagi pengetahuan dan perangkat untuk mengidentifikasi, menganalisis, serta mengatasi risiko konflik dan iklim, sekaligus menyediakan ruang diskusi dan kolaborasi demi perdamaian yang adil.',
      },
      'wwd-06': {
        title: 'Cerita & Suara Komunitas',
        description:
          'Kami menghadirkan cerita dan perspektif komunitas tentang perdamaian, iklim, dan isu kemanusiaan kepada publik luas, pembuat kebijakan, dan mitra guna membangun dukungan bagi solusi yang adil dan dipimpin komunitas.',
      },
      'pub-pela-peace-2026': {
        projectName: 'Aliansi Perdamaian Adat Passo–Batumerah',
        documentTitle: 'Memulihkan Ikatan Perdamaian Leluhur di Perairan Maluku Pasca-Konflik',
        reportTypeLabel: 'Laporan Dampak & Pembelajaran',
        abstract:
          'Evaluasi longitudinal empat tahun tentang rekonsiliasi maritim antardesa, koperasi pendingin ikan bersama, dan nol kekambuhan konflik komunal di Teluk Ambon.',
      },
      'pub-sigi-agroecology-2026': {
        projectName: 'Bank Benih Warisan Lembah Sigi',
        documentTitle: 'Kedaulatan Benih Komunitas & Regenerasi Tanah Pasca-Bencana di Sulawesi Tengah',
        reportTypeLabel: 'Ringkasan Evaluasi MEAL',
        abstract:
          'Ringkasan MEAL berbasis lapangan yang mengkaji ketangguhan pertanian, pemulihan tanah bebas kimia, dan konservasi benih tahan kering pada 420 keluarga petani kecil.',
      },
      'pub-flores-sasi-2025': {
        projectName: 'Sasi Laut Adat Flores Timur',
        documentTitle: 'Tata Kelola Laut Adat & Regenerasi Ekosistem Terumbu Karang di Flores Timur',
        reportTypeLabel: 'Laporan Proyek & Ekologi',
        abstract:
          'Laporan kinerja akhir proyek dan pemantauan ekologis yang menganalisis penerapan larangan tangkap musiman adat (Sasi) serta pemulihan biomassa terumbu karang.',
      },
      'pub-marapi-disaster-2026': {
        projectName: 'Peringatan Dini Gunung Api Pemuda Marapi',
        documentTitle: 'Radio VHF Komunitas, Ruang Aman & Kesiapsiagaan Bencana di Lereng Gunung Api',
        reportTypeLabel: 'Laporan Dampak & Pembelajaran',
        abstract:
          'Analisis dampak jaringan komunikasi peringatan dini terdesentralisasi yang dipimpin pemuda serta pos layanan darurat warga di lereng gunung berapi aktif.',
      },
      'pub-tenun-gandong-2025': {
        projectName: 'Kolektif Tenun Pewarna Alam Seram',
        documentTitle: 'Perempuan Penenun, Pewarna Botani Alami & Ekonomi Warisan Biokultural',
        reportTypeLabel: 'Laporan Proyek & Pembelajaran',
        abstract:
          'Dokumentasi teknik pewarnaan botani tradisional, standar upah layak bagi penenun master adat, dan lingkar solidaritas perempuan lintas agama.',
      },
      'pub-meal-handbook-2026': {
        projectName: 'Meja Mutu Kelembagaan WIJNA',
        documentTitle: 'MEAL Partisipatif dalam Pendampingan Akar Rumput: Panduan Lapangan Praktis',
        reportTypeLabel: 'Panduan Metodologi MEAL',
        abstract:
          'Buku panduan praktisi untuk merancang sistem pemantauan, evaluasi, akuntabilitas, dan pembelajaran partisipatif yang berpusat pada kearifan lokal dan martabat.',
      },
    },
    team: {
      settings: {
        hero_eyebrow: 'Tentang WIJNA · Tim Kami',
        hero_title: 'Orang-Orang yang Berjalan Bersama Komunitas di Seluruh Indonesia',
        hero_description:
          'WIJNA dikelola oleh para praktisi lintas disiplin Indonesia—penggerak perdamaian, penjaga ekologi, fasilitator kesiapsiagaan bencana, dan spesialis pembelajaran yang bekerja berdampingan bersama mitra akar rumput di seluruh Nusantara.',
        leadership_label: '01 · Pimpinan Eksekutif & Program',
        leadership_heading: 'Pimpinan',
        leadership_description:
          'Memandu tata kelola kelembagaan, akuntabilitas komunitas, dan pendampingan program lintas wilayah.',
        core_staff_label: '02 · Praktisi Lapangan & Kelembagaan',
        core_staff_heading: 'Staf Inti',
        core_staff_description:
          'Fasilitator, peneliti, dan pengelola operasional yang mendukung komunitas mitra di Maluku, Flores, Sulawesi, Sumatera Barat, dan Jawa.',
        board_label: '03 · Tata Kelola & Kepengawasan',
        board_heading: 'Dewan & Penasihat',
        board_description:
          'Dewan pembina independen dan penasihat adat yang menjaga misi, etika, serta integritas keuangan WIJNA.',
        cta_eyebrow: 'Solidaritas Lintas Budaya & Kelembagaan',
        cta_title: 'Berjalan Bersama Tim Kami dan Komunitas Mitra',
        cta_description:
          'Jelajahi kisah para relawan solidaritas internasional kami atau hubungi langsung simpul regional kami untuk berkolaborasi dalam inisiatif perdamaian dan ketangguhan dipimpin komunitas.',
        cta_primary_text: 'Kenali Relawan Internasional',
        cta_secondary_text: 'Hubungi Simpul Kami',
      },
      'team-fuad-jamil': {
        role: 'Direktur Eksekutif',
        focus_area: 'Tata Kelola Kelembagaan & Perdamaian Lintas Iman',
      },
      'team-melania-alvianti': {
        role: 'Direktur Program & Ketangguhan Ekologi',
        focus_area: 'Ekologi Adat & Tata Kelola Koperasi Perempuan',
      },
      'team-bima-pratama-putra': {
        role: 'Kepala Kesiapsiagaan Bencana & Operasi Lapangan',
        focus_area: 'Peringatan Dini Dipimpin Komunitas & Kesiapan Kemanusiaan',
      },
      'team-hasanatun-nisa-thamrin': {
        role: 'Kepala Safeguarding, Pembelajaran & Akuntabilitas',
        focus_area: 'Mekanisme Umpan Balik Komunitas (CFM) & Etika Safeguarding',
      },
      'team-anugrah-rawiyah-salma': {
        role: 'Koordinator Perdamaian & Pemuda Lintas Iman',
        focus_area: 'Lingkar Pemuda Lintas Iman & Dokumentasi Sejarah Lisan',
      },
      'team-aprisia-rasya-murran': {
        role: 'Staf Iklim & Penjagaan Pesisir',
        focus_area: 'Zona Laut Adat & Rehabilitasi Mangrove',
      },
      'team-asri-septarizky': {
        role: 'Spesialis Cerita Komunitas & Pengetahuan',
        focus_area: 'Fotografi Partisipatif & Laporan Editorial Lapangan',
      },
      'team-bisma-setiyadi': {
        role: 'Fasilitator Lapangan & Pemetaan Risiko Partisipatif',
        focus_area: 'Pemetaan Risiko Desa & Simulasi Kesiapsiagaan Sekolah',
      },
      'team-gregorius-jasson': {
        role: 'Pimpinan Global Service Learning & Pendampingan Relawan',
        focus_area: 'Penempatan Lintas Budaya & Pendampingan Keluarga Angkat',
      },
      'team-halifaldza-jaladri': {
        role: 'Koordinator Pemantauan, Evaluasi & Pembelajaran Dampak',
        focus_area: 'Panen Capaian Partisipatif & Pemantauan SDGs',
      },
      'team-kirana-putri-prastika': {
        role: 'Staf Kemitraan & Hubungan Kelembagaan',
        focus_area: 'Penguatan Koalisi Berbasis Iman & Masyarakat Sipil',
      },
      'team-murni': {
        role: 'Pimpinan Keuangan, Hibah & Operasional Kantor',
        focus_area: 'Pengelolaan Hibah Transparan & Akuntansi Koperasi Desa',
      },
    },
    policies: {
      settings: {
        hero_eyebrow: 'TENTANG KAMI · TATA KELOLA & STANDAR KELEMBAGAAN',
        hero_title: 'Kebijakan & Komitmen Kelembagaan Kami',
        hero_description:
          'Akuntabilitas berawal dari kebijakan yang jelas dan hidup dalam praktik. Di setiap pendampingan komunitas, kemitraan berbasis iman, dan program pertukaran global, WIJNA menegakkan perlindungan (safeguarding), tata kelola etis, dan standar operasional yang transparan.',
        library_eyebrow: 'PUSTAKA KEBIJAKAN KAMI',
        library_title: 'Standar yang Memandu Cara Kami Berjalan Bersama',
        library_description:
          'Jelajahi kebijakan inti kelembagaan WIJNA yang mencakup perlindungan, kode etik, integritas keuangan, privasi data, dan perlindungan relawan. Minta dokumen kebijakan lengkap langsung melalui email.',
        request_recipient_note:
          'Permintaan dokumen kebijakan ditinjau dan dipenuhi oleh Meja Tata Kelola & Safeguarding WIJNA.',
      },
      'ps-1': {
        label: 'Tanpa Toleransi',
        sublabel: 'Safeguarding, PSEAH & anti-kecurangan',
      },
      'ps-2': {
        label: 'Kebijakan Inti',
        sublabel: 'Tersedia untuk publik atas permintaan',
      },
      'ps-3': {
        label: 'Keselarasan Mitra',
        sublabel: 'Standar bersama di seluruh lokasi mitra',
      },
      'ps-4': {
        value: 'Tahunan',
        label: 'Tinjauan Kebijakan',
        sublabel: 'Pengawasan dewan & pembelajaran lapangan',
      },
      'pol-safeguarding-child-protection': {
        policyTypeLabel: 'KEBIJAKAN SAFEGUARDING',
        title: 'Kebijakan Safeguarding & Perlindungan Anak',
        documentTitle: 'Kerangka Kelembagaan Safeguarding & Perlindungan Anak WIJNA',
        abstract:
          'Standar perlindungan tanpa toleransi untuk melindungi anak, remaja, dan orang dewasa rentan di seluruh program WIJNA, lokasi mitra lokal, dan kegiatan komunitas.',
        applicability:
          'Berlaku wajib bagi seluruh staf WIJNA, relawan, mitra lokal, konsultan, serta pengunjung program.',
        reviewCycle: 'Ditinjau setiap tahun oleh Petugas Safeguarding dan Dewan Pembina.',
      },
      'pol-pseah': {
        policyTypeLabel: 'KEBIJAKAN PERLINDUNGAN',
        title: 'Pencegahan Eksploitasi, Kekerasan & Pelecehan Seksual (PSEAH)',
        documentTitle: 'Kebijakan Pencegahan Eksploitasi, Kekerasan, dan Pelecehan Seksual (PSEAH)',
        abstract:
          'Kerangka akuntabilitas berpusat pada penyintas yang menegakkan larangan tegas, saluran pelaporan rahasia, dan standar investigasi independen terhadap penyalahgunaan kuasa.',
        applicability:
          'Berlaku bagi seluruh personel WIJNA, mitra pelaksana, relawan pertukaran, dan vendor.',
        reviewCycle: 'Ditinjau setiap tahun selaras dengan standar kemanusiaan internasional.',
      },
      'pol-code-of-conduct': {
        policyTypeLabel: 'TATA KELOLA & ETIKA',
        title: 'Kode Etik & Standar Perilaku Organisasi',
        documentTitle: 'Kode Etik Organisasi & Etika Pembangunan Perdamaian WIJNA',
        abstract:
          'Nilai kelembagaan bersama dan standar perilaku yang berlandaskan martabat manusia, kerendahan hati budaya, non-diskriminasi, dan kemitraan yang saling menghormati di seluruh Indonesia.',
        applicability:
          'Seluruh staf, anggota dewan, pemagang, relawan, dan delegasi tamu WIJNA.',
        reviewCycle: 'Ditinjau setiap dua tahun oleh Tim Pimpinan dan Dewan Pembina.',
      },
      'pol-anti-fraud-whistleblowing': {
        policyTypeLabel: 'KEBIJAKAN INTEGRITAS',
        title: 'Kebijakan Anti-Kecurangan, Anti-Korupsi & Pelaporan Pelanggaran',
        documentTitle: 'Kebijakan Integritas Keuangan, Anti-Korupsi, dan Pelaporan Pelanggaran yang Dilindungi',
        abstract:
          'Pengendalian pengelolaan keuangan, aturan benturan kepentingan, transparansi pengadaan, dan mekanisme pelaporan terlindungi untuk menjaga sumber daya lembaga dan donor.',
        applicability:
          'Seluruh tim keuangan, program, pimpinan, dewan pembina, vendor, dan mitra penerima sub-hibah WIJNA.',
        reviewCycle: 'Ditinjau setiap tahun bersamaan dengan hasil audit eksternal dan pembaruan regulasi.',
      },
      'pol-community-feedback': {
        policyTypeLabel: 'RINGKASAN AKUNTABILITAS',
        title: 'Mekanisme Umpan Balik & Akuntabilitas Komunitas (CFM)',
        documentTitle: 'Kebijakan Umpan Balik Komunitas, Mendengar, dan Akuntabilitas Timbal Balik',
        abstract:
          'Saluran yang mudah diakses dan selaras budaya agar komunitas dampingan dan mitra lokal dapat berbagi masukan, menyampaikan keluhan, serta mengarahkan perbaikan program.',
        applicability:
          'Wajib diterapkan di seluruh inisiatif komunitas dampingan WIJNA dan hibah mitra multi-tahun.',
        reviewCycle: 'Dievaluasi setiap tahun bersama komunitas mitra dalam tinjauan pembelajaran partisipatif.',
      },
      'pol-data-privacy-storytelling': {
        policyTypeLabel: 'DATA & PRIVASI',
        title: 'Kebijakan Perlindungan Data, Privasi & Bercerita yang Etis',
        documentTitle: 'Pedoman Perlindungan Data Pribadi (UU PDP) & Dokumentasi Cerita Bermartabat',
        abstract:
          'Protokol persetujuan berdasarkan informasi (informed consent), standar visual cerita yang bermartabat, dan tata kelola data aman selaras dengan UU Perlindungan Data Pribadi Indonesia.',
        applicability:
          'Seluruh tim komunikasi, MEAL, program, fotografer tamu, relawan, dan pencerita mitra.',
        reviewCycle: 'Ditinjau setiap tahun untuk menjaga kepatuhan terhadap regulasi perlindungan data Indonesia.',
      },
      'pol-environment-do-no-harm': {
        policyTypeLabel: 'KEBIJAKAN OPERASIONAL',
        title: 'Kebijakan Keberlanjutan Lingkungan & Do No Harm',
        documentTitle: 'Kebijakan Kepekaan Konflik, Do No Harm, dan Tanggung Jawab Ekologis',
        abstract:
          'Pedoman program peka konflik dan penjagaan ekologi agar kerja pembangunan komunitas dan kemanusiaan melindungi ekosistem lokal serta kohesi sosial.',
        applicability:
          'Seluruh tim perancang program, staf operasional, organisasi mitra, dan penyelenggara kegiatan WIJNA.',
        reviewCycle: 'Ditinjau setiap dua tahun oleh Kelompok Kerja Mutu Program & Kepedulian Ekologis.',
      },
      'pol-volunteer-host-safety': {
        policyTypeLabel: 'KEBIJAKAN PERTUKARAN GLOBAL',
        title: 'Kebijakan Keselamatan Relawan & Komunitas Tuan Rumah',
        documentTitle: 'Kebijakan Duty of Care Global Service Learning, Keluarga Angkat & Keselamatan Darurat',
        abstract:
          'Protokol menyeluruh terkait duty of care, kesehatan, orientasi lintas budaya, dan kesiapsiagaan darurat bagi peserta masuk dan keluar YAMEN, SALT, serta IVEP.',
        applicability:
          'Seluruh koordinator Global Service Learning, keluarga angkat, organisasi penempatan, dan peserta pertukaran.',
        reviewCycle: 'Ditinjau setiap tahun sebelum tiap siklus angkatan relawan masuk dan keluar.',
      },
    },
    partners: {
      settings: {
        hero_eyebrow: 'TENTANG WIJNA · MITRA',
        hero_title: 'Mitra Kami',
        hero_description:
          'Membangun komunitas yang damai, tangguh, dan inklusif di seluruh Indonesia bertumpu pada kolaborasi mendalam bersama masyarakat sipil, organisasi kemanusiaan, jaringan berbasis iman, dan NGO internasional. Pilih logo mitra di bawah untuk melihat bagaimana kami berkolaborasi.',
        marquee_eyebrow: 'MITRA HIBAH & PENDUKUNG PENDANAAN',
        marquee_title: 'Mitra Hibah & Pendukung Program WIJNA',
        marquee_subtitle:
          'Transparansi kolaborasi pendanaan multi-tahun bersama mitra hibah internasional yang mendampingi komunitas akar rumput di Indonesia.',
        cta_eyebrow: 'BERKOLABORASI BERSAMA WIJNA',
        cta_title: 'Tertarik menjadi mitra WIJNA?',
        cta_description:
          'Kami menyambut kemitraan dalam pembangunan perdamaian, safeguarding, ketangguhan iklim, dan inisiatif komunitas dipimpin lokal di seluruh Indonesia.',
        cta_button_label: 'Bermitra dengan Kami',
      },
      'cat-international-ngo': { label: 'NGO Internasional & Lembaga Hibah' },
      'cat-peace-interfaith': { label: 'NGO Perdamaian & Lintas Iman' },
      'cat-humanitarian-climate': { label: 'NGO Kemanusiaan & Iklim' },
      'cat-civil-indigenous': { label: 'Masyarakat Sipil & Hak Masyarakat Adat' },
      'ford-foundation': {
        categoryLabel: 'NGO Internasional & Lembaga Hibah',
        region: 'Indonesia & Global',
        partnerIn: 'Penghidupan Masyarakat Adat, Ruang Sipil & Safeguarding Organisasi',
      },
      mcc: {
        categoryLabel: 'NGO Internasional & Lembaga Hibah',
        region: 'Indonesia, Amerika Utara & Global',
        partnerIn: 'Global Service Learning (YAMEN, SALT, IVEP) & Perdamaian Komunitas',
      },
      multiplier: {
        categoryLabel: 'NGO Internasional & Lembaga Hibah',
        region: 'Amerika Serikat & Asia Tenggara',
        partnerIn: 'Ketangguhan Komunitas Multi-Tahun & Pendampingan Dipimpin Lokal',
      },
      misereor: {
        categoryLabel: 'NGO Internasional & Lembaga Hibah',
        region: 'Jerman & Global',
        partnerIn: 'Bank Benih Warisan, Agroekologi & Kedaulatan Pangan Desa',
      },
      'asia-foundation': {
        categoryLabel: 'NGO Internasional & Lembaga Hibah',
        region: 'Indonesia & Asia-Pasifik',
        partnerIn: 'Kohesi Sosial, Dialog Lintas Iman & Tata Kelola Lokal Inklusif',
      },
      greengrants: {
        categoryLabel: 'NGO Kemanusiaan & Iklim',
        region: 'Global & Kepulauan Indonesia',
        partnerIn: 'Konservasi Sasi Laut Adat & Ruang Ekologi Bersama',
      },
      interfidei: {
        categoryLabel: 'NGO Perdamaian & Lintas Iman',
        region: 'Yogyakarta & Indonesia',
        partnerIn: 'Dialog Lintas Iman, Pendidikan Pluralisme & Kemah Damai Pemuda',
      },
      gusdurian: {
        categoryLabel: 'NGO Perdamaian & Lintas Iman',
        region: 'Jaringan Nasional, Indonesia',
        partnerIn: 'Toleransi Akar Rumput, Solidaritas Sipil & Kohesi Komunitas',
      },
      'wahid-foundation': {
        categoryLabel: 'NGO Perdamaian & Lintas Iman',
        region: 'Jakarta & Jaringan Nasional',
        partnerIn: 'Desa Damai & Kepemimpinan Perdamaian Perempuan',
      },
      lakpesdam: {
        categoryLabel: 'NGO Perdamaian & Lintas Iman',
        region: 'Jaringan Nasional, Indonesia',
        partnerIn: 'Safeguarding Berbasis Iman & Pengembangan Komunitas Inklusif',
      },
      'yakkum-yeu': {
        categoryLabel: 'NGO Kemanusiaan & Iklim',
        region: 'Yogyakarta & Indonesia',
        partnerIn: 'Kesiapsiagaan Bencana Inklusif Disabilitas & Peringatan Dini',
      },
      walhi: {
        categoryLabel: 'NGO Kemanusiaan & Iklim',
        region: 'Jaringan Ekologi Nasional, Indonesia',
        partnerIn: 'Keadilan Iklim, Pemulihan Ekologi & Hak Lingkungan Komunitas',
      },
      bakti: {
        categoryLabel: 'NGO Kemanusiaan & Iklim',
        region: 'Makassar & Indonesia Timur',
        partnerIn: 'Pertukaran Pengetahuan Indonesia Timur & Adaptasi Iklim',
      },
      'yayasan-tifa': {
        categoryLabel: 'Masyarakat Sipil & Hak Masyarakat Adat',
        region: 'Jakarta & Indonesia',
        partnerIn: 'Ketangguhan Sipil, Advokasi Berbasis Hak & Cerita Komunitas',
      },
      aman: {
        categoryLabel: 'Masyarakat Sipil & Hak Masyarakat Adat',
        region: 'Seluruh Nusantara, Indonesia',
        partnerIn: 'Agroekologi Adat, Tata Kelola Adat & Warisan Budaya',
      },
      kpi: {
        categoryLabel: 'Masyarakat Sipil & Hak Masyarakat Adat',
        region: 'Jaringan Nasional, Indonesia',
        partnerIn: 'Kepemimpinan Perempuan Akar Rumput, Safeguarding & Keadilan Ekonomi',
      },
      'grant-multiplier': { programFocus: 'Ketangguhan Komunitas & Pendampingan Lokal' },
      'grant-mcc': { programFocus: 'Pembangunan Perdamaian & Global Service Learning' },
      'grant-greengrants': { programFocus: 'Sasi Laut Adat & Ruang Ekologi Bersama' },
      'grant-misereor': { programFocus: 'Bank Benih Warisan & Agroekologi Berkelanjutan' },
      'grant-asia-foundation': { programFocus: 'Dialog Lintas Iman & Ketangguhan Sipil' },
      'grant-ford': { programFocus: 'Penghidupan Adat & Sistem Safeguarding' },
    },
    gsl: {
      config: {
        partnerStatement:
          'Program pertukaran internasional resmi dari Mennonite Central Committee (MCC) yang didampingi secara lokal di Indonesia bersama WIJNA.',
        wijnaRoleLabel: 'Mitra Pendamping Lokal di Indonesia',
      },
      yamen: {
        fullName: 'Young Anabaptist Mennonite Exchange Network',
        ownershipLabel:
          'Program bersama Mennonite Central Committee (MCC) dan Mennonite World Conference (MWC)',
        description:
          'YAMEN menghubungkan kaum muda Anabaptis lintas gereja global untuk penempatan pengabdian lintas budaya selama satu tahun di luar negara asal mereka—menumbuhkan pembelajaran timbal balik, persekutuan global, dan kepemimpinan di komunitas tuan rumah.',
        learnMoreLabel: 'Pelajari di Situs MCC',
      },
      ivep: {
        fullName: 'International Volunteer Exchange Program',
        ownershipLabel:
          'Program pertukaran relawan internasional dari Mennonite Central Committee (MCC)',
        description:
          'IVEP mengundang kaum muda dari seluruh dunia untuk tinggal satu tahun bersama keluarga angkat dan melayani di komunitas di Kanada serta Amerika Serikat—membangun pemahaman lintas budaya, keterampilan praktis, dan solidaritas global yang berkelanjutan.',
        learnMoreLabel: 'Pelajari di Situs MCC',
      },
      salt: {
        fullName: 'Serving and Learning Together',
        ownershipLabel:
          'Program pengabdian dan pembelajaran internasional dari Mennonite Central Committee (MCC)',
        description:
          'SALT adalah pengalaman pengabdian dan pembelajaran lintas budaya selama satu tahun bagi kaum muda dari Kanada dan Amerika Serikat untuk tinggal dan melayani bersama komunitas lokal di seluruh dunia melalui organisasi mitra MCC.',
        learnMoreLabel: 'Pelajari di Situs MCC',
      },
      'incoming-01': {
        title: 'Menjalani Kehidupan ala Indonesia',
        subtitle: 'Gotong Royong · Kebersamaan Sehari-hari',
        shortTag: 'Gotong Royong',
        photoCaption: 'Makan malam bersama mengubah orang asing menjadi keluarga besar.',
        summary:
          'Tinggal bersama keluarga angkat dan komunitas Indonesia. Berbagi hidangan, mengunjungi pasar tradisional, mengikuti kegiatan harian, serta merasakan hangatnya keramahan Nusantara. Temukan makna kebersamaan dan Gotong Royong melalui hidup sehari-hari.',
      },
      'incoming-02': {
        title: 'Belajar Bahasa Indonesia',
        subtitle: 'Bahasa & Cerita · Percakapan Sehari-hari',
        shortTag: 'Bahasa & Cerita',
        photoCaption: 'Percakapan santai di atas tikar menumbuhkan percaya diri melampaui batas bahasa.',
        summary:
          'Lebih dari sekadar sapaan dasar. Pelajari Bahasa Indonesia melalui percakapan sehari-hari, praktik langsung, interaksi warga, dan pengalaman bersama—membangun kepercayaan diri untuk memahami sudut pandang lokal serta menjalin persahabatan.',
      },
      'incoming-03': {
        title: 'Menyelami Keberagaman Indonesia',
        subtitle: 'Bhinneka Tunggal Ika · Kearifan Lokal',
        shortTag: 'Bhinneka',
        photoCaption: 'Kesabaran, tawa, dan goresan malam—belajar kearifan lokal langsung dari sesepuh desa.',
        summary:
          'Jelajahi kekayaan pulau, budaya, bahasa, tradisi, dan kearifan lokal Indonesia. Rasakan batik, kerajinan tradisi, musik, kuliner, pengetahuan adat, dan kisah komunitas—menyelami semangat Bhinneka Tunggal Ika dalam keberagaman.',
      },
      'incoming-04': {
        title: 'Menjadi Jembatan Antarbudaya',
        subtitle: 'Jembatan Budaya · Ikatan Sepanjang Hayat',
        shortTag: 'Jembatan Budaya',
        photoCaption: 'Persahabatan lintas batas menjadi jembatan sepanjang hayat antarbangsa.',
        summary:
          'Pengalaman 11 bulan tidak berakhir ketika relawan pulang. Mereka membawa cerita, persahabatan, bahasa, dan sudut pandang Indonesia ke komunitas mereka—menjadi duta budaya yang menantang stereotip dan merajut koneksi baru antarbangsa.',
      },
      'outbound-01': {
        title: 'Melayani di Amerika Latin',
        subtitle: 'YAMEN · Amerika Latin · Komunitas & Solidaritas',
        shortTag: 'Amerika Latin',
        photoCaption: 'Kreativitas bersama dan solidaritas harian menumbuhkan kekeluargaan di komunitas Amerika Latin.',
        summary:
          'Melalui YAMEN, kaum muda Indonesia menjalani penempatan pengabdian lintas budaya selama satu tahun di Amerika Latin—belajar bahasa Spanyol, bergabung dalam inisiatif perdamaian lingkungan, serta mengalami keramahan komunitas yang hangat.',
      },
      'outbound-02': {
        title: 'Pertukaran Lintas Budaya di Korea Selatan',
        subtitle: 'YAMEN · Korea Selatan · Perdamaian & Persekutuan',
        shortTag: 'Korea Selatan',
        photoCaption: 'Obrolan hangat ditemani teh menjembatani perspektif perdamaian Indonesia dan Korea.',
        summary:
          'Tinggal dan melayani di Korea Selatan melalui YAMEN mengajak kaum muda Indonesia mengenal bahasa, keramahan, dan persekutuan lintas generasi di Korea—berjalan bersama gereja lokal, pusat pendidikan perdamaian, dan komunitas pemuda.',
      },
      'outbound-03': {
        title: 'Berjalan Bersama di Afrika',
        subtitle: 'YAMEN · Afrika · Saling Belajar & Ubuntu',
        shortTag: 'Afrika',
        photoCaption: 'Bekerja bahu-membahu di komunitas lokal menyingkap sukacita kepemimpinan yang melayani.',
        summary:
          'Di komunitas tuan rumah di Afrika, peserta YAMEN mengalami kekayaan hidup komunal, ketangguhan, dan persekutuan global. Melayani di sekolah lokal, agroekologi, dan jaringan pemuda, relawan Indonesia belajar mendengar secara mendalam dan bertumbuh sebagai pemimpin yang melayani.',
      },
      'outbound-04': {
        title: 'Tinggal & Melayani di Kanada & AS',
        subtitle: 'IVEP · Kanada & Amerika Serikat · Keluarga Angkat & Kepemimpinan',
        shortTag: 'Kanada & AS',
        photoCaption: 'Tinggal bersama keluarga angkat di Kanada dan AS mengubah setahun pengabdian menjadi keluarga sepanjang hayat.',
        summary:
          'Melalui International Volunteer Exchange Program (IVEP) dari MCC, kaum muda Indonesia tinggal 11 bulan bersama keluarga angkat serta melayani di lembaga nirlaba, sekolah, dan komunitas di Kanada dan Amerika Serikat—mengasah kepemimpinan dan berbagi perspektif Indonesia.',
      },
      'sc-gregorius-jasson': {
        committeeRole: 'Ketua Komite Seleksi',
        focusNote: 'Pimpinan Global Service Learning & Pendampingan Relawan',
      },
      'sc-hasanatun-nisa': {
        committeeRole: 'Penanggung Jawab Safeguarding & Kesejahteraan',
        focusNote: 'Pendampingan Peserta, Safeguarding & Akuntabilitas',
      },
      'sc-fuad-jamil': {
        committeeRole: 'Penasihat Penjajakan Kelembagaan',
        focusNote: 'Tata Kelola Eksekutif & Hubungan Jaringan Mitra',
      },
      'sc-melania-alvianti': {
        committeeRole: 'Penasihat Penempatan Komunitas',
        focusNote: 'Keselarasan Komunitas Tuan Rumah & Pendampingan Program',
      },
    },
    faithPartner: {
      'fbp-hero-01': {
        title: 'Bermitra Bersama Komunitas Iman',
        description:
          'Agama merupakan bagian berpengaruh dari lanskap sosial Indonesia—membentuk cara komunitas memahami tanggung jawab, solidaritas, keadilan, relasi, kepemimpinan, dan kehidupan bersama.',
        primaryCtaLabel: 'Cara Kami Berkolaborasi',
        secondaryCtaLabel: 'Bermitra dengan Kami',
      },
      'fbp-hero-02': {
        title: 'Berakar pada Kepercayaan & Jaringan Lokal',
        description:
          'Lembaga keagamaan dan pemimpin iman memiliki relasi komunitas jangka panjang, legitimasi sosial, dan jaringan lokal yang menopang keberlanjutan inisiatif warga.',
        primaryCtaLabel: 'Mengapa Kemitraan Penting',
        secondaryCtaLabel: 'Jelajahi Kolaborasi',
      },
      'fbp-hero-03': {
        title: 'Memperkuat Kapasitas & Aksi Kolektif',
        description:
          'Bersama-sama kita memperkuat sistem organisasi, safeguarding, perdamaian lintas iman, dan respons kemanusiaan dipimpin lokal yang menjunjung martabat serta kepedulian bagi warga rentan.',
        primaryCtaLabel: 'Bekerja Bersama WIJNA',
        secondaryCtaLabel: 'Terlibat Sekarang',
      },
      'why-01': {
        title: 'Kepercayaan Komunitas & Pengaruh Sosial',
        shortTitle: 'Kepercayaan Komunitas',
        description:
          'Lembaga keagamaan kerap memiliki relasi panjang, legitimasi sosial, serta kepercayaan mendalam dari komunitas yang mereka layani.',
        photoCaption:
          'Relasi jangka panjang memberi para pemimpin iman legitimasi sosial yang kuat di tengah warga.',
      },
      'why-02': {
        title: 'Jaringan Lokal & Aksi Kolektif',
        shortTitle: 'Jaringan Lokal',
        description:
          'Komunitas iman memiliki jaringan mapan yang mampu menggerakkan manusia, sumber daya, kepemimpinan, dan respons kolektif secara cepat.',
        photoCaption:
          'Jaringan iman akar rumput menggerakkan warga, sumber daya, dan kepedulian bersama saat dibutuhkan.',
      },
      'why-03': {
        title: 'Nilai Etis & Transformasi Sosial',
        shortTitle: 'Nilai Bersama',
        description:
          'Tradisi iman menawarkan kerangka etika yang menopang martabat, solidaritas, perdamaian, keadilan, inklusi, dan kepedulian bagi sesama yang rentan.',
        photoCaption:
          'Nilai etika bersama mengakar dalam perdamaian, inklusi, dan kepedulian nyata di kehidupan sehari-hari.',
      },
      'collab-01': {
        title: 'Memperkuat Kapasitas',
        subtitle: 'Pelatihan · Pendampingan · Pengembangan Organisasi · Safeguarding',
        shortTag: 'Kapasitas & Safeguarding',
        description:
          'Mengembangkan keterampilan, sistem organisasi, kepemimpinan, dan pengetahuan teknis melalui pelatihan, mentoring, pendampingan, pengembangan lembaga, dan safeguarding.',
        photoCaption:
          'Lokakarya praktis dan pendampingan memperkuat kepemimpinan, tata kelola, dan sistem safeguarding.',
      },
      'collab-02': {
        title: 'Membangun Perdamaian & Ketangguhan',
        subtitle: 'Dialog · Transformasi Konflik · Kolaborasi Lintas Iman',
        shortTag: 'Perdamaian & Ketangguhan',
        description:
          'Mendukung dialog, transformasi konflik, ketangguhan komunitas, dan kolaborasi melampaui perbedaan sosial maupun keagamaan.',
        photoCaption:
          'Dialog berkelanjutan lintas tradisi iman menumbuhkan rasa percaya, ketangguhan, dan transformasi konflik.',
      },
      'collab-03': {
        title: 'Mengambil Aksi Kolektif',
        subtitle: 'Respons Kemanusiaan · Keadilan Sosial · Solusi Dipimpin Lokal',
        shortTag: 'Aksi Kolektif',
        description:
          'Berkolaborasi dalam respons kemanusiaan, inisiatif keadilan sosial, pengembangan komunitas, dan solusi yang dipimpin masyarakat lokal.',
        photoCaption:
          'Inisiatif kemanusiaan dan komunitas bersama menerjemahkan nilai luhur menjadi dampak nyata.',
      },
      'peace-solidarity-day': {
        title: 'Selenggarakan Hari Solidaritas Komunitas',
        description:
          'Satukan komunitas iman Anda untuk menumbuhkan kesadaran, berdiri bagi perdamaian dan martabat, serta mendukung sesama yang rentan bersama-sama.',
        ctaLine1: 'JELAJAHI',
        ctaLine2: 'SUMBER DAYA',
        photoCaption:
          'Komunitas berkumpul menumbuhkan kepedulian, mendampingi warga rentan, dan merawat perdamaian.',
      },
      'local-prayer-reflection': {
        title: 'Selenggarakan Pertemuan Doa & Refleksi Lokal',
        description:
          'Himpun warga dalam refleksi bersama, doa, dan solidaritas bagi komunitas serta tim yang berkarya di lapangan.',
        ctaLine1: 'MULAI',
        ctaLine2: 'PERENCANAAN',
        photoCaption:
          'Refleksi dan dialog bersama menumbuhkan welas asih serta solidaritas bagi komunitas yang membutuhkan.',
      },
      'request-wijna-speaker': {
        title: 'Undang Pembicara WIJNA',
        description:
          'Undang pembicara WIJNA atau praktisi mitra untuk pertemuan jemaat, seminar, lokakarya, diskusi panel, dan konferensi.',
        ctaLine1: 'UNDANG',
        ctaLine2: 'PEMBICARA',
        photoCaption:
          'Pembicara WIJNA berbagi perspektif lapangan tentang safeguarding, perdamaian, dan aksi dipimpin lokal.',
      },
      'fbp-story-01': {
        category: 'PERDAMAIAN LINTAS IMAN',
        title: 'Berjalan Bersama Melintasi Batas Iman untuk Membangun Kepercayaan Warga',
        excerpt:
          'Bagaimana pemuka agama lokal, persekutuan perempuan, dan fasilitator muda mengubah keramahan sehari-hari menjadi jaringan tangguh untuk dialog dan pencegahan konflik.',
        ctaLabel: 'Baca Cerita Sorotan',
        quoteText:
          'Perdamaian tidak dimulai di ruang konferensi formal—ia tumbuh ketika tetangga dari tradisi iman berbeda duduk di meja yang sama, saling mendengar jujur, dan saling menjaga keluarga satu sama lain.',
        quoteRole: 'Fasilitator Komunitas Lintas Iman, Jawa Tengah',
      },
      'fbp-story-02': {
        category: 'KAPASITAS & SAFEGUARDING',
        title: 'Memperkuat Lembaga Komunitas yang Lebih Aman Melalui Pendampingan',
        excerpt:
          'Menyelami perjalanan penguatan kapasitas kolaboratif yang membantu lembaga berbasis iman menanamkan safeguarding, tata kelola transparan, dan kepemimpinan inklusif.',
        ctaLabel: 'Baca Cerita Sorotan',
        quoteText:
          'Safeguarding bukanlah daftar periksa eksternal semata—ia adalah wujud nyata dari panggilan etis terdalam kita untuk melindungi setiap anak dan sesama rentan yang dipercayakan kepada kita.',
        quoteRole: 'Mitra Penguatan Kapasitas Organisasi, Jawa Timur',
      },
      'fbp-story-03': {
        category: 'AKSI KOLEKTIF',
        title: 'Ketika Jaringan Iman Akar Rumput Menjadi Penolong Pertama Saat Krisis',
        excerpt:
          'Bagaimana jaringan komunitas yang telah terbangun menggerakkan solidaritas pangan bermartabat, kepemimpinan lokal inklusif, dan pemulihan transparan saat cuaca ekstrem melanda pesisir.',
        ctaLabel: 'Baca Cerita Sorotan',
        quoteText:
          'Karena antarwarga sudah saling percaya melintasi batas komunitas, kami dapat menjangkau keluarga lansia dan warga pesisir hanya dalam hitungan jam—dengan martabat dan transparansi.',
        quoteRole: 'Koordinator Solidaritas Komunitas, Maluku',
      },
    },
    footer: {
      settings: {
        organization_description:
          'Wahana Wijnamurti Indonesia (WIJNA) adalah yayasan independen yang menumbuhkan pembangunan perdamaian akar rumput, ketangguhan bencana berbasis komunitas, dan solidaritas lintas budaya di seluruh Nusantara.',
        cta_text: 'Bermitra dengan Kami',
        legal_information:
          'Yayasan Wahana Wijnamurti Indonesia terdaftar resmi pada Kementerian Hukum dan Hak Asasi Manusia Republik Indonesia (AHU-0014298.AH.01.04.Tahun 2018).',
        admin_link_label: 'Panel Admin',
      },
      'fmenu-about': { label: 'Tentang WIJNA' },
      'fmenu-stories': { label: 'Cerita Komunitas' },
      'fmenu-impact': { label: 'Dampak & Jangkauan' },
      'contact-office': { title: 'KANTOR WIJNA' },
      'contact-safeguarding': { title: 'UMPAN BALIK & SAFEGUARDING' },
    },
  },
};

export const EMPTY_BILINGUAL_BUNDLE: BilingualContentBundle = {
  defaultLanguage: 'en',
  ui: {
    en: {},
    id: {},
  },
  cms: {
    en: {},
    id: {},
  },
  updatedAt: new Date().toISOString(),
};
