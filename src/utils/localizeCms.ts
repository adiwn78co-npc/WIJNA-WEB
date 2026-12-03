import {
  BilingualContentBundle,
  SupportedLanguage,
} from '../types/i18n';
import {
  DEFAULT_CMS_TRANSLATIONS,
  DEFAULT_UI_TRANSLATIONS,
} from '../data/bilingualDefaults';
import {
  CommunityVoicesBundle,
  FeaturedStoriesBundle,
  FooterManagementBundle,
  HeaderConfig,
  HeroSectionRecord,
  ImpactProjectsBundle,
  ImpactThematicBundle,
  InternationalVolunteersBundle,
  NavigationMenuItem,
  OurTeamBundle,
} from '../types/cms';
import { SiteContentAggregateBundle } from '../types/siteContent';

/**
 * Translate a UI string key with admin-override > built-in dictionary > English fallback.
 * Supports simple `{param}` token substitution safely without HTML injection.
 */
export function resolveUiString(
  key: string,
  lang: SupportedLanguage,
  bundle: BilingualContentBundle,
  params?: Record<string, string | number>,
  fallback?: string
): string {
  const adminOverride = bundle.ui?.[lang]?.[key];
  const builtIn = DEFAULT_UI_TRANSLATIONS[lang]?.[key];
  const enOverride = bundle.ui?.en?.[key];
  const enBuiltIn = DEFAULT_UI_TRANSLATIONS.en?.[key];

  let resolved =
    (adminOverride && adminOverride.trim() ? adminOverride : undefined) ??
    builtIn ??
    (enOverride && enOverride.trim() ? enOverride : undefined) ??
    enBuiltIn ??
    fallback ??
    key;

  if (params) {
    Object.entries(params).forEach(([paramKey, paramValue]) => {
      resolved = resolved.replace(
        new RegExp(`\\{${paramKey}\\}`, 'g'),
        String(paramValue)
      );
    });
  }

  return resolved;
}

/**
 * Resolve a single CMS text field with graceful non-empty fallback:
 * 1. Admin-saved translation override for `lang`
 * 2. Built-in default translation for `lang`
 * 3. Canonical CMS value (`baseValue`)
 */
export function resolveCmsField(
  lang: SupportedLanguage,
  bundle: BilingualContentBundle,
  section: string,
  recordId: string,
  field: string,
  baseValue: string
): string {
  const adminVal = bundle.cms?.[lang]?.[section]?.[recordId]?.[field];
  if (typeof adminVal === 'string' && adminVal.trim().length > 0) {
    return adminVal;
  }

  const defaultVal = DEFAULT_CMS_TRANSLATIONS[lang]?.[section]?.[recordId]?.[field];
  if (typeof defaultVal === 'string' && defaultVal.trim().length > 0) {
    return defaultVal;
  }

  return baseValue;
}

/**
 * Resolve a newline-separated list field (e.g., highlights, coreCommitments, keyFindings).
 */
export function resolveCmsList(
  lang: SupportedLanguage,
  bundle: BilingualContentBundle,
  section: string,
  recordId: string,
  field: string,
  baseList: string[]
): string[] {
  const adminVal = bundle.cms?.[lang]?.[section]?.[recordId]?.[field];
  if (typeof adminVal === 'string' && adminVal.trim().length > 0) {
    const parsed = adminVal
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
    if (parsed.length > 0) return parsed;
  }

  const defaultVal = DEFAULT_CMS_TRANSLATIONS[lang]?.[section]?.[recordId]?.[field];
  if (typeof defaultVal === 'string' && defaultVal.trim().length > 0) {
    const parsed = defaultVal
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
    if (parsed.length > 0) return parsed;
  }

  return baseList;
}

export function localizeNavigationMenus(
  menus: NavigationMenuItem[],
  lang: SupportedLanguage,
  bundle: BilingualContentBundle
): NavigationMenuItem[] {
  return menus.map((menu) => ({
    ...menu,
    title: resolveCmsField(lang, bundle, 'navigation', menu.id, 'title', menu.title),
  }));
}

