import React, { useState, useEffect } from 'react';
import {
  Save,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Settings,
  GraduationCap,
  PlaneLanding,
  PlaneTakeoff,
  Users,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  ProgramsCmsBundle,
  GslExperienceChapterRecord,
  GslSelectionCommitteeMemberRecord,
} from '../../types/siteContent';

type GslTab = 'config' | 'programs' | 'incoming' | 'outbound' | 'committee';

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

export const GlobalServiceLearningManager: React.FC = () => {
  const { siteContent, updateProgramsBundle, uploadSiteContentImage } = useCms();

  const [activeTab, setActiveTab] = useState<GslTab>('config');
  const [gsl, setGsl] = useState<ProgramsCmsBundle['gsl']>(siteContent.programs.gsl);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    setGsl(siteContent.programs.gsl);
  }, [siteContent.programs.gsl]);

  const handleSave = async () => {
    setIsSaving(true);
    setFeedback(null);
    const res = await updateProgramsBundle({
      ...siteContent.programs,
      gsl,
    });
    setIsSaving(false);
    if (res.success) {
      setFeedback({
        type: 'success',
        text: 'Global Service Learning (MCC) page configuration, chapters, and committee saved.',
      });
    } else {
      setFeedback({ type: 'error', text: res.error || 'Failed to save GSL content.' });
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
        'Volunteer Photography',
        'Global Service Learning photo'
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

  const renderChapterList = (
    list: GslExperienceChapterRecord[],
    setList: (next: GslExperienceChapterRecord[]) => void,
    prefix: string
  ) => (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            setList([
              ...list,
              {
                index: String(list.length + 1).padStart(2, '0'),
                title: 'New Exchange Chapter',
                subtitle: 'Chapter subtitle',
                shortTag: 'Exchange',
                photo: 'asset:gsl-hospitality',
                photoAlt: 'GSL exchange participants',
                photoCaption: 'Caption describing the exchange experience.',
                photoLocation: 'Indonesia',
                summary: 'Narrative summary of this exchange journey stage.',
              },
            ])
          }
          className="px-3.5 py-2 rounded-lg border border-[#165B68]/40 text-[#165B68] hover:bg-teal-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Chapter</span>
        </button>
      </div>

      {list.map((chapter, idx) => (
        <div
          key={`${prefix}-${idx}`}
          className="p-5 rounded-xl border border-stone-200 bg-white space-y-4"
        >
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2 flex-1">
              <input
                type="text"
                value={chapter.index}
                onChange={(e) => {
                  const next = [...list];
                  next[idx] = { ...next[idx], index: e.target.value };
                  setList(next);
                }}
                className="w-14 px-2 py-1.5 rounded-lg border border-stone-200 text-xs font-bold text-center"
              />
              <input
                type="text"
                value={chapter.title}
                onChange={(e) => {
                  const next = [...list];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setList(next);
                }}
                className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 text-sm font-bold"
              />
            </div>
            <button
              type="button"
              onClick={() => setList(list.filter((_, i) => i !== idx))}
              className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
              aria-label="Remove chapter"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Subtitle</label>
              <input
                type="text"
                value={chapter.subtitle}
                onChange={(e) => {
                  const next = [...list];
                  next[idx] = { ...next[idx], subtitle: e.target.value };
                  setList(next);
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Short Tag</label>
              <input
                type="text"
                value={chapter.shortTag}
                onChange={(e) => {
                  const next = [...list];
                  next[idx] = { ...next[idx], shortTag: e.target.value };
                  setList(next);
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Location</label>
              <input
                type="text"
                value={chapter.photoLocation}
                onChange={(e) => {
                  const next = [...list];
                  next[idx] = { ...next[idx], photoLocation: e.target.value };
                  setList(next);
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-stone-600 mb-1">Summary</label>
            <textarea
              rows={2}
              value={chapter.summary}
              onChange={(e) => {
                const next = [...list];
                next[idx] = { ...next[idx], summary: e.target.value };
                setList(next);
              }}
              className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">Photo Caption</label>
              <input
                type="text"
                value={chapter.photoCaption}
                onChange={(e) => {
                  const next = [...list];
                  next[idx] = { ...next[idx], photoCaption: e.target.value };
                  setList(next);
                }}
                className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={chapter.photo}
                onChange={(e) => {
                  const next = [...list];
                  next[idx] = { ...next[idx], photo: e.target.value };
                  setList(next);
                }}
                className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
              />
              <label className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingKey === `${prefix}-${idx}` ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleUploadPhoto(file, `${prefix}-${idx}`, (url) => {
                        const next = [...list];
                        next[idx] = { ...next[idx], photo: url };
                        setList(next);
                      });
                    }
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <h1 className="text-xl font-extrabold text-[#221F1F]">
            Global Service Learning (MCC) Management
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage MCC partnership links, YAMEN/IVEP/SALT program cards, incoming &amp; outbound exchange chapters, and selection committee members.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="px-4 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving...' : 'Save & Publish GSL Page'}</span>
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
            { id: 'config', label: 'MCC Config & Links', icon: Settings },
            { id: 'programs', label: `Official Programs (${gsl.programs.length})`, icon: GraduationCap },
            { id: 'incoming', label: `Incoming Chapters (${gsl.incomingChapters.length})`, icon: PlaneLanding },
            { id: 'outbound', label: `Outbound Chapters (${gsl.outboundChapters.length})`, icon: PlaneTakeoff },
            { id: 'committee', label: `Selection Committee (${gsl.selectionCommittee.length})`, icon: Users },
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

      {/* TAB 1: CONFIG */}
      {activeTab === 'config' && (
        <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Partner Organization Name
              </label>
              <input
                type="text"
                value={gsl.config.organizationName}
                onChange={(e) =>
                  setGsl((prev) => ({
                    ...prev,
                    config: { ...prev.config, organizationName: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                WIJNA Role Label
              </label>
              <input
                type="text"
                value={gsl.config.wijnaRoleLabel}
                onChange={(e) =>
                  setGsl((prev) => ({
                    ...prev,
                    config: { ...prev.config, wijnaRoleLabel: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Official Partnership Statement
            </label>
            <textarea
              rows={2}
              value={gsl.config.partnerStatement}
              onChange={(e) =>
                setGsl((prev) => ({
                  ...prev,
                  config: { ...prev.config, partnerStatement: e.target.value },
                }))
              }
              className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                MCC Official Email
              </label>
              <input
                type="email"
                value={gsl.config.mccOfficialEmail}
                onChange={(e) =>
                  setGsl((prev) => ({
                    ...prev,
                    config: { ...prev.config, mccOfficialEmail: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                MCC Contact URL
              </label>
              <input
                type="url"
                value={gsl.config.mccContactUrl}
                onChange={(e) =>
                  setGsl((prev) => ({
                    ...prev,
                    config: { ...prev.config, mccContactUrl: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">GSL Overview URL</label>
              <input
                type="url"
                value={gsl.config.gslOverviewUrl}
                onChange={(e) =>
                  setGsl((prev) => ({
                    ...prev,
                    config: { ...prev.config, gslOverviewUrl: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">YAMEN URL</label>
              <input
                type="url"
                value={gsl.config.yamenUrl}
                onChange={(e) =>
                  setGsl((prev) => ({
                    ...prev,
                    config: { ...prev.config, yamenUrl: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">IVEP URL</label>
              <input
                type="url"
                value={gsl.config.ivepUrl}
                onChange={(e) =>
                  setGsl((prev) => ({
                    ...prev,
                    config: { ...prev.config, ivepUrl: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">SALT URL</label>
              <input
                type="url"
                value={gsl.config.saltUrl}
                onChange={(e) =>
                  setGsl((prev) => ({
                    ...prev,
                    config: { ...prev.config, saltUrl: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROGRAMS */}
      {activeTab === 'programs' && (
        <div className="space-y-4">
          {gsl.programs.map((prog, idx) => (
            <div
              key={prog.id}
              className="p-5 rounded-xl border border-stone-200 bg-white space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Acronym</label>
                  <input
                    type="text"
                    value={prog.acronym}
                    onChange={(e) => {
                      const next = [...gsl.programs];
                      next[idx] = { ...next[idx], acronym: e.target.value };
                      setGsl((prev) => ({ ...prev, programs: next }));
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-stone-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={prog.fullName}
                    onChange={(e) => {
                      const next = [...gsl.programs];
                      next[idx] = { ...next[idx], fullName: e.target.value };
                      setGsl((prev) => ({ ...prev, programs: next }));
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Ownership Label
                </label>
                <input
                  type="text"
                  value={prog.ownershipLabel}
                  onChange={(e) => {
                    const next = [...gsl.programs];
                    next[idx] = { ...next[idx], ownershipLabel: e.target.value };
                    setGsl((prev) => ({ ...prev, programs: next }));
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={prog.description}
                  onChange={(e) => {
                    const next = [...gsl.programs];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setGsl((prev) => ({ ...prev, programs: next }));
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Learn More Button Label
                  </label>
                  <input
                    type="text"
                    value={prog.learnMoreLabel}
                    onChange={(e) => {
                      const next = [...gsl.programs];
                      next[idx] = { ...next[idx], learnMoreLabel: e.target.value };
                      setGsl((prev) => ({ ...prev, programs: next }));
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Learn More URL
                  </label>
                  <input
                    type="url"
                    value={prog.learnMoreUrl}
                    onChange={(e) => {
                      const next = [...gsl.programs];
                      next[idx] = { ...next[idx], learnMoreUrl: e.target.value };
                      setGsl((prev) => ({ ...prev, programs: next }));
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: INCOMING CHAPTERS */}
      {activeTab === 'incoming' &&
        renderChapterList(
          gsl.incomingChapters,
          (next) => setGsl((prev) => ({ ...prev, incomingChapters: next })),
          'incoming'
        )}

      {/* TAB 4: OUTBOUND CHAPTERS */}
      {activeTab === 'outbound' &&
        renderChapterList(
          gsl.outboundChapters,
          (next) => setGsl((prev) => ({ ...prev, outboundChapters: next })),
          'outbound'
        )}

      {/* TAB 5: SELECTION COMMITTEE */}
      {activeTab === 'committee' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                const newMember: GslSelectionCommitteeMemberRecord = {
                  id: `committee-${Date.now()}`,
                  name: 'New Committee Member',
                  committeeRole: 'Selection Committee Member',
                  location: 'Indonesia',
                  focusNote: 'Program mentoring and cross-cultural accompaniment.',
                  imageUrl: 'asset:gsl-committee-1',
                  imageAlt: 'Committee member portrait',
                };
                setGsl((prev) => ({
                  ...prev,
                  selectionCommittee: [...prev.selectionCommittee, newMember],
                }));
              }}
              className="px-3.5 py-2 rounded-lg border border-[#165B68]/40 text-[#165B68] hover:bg-teal-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Committee Member</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gsl.selectionCommittee.map((member, idx) => (
              <div
                key={member.id}
                className="p-5 rounded-xl border border-stone-200 bg-white space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={member.name}
                    onChange={(e) => {
                      const next = [...gsl.selectionCommittee];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setGsl((prev) => ({ ...prev, selectionCommittee: next }));
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 text-sm font-bold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setGsl((prev) => ({
                        ...prev,
                        selectionCommittee: prev.selectionCommittee.filter((_, i) => i !== idx),
                      }))
                    }
                    className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Role"
                    value={member.committeeRole}
                    onChange={(e) => {
                      const next = [...gsl.selectionCommittee];
                      next[idx] = { ...next[idx], committeeRole: e.target.value };
                      setGsl((prev) => ({ ...prev, selectionCommittee: next }));
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={member.location}
                    onChange={(e) => {
                      const next = [...gsl.selectionCommittee];
                      next[idx] = { ...next[idx], location: e.target.value };
                      setGsl((prev) => ({ ...prev, selectionCommittee: next }));
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs"
                  />
                </div>

                <textarea
                  rows={2}
                  value={member.focusNote}
                  onChange={(e) => {
                    const next = [...gsl.selectionCommittee];
                    next[idx] = { ...next[idx], focusNote: e.target.value };
                    setGsl((prev) => ({ ...prev, selectionCommittee: next }));
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-xs"
                />

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={member.imageUrl}
                    onChange={(e) => {
                      const next = [...gsl.selectionCommittee];
                      next[idx] = { ...next[idx], imageUrl: e.target.value };
                      setGsl((prev) => ({ ...prev, selectionCommittee: next }));
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs"
                  />
                  <label className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingKey === `comm-${idx}` ? '...' : 'Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleUploadPhoto(file, `comm-${idx}`, (url) => {
                            const next = [...gsl.selectionCommittee];
                            next[idx] = { ...next[idx], imageUrl: url };
                            setGsl((prev) => ({ ...prev, selectionCommittee: next }));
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
        </div>
      )}
    </div>
  );
};
