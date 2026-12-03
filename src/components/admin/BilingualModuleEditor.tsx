import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Globe,
  Languages,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  BILINGUAL_SECTIONS_META,
  DEFAULT_CMS_TRANSLATIONS,
  DEFAULT_UI_TRANSLATIONS,
} from '../../data/bilingualDefaults';
import {
  BilingualContentBundle,
  BilingualSectionKey,
  SupportedLanguage,
} from '../../types/i18n';

interface BilingualModuleEditorProps {
  initialSection?: BilingualSectionKey;
  editingLang: SupportedLanguage;
  onChangeEditingLang: (lang: SupportedLanguage) => void;
}

interface EditableFieldSpec {
  id: string;
  sectionKey: string; // 'navigation' | 'header' | 'hero' | ... or 'ui'
  recordId: string;
  field: string;
  label: string;
  baseValue: string;
  multiline?: boolean;
  isList?: boolean;
  isUiKey?: boolean;
}

interface EditableRecordGroup {
  id: string;
  title: string;
  subtitle?: string;
  fields: EditableFieldSpec[];
}

function cloneBundle(bundle: BilingualContentBundle): BilingualContentBundle {
  return {
    defaultLanguage: bundle.defaultLanguage === 'id' ? 'id' : 'en',
    updatedAt: bundle.updatedAt || new Date().toISOString(),
    ui: {
      en: { ...(bundle.ui?.en || {}) },
      id: { ...(bundle.ui?.id || {}) },
    },
    cms: {
      en: Object.fromEntries(
        Object.entries(bundle.cms?.en || {}).map(([sec, recs]) => [
          sec,
          Object.fromEntries(
            Object.entries(recs || {}).map(([recId, fields]) => [recId, { ...(fields || {}) }])
          ),
        ])
      ),
      id: Object.fromEntries(
        Object.entries(bundle.cms?.id || {}).map(([sec, recs]) => [
          sec,
          Object.fromEntries(
            Object.entries(recs || {}).map(([recId, fields]) => [recId, { ...(fields || {}) }])
          ),
        ])
      ),
    },
  };
}

function formatUiGroupTitle(prefix: string): string {
  const labels: Record<string, string> = {
    lang: 'Language Switcher',
    header: 'Header & Mobile Menu',
    common: 'Common Buttons & Navigation',
    hero: 'Homepage Hero Controls',
    pillars: 'Thematic Pillars Strip',
    stories: 'Stories & Dispatches',
    voices: 'Community Voices',
    volunteers: 'International Volunteers',
    impact: 'Impact & Projects',
    vision: 'Vision & Mission',
    partners: 'Partners & Grant Marquee',
    team: 'Our Team Page',
    policy: 'Our Policy Page',
    gsl: 'Global Service Learning',
    faith: 'Faith-Based Partner',
    drawer: 'Editorial Drawers (About, Contact, Give Peace a Chance)',
    footer: 'Footer & Safeguarding Modal',
    form: 'Forms, Validation & Notifications',
  };
  return labels[prefix] || prefix.charAt(0).toUpperCase() + prefix.slice(1);
}