export function localizeHeaderConfig(
  header: HeaderConfig | undefined,
  lang: SupportedLanguage,
  bundle: BilingualContentBundle
): HeaderConfig {
  const base = header || {};
  return {
    ...base,
    partnerButtonText: resolveCmsField(
      lang,
      bundle,
      'header',
      'global',
      'partnerButtonText',
      base.partnerButtonText || 'Give Peace a Chance'
    ),
  };
}

export function localizeHeroSections(
  slides: HeroSectionRecord[],
  lang: SupportedLanguage,
  bundle: BilingualContentBundle
): HeroSectionRecord[] {
  return slides.map((slide) => ({
    ...slide,
    title: resolveCmsField(lang, bundle, 'hero', slide.id, 'title', slide.title),
    description: resolveCmsField(
      lang,
      bundle,
      'hero',
      slide.id,
      'description',
      slide.description
    ),
    cta_buttons: (slide.cta_buttons || []).map((cta, idx) => ({
      ...cta,
      button_text: resolveCmsField(
        lang,
        bundle,
        'hero',
        slide.id,
        `cta_${idx}`,
        cta.button_text
      ),
    })),
  }));
}

export function localizeImpactThematic(
  thematic: ImpactThematicBundle,
  lang: SupportedLanguage,
  bundle: BilingualContentBundle
): ImpactThematicBundle {
  return {
    ...thematic,
    section: {
      ...thematic.section,
      section_title: resolveCmsField(
        lang,
        bundle,
        'thematic',
        'section',
        'section_title',
        thematic.section.section_title
      ),
      section_subtitle: resolveCmsField(
        lang,
        bundle,
        'thematic',
        'section',
        'section_subtitle',
        thematic.section.section_subtitle
      ),
    },
    thematic_areas: thematic.thematic_areas.map((area) => ({
      ...area,
      label: resolveCmsField(lang, bundle, 'thematic', area.id, 'label', area.label),
      title: resolveCmsField(lang, bundle, 'thematic', area.id, 'title', area.title),
      description: resolveCmsField(
        lang,
        bundle,
        'thematic',
        area.id,
        'description',
        area.description
      ),
    })),
  };
}

export function localizeFeaturedStoriesBundle(
  storiesBundle: FeaturedStoriesBundle,
  lang: SupportedLanguage,
  bundle: BilingualContentBundle
): FeaturedStoriesBundle {
  return {
    ...storiesBundle,
    section: {
      ...storiesBundle.section,
      section_label: resolveCmsField(
        lang,
        bundle,
        'stories',
        'section',
        'section_label',
        storiesBundle.section.section_label
      ),
      section_title: resolveCmsField(
        lang,
        bundle,
        'stories',
        'section',
        'section_title',
        storiesBundle.section.section_title
      ),
      section_description: resolveCmsField(
        lang,
        bundle,
        'stories',
        'section',
        'section_description',
        storiesBundle.section.section_description
      ),
      cta_text: resolveCmsField(
        lang,
        bundle,
        'stories',
        'section',
        'cta_text',
        storiesBundle.section.cta_text
      ),
    },
    stories: storiesBundle.stories.map((story) => ({
      ...story,
      title: resolveCmsField(lang, bundle, 'stories', story.id, 'title', story.title),
      category: resolveCmsField(lang, bundle, 'stories', story.id, 'category', story.category),
      theme: resolveCmsField(lang, bundle, 'stories', story.id, 'theme', story.theme),
      location: resolveCmsField(lang, bundle, 'stories', story.id, 'location', story.location),
      formatted_date: resolveCmsField(
        lang,
        bundle,
        'stories',
        story.id,
        'formatted_date',
        story.formatted_date
      ),
      story_type: resolveCmsField(
        lang,
        bundle,
        'stories',
        story.id,
        'story_type',
        story.story_type
      ),
      short_summary: resolveCmsField(
        lang,
        bundle,
        'stories',
        story.id,
        'short_summary',
        story.short_summary
      ),
      full_content: resolveCmsField(
        lang,
        bundle,
        'stories',
        story.id,
        'full_content',
        story.full_content
      ),
      pull_quotes: Array.isArray(story.pull_quotes)
        ? story.pull_quotes.map((q) => ({
            ...q,
            quote: resolveCmsField(
              lang,
              bundle,
              'stories',
              story.id,
              `quote_${q.id}`,
              q.quote
            ),
          }))
        : [],
    })),
  };
}

