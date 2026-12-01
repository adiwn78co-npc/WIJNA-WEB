import React, { useState, useEffect } from 'react';
import {
  Save,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Layers,
  HeartHandshake,
  Handshake,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  ProgramsCmsBundle,
  FaithHighlightStoryRecord,
} from '../../types/siteContent';

type FbpTab = 'hero' | 'why' | 'collab' | 'actions' | 'stories';

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

export const FaithBasedPartnerManager: React.FC = () => {
  const { siteContent, updateProgramsBundle, uploadSiteContentImage } = useCms();

  const [activeTab, setActiveTab] = useState<FbpTab>('hero');
  const [fbp, setFbp] = useState<ProgramsCmsBundle['faithBasedPartner']>(
    siteContent.programs.faithBasedPartner
  );
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    setFbp(siteContent.programs.faithBasedPartner);
  }, [siteContent.programs.faithBasedPartner]);

  const handleSave = async () => {
    setIsSaving(true);
    setFeedback(null);
    const res = await updateProgramsBundle({
      ...siteContent.programs,
      faithBasedPartner: fbp,
    });
    setIsSaving(false);
    if (res.success) {
      setFeedback({
        type: 'success',
        text: 'Faith-Based Partner program content saved and published.',
      });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to save changes.' });
    }
  };

  const handleUploadPhoto = async (
    file: File,
    key: string,
    onDone: (url: string) => void
  ) => {
    setUploadingKey(key);
    setFeedback(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await uploadSiteContentImage(
        file.name,
        dataUrl,
        'Community Photography',
        'Faith-Based Partner photo'
      );
      if (res.success && res.url) {
        onDone(res.url);
        setFeedback({ type: 'success', text: 'Photo uploaded and optimized to WebP.' });
      } else {
        setFeedback({ type: 'error', text: res.error || 'Upload failed.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Failed to read image file.' });
    } finally {
      setUploadingKey(null);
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
            Manage hero slides, partnership rationale, collaboration pillars, community action cards, and highlight field stories.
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
          {fbp.heroSlides.map((slide, idx) => (
            <div key={slide.id} className="p-5 rounded-xl border border-stone-200 bg-white space-y-3">
              <div className="flex items-center justify-between gap-2">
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
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <input
                type="text"
                value={slide.title}
                onChange={(e) => {
                  const next = [...fbp.heroSlides];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setFbp((prev) => ({ ...prev, heroSlides: next }));
                }}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm font-bold"
              />
              <textarea
                rows={2}
                value={slide.description}
                onChange={(e) => {
                  const next = [...fbp.heroSlides];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setFbp((prev) => ({ ...prev, heroSlides: next }));
                }}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Primary CTA Label"
                  value={slide.primaryCtaLabel}
                  onChange={(e) => {
                    const next = [...fbp.heroSlides];
                    next[idx] = { ...next[idx], primaryCtaLabel: e.target.value };
                    setFbp((prev) => ({ ...prev, heroSlides: next }));
                  }}
                  className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Secondary CTA Label"
                  value={slide.secondaryCtaLabel}
                  onChange={(e) => {
                    const next = [...fbp.heroSlides];
                    next[idx] = { ...next[idx], secondaryCtaLabel: e.target.value };
                    setFbp((prev) => ({ ...prev, heroSlides: next }));
                  }}
                  className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={slide.photo}
                  onChange={(e) => {
                    const next = [...fbp.heroSlides];
                    next[idx] = { ...next[idx], photo: e.target.value };
                    setFbp((prev) => ({ ...prev, heroSlides: next }));
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
                <label className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingKey === `hero-${idx}` ? '...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleUploadPhoto(file, `hero-${idx}`, (url) => {
                          const next = [...fbp.heroSlides];
                          next[idx] = { ...next[idx], photo: url };
                          setFbp((prev) => ({ ...prev, heroSlides: next }));
                        });
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: WHY PILLARS */}
      {activeTab === 'why' && (
        <div className="space-y-4">
          {fbp.whyPillars.map((pillar, idx) => (
            <div key={pillar.index + idx} className="p-5 rounded-xl border border-stone-200 bg-white space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={pillar.title}
                  onChange={(e) => {
                    const next = [...fbp.whyPillars];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setFbp((prev) => ({ ...prev, whyPillars: next }));
                  }}
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-stone-200 text-sm font-bold"
                />
                <input
                  type="text"
                  value={pillar.locationTag}
                  onChange={(e) => {
                    const next = [...fbp.whyPillars];
                    next[idx] = { ...next[idx], locationTag: e.target.value };
                    setFbp((prev) => ({ ...prev, whyPillars: next }));
                  }}
                  className="px-3 py-2 rounded-lg border border-stone-200 text-xs"
                />
              </div>
              <textarea
                rows={3}
                value={pillar.description}
                onChange={(e) => {
                  const next = [...fbp.whyPillars];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setFbp((prev) => ({ ...prev, whyPillars: next }));
                }}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={pillar.photo}
                  onChange={(e) => {
                    const next = [...fbp.whyPillars];
                    next[idx] = { ...next[idx], photo: e.target.value };
                    setFbp((prev) => ({ ...prev, whyPillars: next }));
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
                <label className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingKey === `why-${idx}` ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleUploadPhoto(file, `why-${idx}`, (url) => {
                          const next = [...fbp.whyPillars];
                          next[idx] = { ...next[idx], photo: url };
                          setFbp((prev) => ({ ...prev, whyPillars: next }));
                        });
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: COLLABORATION PILLARS */}
      {activeTab === 'collab' && (
        <div className="space-y-4">
          {fbp.collaborationPillars.map((item, idx) => (
            <div key={item.index + idx} className="p-5 rounded-xl border border-stone-200 bg-white space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    const next = [...fbp.collaborationPillars];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                  }}
                  className="sm:col-span-2 px-3 py-2 rounded-lg border border-stone-200 text-sm font-bold"
                />
                <input
                  type="text"
                  value={item.shortTag}
                  onChange={(e) => {
                    const next = [...fbp.collaborationPillars];
                    next[idx] = { ...next[idx], shortTag: e.target.value };
                    setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                  }}
                  className="px-3 py-2 rounded-lg border border-stone-200 text-xs"
                />
              </div>
              <input
                type="text"
                value={item.subtitle}
                onChange={(e) => {
                  const next = [...fbp.collaborationPillars];
                  next[idx] = { ...next[idx], subtitle: e.target.value };
                  setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
              />
              <textarea
                rows={3}
                value={item.description}
                onChange={(e) => {
                  const next = [...fbp.collaborationPillars];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                }}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
              />
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.photo}
                  onChange={(e) => {
                    const next = [...fbp.collaborationPillars];
                    next[idx] = { ...next[idx], photo: e.target.value };
                    setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
                <label className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingKey === `collab-${idx}` ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleUploadPhoto(file, `collab-${idx}`, (url) => {
                          const next = [...fbp.collaborationPillars];
                          next[idx] = { ...next[idx], photo: url };
                          setFbp((prev) => ({ ...prev, collaborationPillars: next }));
                        });
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: COMMUNITY ACTIONS */}
      {activeTab === 'actions' && (
        <div className="space-y-4">
          {fbp.communityActions.map((act, idx) => (
            <div key={act.id} className="p-5 rounded-xl border border-stone-200 bg-white space-y-3">
              <input
                type="text"
                value={act.title}
                onChange={(e) => {
                  const next = [...fbp.communityActions];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setFbp((prev) => ({ ...prev, communityActions: next }));
                }}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm font-bold"
              />
              <textarea
                rows={2}
                value={act.description}
                onChange={(e) => {
                  const next = [...fbp.communityActions];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setFbp((prev) => ({ ...prev, communityActions: next }));
                }}
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="CTA Line 1"
                  value={act.ctaLine1}
                  onChange={(e) => {
                    const next = [...fbp.communityActions];
                    next[idx] = { ...next[idx], ctaLine1: e.target.value };
                    setFbp((prev) => ({ ...prev, communityActions: next }));
                  }}
                  className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="CTA Line 2"
                  value={act.ctaLine2}
                  onChange={(e) => {
                    const next = [...fbp.communityActions];
                    next[idx] = { ...next[idx], ctaLine2: e.target.value };
                    setFbp((prev) => ({ ...prev, communityActions: next }));
                  }}
                  className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={act.photo}
                  onChange={(e) => {
                    const next = [...fbp.communityActions];
                    next[idx] = { ...next[idx], photo: e.target.value };
                    setFbp((prev) => ({ ...prev, communityActions: next }));
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
                <label className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingKey === `act-${idx}` ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleUploadPhoto(file, `act-${idx}`, (url) => {
                          const next = [...fbp.communityActions];
                          next[idx] = { ...next[idx], photo: url };
                          setFbp((prev) => ({ ...prev, communityActions: next }));
                        });
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>
          ))}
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
                  photo: 'asset:fbp-hero-1',
                  photoAlt: 'Faith-based community collaboration',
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
              }}
              className="px-3.5 py-2 rounded-lg border border-[#165B68]/40 text-[#165B68] hover:bg-teal-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Highlight Story</span>
            </button>
          </div>

          {fbp.highlightStories.map((story, idx) => (
            <div key={story.id} className="p-5 rounded-xl border border-stone-200 bg-white space-y-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-stone-100">
                <input
                  type="text"
                  value={story.title}
                  onChange={(e) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], title: e.target.value };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 text-sm font-bold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setFbp((prev) => ({
                      ...prev,
                      highlightStories: prev.highlightStories.filter((_, i) => i !== idx),
                    }))
                  }
                  className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Category"
                  value={story.category}
                  onChange={(e) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], category: e.target.value };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Location"
                  value={story.location}
                  onChange={(e) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], location: e.target.value };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Date"
                  value={story.date}
                  onChange={(e) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], date: e.target.value };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">Excerpt</label>
                <textarea
                  rows={2}
                  value={story.excerpt}
                  onChange={(e) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], excerpt: e.target.value };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  Narrative Paragraphs (One per line)
                </label>
                <textarea
                  rows={4}
                  value={(story.narrative || []).join('\n')}
                  onChange={(e) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = {
                      ...next[idx],
                      narrative: e.target.value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Quote text"
                  value={story.quote.text}
                  onChange={(e) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = {
                      ...next[idx],
                      quote: { ...next[idx].quote, text: e.target.value },
                    };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  className="sm:col-span-3 px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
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
                  className="px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
                <input
                  type="text"
                  placeholder="Quote role"
                  value={story.quote.role}
                  onChange={(e) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = {
                      ...next[idx],
                      quote: { ...next[idx].quote, role: e.target.value },
                    };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  className="sm:col-span-2 px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={story.photo}
                  onChange={(e) => {
                    const next = [...fbp.highlightStories];
                    next[idx] = { ...next[idx], photo: e.target.value };
                    setFbp((prev) => ({ ...prev, highlightStories: next }));
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                />
                <label className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingKey === `story-${idx}` ? '...' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleUploadPhoto(file, `story-${idx}`, (url) => {
                          const next = [...fbp.highlightStories];
                          next[idx] = { ...next[idx], photo: url };
                          setFbp((prev) => ({ ...prev, highlightStories: next }));
                        });
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