function humanizeUiKey(key: string): string {
  const parts = key.split('.');
  const tail = parts.slice(1).join(' ');
  return tail
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export const BilingualModuleEditor: React.FC<BilingualModuleEditorProps> = ({
  initialSection = 'navigation',
  editingLang,
  onChangeEditingLang,
}) => {
  const {
    navigationMenus,
    content,
    heroSections,
    impactThematic,
    featuredStoriesBundle,
    communityVoicesBundle,
    volunteersBundle,
    impactProjectsBundle,
    ourTeamBundle,
    footerBundle,
    siteContent,
  } = useCms();

  const {
    language: livePreviewLang,
    setLanguage: setLivePreviewLang,
    bilingualBundle,
    isSavingI18n,
    saveBilingualBundle,
    resetBilingualBundle,
  } = useLanguage();

  const [selectedSection, setSelectedSection] = useState<BilingualSectionKey>(
    initialSection === 'header' ? 'navigation' : initialSection
  );
  const [draft, setDraft] = useState<BilingualContentBundle>(() => cloneBundle(bilingualBundle));
  const [searchQuery, setSearchQuery] = useState('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  useEffect(() => {
    setSelectedSection(initialSection === 'header' ? 'navigation' : initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (!hasUnsavedChanges) {
      setDraft(cloneBundle(bilingualBundle));
    }
  }, [bilingualBundle, hasUnsavedChanges]);

  // Build exact record groups matching src/utils/localizeCms.ts keys
  const recordGroups = useMemo<EditableRecordGroup[]>(() => {
    const groups: EditableRecordGroup[] = [];

    if (selectedSection === 'navigation' || selectedSection === 'header') {
      groups.push({
        id: 'header-cta',
        title: 'Header Action Button',
        subtitle: 'Primary gold CTA button displayed in the top navigation bar',
        fields: [
          {
            id: 'header-global-partnerButtonText',
            sectionKey: 'header',
            recordId: 'global',
            field: 'partnerButtonText',
            label: 'Header CTA Button Label',
            baseValue: content.headerConfig?.partnerButtonText || 'Give Peace a Chance',
          },
        ],
      });

      groups.push({
        id: 'navigation-items',
        title: 'Navigation Menu Items',
        subtitle: 'Top-level menus and dropdown items in header & mobile drawer',
        fields: navigationMenus.map((menu) => ({
          id: `nav-${menu.id}`,
          sectionKey: 'navigation',
          recordId: menu.id,
          field: 'title',
          label: `${menu.parent_id ? 'Submenu' : 'Main Menu'} (${menu.custom_url || menu.page_id || menu.id})`,
          baseValue: menu.title,
        })),
      });
      return groups;
    }

    if (selectedSection === 'hero') {
      heroSections.forEach((slide, idx) => {
        const fields: EditableFieldSpec[] = [
          {
            id: `hero-${slide.id}-title`,
            sectionKey: 'hero',
            recordId: slide.id,
            field: 'title',
            label: 'Slide Headline',
            baseValue: slide.title,
          },
          {
            id: `hero-${slide.id}-description`,
            sectionKey: 'hero',
            recordId: slide.id,
            field: 'description',
            label: 'Slide Description',
            baseValue: slide.description,
            multiline: true,
          },
        ];
        (slide.cta_buttons || []).forEach((cta, ctaIdx) => {
          fields.push({
            id: `hero-${slide.id}-cta_${ctaIdx}`,
            sectionKey: 'hero',
            recordId: slide.id,
            field: `cta_${ctaIdx}`,
            label: `CTA Button #${ctaIdx + 1}`,
            baseValue: cta.button_text,
          });
        });
        groups.push({
          id: `hero-${slide.id}`,
          title: `Hero Slide ${idx + 1}: ${slide.title}`,
          subtitle: `Record ID: ${slide.id}`,
          fields,
        });
      });
      return groups;
    }

    if (selectedSection === 'thematic') {
      groups.push({
        id: 'thematic-section',
        title: 'Thematic Section Header',
        fields: [
          {
            id: 'thematic-section-title',
            sectionKey: 'thematic',
            recordId: 'section',
            field: 'section_title',
            label: 'Section Title',
            baseValue: impactThematic.section.section_title,
          },
          {
            id: 'thematic-section-subtitle',
            sectionKey: 'thematic',
            recordId: 'section',
            field: 'section_subtitle',
            label: 'Section Subtitle',
            baseValue: impactThematic.section.section_subtitle,
            multiline: true,
          },
        ],
      });
      impactThematic.thematic_areas.forEach((area) => {
        groups.push({
          id: `thematic-${area.id}`,
          title: `Thematic Pillar: ${area.title}`,
          subtitle: `Record ID: ${area.id}`,
          fields: [
            {
              id: `thematic-${area.id}-label`,
              sectionKey: 'thematic',
              recordId: area.id,
              field: 'label',
              label: 'Eyebrow Label',
              baseValue: area.label,
            },
            {
              id: `thematic-${area.id}-title`,
              sectionKey: 'thematic',
              recordId: area.id,
              field: 'title',
              label: 'Pillar Title',
              baseValue: area.title,
            },
            {
              id: `thematic-${area.id}-description`,
              sectionKey: 'thematic',
              recordId: area.id,
              field: 'description',
              label: 'Description',
              baseValue: area.description,
              multiline: true,
            },
          ],
        });
      });
      return groups;
    }

    if (selectedSection === 'stories') {
      const s = featuredStoriesBundle.section;
      groups.push({
        id: 'stories-section',
        title: 'Featured Stories Section Header',
        fields: [
          {
            id: 'stories-sec-label',
            sectionKey: 'stories',
            recordId: 'section',
            field: 'section_label',
            label: 'Section Eyebrow',
            baseValue: s.section_label,
          },
          {
            id: 'stories-sec-title',
            sectionKey: 'stories',
            recordId: 'section',
            field: 'section_title',
            label: 'Section Title',
            baseValue: s.section_title,
          },
          {
            id: 'stories-sec-desc',
            sectionKey: 'stories',
            recordId: 'section',
            field: 'section_description',
            label: 'Section Description',
            baseValue: s.section_description,
            multiline: true,
          },
          {
            id: 'stories-sec-cta',
            sectionKey: 'stories',
            recordId: 'section',
            field: 'cta_text',
            label: 'Directory CTA Button',
            baseValue: s.cta_text,
          },
        ],
      });
      featuredStoriesBundle.stories.forEach((story) => {
        groups.push({
          id: `story-${story.id}`,
          title: `Story: ${story.title}`,
          subtitle: `${story.category} • ${story.location}`,
          fields: [
            {
              id: `story-${story.id}-title`,
              sectionKey: 'stories',
              recordId: story.id,
              field: 'title',
              label: 'Story Title',
              baseValue: story.title,
            },
            {
              id: `story-${story.id}-category`,
              sectionKey: 'stories',
              recordId: story.id,
              field: 'category',
              label: 'Category',
              baseValue: story.category,
            },
            {
              id: `story-${story.id}-theme`,
              sectionKey: 'stories',
              recordId: story.id,
              field: 'theme',
              label: 'Thematic Tag',
              baseValue: story.theme,
            },
            {
              id: `story-${story.id}-location`,
              sectionKey: 'stories',
              recordId: story.id,
              field: 'location',
              label: 'Location',
              baseValue: story.location,
            },
            {
              id: `story-${story.id}-date`,
              sectionKey: 'stories',
              recordId: story.id,
              field: 'formatted_date',
              label: 'Display Date',
              baseValue: story.formatted_date,
            },
            {
              id: `story-${story.id}-type`,
              sectionKey: 'stories',
              recordId: story.id,
              field: 'story_type',
              label: 'Story Type Badge',
              baseValue: story.story_type,
            },
            {
              id: `story-${story.id}-summary`,
              sectionKey: 'stories',
              recordId: story.id,
              field: 'short_summary',
              label: 'Short Summary',
              baseValue: story.short_summary,
              multiline: true,
            },
            {
              id: `story-${story.id}-content`,
              sectionKey: 'stories',
              recordId: story.id,
              field: 'full_content',
              label: 'Full Story Body',
              baseValue: story.full_content,
              multiline: true,
            },
          ],
        });
      });
      return groups;
    }

    if (selectedSection === 'voices') {
      const s = communityVoicesBundle.section;
      groups.push({
        id: 'voices-section',
        title: 'Community Voices Section Header',
        fields: [
          {
            id: 'voices-sec-label',
            sectionKey: 'voices',
            recordId: 'section',
            field: 'section_label',
            label: 'Section Eyebrow',
            baseValue: s.section_label,
          },
          {
            id: 'voices-sec-title',
            sectionKey: 'voices',
            recordId: 'section',
            field: 'section_title',
            label: 'Section Title',
            baseValue: s.section_title,
          },
          {
            id: 'voices-sec-desc',
            sectionKey: 'voices',
            recordId: 'section',
            field: 'section_description',
            label: 'Section Description',
            baseValue: s.section_description,
            multiline: true,
          },
        ],
      });
      communityVoicesBundle.voices.forEach((voice) => {
        groups.push({
          id: `voice-${voice.id}`,
          title: `Community Testimony: ${voice.display_name || voice.person_name}`,
          subtitle: voice.location,
          fields: [
            {
              id: `voice-${voice.id}-quote`,
              sectionKey: 'voices',
              recordId: voice.id,
              field: 'quote',
              label: 'Quote',
              baseValue: voice.quote,
              multiline: true,
            },
            {
              id: `voice-${voice.id}-role`,
              sectionKey: 'voices',
              recordId: voice.id,
              field: 'role_description',
              label: 'Role Description',
              baseValue: voice.role_description,
            },
            {
              id: `voice-${voice.id}-project`,
              sectionKey: 'voices',
              recordId: voice.id,
              field: 'project_name',
              label: 'Project Name',
              baseValue: voice.project_name,
            },
            {
              id: `voice-${voice.id}-location`,
              sectionKey: 'voices',
              recordId: voice.id,
              field: 'location',
              label: 'Location',
              baseValue: voice.location,
            },
          ],
        });
      });
      return groups;
    }

    if (selectedSection === 'volunteers') {
      const s = volunteersBundle.settings;
      groups.push({
        id: 'volunteers-settings',
        title: 'Volunteers Section Settings',
        fields: [
          {
            id: 'vol-set-eyebrow',
            sectionKey: 'volunteers',
            recordId: 'settings',
            field: 'section_eyebrow',
            label: 'Section Eyebrow',
            baseValue: s.section_eyebrow,
          },
          {
            id: 'vol-set-title',
            sectionKey: 'volunteers',
            recordId: 'settings',
            field: 'section_title',
            label: 'Section Title',
            baseValue: s.section_title,
          },
          {
            id: 'vol-set-desc',
            sectionKey: 'volunteers',
            recordId: 'settings',
            field: 'section_description',
            label: 'Section Description',
            baseValue: s.section_description,
            multiline: true,
          },
          {
            id: 'vol-set-cta1',
            sectionKey: 'volunteers',
            recordId: 'settings',
            field: 'cta_primary_text',
            label: 'Primary CTA Text',
            baseValue: s.cta_primary_text,
          },
          {
            id: 'vol-set-cta2',
            sectionKey: 'volunteers',
            recordId: 'settings',
            field: 'cta_secondary_text',
            label: 'Secondary CTA Text',
            baseValue: s.cta_secondary_text,
          },
        ],
      });
      if (volunteersBundle.stats.length > 0) {
        groups.push({
          id: 'volunteers-stats',
          title: 'Volunteer Impact Statistics',
          fields: volunteersBundle.stats.flatMap((stat) => [
            {
              id: `vol-stat-${stat.id}-suffix`,
              sectionKey: 'volunteers',
              recordId: stat.id,
              field: 'suffix',
              label: `${stat.label} — Suffix`,
              baseValue: stat.suffix,
            },
            {
              id: `vol-stat-${stat.id}-label`,
              sectionKey: 'volunteers',
              recordId: stat.id,
              field: 'label',
              label: `${stat.label} — Label`,
              baseValue: stat.label,
            },
          ]),
        });
      }
      volunteersBundle.volunteers.forEach((v) => {
        groups.push({
          id: `vol-${v.id}`,
          title: `Volunteer: ${v.name}`,
          subtitle: `${v.country} • ${v.placement_location}`,
          fields: [
            {
              id: `vol-${v.id}-country`,
              sectionKey: 'volunteers',
              recordId: v.id,
              field: 'country',
              label: 'Country of Origin',
              baseValue: v.country,
            },
            {
              id: `vol-${v.id}-role`,
              sectionKey: 'volunteers',
              recordId: v.id,
              field: 'role',
              label: 'Role',
              baseValue: v.role,
            },
            {
              id: `vol-${v.id}-placement`,
              sectionKey: 'volunteers',
              recordId: v.id,
              field: 'placement_location',
              label: 'Placement Location',
              baseValue: v.placement_location,
            },
            {
              id: `vol-${v.id}-quote`,
              sectionKey: 'volunteers',
              recordId: v.id,
              field: 'quote',
              label: 'Pull Quote',
              baseValue: v.quote,
              multiline: true,
            },
            {
              id: `vol-${v.id}-story-title`,
              sectionKey: 'volunteers',
              recordId: v.id,
              field: 'story_title',
              label: 'Story Title',
              baseValue: v.story_title,
            },
            {
              id: `vol-${v.id}-story-summary`,
              sectionKey: 'volunteers',
              recordId: v.id,
              field: 'story_summary',
              label: 'Story Summary',
              baseValue: v.story_summary,
              multiline: true,
            },
            {
              id: `vol-${v.id}-full-story`,
              sectionKey: 'volunteers',
              recordId: v.id,
              field: 'full_story',
              label: 'Full Story Body',
              baseValue: v.full_story,
              multiline: true,
            },
            {
              id: `vol-${v.id}-link-text`,
              sectionKey: 'volunteers',
              recordId: v.id,
              field: 'story_link_text',
              label: 'Read More Link Label',
              baseValue: v.story_link_text,
            },
          ],
        });
      });
      return groups;
    }

    if (selectedSection === 'impact') {
      const s = impactProjectsBundle.section;
      groups.push({
        id: 'impact-section',
        title: 'Our Work in Action Section',
        fields: [
          {
            id: 'impact-sec-label',
            sectionKey: 'impact',
            recordId: 'section',
            field: 'section_label',
            label: 'Section Eyebrow',
            baseValue: s.section_label,
          },
          {
            id: 'impact-sec-title',
            sectionKey: 'impact',
            recordId: 'section',
            field: 'title',
            label: 'Section Title',
            baseValue: s.title,
          },
          {
            id: 'impact-sec-desc',
            sectionKey: 'impact',
            recordId: 'section',
            field: 'description',
            label: 'Section Description',
            baseValue: s.description,
            multiline: true,
          },
          {
            id: 'impact-sec-cta',
            sectionKey: 'impact',
            recordId: 'section',
            field: 'cta_text',
            label: 'CTA Button Label',
            baseValue: s.cta_text,
          },
        ],
      });
      impactProjectsBundle.strategic_pillars.forEach((pillar) => {
        groups.push({
          id: `impact-pillar-${pillar.id}`,
          title: `Strategic Pillar: ${pillar.title}`,
          fields: [
            {
              id: `impact-${pillar.id}-title`,
              sectionKey: 'impact',
              recordId: pillar.id,
              field: 'title',
              label: 'Pillar Title',
              baseValue: pillar.title,
            },
            {
              id: `impact-${pillar.id}-desc`,
              sectionKey: 'impact',
              recordId: pillar.id,
              field: 'description',
              label: 'Pillar Description',
              baseValue: pillar.description,
              multiline: true,
            },
          ],
        });
      });
      return groups;
    }

    if (selectedSection === 'institutional') {
      const inst = siteContent.institutionalWork;
      groups.push({
        id: 'inst-vision',
        title: 'Vision Statement',
        fields: [
          {
            id: 'inst-vision-statement',
            sectionKey: 'institutional',
            recordId: 'vision',
            field: 'visionStatement',
            label: 'Organizational Vision',
            baseValue: inst.visionStatement,
            multiline: true,
          },
        ],
      });
      inst.missionStatements.forEach((m) => {
        groups.push({
          id: `inst-mission-${m.number}`,
          title: `Mission Pillar ${m.number}: ${m.title}`,
          fields: [
            {
              id: `inst-mission-${m.number}-title`,
              sectionKey: 'institutional',
              recordId: `mission-${m.number}`,
              field: 'title',
              label: 'Mission Title',
              baseValue: m.title,
            },
            {
              id: `inst-mission-${m.number}-desc`,
              sectionKey: 'institutional',
              recordId: `mission-${m.number}`,
              field: 'description',
              label: 'Mission Description',
              baseValue: m.description,
              multiline: true,
            },
          ],
        });
      });
      inst.whatWeDoItems.forEach((w) => {
        groups.push({
          id: `inst-wwd-${w.number}`,
          title: `What We Do #${w.number}: ${w.title}`,
          fields: [
            {
              id: `inst-wwd-${w.number}-title`,
              sectionKey: 'institutional',
              recordId: `wwd-${w.number}`,
              field: 'title',
              label: 'Item Title',
              baseValue: w.title,
            },
            {
              id: `inst-wwd-${w.number}-desc`,
              sectionKey: 'institutional',
              recordId: `wwd-${w.number}`,
              field: 'description',
              label: 'Item Description',
              baseValue: w.description,
              multiline: true,
            },
          ],
        });
      });
      inst.publications.forEach((pub) => {
        groups.push({
          id: `inst-pub-${pub.id}`,
          title: `Publication: ${pub.documentTitle}`,
          subtitle: pub.projectName,
          fields: [
            {
              id: `inst-pub-${pub.id}-project`,
              sectionKey: 'institutional',
              recordId: pub.id,
              field: 'projectName',
              label: 'Project Name',
              baseValue: pub.projectName,
            },
            {
              id: `inst-pub-${pub.id}-docTitle`,
              sectionKey: 'institutional',
              recordId: pub.id,
              field: 'documentTitle',
              label: 'Document Title',
              baseValue: pub.documentTitle,
            },
            {
              id: `inst-pub-${pub.id}-type`,
              sectionKey: 'institutional',
              recordId: pub.id,
              field: 'reportTypeLabel',
              label: 'Report Type Label',
              baseValue: pub.reportTypeLabel,
            },
            {
              id: `inst-pub-${pub.id}-abstract`,
              sectionKey: 'institutional',
              recordId: pub.id,
              field: 'abstract',
              label: 'Abstract',
              baseValue: pub.abstract,
              multiline: true,
            },
            {
              id: `inst-pub-${pub.id}-exec`,
              sectionKey: 'institutional',
              recordId: pub.id,
              field: 'executiveSummary',
              label: 'Executive Summary',
              baseValue: pub.executiveSummary,
              multiline: true,
            },
            {
              id: `inst-pub-${pub.id}-findings`,
              sectionKey: 'institutional',
              recordId: pub.id,
              field: 'keyFindings',
              label: 'Key Findings (One per line)',
              baseValue: pub.keyFindings.join('\n'),
              multiline: true,
              isList: true,
            },
            {
              id: `inst-pub-${pub.id}-method`,
              sectionKey: 'institutional',
              recordId: pub.id,
              field: 'methodology',
              label: 'Methodology',
              baseValue: pub.methodology,
              multiline: true,
            },
          ],
        });
      });
      return groups;
    }

    if (selectedSection === 'team') {
      const s = ourTeamBundle.settings;
      groups.push({
        id: 'team-settings',
        title: 'Our Team Page Headings & CTA',
        fields: [
          { id: 'team-s-he', sectionKey: 'team', recordId: 'settings', field: 'hero_eyebrow', label: 'Hero Eyebrow', baseValue: s.hero_eyebrow },
          { id: 'team-s-ht', sectionKey: 'team', recordId: 'settings', field: 'hero_title', label: 'Hero Title', baseValue: s.hero_title },
          { id: 'team-s-hd', sectionKey: 'team', recordId: 'settings', field: 'hero_description', label: 'Hero Description', baseValue: s.hero_description, multiline: true },
          { id: 'team-s-ll', sectionKey: 'team', recordId: 'settings', field: 'leadership_label', label: 'Leadership Eyebrow', baseValue: s.leadership_label },
          { id: 'team-s-lh', sectionKey: 'team', recordId: 'settings', field: 'leadership_heading', label: 'Leadership Heading', baseValue: s.leadership_heading },
          { id: 'team-s-ld', sectionKey: 'team', recordId: 'settings', field: 'leadership_description', label: 'Leadership Description', baseValue: s.leadership_description, multiline: true },
          { id: 'team-s-cl', sectionKey: 'team', recordId: 'settings', field: 'core_staff_label', label: 'Core Staff Eyebrow', baseValue: s.core_staff_label },
          { id: 'team-s-ch', sectionKey: 'team', recordId: 'settings', field: 'core_staff_heading', label: 'Core Staff Heading', baseValue: s.core_staff_heading },
          { id: 'team-s-cd', sectionKey: 'team', recordId: 'settings', field: 'core_staff_description', label: 'Core Staff Description', baseValue: s.core_staff_description, multiline: true },
          { id: 'team-s-bl', sectionKey: 'team', recordId: 'settings', field: 'board_label', label: 'Board Eyebrow', baseValue: s.board_label },
          { id: 'team-s-bh', sectionKey: 'team', recordId: 'settings', field: 'board_heading', label: 'Board Heading', baseValue: s.board_heading },
          { id: 'team-s-bd', sectionKey: 'team', recordId: 'settings', field: 'board_description', label: 'Board Description', baseValue: s.board_description, multiline: true },
          { id: 'team-s-ce', sectionKey: 'team', recordId: 'settings', field: 'cta_eyebrow', label: 'Bottom CTA Eyebrow', baseValue: s.cta_eyebrow },
          { id: 'team-s-ct', sectionKey: 'team', recordId: 'settings', field: 'cta_title', label: 'Bottom CTA Title', baseValue: s.cta_title },
          { id: 'team-s-cdesc', sectionKey: 'team', recordId: 'settings', field: 'cta_description', label: 'Bottom CTA Description', baseValue: s.cta_description, multiline: true },
          { id: 'team-s-cp', sectionKey: 'team', recordId: 'settings', field: 'cta_primary_text', label: 'Primary CTA Button', baseValue: s.cta_primary_text },
          { id: 'team-s-cs', sectionKey: 'team', recordId: 'settings', field: 'cta_secondary_text', label: 'Secondary CTA Button', baseValue: s.cta_secondary_text },
        ],
      });
      ourTeamBundle.members.forEach((m) => {
        groups.push({
          id: `team-member-${m.id}`,
          title: `Team Member: ${m.name}`,
          subtitle: m.role,
          fields: [
            { id: `team-${m.id}-role`, sectionKey: 'team', recordId: m.id, field: 'role', label: 'Role / Position', baseValue: m.role },
            { id: `team-${m.id}-focus`, sectionKey: 'team', recordId: m.id, field: 'focus_area', label: 'Focus Area', baseValue: m.focus_area },
            { id: `team-${m.id}-bio`, sectionKey: 'team', recordId: m.id, field: 'bio', label: 'Biography', baseValue: m.bio, multiline: true },
            { id: `team-${m.id}-quote`, sectionKey: 'team', recordId: m.id, field: 'quote', label: 'Personal Quote', baseValue: m.quote, multiline: true },
          ],
        });
      });
      return groups;
    }

    if (selectedSection === 'policies') {
      const s = siteContent.policies.settings;
      groups.push({
        id: 'policies-settings',
        title: 'Our Policy Page Headings',
        fields: [
          { id: 'pol-s-he', sectionKey: 'policies', recordId: 'settings', field: 'hero_eyebrow', label: 'Hero Eyebrow', baseValue: s.hero_eyebrow },
          { id: 'pol-s-ht', sectionKey: 'policies', recordId: 'settings', field: 'hero_title', label: 'Hero Title', baseValue: s.hero_title },
          { id: 'pol-s-hd', sectionKey: 'policies', recordId: 'settings', field: 'hero_description', label: 'Hero Description', baseValue: s.hero_description, multiline: true },
          { id: 'pol-s-le', sectionKey: 'policies', recordId: 'settings', field: 'library_eyebrow', label: 'Library Eyebrow', baseValue: s.library_eyebrow },
          { id: 'pol-s-lt', sectionKey: 'policies', recordId: 'settings', field: 'library_title', label: 'Library Title', baseValue: s.library_title },
          { id: 'pol-s-ld', sectionKey: 'policies', recordId: 'settings', field: 'library_description', label: 'Library Description', baseValue: s.library_description, multiline: true },
          { id: 'pol-s-rn', sectionKey: 'policies', recordId: 'settings', field: 'request_recipient_note', label: 'Request Recipient Note', baseValue: s.request_recipient_note, multiline: true },
        ],
      });
      if (siteContent.policies.stats.length > 0) {
        groups.push({
          id: 'policies-stats',
          title: 'Governance Metrics Strip',
          fields: siteContent.policies.stats.flatMap((st) => [
            { id: `pol-st-${st.id}-val`, sectionKey: 'policies', recordId: st.id, field: 'value', label: `${st.label} — Value`, baseValue: st.value },
            { id: `pol-st-${st.id}-lbl`, sectionKey: 'policies', recordId: st.id, field: 'label', label: `${st.label} — Label`, baseValue: st.label },
            { id: `pol-st-${st.id}-sub`, sectionKey: 'policies', recordId: st.id, field: 'sublabel', label: `${st.label} — Sublabel`, baseValue: st.sublabel },
          ]),
        });
      }
      siteContent.policies.policies.forEach((pol) => {
        groups.push({
          id: `pol-${pol.id}`,
          title: `Policy: ${pol.title}`,
          subtitle: pol.code,
          fields: [
            { id: `pol-${pol.id}-type`, sectionKey: 'policies', recordId: pol.id, field: 'policyTypeLabel', label: 'Policy Category Label', baseValue: pol.policyTypeLabel },
            { id: `pol-${pol.id}-title`, sectionKey: 'policies', recordId: pol.id, field: 'title', label: 'Policy Title', baseValue: pol.title },
            { id: `pol-${pol.id}-doc`, sectionKey: 'policies', recordId: pol.id, field: 'documentTitle', label: 'Official Document Title', baseValue: pol.documentTitle },
            { id: `pol-${pol.id}-abs`, sectionKey: 'policies', recordId: pol.id, field: 'abstract', label: 'Abstract', baseValue: pol.abstract, multiline: true },
            { id: `pol-${pol.id}-purp`, sectionKey: 'policies', recordId: pol.id, field: 'purposeSummary', label: 'Purpose Summary', baseValue: pol.purposeSummary, multiline: true },
            { id: `pol-${pol.id}-comm`, sectionKey: 'policies', recordId: pol.id, field: 'coreCommitments', label: 'Core Commitments (One per line)', baseValue: pol.coreCommitments.join('\n'), multiline: true, isList: true },
            { id: `pol-${pol.id}-app`, sectionKey: 'policies', recordId: pol.id, field: 'applicability', label: 'Applicability', baseValue: pol.applicability },
            { id: `pol-${pol.id}-rev`, sectionKey: 'policies', recordId: pol.id, field: 'reviewCycle', label: 'Review Cycle', baseValue: pol.reviewCycle },
          ],
        });
      });
      return groups;
    }

    if (selectedSection === 'partners') {
      const s = siteContent.partners.settings;
      groups.push({
        id: 'partners-settings',
        title: 'Partners Directory Headings & Grant Marquee',
        fields: [
          { id: 'part-s-he', sectionKey: 'partners', recordId: 'settings', field: 'hero_eyebrow', label: 'Hero Eyebrow', baseValue: s.hero_eyebrow },
          { id: 'part-s-ht', sectionKey: 'partners', recordId: 'settings', field: 'hero_title', label: 'Hero Title', baseValue: s.hero_title },
          { id: 'part-s-hd', sectionKey: 'partners', recordId: 'settings', field: 'hero_description', label: 'Hero Description', baseValue: s.hero_description, multiline: true },
          { id: 'part-s-me', sectionKey: 'partners', recordId: 'settings', field: 'marquee_eyebrow', label: 'Marquee Eyebrow', baseValue: s.marquee_eyebrow },
          { id: 'part-s-mt', sectionKey: 'partners', recordId: 'settings', field: 'marquee_title', label: 'Marquee Title', baseValue: s.marquee_title },
          { id: 'part-s-ms', sectionKey: 'partners', recordId: 'settings', field: 'marquee_subtitle', label: 'Marquee Subtitle', baseValue: s.marquee_subtitle, multiline: true },
          { id: 'part-s-ce', sectionKey: 'partners', recordId: 'settings', field: 'cta_eyebrow', label: 'CTA Eyebrow', baseValue: s.cta_eyebrow },
          { id: 'part-s-ct', sectionKey: 'partners', recordId: 'settings', field: 'cta_title', label: 'CTA Title', baseValue: s.cta_title },
          { id: 'part-s-cd', sectionKey: 'partners', recordId: 'settings', field: 'cta_description', label: 'CTA Description', baseValue: s.cta_description, multiline: true },
          { id: 'part-s-cb', sectionKey: 'partners', recordId: 'settings', field: 'cta_button_label', label: 'CTA Button Label', baseValue: s.cta_button_label },
        ],
      });
      groups.push({
        id: 'partners-categories',
        title: 'Partner Filter Categories',
        fields: siteContent.partners.categories.map((cat) => ({
          id: `part-cat-${cat.id}`,
          sectionKey: 'partners',
          recordId: `cat-${cat.id}`,
          field: 'label',
          label: `Category: ${cat.id}`,
          baseValue: cat.label,
        })),
      });
      siteContent.partners.ngoPartners.forEach((ngo) => {
        groups.push({
          id: `part-ngo-${ngo.id}`,
          title: `NGO Partner: ${ngo.name}`,
          subtitle: ngo.region,
          fields: [
            { id: `part-${ngo.id}-cat`, sectionKey: 'partners', recordId: ngo.id, field: 'categoryLabel', label: 'Category Label', baseValue: ngo.categoryLabel },
            { id: `part-${ngo.id}-reg`, sectionKey: 'partners', recordId: ngo.id, field: 'region', label: 'Region', baseValue: ngo.region },
            { id: `part-${ngo.id}-in`, sectionKey: 'partners', recordId: ngo.id, field: 'partnerIn', label: 'Partner In (Program)', baseValue: ngo.partnerIn },
            { id: `part-${ngo.id}-desc`, sectionKey: 'partners', recordId: ngo.id, field: 'description', label: 'Description', baseValue: ngo.description, multiline: true },
            { id: `part-${ngo.id}-hl`, sectionKey: 'partners', recordId: ngo.id, field: 'highlights', label: 'Key Highlights (One per line)', baseValue: ngo.highlights.join('\n'), multiline: true, isList: true },
          ],
        });
      });
      siteContent.partners.grantPartners.forEach((gr) => {
        groups.push({
          id: `part-grant-${gr.id}`,
          title: `Grant Supporter: ${gr.supporter}`,
          fields: [
            { id: `part-${gr.id}-focus`, sectionKey: 'partners', recordId: gr.id, field: 'programFocus', label: 'Program Focus', baseValue: gr.programFocus },
            { id: `part-${gr.id}-period`, sectionKey: 'partners', recordId: gr.id, field: 'period', label: 'Period', baseValue: gr.period },
          ],
        });
      });
      return groups;
    }

    if (selectedSection === 'gsl') {
      const gsl = siteContent.programs.gsl;
      groups.push({
        id: 'gsl-config',
        title: 'Global Service Learning Configuration',
        fields: [
          { id: 'gsl-cfg-stmt', sectionKey: 'gsl', recordId: 'config', field: 'partnerStatement', label: 'MCC Partnership Statement', baseValue: gsl.config.partnerStatement, multiline: true },
          { id: 'gsl-cfg-role', sectionKey: 'gsl', recordId: 'config', field: 'wijnaRoleLabel', label: 'WIJNA Role Label', baseValue: gsl.config.wijnaRoleLabel },
        ],
      });
      gsl.programs.forEach((prog) => {
        groups.push({
          id: `gsl-prog-${prog.id}`,
          title: `Exchange Program: ${prog.acronym}`,
          fields: [
            { id: `gsl-${prog.id}-fn`, sectionKey: 'gsl', recordId: prog.id, field: 'fullName', label: 'Full Program Name', baseValue: prog.fullName },
            { id: `gsl-${prog.id}-own`, sectionKey: 'gsl', recordId: prog.id, field: 'ownershipLabel', label: 'Ownership Label', baseValue: prog.ownershipLabel },
            { id: `gsl-${prog.id}-desc`, sectionKey: 'gsl', recordId: prog.id, field: 'description', label: 'Description', baseValue: prog.description, multiline: true },
            { id: `gsl-${prog.id}-btn`, sectionKey: 'gsl', recordId: prog.id, field: 'learnMoreLabel', label: 'Learn More Button Label', baseValue: prog.learnMoreLabel },
          ],
        });
      });
      gsl.incomingChapters.forEach((ch) => {
        groups.push({
          id: `gsl-in-${ch.index}`,
          title: `Incoming Chapter ${ch.index}: ${ch.title}`,
          fields: [
            { id: `gsl-in-${ch.index}-t`, sectionKey: 'gsl', recordId: `incoming-${ch.index}`, field: 'title', label: 'Chapter Title', baseValue: ch.title },
            { id: `gsl-in-${ch.index}-st`, sectionKey: 'gsl', recordId: `incoming-${ch.index}`, field: 'subtitle', label: 'Subtitle', baseValue: ch.subtitle },
            { id: `gsl-in-${ch.index}-tag`, sectionKey: 'gsl', recordId: `incoming-${ch.index}`, field: 'shortTag', label: 'Short Tag', baseValue: ch.shortTag },
            { id: `gsl-in-${ch.index}-cap`, sectionKey: 'gsl', recordId: `incoming-${ch.index}`, field: 'photoCaption', label: 'Photo Caption', baseValue: ch.photoCaption },
            { id: `gsl-in-${ch.index}-sum`, sectionKey: 'gsl', recordId: `incoming-${ch.index}`, field: 'summary', label: 'Summary', baseValue: ch.summary, multiline: true },
          ],
        });
      });
      gsl.outboundChapters.forEach((ch) => {
        groups.push({
          id: `gsl-out-${ch.index}`,
          title: `Outbound Chapter ${ch.index}: ${ch.title}`,
          fields: [
            { id: `gsl-out-${ch.index}-t`, sectionKey: 'gsl', recordId: `outbound-${ch.index}`, field: 'title', label: 'Chapter Title', baseValue: ch.title },
            { id: `gsl-out-${ch.index}-st`, sectionKey: 'gsl', recordId: `outbound-${ch.index}`, field: 'subtitle', label: 'Subtitle', baseValue: ch.subtitle },
            { id: `gsl-out-${ch.index}-tag`, sectionKey: 'gsl', recordId: `outbound-${ch.index}`, field: 'shortTag', label: 'Short Tag', baseValue: ch.shortTag },
            { id: `gsl-out-${ch.index}-cap`, sectionKey: 'gsl', recordId: `outbound-${ch.index}`, field: 'photoCaption', label: 'Photo Caption', baseValue: ch.photoCaption },
            { id: `gsl-out-${ch.index}-sum`, sectionKey: 'gsl', recordId: `outbound-${ch.index}`, field: 'summary', label: 'Summary', baseValue: ch.summary, multiline: true },
          ],
        });
      });
      gsl.selectionCommittee.forEach((cm) => {
        groups.push({
          id: `gsl-cm-${cm.id}`,
          title: `Selection Committee: ${cm.name}`,
          fields: [
            { id: `gsl-${cm.id}-role`, sectionKey: 'gsl', recordId: cm.id, field: 'committeeRole', label: 'Committee Role', baseValue: cm.committeeRole },
            { id: `gsl-${cm.id}-note`, sectionKey: 'gsl', recordId: cm.id, field: 'focusNote', label: 'Focus Note', baseValue: cm.focusNote, multiline: true },
          ],
        });
      });
      return groups;
    }

    if (selectedSection === 'faithPartner') {
      const fb = siteContent.programs.faithBasedPartner;
      fb.heroSlides.forEach((s, idx) => {
        groups.push({
          id: `fb-hero-${s.id}`,
          title: `Hero Slide ${idx + 1}: ${s.title}`,
          fields: [
            { id: `fb-${s.id}-t`, sectionKey: 'faithPartner', recordId: s.id, field: 'title', label: 'Headline', baseValue: s.title },
            { id: `fb-${s.id}-d`, sectionKey: 'faithPartner', recordId: s.id, field: 'description', label: 'Description', baseValue: s.description, multiline: true },
            { id: `fb-${s.id}-c1`, sectionKey: 'faithPartner', recordId: s.id, field: 'primaryCtaLabel', label: 'Primary CTA Button', baseValue: s.primaryCtaLabel },
            { id: `fb-${s.id}-c2`, sectionKey: 'faithPartner', recordId: s.id, field: 'secondaryCtaLabel', label: 'Secondary CTA Button', baseValue: s.secondaryCtaLabel },
          ],
        });
      });
      fb.whyPillars.forEach((p) => {
        groups.push({
          id: `fb-why-${p.index}`,
          title: `Why Pillar ${p.index}: ${p.title}`,
          fields: [
            { id: `fb-why-${p.index}-t`, sectionKey: 'faithPartner', recordId: `why-${p.index}`, field: 'title', label: 'Pillar Title', baseValue: p.title },
            { id: `fb-why-${p.index}-st`, sectionKey: 'faithPartner', recordId: `why-${p.index}`, field: 'shortTitle', label: 'Short Title', baseValue: p.shortTitle },
            { id: `fb-why-${p.index}-d`, sectionKey: 'faithPartner', recordId: `why-${p.index}`, field: 'description', label: 'Description', baseValue: p.description, multiline: true },
            { id: `fb-why-${p.index}-c`, sectionKey: 'faithPartner', recordId: `why-${p.index}`, field: 'photoCaption', label: 'Photo Caption', baseValue: p.photoCaption },
          ],
        });
      });
      fb.collaborationPillars.forEach((p) => {
        groups.push({
          id: `fb-collab-${p.index}`,
          title: `Collaboration Mode ${p.index}: ${p.title}`,
          fields: [
            { id: `fb-col-${p.index}-t`, sectionKey: 'faithPartner', recordId: `collab-${p.index}`, field: 'title', label: 'Title', baseValue: p.title },
            { id: `fb-col-${p.index}-sub`, sectionKey: 'faithPartner', recordId: `collab-${p.index}`, field: 'subtitle', label: 'Subtitle', baseValue: p.subtitle },
            { id: `fb-col-${p.index}-tag`, sectionKey: 'faithPartner', recordId: `collab-${p.index}`, field: 'shortTag', label: 'Short Tag', baseValue: p.shortTag },
            { id: `fb-col-${p.index}-d`, sectionKey: 'faithPartner', recordId: `collab-${p.index}`, field: 'description', label: 'Description', baseValue: p.description, multiline: true },
            { id: `fb-col-${p.index}-c`, sectionKey: 'faithPartner', recordId: `collab-${p.index}`, field: 'photoCaption', label: 'Photo Caption', baseValue: p.photoCaption },
          ],
        });
      });
      fb.communityActions.forEach((a) => {
        groups.push({
          id: `fb-act-${a.id}`,
          title: `Community Action: ${a.title}`,
          fields: [
            { id: `fb-${a.id}-t`, sectionKey: 'faithPartner', recordId: a.id, field: 'title', label: 'Title', baseValue: a.title },
            { id: `fb-${a.id}-d`, sectionKey: 'faithPartner', recordId: a.id, field: 'description', label: 'Description', baseValue: a.description, multiline: true },
            { id: `fb-${a.id}-c1`, sectionKey: 'faithPartner', recordId: a.id, field: 'ctaLine1', label: 'CTA Line 1', baseValue: a.ctaLine1 },
            { id: `fb-${a.id}-c2`, sectionKey: 'faithPartner', recordId: a.id, field: 'ctaLine2', label: 'CTA Line 2', baseValue: a.ctaLine2 },
            { id: `fb-${a.id}-cap`, sectionKey: 'faithPartner', recordId: a.id, field: 'photoCaption', label: 'Photo Caption', baseValue: a.photoCaption },
          ],
        });
      });
      fb.highlightStories.forEach((st) => {
        groups.push({
          id: `fb-st-${st.id}`,
          title: `Highlight Story: ${st.title}`,
          fields: [
            { id: `fb-${st.id}-cat`, sectionKey: 'faithPartner', recordId: st.id, field: 'category', label: 'Category', baseValue: st.category },
            { id: `fb-${st.id}-t`, sectionKey: 'faithPartner', recordId: st.id, field: 'title', label: 'Title', baseValue: st.title },
            { id: `fb-${st.id}-ex`, sectionKey: 'faithPartner', recordId: st.id, field: 'excerpt', label: 'Excerpt', baseValue: st.excerpt, multiline: true },
            { id: `fb-${st.id}-cta`, sectionKey: 'faithPartner', recordId: st.id, field: 'ctaLabel', label: 'CTA Label', baseValue: st.ctaLabel },
            { id: `fb-${st.id}-qt`, sectionKey: 'faithPartner', recordId: st.id, field: 'quoteText', label: 'Quote Text', baseValue: st.quote.text, multiline: true },
            { id: `fb-${st.id}-qr`, sectionKey: 'faithPartner', recordId: st.id, field: 'quoteRole', label: 'Quote Attribution Role', baseValue: st.quote.role },
            { id: `fb-${st.id}-nar`, sectionKey: 'faithPartner', recordId: st.id, field: 'narrative', label: 'Narrative Paragraphs (One per line)', baseValue: st.narrative.join('\n'), multiline: true, isList: true },
            { id: `fb-${st.id}-ins`, sectionKey: 'faithPartner', recordId: st.id, field: 'keyInsights', label: 'Key Insights (One per line)', baseValue: st.keyInsights.join('\n'), multiline: true, isList: true },
          ],
        });
      });
      return groups;
    }

    if (selectedSection === 'footer') {
      const s = footerBundle.settings;
      groups.push({
        id: 'footer-settings',
        title: 'Footer Branding, CTA & Legal Notice',
        fields: [
          { id: 'ft-org-desc', sectionKey: 'footer', recordId: 'settings', field: 'organization_description', label: 'Organization Description', baseValue: s.organization_description, multiline: true },
          { id: 'ft-cta', sectionKey: 'footer', recordId: 'settings', field: 'cta_text', label: 'Footer CTA Button', baseValue: s.cta_text },
          { id: 'ft-legal', sectionKey: 'footer', recordId: 'settings', field: 'legal_information', label: 'Legal Information', baseValue: s.legal_information },
          { id: 'ft-admin', sectionKey: 'footer', recordId: 'settings', field: 'admin_link_label', label: 'Admin Portal Link Label', baseValue: s.admin_link_label },
        ],
      });
      groups.push({
        id: 'footer-menus',
        title: 'Footer Explore Links',
        fields: footerBundle.explore_menus.map((m) => ({
          id: `ft-menu-${m.id}`,
          sectionKey: 'footer',
          recordId: m.id,
          field: 'label',
          label: `Link (${m.url || m.page_id || m.section_anchor || m.id})`,
          baseValue: m.label,
        })),
      });
      groups.push({
        id: 'footer-contacts',
        title: 'Footer Contact Entries',
        fields: footerBundle.contacts.map((c) => ({
          id: `ft-contact-${c.id}`,
          sectionKey: 'footer',
          recordId: c.id,
          field: 'title',
          label: `Contact Entry (${c.contact_type})`,
          baseValue: c.title,
        })),
      });
      return groups;
    }

    if (selectedSection === 'ui') {
      const byPrefix: Record<string, EditableFieldSpec[]> = {};
      Object.entries(DEFAULT_UI_TRANSLATIONS.en).forEach(([key, enVal]) => {
        const prefix = key.split('.')[0] || 'general';
        if (!byPrefix[prefix]) byPrefix[prefix] = [];
        byPrefix[prefix].push({
          id: `ui-${key}`,
          sectionKey: 'ui',
          recordId: 'ui',
          field: key,
          label: `${humanizeUiKey(key)} (${key})`,
          baseValue: enVal,
          multiline: enVal.length > 90,
          isUiKey: true,
        });
      });

      Object.entries(byPrefix).forEach(([prefix, fields]) => {
        groups.push({
          id: `ui-group-${prefix}`,
          title: formatUiGroupTitle(prefix),
          subtitle: `${fields.length} interface labels`,
          fields,
        });
      });
      return groups;
    }

    return groups;
  }, [
    selectedSection,
    navigationMenus,
    content.headerConfig,
    heroSections,
    impactThematic,
    featuredStoriesBundle,
    communityVoicesBundle,
    volunteersBundle,
    impactProjectsBundle,
    ourTeamBundle,
    footerBundle,
    siteContent,
  ]);

  const getCustomValue = (spec: EditableFieldSpec): string => {
    if (spec.isUiKey) {
      return draft.ui?.[editingLang]?.[spec.field] ?? '';
    }
    return draft.cms?.[editingLang]?.[spec.sectionKey]?.[spec.recordId]?.[spec.field] ?? '';
  };

  const getBuiltInDefault = (spec: EditableFieldSpec): string => {
    if (spec.isUiKey) {
      return DEFAULT_UI_TRANSLATIONS[editingLang]?.[spec.field] ?? '';
    }
    return (
      DEFAULT_CMS_TRANSLATIONS[editingLang]?.[spec.sectionKey]?.[spec.recordId]?.[spec.field] ?? ''
    );
  };

  const updateFieldValue = (spec: EditableFieldSpec, nextVal: string) => {
    setDraft((prev) => {
      const next = cloneBundle(prev);
      if (spec.isUiKey) {
        if (!nextVal.trim()) {
          delete next.ui[editingLang][spec.field];
        } else {
          next.ui[editingLang][spec.field] = nextVal;
        }
      } else {
        if (!next.cms[editingLang][spec.sectionKey]) {
          next.cms[editingLang][spec.sectionKey] = {};
        }
        if (!next.cms[editingLang][spec.sectionKey][spec.recordId]) {
          next.cms[editingLang][spec.sectionKey][spec.recordId] = {};
        }
        if (!nextVal.trim()) {
          delete next.cms[editingLang][spec.sectionKey][spec.recordId][spec.field];
          if (Object.keys(next.cms[editingLang][spec.sectionKey][spec.recordId]).length === 0) {
            delete next.cms[editingLang][spec.sectionKey][spec.recordId];
          }
          if (Object.keys(next.cms[editingLang][spec.sectionKey]).length === 0) {
            delete next.cms[editingLang][spec.sectionKey];
          }
        } else {
          next.cms[editingLang][spec.sectionKey][spec.recordId][spec.field] = nextVal;
        }
      }
      return next;
    });
    setHasUnsavedChanges(true);
    setFeedback(null);
  };

  const handlePrefillBuiltInForSection = () => {
    let filledCount = 0;
    setDraft((prev) => {
      const next = cloneBundle(prev);
      recordGroups.forEach((group) => {
        group.fields.forEach((spec) => {
          const existing = spec.isUiKey
            ? next.ui[editingLang]?.[spec.field]
            : next.cms[editingLang]?.[spec.sectionKey]?.[spec.recordId]?.[spec.field];
          if (existing && existing.trim()) return;

          const builtIn = getBuiltInDefault(spec);
          if (!builtIn || !builtIn.trim()) return;

          if (spec.isUiKey) {
            next.ui[editingLang][spec.field] = builtIn;
          } else {
            if (!next.cms[editingLang][spec.sectionKey]) {
              next.cms[editingLang][spec.sectionKey] = {};
            }
            if (!next.cms[editingLang][spec.sectionKey][spec.recordId]) {
              next.cms[editingLang][spec.sectionKey][spec.recordId] = {};
            }
            next.cms[editingLang][spec.sectionKey][spec.recordId][spec.field] = builtIn;
          }
          filledCount += 1;
        });
      });
      return next;
    });
    if (filledCount > 0) {
      setHasUnsavedChanges(true);
      setFeedback({
        type: 'info',
        message: `Loaded ${filledCount} built-in ${editingLang === 'id' ? 'Bahasa Indonesia' : 'English'} translation${filledCount === 1 ? '' : 's'} into editable fields. Click "Save Translations" to persist.`,
      });
    } else {
      setFeedback({
        type: 'info',
        message: 'All fields in this section already have custom values or have no additional built-in entries to copy.',
      });
    }
  };

  const handleSave = async () => {
    setFeedback(null);
    const res = await saveBilingualBundle(draft);
    if (res.success && res.data) {
      setDraft(cloneBundle(res.data));
      setHasUnsavedChanges(false);
      setFeedback({
        type: 'success',
        message: 'Bilingual translations saved to the server database and applied live across the website.',
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Could not save bilingual translations. Please verify your admin session.',
      });
    }
  };

  const handleDiscard = () => {
    setDraft(cloneBundle(bilingualBundle));
    setHasUnsavedChanges(false);
    setFeedback({
      type: 'info',
      message: 'Unsaved edits discarded.',
    });
  };

  const handleConfirmReset = async () => {
    setConfirmReset(false);
    setFeedback(null);
    const res = await resetBilingualBundle();
    if (res.success && res.data) {
      setDraft(cloneBundle(res.data));
      setHasUnsavedChanges(false);
      setFeedback({
        type: 'success',
        message: 'All custom translation overrides were reset. Built-in English and Bahasa Indonesia translations remain active.',
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Could not reset translations.',
      });
    }
  };

  // Count custom overrides per section in current draft & active editing language
  const sectionOverrideCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const countCmsSection = (secKey: string): number => {
      const recs = draft.cms?.[editingLang]?.[secKey] || {};
      return Object.values(recs).reduce<number>(
        (sum, fields) =>
          sum +
          Object.values(fields || {}).filter(
            (v) => typeof v === 'string' && v.trim().length > 0
          ).length,
        0
      );
    };
    BILINGUAL_SECTIONS_META.forEach((meta) => {
      if (meta.key === 'ui') {
        counts.ui = Object.values(draft.ui?.[editingLang] || {}).filter(
          (v) => typeof v === 'string' && v.trim().length > 0
        ).length;
      } else if (meta.key === 'navigation') {
        counts.navigation = countCmsSection('navigation') + countCmsSection('header');
      } else {
        counts[meta.key] = countCmsSection(meta.key);
      }
    });
    return counts;
  }, [draft, editingLang]);

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return recordGroups;
    return recordGroups
      .map((group) => {
        const groupMatches =
          group.title.toLowerCase().includes(q) ||
          (group.subtitle || '').toLowerCase().includes(q);
        const matchedFields = groupMatches
          ? group.fields
          : group.fields.filter((f) => {
              const customVal = getCustomValue(f).toLowerCase();
              const defaultVal = getBuiltInDefault(f).toLowerCase();
              return (
                f.label.toLowerCase().includes(q) ||
                f.baseValue.toLowerCase().includes(q) ||
                customVal.includes(q) ||
                defaultVal.includes(q)
              );
            });
        return { ...group, fields: matchedFields };
      })
      .filter((g) => g.fields.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordGroups, searchQuery, draft, editingLang]);

  const activeSectionMeta =
    BILINGUAL_SECTIONS_META.find((m) => m.key === selectedSection) || BILINGUAL_SECTIONS_META[0];

  const totalFieldsInSection = recordGroups.reduce((sum, g) => sum + g.fields.length, 0);
  const activeCustomCount = sectionOverrideCounts[selectedSection] || 0;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header & Editing Language Switcher Banner */}
      <div className="rounded-2xl border border-stone-200 bg-stone-50/80 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#165B68]">
              <Languages className="w-4 h-4" />
              <span>Bilingual Content Management (EN / ID)</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#221F1F]">
              Manage English &amp; Bahasa Indonesia Content
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 max-w-2xl">
              Edit translations for every page, story, program, navigation item, and interface label.
              Empty fields automatically use WIJNA&apos;s built-in bilingual dictionary so the public
              website never shows missing or broken text.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={handleDiscard}
                disabled={isSavingI18n}
                className="px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-stone-700 transition-colors cursor-pointer disabled:opacity-50"
              >
                Discard
              </button>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={isSavingI18n || !hasUnsavedChanges}
              className="px-4 py-2.5 rounded-xl bg-[#165B68] hover:bg-[#114651] text-white text-xs font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-45"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {isSavingI18n
                  ? 'Saving...'
                  : hasUnsavedChanges
                    ? 'Save Translations'
                    : 'All Changes Saved'}
              </span>
            </button>
          </div>
        </div>

        {/* Active Editing Language Indicator & Website Default Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-stone-200/80">
          {/* 1. Active Editing Language Selector */}
          <div className="rounded-xl bg-white border border-stone-200 p-3.5 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                Currently Editing
              </span>
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                  editingLang === 'id'
                    ? 'bg-[#F8B416]/20 text-[#8A5D00]'
                    : 'bg-teal-50 text-[#165B68]'
                }`}
              >
                {editingLang === 'id' ? 'Bahasa Indonesia (ID)' : 'English (EN)'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 bg-stone-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => onChangeEditingLang('en')}
                className={`py-1.5 px-2.5 rounded-md text-xs font-extrabold transition-colors cursor-pointer ${
                  editingLang === 'en'
                    ? 'bg-[#165B68] text-white shadow-xs'
                    : 'text-stone-600 hover:text-[#221F1F]'
                }`}
              >
                English (EN)
              </button>
              <button
                type="button"
                onClick={() => onChangeEditingLang('id')}
                className={`py-1.5 px-2.5 rounded-md text-xs font-extrabold transition-colors cursor-pointer ${
                  editingLang === 'id'
                    ? 'bg-[#165B68] text-white shadow-xs'
                    : 'text-stone-600 hover:text-[#221F1F]'
                }`}
              >
                Bahasa Indonesia (ID)
              </button>
            </div>
          </div>

          {/* 2. Default Public Website Language */}
          <div className="rounded-xl bg-white border border-stone-200 p-3.5 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500 inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#165B68]" />
                Default Visitor Language
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 bg-stone-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setDraft((prev) => ({ ...prev, defaultLanguage: 'en' }));
                  setHasUnsavedChanges(true);
                }}
                className={`py-1.5 px-2.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  draft.defaultLanguage === 'en'
                    ? 'bg-[#221F1F] text-white'
                    : 'text-stone-600 hover:text-[#221F1F]'
                }`}
              >
                Default: EN
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft((prev) => ({ ...prev, defaultLanguage: 'id' }));
                  setHasUnsavedChanges(true);
                }}
                className={`py-1.5 px-2.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  draft.defaultLanguage === 'id'
                    ? 'bg-[#221F1F] text-white'
                    : 'text-stone-600 hover:text-[#221F1F]'
                }`}
              >
                Default: ID
              </button>
            </div>
          </div>

          {/* 3. Live Preview Language Toggle */}
          <div className="rounded-xl bg-white border border-stone-200 p-3.5 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500 inline-flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[#165B68]" />
                Your Preview Language
              </span>
              <span className="text-[10px] font-bold text-stone-400">
                Active: {livePreviewLang.toUpperCase()}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 bg-stone-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setLivePreviewLang('en')}
                className={`py-1.5 px-2.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  livePreviewLang === 'en'
                    ? 'bg-[#177E8E] text-white'
                    : 'text-stone-600 hover:text-[#221F1F]'
                }`}
              >
                Preview EN
              </button>
              <button
                type="button"
                onClick={() => setLivePreviewLang('id')}
                className={`py-1.5 px-2.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                  livePreviewLang === 'id'
                    ? 'bg-[#177E8E] text-white'
                    : 'text-stone-600 hover:text-[#221F1F]'
                }`}
              >
                Preview ID
              </button>
            </div>
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-semibold flex items-start gap-2.5 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : feedback.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-teal-50/70 border-teal-200 text-[#165B68]'
            }`}
          >
            {feedback.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </div>

      {/* Main Split Workspace: Left Sections + Right Field Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Section Selector Rail */}
        <aside className="lg:col-span-4 xl:col-span-3 rounded-2xl border border-stone-200 bg-white overflow-hidden">
          <div className="px-4 py-3.5 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-stone-600">
              Website Sections
            </span>
            <span className="text-[11px] font-bold text-[#165B68]">
              {editingLang.toUpperCase()}
            </span>
          </div>
          <div className="p-2 space-y-1 max-h-[620px] overflow-y-auto">
            {BILINGUAL_SECTIONS_META.map((sec) => {
              const isSelected = selectedSection === sec.key;
              const customCount = sectionOverrideCounts[sec.key] || 0;
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => {
                    setSelectedSection(sec.key);
                    setSearchQuery('');
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-[#165B68] text-white'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">
                      {editingLang === 'id' ? sec.labelId : sec.labelEn}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        isSelected ? 'text-teal-100' : 'text-stone-400'
                      }`}
                    >
                      {editingLang === 'id' ? sec.labelEn : sec.labelId}
                    </div>
                  </div>
                  {customCount > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-teal-50 text-[#165B68]'
                      }`}
                    >
                      {customCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Reset Overrides Control */}
          <div className="p-3.5 border-t border-stone-200 bg-stone-50/70 space-y-2">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={isSavingI18n}
                className="w-full py-2 px-3 rounded-lg border border-stone-300 bg-white hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-[11px] font-bold text-stone-600 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Custom Overrides</span>
              </button>
            ) : (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 space-y-2">
                <p className="text-[11px] font-semibold text-red-800 leading-snug">
                  Clear all saved custom overrides for EN &amp; ID? Built-in translations remain intact.
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    disabled={isSavingI18n}
                    className="flex-1 py-1.5 px-2.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="py-1.5 px-2.5 rounded-md bg-white border border-stone-300 text-stone-700 text-[11px] font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Field Editor Area */}
        <section className="lg:col-span-8 xl:col-span-9 space-y-4">
          {/* Active Section Toolbar */}
          <div className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-[#221F1F]">
                    {editingLang === 'id' ? activeSectionMeta.labelId : activeSectionMeta.labelEn}
                  </h2>
                  <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 text-[11px] font-bold">
                    {activeCustomCount} custom / {totalFieldsInSection} fields
                  </span>
                </div>
                <p className="text-xs text-stone-500 mt-1">
                  {editingLang === 'id'
                    ? activeSectionMeta.descriptionId
                    : activeSectionMeta.descriptionEn}
                </p>
              </div>

              <button
                type="button"
                onClick={handlePrefillBuiltInForSection}
                className="px-3 py-2 rounded-xl border border-teal-200 bg-teal-50/60 hover:bg-teal-100/70 text-[#165B68] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Load Built-in {editingLang.toUpperCase()} Defaults</span>
              </button>
            </div>

            {/* Search Filter */}
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Filter fields in ${activeSectionMeta.labelEn}...`}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/50 focus:bg-white text-xs text-[#221F1F] focus:outline-none focus:border-[#165B68]"
              />
            </div>
          </div>

          {/* Record Cards */}
          {filteredGroups.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 p-10 text-center text-xs text-stone-500">
              No matching fields found for &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredGroups.map((group) => (
                <div
                  key={group.id}
                  className="rounded-2xl border border-stone-200 bg-white overflow-hidden"
                >
                  <div className="px-5 py-3.5 border-b border-stone-100 bg-stone-50/70 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#221F1F]">{group.title}</h3>
                      {group.subtitle && (
                        <p className="text-[11px] text-stone-500 mt-0.5">{group.subtitle}</p>
                      )}
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                      {group.fields.length} {group.fields.length === 1 ? 'field' : 'fields'}
                    </span>
                  </div>

                  <div className="divide-y divide-stone-100">
                    {group.fields.map((spec) => {
                      const customValue = getCustomValue(spec);
                      const builtInDefault = getBuiltInDefault(spec);
                      const hasCustom = customValue.trim().length > 0;
                      const hasBuiltIn = builtInDefault.trim().length > 0;
                      const effectiveFallback = hasBuiltIn ? builtInDefault : spec.baseValue;

                      return (
                        <div key={spec.id} className="p-4 sm:p-5 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <label
                              htmlFor={`i18n-input-${spec.id}`}
                              className="text-xs font-extrabold text-[#221F1F]"
                            >
                              {spec.label}
                            </label>
                            <div className="flex items-center gap-2">
                              {hasCustom ? (
                                <span className="px-2 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-[#165B68] text-[10px] font-extrabold">
                                  Custom {editingLang.toUpperCase()}
                                </span>
                              ) : hasBuiltIn ? (
                                <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                                  Using Built-in {editingLang.toUpperCase()}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 text-[10px] font-bold">
                                  Using Canonical CMS Text
                                </span>
                              )}

                              {!hasCustom && hasBuiltIn && (
                                <button
                                  type="button"
                                  onClick={() => updateFieldValue(spec, builtInDefault)}
                                  className="text-[11px] font-bold text-[#165B68] hover:underline cursor-pointer"
                                >
                                  Edit Default
                                </button>
                              )}

                              {hasCustom && (
                                <button
                                  type="button"
                                  onClick={() => updateFieldValue(spec, '')}
                                  className="text-[11px] font-bold text-stone-500 hover:text-red-600 inline-flex items-center gap-1 cursor-pointer"
                                  title="Clear custom override and revert to built-in default"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Revert</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Canonical Reference */}
                          <div className="px-3 py-2 rounded-lg bg-stone-50 border border-stone-200/70 text-[11px] text-stone-600 leading-relaxed">
                            <span className="font-extrabold text-stone-500 uppercase tracking-wider mr-1.5">
                              Base CMS:
                            </span>
                            <span className="whitespace-pre-line">
                              {spec.baseValue || '(empty)'}
                            </span>
                          </div>

                          {/* Active Built-in Default Preview when editing Indonesian or English */}
                          {hasBuiltIn && !hasCustom && (
                            <div className="px-3 py-2 rounded-lg bg-amber-50/50 border border-amber-200/60 text-[11px] text-amber-900 leading-relaxed">
                              <span className="font-extrabold text-amber-800 uppercase tracking-wider mr-1.5">
                                Active Built-in ({editingLang.toUpperCase()}):
                              </span>
                              <span className="whitespace-pre-line">{builtInDefault}</span>
                            </div>
                          )}

                          {/* Translation Input */}
                          {spec.multiline ? (
                            <textarea
                              id={`i18n-input-${spec.id}`}
                              rows={spec.isList ? 4 : 3}
                              value={customValue}
                              onChange={(e) => updateFieldValue(spec, e.target.value)}
                              placeholder={effectiveFallback}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#165B68] focus:outline-none text-xs text-[#221F1F] leading-relaxed bg-white"
                            />
                          ) : (
                            <input
                              id={`i18n-input-${spec.id}`}
                              type="text"
                              value={customValue}
                              onChange={(e) => updateFieldValue(spec, e.target.value)}
                              placeholder={effectiveFallback}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 focus:border-[#165B68] focus:outline-none text-xs text-[#221F1F] bg-white"
                            />
                          )}

                          {spec.isList && (
                            <p className="text-[11px] text-stone-400">
                              Enter one bullet item or paragraph per line.
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Bottom Sticky Save Bar when dirty */}
          {hasUnsavedChanges && (
            <div className="sticky bottom-4 z-10 rounded-2xl bg-[#221F1F] text-white px-5 py-3.5 shadow-lg flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-semibold">
                You have unsaved{' '}
                <span className="text-[#F8B416] font-extrabold">
                  {editingLang === 'id' ? 'Bahasa Indonesia (ID)' : 'English (EN)'}
                </span>{' '}
                translation changes.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDiscard}
                  disabled={isSavingI18n}
                  className="px-3 py-1.5 rounded-lg border border-white/25 text-xs font-bold text-stone-200 hover:bg-white/10 cursor-pointer"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSavingI18n}
                  className="px-4 py-1.5 rounded-lg bg-[#F8B416] hover:bg-[#e5a40f] text-[#221F1F] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSavingI18n ? 'Saving...' : 'Save Translations'}</span>
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