export function localizeCommunityVoicesBundle(
  voicesBundle: CommunityVoicesBundle,
  lang: SupportedLanguage,
  bundle: BilingualContentBundle
): CommunityVoicesBundle {
  return {
    ...voicesBundle,
    section: {
      ...voicesBundle.section,
      section_label: resolveCmsField(
        lang,
        bundle,
        'voices',
        'section',
        'section_label',
        voicesBundle.section.section_label
      ),
      section_title: resolveCmsField(
        lang,
        bundle,
        'voices',
        'section',
        'section_title',
        voicesBundle.section.section_title
      ),
      section_description: resolveCmsField(
        lang,
        bundle,
        'voices',
        'section',
        'section_description',
        voicesBundle.section.section_description
      ),
    },
    voices: voicesBundle.voices.map((voice) => ({
      ...voice,
      quote: resolveCmsField(lang, bundle, 'voices', voice.id, 'quote', voice.quote),
      role_description: resolveCmsField(
        lang,
        bundle,
        'voices',
        voice.id,
        'role_description',
        voice.role_description
      ),
      project_name: resolveCmsField(
        lang,
        bundle,
        'voices',
        voice.id,
        'project_name',
        voice.project_name
      ),
      location: resolveCmsField(lang, bundle, 'voices', voice.id, 'location', voice.location),
    })),
  };
}

export function localizeVolunteersBundle(
  volBundle: InternationalVolunteersBundle,
  lang: SupportedLanguage,
  bundle: BilingualContentBundle
): InternationalVolunteersBundle {
  return {
    ...volBundle,
    settings: {
      ...volBundle.settings,
      section_eyebrow: resolveCmsField(
        lang,
        bundle,
        'volunteers',
        'settings',
        'section_eyebrow',
        volBundle.settings.section_eyebrow
      ),
      section_title: resolveCmsField(
        lang,
        bundle,
        'volunteers',
        'settings',
        'section_title',
        volBundle.settings.section_title
      ),
      section_description: resolveCmsField(
        lang,
        bundle,
        'volunteers',
        'settings',
        'section_description',
        volBundle.settings.section_description
      ),
      cta_primary_text: resolveCmsField(
        lang,
        bundle,
        'volunteers',
        'settings',
        'cta_primary_text',
        volBundle.settings.cta_primary_text
      ),
      cta_secondary_text: resolveCmsField(
        lang,
        bundle,
        'volunteers',
        'settings',
        'cta_secondary_text',
        volBundle.settings.cta_secondary_text
      ),
    },
    stats: volBundle.stats.map((stat) => ({
      ...stat,
      suffix: resolveCmsField(lang, bundle, 'volunteers', stat.id, 'suffix', stat.suffix),
      label: resolveCmsField(lang, bundle, 'volunteers', stat.id, 'label', stat.label),
    })),
    volunteers: volBundle.volunteers.map((v) => ({
      ...v,
      country: resolveCmsField(lang, bundle, 'volunteers', v.id, 'country', v.country),
      role: resolveCmsField(lang, bundle, 'volunteers', v.id, 'role', v.role),
      placement_location: resolveCmsField(
        lang,
        bundle,
        'volunteers',
        v.id,
        'placement_location',
        v.placement_location
      ),
      quote: resolveCmsField(lang, bundle, 'volunteers', v.id, 'quote', v.quote),
      story_title: resolveCmsField(lang, bundle, 'volunteers', v.id, 'story_title', v.story_title),
      story_summary: resolveCmsField(
        lang,
        bundle,
        'volunteers',
        v.id,
        'story_summary',
        v.story_summary
      ),
      full_story: resolveCmsField(lang, bundle, 'volunteers', v.id, 'full_story', v.full_story),
      story_link_text: resolveCmsField(
        lang,
        bundle,
        'volunteers',
        v.id,
        'story_link_text',
        v.story_link_text
      ),
    })),
  };
}

