import React, { useState, useEffect } from 'react';
import {
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Layers,
  HeartHandshake,
  Handshake,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useLanguage, BilingualCmsPatchEntry } from '../../context/LanguageContext';
import {
  ProgramsCmsBundle,
  FaithHighlightStoryRecord,
} from '../../types/siteContent';
import { AdminImageControl } from './AdminImageControl';
import { BilingualField } from './BilingualField';

type FbpTab = 'hero' | 'why' | 'collab' | 'actions' | 'stories';

interface HeroSlideIdState {
  title: string;
  description: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
}

interface WhyPillarIdState {
  title: string;
  shortTitle: string;
  description: string;
  photoCaption: string;
}

interface CollabPillarIdState {
  title: string;
  subtitle: string;
  shortTag: string;
  description: string;
  photoCaption: string;
}

interface CommunityActionIdState {
  title: string;
  description: string;
  ctaLine1: string;
  ctaLine2: string;
  photoCaption: string;
}

interface HighlightStoryIdState {
  category: string;
  title: string;
  excerpt: string;
  ctaLabel: string;
  quoteText: string;
  quoteRole: string;
  narrative: string;
  keyInsights: string;
}

export const FaithBasedPartnerManager: React.FC = () => {
  const { siteContent, updateProgramsBundle } = useCms();
  const { bilingualBundle, getCmsIdField, patchCmsTranslations } = useLanguage();

  const [activeTab, setActiveTab] = useState<FbpTab>('hero');
  const [fbp, setFbp] = useState<ProgramsCmsBundle['faithBasedPartner']>(
    siteContent.programs.faithBasedPartner
  );
  const [heroId, setHeroId] = useState<Record<string, HeroSlideIdState>>({});
  const [whyId, setWhyId] = useState<Record<string, WhyPillarIdState>>({});
  const [collabId, setCollabId] = useState<Record<string, CollabPillarIdState>>({});
  const [actionsId, setActionsId] = useState<Record<string, CommunityActionIdState>>({});
  const [storiesId, setStoriesId] = useState<Record<string, HighlightStoryIdState>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    const src = siteContent.programs.faithBasedPartner;
    setFbp(src);

    const nextHero: Record<string, HeroSlideIdState> = {};
    src.heroSlides.forEach((s) => {
      nextHero[s.id] = {
        title: getCmsIdField('faithPartner', s.id, 'title'),
        description: getCmsIdField('faithPartner', s.id, 'description'),
        primaryCtaLabel: getCmsIdField('faithPartner', s.id, 'primaryCtaLabel'),
        secondaryCtaLabel: getCmsIdField('faithPartner', s.id, 'secondaryCtaLabel'),
      };
    });
    setHeroId(nextHero);

    const nextWhy: Record<string, WhyPillarIdState> = {};
    src.whyPillars.forEach((p) => {
      const recId = `why-${p.index}`;
      nextWhy[recId] = {
        title: getCmsIdField('faithPartner', recId, 'title'),
        shortTitle: getCmsIdField('faithPartner', recId, 'shortTitle'),
        description: getCmsIdField('faithPartner', recId, 'description'),
        photoCaption: getCmsIdField('faithPartner', recId, 'photoCaption'),
      };
    });
    setWhyId(nextWhy);

    const nextCollab: Record<string, CollabPillarIdState> = {};
    src.collaborationPillars.forEach((p) => {
      const recId = `collab-${p.index}`;
      nextCollab[recId] = {
        title: getCmsIdField('faithPartner', recId, 'title'),
        subtitle: getCmsIdField('faithPartner', recId, 'subtitle'),
        shortTag: getCmsIdField('faithPartner', recId, 'shortTag'),
        description: getCmsIdField('faithPartner', recId, 'description'),
        photoCaption: getCmsIdField('faithPartner', recId, 'photoCaption'),
      };
    });
    setCollabId(nextCollab);

    const nextActions: Record<string, CommunityActionIdState> = {};
    src.communityActions.forEach((a) => {
      nextActions[a.id] = {
        title: getCmsIdField('faithPartner', a.id, 'title'),
        description: getCmsIdField('faithPartner', a.id, 'description'),
        ctaLine1: getCmsIdField('faithPartner', a.id, 'ctaLine1'),
        ctaLine2: getCmsIdField('faithPartner', a.id, 'ctaLine2'),
        photoCaption: getCmsIdField('faithPartner', a.id, 'photoCaption'),
      };
    });
    setActionsId(nextActions);

    const nextStories: Record<string, HighlightStoryIdState> = {};
    src.highlightStories.forEach((st) => {
      nextStories[st.id] = {
        category: getCmsIdField('faithPartner', st.id, 'category'),
        title: getCmsIdField('faithPartner', st.id, 'title'),
        excerpt: getCmsIdField('faithPartner', st.id, 'excerpt'),
        ctaLabel: getCmsIdField('faithPartner', st.id, 'ctaLabel'),
        quoteText: getCmsIdField('faithPartner', st.id, 'quoteText'),
        quoteRole: getCmsIdField('faithPartner', st.id, 'quoteRole'),
        narrative: getCmsIdField('faithPartner', st.id, 'narrative'),
        keyInsights: getCmsIdField('faithPartner', st.id, 'keyInsights'),
      };
    });
    setStoriesId(nextStories);
  }, [siteContent.programs.faithBasedPartner, bilingualBundle, getCmsIdField]);

  const handleSave = async () => {
    setIsSaving(true);
    setFeedback(null);

    const cleanedFbp: ProgramsCmsBundle['faithBasedPartner'] = {
      ...fbp,
      highlightStories: fbp.highlightStories.map((st) => ({
        ...st,
        narrative: (st.narrative || []).map((line) => line.trim()).filter(Boolean),
        keyInsights: (st.keyInsights || []).map((line) => line.trim()).filter(Boolean),
      })),
    };

    const res = await updateProgramsBundle({
      ...siteContent.programs,
      faithBasedPartner: cleanedFbp,
    });
    if (!res.success) {
      setIsSaving(false);
      setFeedback({ type: 'error', text: res.error || 'Failed to save changes.' });
      return;
    }

    const entries: BilingualCmsPatchEntry[] = [
      ...cleanedFbp.heroSlides.map((s) => {
        const idVals = heroId[s.id] || {
          title: '',
          description: '',
          primaryCtaLabel: '',
          secondaryCtaLabel: '',
        };
        return {
          section: 'faithPartner',
          recordId: s.id,
          en: {
            title: s.title,
            description: s.description,
            primaryCtaLabel: s.primaryCtaLabel,
            secondaryCtaLabel: s.secondaryCtaLabel,
          },
          id: {
            title: idVals.title,
            description: idVals.description,
            primaryCtaLabel: idVals.primaryCtaLabel,
            secondaryCtaLabel: idVals.secondaryCtaLabel,
          },
        };
      }),
      ...cleanedFbp.whyPillars.map((p) => {
        const recId = `why-${p.index}`;
        const idVals = whyId[recId] || {
          title: '',
          shortTitle: '',
          description: '',
          photoCaption: '',
        };
        return {
          section: 'faithPartner',
          recordId: recId,
          en: {
            title: p.title,
            shortTitle: p.shortTitle,
            description: p.description,
            photoCaption: p.photoCaption,
          },
          id: {
            title: idVals.title,
            shortTitle: idVals.shortTitle,
            description: idVals.description,
            photoCaption: idVals.photoCaption,
          },
        };
      }),
      ...cleanedFbp.collaborationPillars.map((p) => {
        const recId = `collab-${p.index}`;
        const idVals = collabId[recId] || {
          title: '',
          subtitle: '',
          shortTag: '',
          description: '',
          photoCaption: '',
        };
        return {
          section: 'faithPartner',
          recordId: recId,
          en: {
            title: p.title,
            subtitle: p.subtitle,
            shortTag: p.shortTag,
            description: p.description,
            photoCaption: p.photoCaption,
          },
          id: {
            title: idVals.title,
            subtitle: idVals.subtitle,
            shortTag: idVals.shortTag,
            description: idVals.description,
            photoCaption: idVals.photoCaption,
          },
        };
      }),
      ...cleanedFbp.communityActions.map((a) => {
        const idVals = actionsId[a.id] || {
          title: '',
          description: '',
          ctaLine1: '',
          ctaLine2: '',
          photoCaption: '',
        };
        return {
          section: 'faithPartner',
          recordId: a.id,
          en: {
            title: a.title,
            description: a.description,
            ctaLine1: a.ctaLine1,
            ctaLine2: a.ctaLine2,
            photoCaption: a.photoCaption,
          },
          id: {
            title: idVals.title,
            description: idVals.description,
            ctaLine1: idVals.ctaLine1,
            ctaLine2: idVals.ctaLine2,
            photoCaption: idVals.photoCaption,
          },
        };
      }),
      ...cleanedFbp.highlightStories.map((st) => {
        const idVals = storiesId[st.id] || {
          category: '',
          title: '',
          excerpt: '',
          ctaLabel: '',
          quoteText: '',
          quoteRole: '',
          narrative: '',
          keyInsights: '',
        };
        return {
          section: 'faithPartner',
          recordId: st.id,
          en: {
            category: st.category,
            title: st.title,
            excerpt: st.excerpt,
            ctaLabel: st.ctaLabel,
            quoteText: st.quote.text,
            quoteRole: st.quote.role,
            narrative: st.narrative.join('\n'),
            keyInsights: st.keyInsights.join('\n'),
          },
          id: {
            category: idVals.category,
            title: idVals.title,
            excerpt: idVals.excerpt,
            ctaLabel: idVals.ctaLabel,
            quoteText: idVals.quoteText,
            quoteRole: idVals.quoteRole,
            narrative: idVals.narrative,
            keyInsights: idVals.keyInsights,
          },
        };
      }),
    ];

    const i18nRes = await patchCmsTranslations(entries);
    setIsSaving(false);

    if (i18nRes.success) {
      setFeedback({
        type: 'success',
        text: 'Faith-Based Partner program content saved and published in English & Bahasa Indonesia.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: i18nRes.error || 'Content saved, but failed to sync bilingual translations.',
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <h1 className="text-xl font-extrabold text-[#221F1F]">
            Faith-Based Partner Program Management
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage hero slides, partnership rationale, collaboration pillars, community action cards, and highlight field stories in Bahasa Indonesia and English.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="px-4 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving...' : 'Save & Publish FBP Page'}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-xs font-semibold ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {(
          [
            { id: 'hero', label: `Hero Slides (${fbp.heroSlides.length})`, icon: Layers },
            { id: 'why', label: `Why Pillars (${fbp.whyPillars.length})`, icon: HeartHandshake },
            { id: 'collab', label: `Collaboration (${fbp.collaborationPillars.length})`, icon: Handshake },
            { id: 'actions', label: `Community Actions (${fbp.communityActions.length})`, icon: Sparkles },
            { id: 'stories', label: `Highlight Stories (${fbp.highlightStories.length})`, icon: BookOpen },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#165B68] text-white'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: HERO SLIDES */}
      {activeTab === 'hero' && (
        <div className="space-y-4">
          {fbp.heroSlides.map((slide, idx) => {
            const idVals = heroId[slide.id] || {
              title: '',
              description: '',
              primaryCtaLabel: '',
              secondaryCtaLabel: '',
            };
            const updateHeroId = (field: keyof HeroSlideIdState, val: string) => {
              setHeroId((prev) => ({
                ...prev,
                [slide.id]: {
                  ...(prev[slide.id] || {
                    title: '',
                    description: '',
                    primaryCtaLabel: '',
                    secondaryCtaLabel: '',
                  }),
                  [field]: val,
                },
              }));
            };

            return (
              <div key={slide.id} className="p-5 rounded-xl border border-stone-200 bg-white space-y-4">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-100">
                  <span className="text-xs font-extrabold text-[#165B68] uppercase">
                    Slide #{idx + 1}
                  </span>
                  {fbp.heroSlides.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setFbp((prev) => ({
                          ...prev,
                          heroSlides: prev.heroSlides.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                      aria-label="Remove hero slide"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <BilingualField
                  label="Slide Title"
                  valueId={idVals.title}
                  valueEn={slide.title}
                  onChangeId={(val) => updateHeroId('title', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.heroSlides];
                    next[idx] = { ...next[idx], title: val };
                    setFbp((prev) => ({ ...prev, heroSlides: next }));
                  }}
                  placeholderId="Judul slide hero (Bahasa Indonesia)"
                  placeholderEn="Hero slide title (English)"
                />

                <BilingualField
                  label="Slide Description"
                  multiline
                  rows={2}
                  valueId={idVals.description}
                  valueEn={slide.description}
                  onChangeId={(val) => updateHeroId('description', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.heroSlides];
                    next[idx] = { ...next[idx], description: val };
                    setFbp((prev) => ({ ...prev, heroSlides: next }));
                  }}
                  placeholderId="Deskripsi slide hero (Bahasa Indonesia)"
                  placeholderEn="Hero slide description (English)"
                />

                <BilingualField
                  label="Primary CTA Label"
                  compact
                  valueId={idVals.primaryCtaLabel}
                  valueEn={slide.primaryCtaLabel}
                  onChangeId={(val) => updateHeroId('primaryCtaLabel', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.heroSlides];
                    next[idx] = { ...next[idx], primaryCtaLabel: val };
                    setFbp((prev) => ({ ...prev, heroSlides: next }));
                  }}
                  placeholderId="Label tombol utama (Bahasa Indonesia)"
                  placeholderEn="Primary CTA label (English)"
                />

                <BilingualField
                  label="Secondary CTA Label"
                  compact
                  valueId={idVals.secondaryCtaLabel}
                  valueEn={slide.secondaryCtaLabel}
                  onChangeId={(val) => updateHeroId('secondaryCtaLabel', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.heroSlides];
                    next[idx] = { ...next[idx], secondaryCtaLabel: val };
                    setFbp((prev) => ({ ...prev, heroSlides: next }));
                  }}
                  placeholderId="Label tombol sekunder (Bahasa Indonesia)"
                  placeholderEn="Secondary CTA label (English)"
                />

                <AdminImageControl
                  label="Hero Slide Photo"
                  value={slide.photo}
                  onChange={(url) => {
                    const next = [...fbp.heroSlides];
                    next[idx] = { ...next[idx], photo: url };
                    setFbp((prev) => ({ ...prev, heroSlides: next }));
                  }}
                  category="Homepage Banners"
                  aspectClass="aspect-[16/9]"
                  defaultValue="asset:fbp-hero-interfaith"
                  showDevicePreview
                  focalPosition={slide.focal_position || 'center'}
                  onFocalChange={(pos) => {
                    const next = [...fbp.heroSlides];
                    next[idx] = { ...next[idx], focal_position: pos };
                    setFbp((prev) => ({ ...prev, heroSlides: next }));
                  }}
                  altText={slide.photoAlt}
                  onAltChange={(alt) => {
                    const next = [...fbp.heroSlides];
                    next[idx] = { ...next[idx], photoAlt: alt };
                    setFbp((prev) => ({ ...prev, heroSlides: next }));
                  }}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: WHY PILLARS */}
      {activeTab === 'why' && (
        <div className="space-y-4">
          {fbp.whyPillars.map((pillar, idx) => {
            const recId = `why-${pillar.index}`;
            const idVals = whyId[recId] || {
              title: '',
              shortTitle: '',
              description: '',
              photoCaption: '',
            };
            const updateWhyId = (field: keyof WhyPillarIdState, val: string) => {
              setWhyId((prev) => ({
                ...prev,
                [recId]: {
                  ...(prev[recId] || {
                    title: '',
                    shortTitle: '',
                    description: '',
                    photoCaption: '',
                  }),
                  [field]: val,
                },
              }));
            };

            return (
              <div key={pillar.index + idx} className="p-5 rounded-xl border border-stone-200 bg-white space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-stone-100">
                  <span className="text-xs font-extrabold text-[#165B68] uppercase">
                    Why Pillar #{pillar.index}
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] font-bold text-stone-500">Location Tag (Shared)</label>
                    <input
                      type="text"
                      value={pillar.locationTag}
                      onChange={(e) => {
                        const next = [...fbp.whyPillars];
                        next[idx] = { ...next[idx], locationTag: e.target.value };
                        setFbp((prev) => ({ ...prev, whyPillars: next }));
                      }}
                      className="w-48 px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                    />
                  </div>
                </div>

                <BilingualField
                  label="Pillar Title"
                  valueId={idVals.title}
                  valueEn={pillar.title}
                  onChangeId={(val) => updateWhyId('title', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.whyPillars];
                    next[idx] = { ...next[idx], title: val };
                    setFbp((prev) => ({ ...prev, whyPillars: next }));
                  }}
                  placeholderId="Judul pilar (Bahasa Indonesia)"
                  placeholderEn="Pillar title (English)"
                />

                <BilingualField
                  label="Short Title (Tab Label)"
                  compact
                  valueId={idVals.shortTitle}
                  valueEn={pillar.shortTitle}
                  onChangeId={(val) => updateWhyId('shortTitle', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.whyPillars];
                    next[idx] = { ...next[idx], shortTitle: val };
                    setFbp((prev) => ({ ...prev, whyPillars: next }));
                  }}
                  placeholderId="Judul singkat tab (Bahasa Indonesia)"
                  placeholderEn="Short tab title (English)"
                />

                <BilingualField
                  label="Description"
                  multiline
                  rows={3}
                  valueId={idVals.description}
                  valueEn={pillar.description}
                  onChangeId={(val) => updateWhyId('description', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.whyPillars];
                    next[idx] = { ...next[idx], description: val };
                    setFbp((prev) => ({ ...prev, whyPillars: next }));
                  }}
                  placeholderId="Deskripsi alasan kemitraan (Bahasa Indonesia)"
                  placeholderEn="Partnership rationale description (English)"
                />

                <AdminImageControl
                  label="Why Pillar Photo"
                  value={pillar.photo}
                  onChange={(url) => {
                    const next = [...fbp.whyPillars];
                    next[idx] = { ...next[idx], photo: url };
                    setFbp((prev) => ({ ...prev, whyPillars: next }));
                  }}
                  category="Community Photography"
                  aspectClass="aspect-[16/10]"
                  defaultValue="asset:fbp-community-trust"
                  focalPosition={pillar.focal_position || 'center'}
                  onFocalChange={(pos) => {
                    const next = [...fbp.whyPillars];
                    next[idx] = { ...next[idx], focal_position: pos };
                    setFbp((prev) => ({ ...prev, whyPillars: next }));
                  }}
                  altText={pillar.photoAlt}
                  onAltChange={(alt) => {
                    const next = [...fbp.whyPillars];
                    next[idx] = { ...next[idx], photoAlt: alt };
                    setFbp((prev) => ({ ...prev, whyPillars: next }));
                  }}
                />

                <BilingualField
                  label="Photo Caption"
                  compact
                  valueId={idVals.photoCaption}
                  valueEn={pillar.photoCaption}
                  onChangeId={(val) => updateWhyId('photoCaption', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.whyPillars];
                    next[idx] = { ...next[idx], photoCaption: val };
                    setFbp((prev) => ({ ...prev, whyPillars: next }));
                  }}
                  placeholderId="Keterangan foto (Bahasa Indonesia)"
                  placeholderEn="Photo caption (English)"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: COLLABORATION PILLARS */}
      {activeTab === 'collab' && (
        <div className="space-y-4">
          {fbp.collaborationPillars.map((item, idx) => {
            const recId = `collab-${item.index}`;
            const idVals = collabId[recId] || {
              title: '',
              subtitle: '',
              shortTag: '',
              description: '',
              photoCaption: '',
            };
            const updateCollabId = (field: keyof CollabPillarIdState, val: string) => {
              setCollabId((prev) => ({
                ...prev,
                [recId]: {
                  ...(prev[recId] || {
                    title: '',
                    subtitle: '',
                    shortTag: '',
                    description: '',
                    photoCaption: '',
                  }),
                  [field]: val,
                },
              }));
            };

            return (
              <div key={item.index + idx} className="p-5 rounded-xl border border-stone-200 bg-white space-y-4">
                <div className="pb-2 border-b border-stone-100">
                  <span className="text-xs font-extrabold text-[#165B68] uppercase">
                    Collaboration Pillar #{item.index}
                  </span>
                </div>

                <BilingualField
                  label="Pillar Title"
                  valueId={idVals.title}
                  valueEn={item.title}
                  onChangeId={(val) => updateCollabId('title', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.collaborationPillars];
                    next[idx] = { ...next[idx], title: val };
                    setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                  }}
                  placeholderId="Judul pilar kolaborasi (Bahasa Indonesia)"
                  placeholderEn="Collaboration pillar title (English)"
                />

                <BilingualField
                  label="Short Tag"
                  compact
                  valueId={idVals.shortTag}
                  valueEn={item.shortTag}
                  onChangeId={(val) => updateCollabId('shortTag', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.collaborationPillars];
                    next[idx] = { ...next[idx], shortTag: val };
                    setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                  }}
                  placeholderId="Tag singkat (Bahasa Indonesia)"
                  placeholderEn="Short tag (English)"
                />

                <BilingualField
                  label="Subtitle"
                  compact
                  valueId={idVals.subtitle}
                  valueEn={item.subtitle}
                  onChangeId={(val) => updateCollabId('subtitle', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.collaborationPillars];
                    next[idx] = { ...next[idx], subtitle: val };
                    setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                  }}
                  placeholderId="Subjudul kolaborasi (Bahasa Indonesia)"
                  placeholderEn="Collaboration subtitle (English)"
                />

                <BilingualField
                  label="Description"
                  multiline
                  rows={3}
                  valueId={idVals.description}
                  valueEn={item.description}
                  onChangeId={(val) => updateCollabId('description', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.collaborationPillars];
                    next[idx] = { ...next[idx], description: val };
                    setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                  }}
                  placeholderId="Deskripsi bentuk kolaborasi (Bahasa Indonesia)"
                  placeholderEn="Collaboration description (English)"
                />

                <AdminImageControl
                  label="Collaboration Pillar Photo"
                  value={item.photo}
                  onChange={(url) => {
                    const next = [...fbp.collaborationPillars];
                    next[idx] = { ...next[idx], photo: url };
                    setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                  }}
                  category="Community Photography"
                  aspectClass="aspect-[16/10]"
                  defaultValue="asset:fbp-collective-network"
                  focalPosition={item.focal_position || 'center'}
                  onFocalChange={(pos) => {
                    const next = [...fbp.collaborationPillars];
                    next[idx] = { ...next[idx], focal_position: pos };
                    setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                  }}
                  altText={item.photoAlt}
                  onAltChange={(alt) => {
                    const next = [...fbp.collaborationPillars];
                    next[idx] = { ...next[idx], photoAlt: alt };
                    setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                  }}
                />

                <BilingualField
                  label="Photo Caption"
                  compact
                  valueId={idVals.photoCaption}
                  valueEn={item.photoCaption}
                  onChangeId={(val) => updateCollabId('photoCaption', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.collaborationPillars];
                    next[idx] = { ...next[idx], photoCaption: val };
                    setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                  }}
                  placeholderId="Keterangan foto (Bahasa Indonesia)"
                  placeholderEn="Photo caption (English)"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 4: COMMUNITY ACTIONS */}
      {activeTab === 'actions' && (
        <div className="space-y-4">
          {fbp.communityActions.map((act, idx) => {
            const idVals = actionsId[act.id] || {
              title: '',
              description: '',
              ctaLine1: '',
              ctaLine2: '',
              photoCaption: '',
            };
            const updateActionId = (field: keyof CommunityActionIdState, val: string) => {
              setActionsId((prev) => ({
                ...prev,
                [act.id]: {
                  ...(prev[act.id] || {
                    title: '',
                    description: '',
                    ctaLine1: '',
                    ctaLine2: '',
                    photoCaption: '',
                  }),
                  [field]: val,
                },
              }));
            };

            return (
              <div key={act.id} className="p-5 rounded-xl border border-stone-200 bg-white space-y-4">
                <BilingualField
                  label="Action Title"
                  valueId={idVals.title}
                  valueEn={act.title}
                  onChangeId={(val) => updateActionId('title', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.communityActions];
                    next[idx] = { ...next[idx], title: val };
                    setFbp((prev) => ({ ...prev, communityActions: next }));
                  }}
                  placeholderId="Judul aksi komunitas (Bahasa Indonesia)"
                  placeholderEn="Community action title (English)"
                />

                <BilingualField
                  label="Description"
                  multiline
                  rows={2}
                  valueId={idVals.description}
                  valueEn={act.description}
                  onChangeId={(val) => updateActionId('description', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.communityActions];
                    next[idx] = { ...next[idx], description: val };
                    setFbp((prev) => ({ ...prev, communityActions: next }));
                  }}
                  placeholderId="Deskripsi aksi komunitas (Bahasa Indonesia)"
                  placeholderEn="Community action description (English)"
                />

                <BilingualField
                  label="CTA Line 1"
                  compact
                  valueId={idVals.ctaLine1}
                  valueEn={act.ctaLine1}
                  onChangeId={(val) => updateActionId('ctaLine1', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.communityActions];
                    next[idx] = { ...next[idx], ctaLine1: val };
                    setFbp((prev) => ({ ...prev, communityActions: next }));
                  }}
                  placeholderId="Baris CTA pertama (Bahasa Indonesia)"
                  placeholderEn="CTA line 1 (English)"
                />

                <BilingualField
                  label="CTA Line 2"
                  compact
                  valueId={idVals.ctaLine2}
                  valueEn={act.ctaLine2}
                  onChangeId={(val) => updateActionId('ctaLine2', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.communityActions];
                    next[idx] = { ...next[idx], ctaLine2: val };
                    setFbp((prev) => ({ ...prev, communityActions: next }));
                  }}
                  placeholderId="Baris CTA kedua (Bahasa Indonesia)"
                  placeholderEn="CTA line 2 (English)"
                />

                <AdminImageControl
                  label="Community Action Photo"
                  value={act.photo}
                  onChange={(url) => {
                    const next = [...fbp.communityActions];
                    next[idx] = { ...next[idx], photo: url };
                    setFbp((prev) => ({ ...prev, communityActions: next }));
                  }}
                  category="Community Photography"
                  aspectClass="aspect-[16/10]"
                  defaultValue="asset:fbp-peace-day"
                  focalPosition={act.focal_position || 'center'}
                  onFocalChange={(pos) => {
                    const next = [...fbp.communityActions];
                    next[idx] = { ...next[idx], focal_position: pos };
                    setFbp((prev) => ({ ...prev, communityActions: next }));
                  }}
                  altText={act.photoAlt}
                  onAltChange={(alt) => {
                    const next = [...fbp.communityActions];
                    next[idx] = { ...next[idx], photoAlt: alt };
                    setFbp((prev) => ({ ...prev, communityActions: next }));
                  }}
                />

                <BilingualField
                  label="Photo Caption"
                  compact
                  valueId={idVals.photoCaption}
                  valueEn={act.photoCaption}
                  onChangeId={(val) => updateActionId('photoCaption', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.communityActions];
                    next[idx] = { ...next[idx], photoCaption: val };
                    setFbp((prev) => ({ ...prev, communityActions: next }));
                  }}
                  placeholderId="Keterangan foto (Bahasa Indonesia)"
                  placeholderEn="Photo caption (English)"
                />
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 5: HIGHLIGHT STORIES */}
      {activeTab === 'stories' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const newStory: FaithHighlightStoryRecord = {
                  id: `fbp-story-${Date.now()}`,
                  category: 'Faith & Community',
                  location: 'Indonesia',
                  date: String(new Date().getFullYear()),
                  title: 'New Highlight Story',
                  excerpt: 'Short summary of this interfaith community initiative.',
                  ctaLabel: 'Read Full Story',
                  photo: 'asset:fbp-hero-interfaith',
                  photoAlt: 'Faith-based community collaboration',
                  focal_position: 'center',
                  quote: {
                    text: 'Community solidarity grows when faith leaders listen first.',
                    author: 'Community Partner',
                    role: 'Local Faith Leader',
                  },
                  narrative: ['First narrative paragraph describing the initiative.'],
                  keyInsights: ['Key insight from local partners.'],
                };
                setFbp((prev) => ({
                  ...prev,
                  highlightStories: [...prev.highlightStories, newStory],
                }));
                setStoriesId((prev) => ({
                  ...prev,
                  [newStory.id]: {
                    category: '',
                    title: '',
                    excerpt: '',
                    ctaLabel: '',
                    quoteText: '',
                    quoteRole: '',
                    narrative: '',
                    keyInsights: '',
                  },
                }));
              }}
              className="px-3.5 py-2 rounded-lg border border-[#165B68]/40 text-[#165B68] hover:bg-teal-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Highlight Story</span>
            </button>
          </div>

          {fbp.highlightStories.map((story, idx) => {
            const idVals = storiesId[story.id] || {
              category: '',
              title: '',
              excerpt: '',
              ctaLabel: '',
              quoteText: '',
              quoteRole: '',
              narrative: '',
              keyInsights: '',
            };
            const updateStoryId = (field: keyof HighlightStoryIdState, val: string) => {
              setStoriesId((prev) => ({
                ...prev,
                [story.id]: {
                  ...(prev[story.id] || {
                    category: '',
                    title: '',
                    excerpt: '',
                    ctaLabel: '',
                    quoteText: '',
                    quoteRole: '',
                    narrative: '',
                    keyInsights: '',
                  }),
                  [field]: val,
                },
              }));
            };

            return (
              <div key={story.id} className="p-5 rounded-xl border border-stone-200 bg-white space-y-4">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-100">
                  <span className="text-xs font-extrabold text-[#165B68] uppercase">
                    Highlight Story #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFbp((prev) => ({
                        ...prev,
                        highlightStories: prev.highlightStories.filter((_, i) => i !== idx),
                      }))
                    }
                    className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                    aria-label="Remove highlight story"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <BilingualField
                  label="Story Title"
                  valueId={idVals.title}
                  valueEn={story.title}
                  onChangeId={(val) => updateStoryId('title', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], title: val };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  placeholderId="Judul cerita sorotan (Bahasa Indonesia)"
                  placeholderEn="Highlight story title (English)"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">
                      Location (Shared)
                    </label>
                    <input
                      type="text"
                      placeholder="Location"
                      value={story.location}
                      onChange={(e) => {
                        const next = [...fbp.highlightStories];
                        next[idx] = { ...next[idx], location: e.target.value };
                        setFbp((prev) => ({ ...prev, highlightStories: next }));
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">
                      Date (Shared)
                    </label>
                    <input
                      type="text"
                      placeholder="Date"
                      value={story.date}
                      onChange={(e) => {
                        const next = [...fbp.highlightStories];
                        next[idx] = { ...next[idx], date: e.target.value };
                        setFbp((prev) => ({ ...prev, highlightStories: next }));
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                    />
                  </div>
                </div>

                <BilingualField
                  label="Category"
                  compact
                  valueId={idVals.category}
                  valueEn={story.category}
                  onChangeId={(val) => updateStoryId('category', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], category: val };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  placeholderId="Kategori cerita (Bahasa Indonesia)"
                  placeholderEn="Story category (English)"
                />

                <BilingualField
                  label="CTA Button Label"
                  compact
                  valueId={idVals.ctaLabel}
                  valueEn={story.ctaLabel}
                  onChangeId={(val) => updateStoryId('ctaLabel', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], ctaLabel: val };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  placeholderId="Label tombol baca selengkapnya (Bahasa Indonesia)"
                  placeholderEn="Read full story button label (English)"
                />

                <BilingualField
                  label="Excerpt"
                  multiline
                  rows={2}
                  valueId={idVals.excerpt}
                  valueEn={story.excerpt}
                  onChangeId={(val) => updateStoryId('excerpt', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], excerpt: val };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  placeholderId="Ringkasan singkat cerita (Bahasa Indonesia)"
                  placeholderEn="Short story summary (English)"
                />

                <BilingualField
                  label="Narrative Paragraphs (One per line)"
                  multiline
                  rows={4}
                  valueId={idVals.narrative}
                  valueEn={(story.narrative || []).join('\n')}
                  onChangeId={(val) => updateStoryId('narrative', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = {
                      ...next[idx],
                      narrative: val.split('\n'),
                    };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  placeholderId="Satu paragraf per baris (Bahasa Indonesia)"
                  placeholderEn="One paragraph per line (English)"
                />

                <BilingualField
                  label="Key Insights (One per line)"
                  multiline
                  rows={3}
                  valueId={idVals.keyInsights}
                  valueEn={(story.keyInsights || []).join('\n')}
                  onChangeId={(val) => updateStoryId('keyInsights', val)}
                  onChangeEn={(val) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = {
                      ...next[idx],
                      keyInsights: val.split('\n'),
                    };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  placeholderId="Satu temuan utama per baris (Bahasa Indonesia)"
                  placeholderEn="One key insight per line (English)"
                />

                <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50/60 space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">
                      Quote Author (Shared)
                    </label>
                    <input
                      type="text"
                      placeholder="Quote author"
                      value={story.quote.author}
                      onChange={(e) => {
                        const next = [...fbp.highlightStories];
                        next[idx] = {
                          ...next[idx],
                          quote: { ...next[idx].quote, author: e.target.value },
                        };
                        setFbp((prev) => ({ ...prev, highlightStories: next }));
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-xs"
                    />
                  </div>

                  <BilingualField
                    label="Quote Text"
                    multiline
                    rows={2}
                    compact
                    valueId={idVals.quoteText}
                    valueEn={story.quote.text}
                    onChangeId={(val) => updateStoryId('quoteText', val)}
                    onChangeEn={(val) => {
                      const next = [...fbp.highlightStories];
                      next[idx] = {
                        ...next[idx],
                        quote: { ...next[idx].quote, text: val },
                      };
                      setFbp((prev) => ({ ...prev, highlightStories: next }));
                    }}
                    placeholderId="Isi kutipan (Bahasa Indonesia)"
                    placeholderEn="Quote text (English)"
                  />

                  <BilingualField
                    label="Quote Author Role"
                    compact
                    valueId={idVals.quoteRole}
                    valueEn={story.quote.role}
                    onChangeId={(val) => updateStoryId('quoteRole', val)}
                    onChangeEn={(val) => {
                      const next = [...fbp.highlightStories];
                      next[idx] = {
                        ...next[idx],
                        quote: { ...next[idx].quote, role: val },
                      };
                      setFbp((prev) => ({ ...prev, highlightStories: next }));
                    }}
                    placeholderId="Peran narasumber (Bahasa Indonesia)"
                    placeholderEn="Quote author role (English)"
                  />
                </div>

                <AdminImageControl
                  label="Highlight Story Photo"
                  value={story.photo}
                  onChange={(url) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], photo: url };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  category="Stories & Testimonials"
                  aspectClass="aspect-[16/10]"
                  defaultValue="asset:fbp-hero-interfaith"
                  focalPosition={story.focal_position || 'center'}
                  onFocalChange={(pos) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], focal_position: pos };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  altText={story.photoAlt}
                  onAltChange={(alt) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], photoAlt: alt };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