export function localizeImpactProjectsBundle(
  impactBundle: ImpactProjectsBundle,
  lang: SupportedLanguage,
  bundle: BilingualContentBundle
): ImpactProjectsBundle {
  return {
    ...impactBundle,
    section: {
      ...impactBundle.section,
      section_label: resolveCmsField(
        lang,
        bundle,
        'impact',
        'section',
        'section_label',
        impactBundle.section.section_label
      ),
      title: resolveCmsField(lang, bundle, 'impact', 'section', 'title', impactBundle.section.title),
      description: resolveCmsField(
        lang,
        bundle,
        'impact',
        'section',
        'description',
        impactBundle.section.description
      ),
      cta_text: resolveCmsField(
        lang,
        bundle,
        'impact',
        'section',
        'cta_text',
        impactBundle.section.cta_text
      ),
    },
    strategic_pillars: impactBundle.strategic_pillars.map((pillar) => ({
      ...pillar,
      title: resolveCmsField(lang, bundle, 'impact', pillar.id, 'title', pillar.title),
      description: resolveCmsField(
        lang,
        bundle,
        'impact',
        pillar.id,
        'description',
        pillar.description
      ),
    })),
  };
}

export function localizeOurTeamBundle(
  teamBundle: OurTeamBundle,
  lang: SupportedLanguage,
  bundle: BilingualContentBundle
): OurTeamBundle {
  const s = teamBundle.settings;
  return {
    ...teamBundle,
    settings: {
      ...s,
      hero_eyebrow: resolveCmsField(lang, bundle, 'team', 'settings', 'hero_eyebrow', s.hero_eyebrow),
      hero_title: resolveCmsField(lang, bundle, 'team', 'settings', 'hero_title', s.hero_title),
      hero_description: resolveCmsField(
        lang,
        bundle,
        'team',
        'settings',
        'hero_description',
        s.hero_description
      ),
      leadership_label: resolveCmsField(
        lang,
        bundle,
        'team',
        'settings',
        'leadership_label',
        s.leadership_label
      ),
      leadership_heading: resolveCmsField(
        lang,
        bundle,
        'team',
        'settings',
        'leadership_heading',
        s.leadership_heading
      ),
      leadership_description: resolveCmsField(
        lang,
        bundle,
        'team',
        'settings',
        'leadership_description',
        s.leadership_description
      ),
      core_staff_label: resolveCmsField(
        lang,
        bundle,
        'team',
        'settings',
        'core_staff_label',
        s.core_staff_label
      ),
      core_staff_heading: resolveCmsField(
        lang,
        bundle,
        'team',
        'settings',
        'core_staff_heading',
        s.core_staff_heading
      ),
      core_staff_description: resolveCmsField(
        lang,
        bundle,
        'team',
        'settings',
        'core_staff_description',
        s.core_staff_description
      ),
      board_label: resolveCmsField(lang, bundle, 'team', 'settings', 'board_label', s.board_label),
      board_heading: resolveCmsField(
        lang,
        bundle,
        'team',
        'settings',
        'board_heading',
        s.board_heading
      ),
      board_description: resolveCmsField(
        lang,
        bundle,
        'team',
        'settings',
        'board_description',
        s.board_description
      ),
      cta_eyebrow: resolveCmsField(lang, bundle, 'team', 'settings', 'cta_eyebrow', s.cta_eyebrow),
      cta_title: resolveCmsField(lang, bundle, 'team', 'settings', 'cta_title', s.cta_title),
      cta_description: resolveCmsField(
        lang,
        bundle,
        'team',
        'settings',
        'cta_description',
        s.cta_description
      ),
      cta_primary_text: resolveCmsField(
        lang,
        bundle,
        'team',
        'settings',
        'cta_primary_text',
        s.cta_primary_text
      ),
      cta_secondary_text: resolveCmsField(
        lang,
        bundle,
        'team',
        'settings',
        'cta_secondary_text',
        s.cta_secondary_text
      ),
    },
    members: teamBundle.members.map((m) => ({
      ...m,
      role: resolveCmsField(lang, bundle, 'team', m.id, 'role', m.role),
      focus_area: resolveCmsField(lang, bundle, 'team', m.id, 'focus_area', m.focus_area),
      bio: resolveCmsField(lang, bundle, 'team', m.id, 'bio', m.bio),
      quote: resolveCmsField(lang, bundle, 'team', m.id, 'quote', m.quote),
    })),
  };
}

export function localizeFooterBundle(
  footerBundle: FooterManagementBundle,
  lang: SupportedLanguage,
  bundle: BilingualContentBundle
): FooterManagementBundle {
  const s = footerBundle.settings;
  return {
    ...footerBundle,
    settings: {
      ...s,
      organization_description: resolveCmsField(
        lang,
        bundle,
        'footer',
        'settings',
        'organization_description',
        s.organization_description
      ),
      cta_text: resolveCmsField(lang, bundle, 'footer', 'settings', 'cta_text', s.cta_text),
      legal_information: resolveCmsField(
        lang,
        bundle,
        'footer',
        'settings',
        'legal_information',
        s.legal_information
      ),
      admin_link_label: resolveCmsField(
        lang,
        bundle,
        'footer',
        'settings',
        'admin_link_label',
        s.admin_link_label
      ),
    },
    explore_menus: footerBundle.explore_menus.map((m) => ({
      ...m,
      label: resolveCmsField(lang, bundle, 'footer', m.id, 'label', m.label),
    })),
    contacts: footerBundle.contacts.map((c) => ({
      ...c,
      title: resolveCmsField(lang, bundle, 'footer', c.id, 'title', c.title),
    })),
  };
}

export function localizeSiteContent(
  siteContent: SiteContentAggregateBundle,
  lang: SupportedLanguage,
  bundle: BilingualContentBundle
): SiteContentAggregateBundle {
  const ps = siteContent.partners.settings;
  const polS = siteContent.policies.settings;
  const inst = siteContent.institutionalWork;
  const gsl = siteContent.programs.gsl;
  const fb = siteContent.programs.faithBasedPartner;

  return {
    partners: {
      ...siteContent.partners,
      settings: {
        ...ps,
        hero_eyebrow: resolveCmsField(lang, bundle, 'partners', 'settings', 'hero_eyebrow', ps.hero_eyebrow),
        hero_title: resolveCmsField(lang, bundle, 'partners', 'settings', 'hero_title', ps.hero_title),
        hero_description: resolveCmsField(
          lang,
          bundle,
          'partners',
          'settings',
          'hero_description',
          ps.hero_description
        ),
        marquee_eyebrow: resolveCmsField(
          lang,
          bundle,
          'partners',
          'settings',
          'marquee_eyebrow',
          ps.marquee_eyebrow
        ),
        marquee_title: resolveCmsField(
          lang,
          bundle,
          'partners',
          'settings',
          'marquee_title',
          ps.marquee_title
        ),
        marquee_subtitle: resolveCmsField(
          lang,
          bundle,
          'partners',
          'settings',
          'marquee_subtitle',
          ps.marquee_subtitle
        ),
        cta_eyebrow: resolveCmsField(lang, bundle, 'partners', 'settings', 'cta_eyebrow', ps.cta_eyebrow),
        cta_title: resolveCmsField(lang, bundle, 'partners', 'settings', 'cta_title', ps.cta_title),
        cta_description: resolveCmsField(
          lang,
          bundle,
          'partners',
          'settings',
          'cta_description',
          ps.cta_description
        ),
        cta_button_label: resolveCmsField(
          lang,
          bundle,
          'partners',
          'settings',
          'cta_button_label',
          ps.cta_button_label
        ),
      },
      categories: siteContent.partners.categories.map((cat) => ({
        ...cat,
        label: resolveCmsField(lang, bundle, 'partners', `cat-${cat.id}`, 'label', cat.label),
      })),
      ngoPartners: siteContent.partners.ngoPartners.map((ngo) => ({
        ...ngo,
        categoryLabel: resolveCmsField(
          lang,
          bundle,
          'partners',
          ngo.id,
          'categoryLabel',
          ngo.categoryLabel
        ),
        region: resolveCmsField(lang, bundle, 'partners', ngo.id, 'region', ngo.region),
        partnerIn: resolveCmsField(lang, bundle, 'partners', ngo.id, 'partnerIn', ngo.partnerIn),
        description: resolveCmsField(
          lang,
          bundle,
          'partners',
          ngo.id,
          'description',
          ngo.description
        ),
        highlights: resolveCmsList(lang, bundle, 'partners', ngo.id, 'highlights', ngo.highlights),
      })),
      grantPartners: siteContent.partners.grantPartners.map((gr) => ({
        ...gr,
        programFocus: resolveCmsField(
          lang,
          bundle,
          'partners',
          gr.id,
          'programFocus',
          gr.programFocus
        ),
        period: resolveCmsField(lang, bundle, 'partners', gr.id, 'period', gr.period),
      })),
    },

    policies: {
      ...siteContent.policies,
      settings: {
        ...polS,
        hero_eyebrow: resolveCmsField(lang, bundle, 'policies', 'settings', 'hero_eyebrow', polS.hero_eyebrow),
        hero_title: resolveCmsField(lang, bundle, 'policies', 'settings', 'hero_title', polS.hero_title),
        hero_description: resolveCmsField(
          lang,
          bundle,
          'policies',
          'settings',
          'hero_description',
          polS.hero_description
        ),
        library_eyebrow: resolveCmsField(
          lang,
          bundle,
          'policies',
          'settings',
          'library_eyebrow',
          polS.library_eyebrow
        ),
        library_title: resolveCmsField(
          lang,
          bundle,
          'policies',
          'settings',
          'library_title',
          polS.library_title
        ),
        library_description: resolveCmsField(
          lang,
          bundle,
          'policies',
          'settings',
          'library_description',
          polS.library_description
        ),
        request_recipient_note: resolveCmsField(
          lang,
          bundle,
          'policies',
          'settings',
          'request_recipient_note',
          polS.request_recipient_note
        ),
      },
      stats: siteContent.policies.stats.map((st) => ({
        ...st,
        value: resolveCmsField(lang, bundle, 'policies', st.id, 'value', st.value),
        label: resolveCmsField(lang, bundle, 'policies', st.id, 'label', st.label),
        sublabel: resolveCmsField(lang, bundle, 'policies', st.id, 'sublabel', st.sublabel),
      })),
      policies: siteContent.policies.policies.map((pol) => ({
        ...pol,
        policyTypeLabel: resolveCmsField(
          lang,
          bundle,
          'policies',
          pol.id,
          'policyTypeLabel',
          pol.policyTypeLabel
        ),
        title: resolveCmsField(lang, bundle, 'policies', pol.id, 'title', pol.title),
        documentTitle: resolveCmsField(
          lang,
          bundle,
          'policies',
          pol.id,
          'documentTitle',
          pol.documentTitle
        ),
        abstract: resolveCmsField(lang, bundle, 'policies', pol.id, 'abstract', pol.abstract),
        purposeSummary: resolveCmsField(
          lang,
          bundle,
          'policies',
          pol.id,
          'purposeSummary',
          pol.purposeSummary
        ),
        coreCommitments: resolveCmsList(
          lang,
          bundle,
          'policies',
          pol.id,
          'coreCommitments',
          pol.coreCommitments
        ),
        applicability: resolveCmsField(
          lang,
          bundle,
          'policies',
          pol.id,
          'applicability',
          pol.applicability
        ),
        reviewCycle: resolveCmsField(
          lang,
          bundle,
          'policies',
          pol.id,
          'reviewCycle',
          pol.reviewCycle
        ),
      })),
    },

    institutionalWork: {
      ...inst,
      visionStatement: resolveCmsField(
        lang,
        bundle,
        'institutional',
        'vision',
        'visionStatement',
        inst.visionStatement
      ),
      missionStatements: inst.missionStatements.map((m) => ({
        ...m,
        title: resolveCmsField(lang, bundle, 'institutional', `mission-${m.number}`, 'title', m.title),
        description: resolveCmsField(
          lang,
          bundle,
          'institutional',
          `mission-${m.number}`,
          'description',
          m.description
        ),
      })),
      whatWeDoItems: inst.whatWeDoItems.map((w) => ({
        ...w,
        title: resolveCmsField(lang, bundle, 'institutional', `wwd-${w.number}`, 'title', w.title),
        description: resolveCmsField(
          lang,
          bundle,
          'institutional',
          `wwd-${w.number}`,
          'description',
          w.description
        ),
      })),
      publications: inst.publications.map((pub) => ({
        ...pub,
        projectName: resolveCmsField(
          lang,
          bundle,
          'institutional',
          pub.id,
          'projectName',
          pub.projectName
        ),
        documentTitle: resolveCmsField(
          lang,
          bundle,
          'institutional',
          pub.id,
          'documentTitle',
          pub.documentTitle
        ),
        reportTypeLabel: resolveCmsField(
          lang,
          bundle,
          'institutional',
          pub.id,
          'reportTypeLabel',
          pub.reportTypeLabel
        ),
        abstract: resolveCmsField(lang, bundle, 'institutional', pub.id, 'abstract', pub.abstract),
        executiveSummary: resolveCmsField(
          lang,
          bundle,
          'institutional',
          pub.id,
          'executiveSummary',
          pub.executiveSummary
        ),
        keyFindings: resolveCmsList(
          lang,
          bundle,
          'institutional',
          pub.id,
          'keyFindings',
          pub.keyFindings
        ),
        methodology: resolveCmsField(
          lang,
          bundle,
          'institutional',
          pub.id,
          'methodology',
          pub.methodology
        ),
      })),
    },

    programs: {
      ...siteContent.programs,
      gsl: {
        ...gsl,
        config: {
          ...gsl.config,
          partnerStatement: resolveCmsField(
            lang,
            bundle,
            'gsl',
            'config',
            'partnerStatement',
            gsl.config.partnerStatement
          ),
          wijnaRoleLabel: resolveCmsField(
            lang,
            bundle,
            'gsl',
            'config',
            'wijnaRoleLabel',
            gsl.config.wijnaRoleLabel
          ),
        },
        programs: gsl.programs.map((prog) => ({
          ...prog,
          fullName: resolveCmsField(lang, bundle, 'gsl', prog.id, 'fullName', prog.fullName),
          ownershipLabel: resolveCmsField(
            lang,
            bundle,
            'gsl',
            prog.id,
            'ownershipLabel',
            prog.ownershipLabel
          ),
          description: resolveCmsField(lang, bundle, 'gsl', prog.id, 'description', prog.description),
          learnMoreLabel: resolveCmsField(
            lang,
            bundle,
            'gsl',
            prog.id,
            'learnMoreLabel',
            prog.learnMoreLabel
          ),
        })),
        incomingChapters: gsl.incomingChapters.map((ch) => ({
          ...ch,
          title: resolveCmsField(lang, bundle, 'gsl', `incoming-${ch.index}`, 'title', ch.title),
          subtitle: resolveCmsField(
            lang,
            bundle,
            'gsl',
            `incoming-${ch.index}`,
            'subtitle',
            ch.subtitle
          ),
          shortTag: resolveCmsField(
            lang,
            bundle,
            'gsl',
            `incoming-${ch.index}`,
            'shortTag',
            ch.shortTag
          ),
          photoCaption: resolveCmsField(
            lang,
            bundle,
            'gsl',
            `incoming-${ch.index}`,
            'photoCaption',
            ch.photoCaption
          ),
          summary: resolveCmsField(
            lang,
            bundle,
            'gsl',
            `incoming-${ch.index}`,
            'summary',
            ch.summary
          ),
        })),
        outboundChapters: gsl.outboundChapters.map((ch) => ({
          ...ch,
          title: resolveCmsField(lang, bundle, 'gsl', `outbound-${ch.index}`, 'title', ch.title),
          subtitle: resolveCmsField(
            lang,
            bundle,
            'gsl',
            `outbound-${ch.index}`,
            'subtitle',
            ch.subtitle
          ),
          shortTag: resolveCmsField(
            lang,
            bundle,
            'gsl',
            `outbound-${ch.index}`,
            'shortTag',
            ch.shortTag
          ),
          photoCaption: resolveCmsField(
            lang,
            bundle,
            'gsl',
            `outbound-${ch.index}`,
            'photoCaption',
            ch.photoCaption
          ),
          summary: resolveCmsField(
            lang,
            bundle,
            'gsl',
            `outbound-${ch.index}`,
            'summary',
            ch.summary
          ),
        })),
        selectionCommittee: gsl.selectionCommittee.map((cm) => ({
          ...cm,
          committeeRole: resolveCmsField(
            lang,
            bundle,
            'gsl',
            cm.id,
            'committeeRole',
            cm.committeeRole
          ),
          focusNote: resolveCmsField(lang, bundle, 'gsl', cm.id, 'focusNote', cm.focusNote),
        })),
      },

      faithBasedPartner: {
        ...fb,
        heroSlides: fb.heroSlides.map((s) => ({
          ...s,
          title: resolveCmsField(lang, bundle, 'faithPartner', s.id, 'title', s.title),
          description: resolveCmsField(
            lang,
            bundle,
            'faithPartner',
            s.id,
            'description',
            s.description
          ),
          primaryCtaLabel: resolveCmsField(
            lang,
            bundle,
            'faithPartner',
            s.id,
            'primaryCtaLabel',
            s.primaryCtaLabel
          ),
          secondaryCtaLabel: resolveCmsField(
            lang,
            bundle,
            'faithPartner',
            s.id,
            'secondaryCtaLabel',
            s.secondaryCtaLabel
          ),
        })),
        whyPillars: fb.whyPillars.map((p) => ({
          ...p,
          title: resolveCmsField(lang, bundle, 'faithPartner', `why-${p.index}`, 'title', p.title),
          shortTitle: resolveCmsField(
            lang,
            bundle,
            'faithPartner',
            `why-${p.index}`,
            'shortTitle',
            p.shortTitle
          ),
          description: resolveCmsField(
            lang,
            bundle,
            'faithPartner',
            `why-${p.index}`,
            'description',
            p.description
          ),
          photoCaption: resolveCmsField(
            lang,
            bundle,
            'faithPartner',
            `why-${p.index}`,
            'photoCaption',
            p.photoCaption
          ),
        })),
        collaborationPillars: fb.collaborationPillars.map((p) => ({
          ...p,
          title: resolveCmsField(lang, bundle, 'faithPartner', `collab-${p.index}`, 'title', p.title),
          subtitle: resolveCmsField(
            lang,
            bundle,
            'faithPartner',
            `collab-${p.index}`,
            'subtitle',
            p.subtitle
          ),
          shortTag: resolveCmsField(
            lang,
            bundle,
            'faithPartner',
            `collab-${p.index}`,
            'shortTag',
            p.shortTag
          ),
          description: resolveCmsField(
            lang,
            bundle,
            'faithPartner',
            `collab-${p.index}`,
            'description',
            p.description
          ),
          photoCaption: resolveCmsField(
            lang,
            bundle,
            'faithPartner',
            `collab-${p.index}`,
            'photoCaption',
            p.photoCaption
          ),
        })),
        communityActions: fb.communityActions.map((a) => ({
          ...a,
          title: resolveCmsField(lang, bundle, 'faithPartner', a.id, 'title', a.title),
          description: resolveCmsField(
            lang,
            bundle,
            'faithPartner',
            a.id,
            'description',
            a.description
          ),
          ctaLine1: resolveCmsField(lang, bundle, 'faithPartner', a.id, 'ctaLine1', a.ctaLine1),
          ctaLine2: resolveCmsField(lang, bundle, 'faithPartner', a.id, 'ctaLine2', a.ctaLine2),
          photoCaption: resolveCmsField(
            lang,
            bundle,
            'faithPartner',
            a.id,
            'photoCaption',
            a.photoCaption
          ),
        })),
        highlightStories: fb.highlightStories.map((st) => ({
          ...st,
          category: resolveCmsField(lang, bundle, 'faithPartner', st.id, 'category', st.category),
          title: resolveCmsField(lang, bundle, 'faithPartner', st.id, 'title', st.title),
          excerpt: resolveCmsField(lang, bundle, 'faithPartner', st.id, 'excerpt', st.excerpt),
          ctaLabel: resolveCmsField(lang, bundle, 'faithPartner', st.id, 'ctaLabel', st.ctaLabel),
          quote: {
            ...st.quote,
            text: resolveCmsField(lang, bundle, 'faithPartner', st.id, 'quoteText', st.quote.text),
            role: resolveCmsField(lang, bundle, 'faithPartner', st.id, 'quoteRole', st.quote.role),
          },
          narrative: resolveCmsList(lang, bundle, 'faithPartner', st.id, 'narrative', st.narrative),
          keyInsights: resolveCmsList(
            lang,
            bundle,
            'faithPartner',
            st.id,
            'keyInsights',
            st.keyInsights
          ),
        })),
      },
    },
  };
}
