import React, { useState, useEffect } from 'react';
import {
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Settings,
  GraduationCap,
  PlaneLanding,
  PlaneTakeoff,
  Users,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useLanguage, BilingualCmsPatchEntry } from '../../context/LanguageContext';
import {
  ProgramsCmsBundle,
  GslExperienceChapterRecord,
  GslSelectionCommitteeMemberRecord,
} from '../../types/siteContent';
import { AdminImageControl } from './AdminImageControl';
import { BilingualField } from './BilingualField';

type GslTab = 'config' | 'programs' | 'incoming' | 'outbound' | 'committee';

interface GslConfigIdState {
  wijnaRoleLabel: string;
  partnerStatement: string;
}

interface GslProgramIdState {
  fullName: string;
  ownershipLabel: string;
  description: string;
  learnMoreLabel: string;
}

interface GslChapterIdState {
  title: string;
  subtitle: string;
  shortTag: string;
  photoCaption: string;
  summary: string;
}

interface GslCommitteeIdState {
  committeeRole: string;
  focusNote: string;
}

export const GlobalServiceLearningManager: React.FC = () => {
  const { siteContent, updateProgramsBundle } = useCms();
  const { bilingualBundle, getCmsIdField, patchCmsTranslations } = useLanguage();

  const [activeTab, setActiveTab] = useState<GslTab>('config');
  const [gsl, setGsl] = useState<ProgramsCmsBundle['gsl']>(siteContent.programs.gsl);
  const [configId, setConfigId] = useState<GslConfigIdState>({
    wijnaRoleLabel: '',
    partnerStatement: '',
  });
  const [programsId, setProgramsId] = useState<Record<string, GslProgramIdState>>({});
  const [incomingId, setIncomingId] = useState<Record<string, GslChapterIdState>>({});
  const [outboundId, setOutboundId] = useState<Record<string, GslChapterIdState>>({});
  const [committeeId, setCommitteeId] = useState<Record<string, GslCommitteeIdState>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    const src = siteContent.programs.gsl;
    setGsl(src);

    setConfigId({
      wijnaRoleLabel: getCmsIdField('gsl', 'config', 'wijnaRoleLabel'),
      partnerStatement: getCmsIdField('gsl', 'config', 'partnerStatement'),
    });

    const nextProgramsId: Record<string, GslProgramIdState> = {};
    src.programs.forEach((prog) => {
      nextProgramsId[prog.id] = {
        fullName: getCmsIdField('gsl', prog.id, 'fullName'),
        ownershipLabel: getCmsIdField('gsl', prog.id, 'ownershipLabel'),
        description: getCmsIdField('gsl', prog.id, 'description'),
        learnMoreLabel: getCmsIdField('gsl', prog.id, 'learnMoreLabel'),
      };
    });
    setProgramsId(nextProgramsId);

    const nextIncomingId: Record<string, GslChapterIdState> = {};
    src.incomingChapters.forEach((ch) => {
      const recId = `incoming-${ch.index}`;
      nextIncomingId[recId] = {
        title: getCmsIdField('gsl', recId, 'title'),
        subtitle: getCmsIdField('gsl', recId, 'subtitle'),
        shortTag: getCmsIdField('gsl', recId, 'shortTag'),
        photoCaption: getCmsIdField('gsl', recId, 'photoCaption'),
        summary: getCmsIdField('gsl', recId, 'summary'),
      };
    });
    setIncomingId(nextIncomingId);

    const nextOutboundId: Record<string, GslChapterIdState> = {};
    src.outboundChapters.forEach((ch) => {
      const recId = `outbound-${ch.index}`;
      nextOutboundId[recId] = {
        title: getCmsIdField('gsl', recId, 'title'),
        subtitle: getCmsIdField('gsl', recId, 'subtitle'),
        shortTag: getCmsIdField('gsl', recId, 'shortTag'),
        photoCaption: getCmsIdField('gsl', recId, 'photoCaption'),
        summary: getCmsIdField('gsl', recId, 'summary'),
      };
    });
    setOutboundId(nextOutboundId);

    const nextCommitteeId: Record<string, GslCommitteeIdState> = {};
    src.selectionCommittee.forEach((cm) => {
      nextCommitteeId[cm.id] = {
        committeeRole: getCmsIdField('gsl', cm.id, 'committeeRole'),
        focusNote: getCmsIdField('gsl', cm.id, 'focusNote'),
      };
    });
    setCommitteeId(nextCommitteeId);
  }, [siteContent.programs.gsl, bilingualBundle, getCmsIdField]);

  const handleSave = async () => {
    setIsSaving(true);
    setFeedback(null);
    const res = await updateProgramsBundle({
      ...siteContent.programs,
      gsl,
    });
    if (!res.success) {
      setIsSaving(false);
      setFeedback({ type: 'error', text: res.error || 'Failed to save GSL content.' });
      return;
    }

    const entries: BilingualCmsPatchEntry[] = [
      {
        section: 'gsl',
        recordId: 'config',
        en: {
          wijnaRoleLabel: gsl.config.wijnaRoleLabel,
          partnerStatement: gsl.config.partnerStatement,
        },
        id: {
          wijnaRoleLabel: configId.wijnaRoleLabel,
          partnerStatement: configId.partnerStatement,
        },
      },
      ...gsl.programs.map((prog) => {
        const idVals = programsId[prog.id] || {
          fullName: '',
          ownershipLabel: '',
          description: '',
          learnMoreLabel: '',
        };
        return {
          section: 'gsl',
          recordId: prog.id,
          en: {
            fullName: prog.fullName,
            ownershipLabel: prog.ownershipLabel,
            description: prog.description,
            learnMoreLabel: prog.learnMoreLabel,
          },
          id: {
            fullName: idVals.fullName,
            ownershipLabel: idVals.ownershipLabel,
            description: idVals.description,
            learnMoreLabel: idVals.learnMoreLabel,
          },
        };
      }),
      ...gsl.incomingChapters.map((ch) => {
        const recId = `incoming-${ch.index}`;
        const idVals = incomingId[recId] || {
          title: '',
          subtitle: '',
          shortTag: '',
          photoCaption: '',
          summary: '',
        };
        return {
          section: 'gsl',
          recordId: recId,
          en: {
            title: ch.title,
            subtitle: ch.subtitle,
            shortTag: ch.shortTag,
            photoCaption: ch.photoCaption,
            summary: ch.summary,
          },
          id: {
            title: idVals.title,
            subtitle: idVals.subtitle,
            shortTag: idVals.shortTag,
            photoCaption: idVals.photoCaption,
            summary: idVals.summary,
          },
        };
      }),
      ...gsl.outboundChapters.map((ch) => {
        const recId = `outbound-${ch.index}`;
        const idVals = outboundId[recId] || {
          title: '',
          subtitle: '',
          shortTag: '',
          photoCaption: '',
          summary: '',
        };
        return {
          section: 'gsl',
          recordId: recId,
          en: {
            title: ch.title,
            subtitle: ch.subtitle,
            shortTag: ch.shortTag,
            photoCaption: ch.photoCaption,
            summary: ch.summary,
          },
          id: {
            title: idVals.title,
            subtitle: idVals.subtitle,
            shortTag: idVals.shortTag,
            photoCaption: idVals.photoCaption,
            summary: idVals.summary,
          },
        };
      }),
      ...gsl.selectionCommittee.map((cm) => {
        const idVals = committeeId[cm.id] || { committeeRole: '', focusNote: '' };
        return {
          section: 'gsl',
          recordId: cm.id,
          en: {
            committeeRole: cm.committeeRole,
            focusNote: cm.focusNote,
          },
          id: {
            committeeRole: idVals.committeeRole,
            focusNote: idVals.focusNote,
          },
        };
      }),
    ];

    const i18nRes = await patchCmsTranslations(entries);
    setIsSaving(false);

    if (i18nRes.success) {
      setFeedback({
        type: 'success',
        text: 'Global Service Learning (MCC) page configuration, chapters, and committee saved in English & Bahasa Indonesia.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: i18nRes.error || 'Content saved, but failed to sync bilingual translations.',
      });
    }
  };

  const renderChapterList = (
    list: GslExperienceChapterRecord[],
    setList: (next: GslExperienceChapterRecord[]) => void,
    idMap: Record<string, GslChapterIdState>,
    setIdMap: React.Dispatch<React.SetStateAction<Record<string, GslChapterIdState>>>,
    prefix: 'incoming' | 'outbound'
  ) => (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            const newIdx = String(list.length + 1).padStart(2, '0');
            setList([
              ...list,
              {
                index: newIdx,
                title: 'New Exchange Chapter',
                subtitle: 'Chapter subtitle',
                shortTag: 'Exchange',
                photo: prefix === 'outbound' ? 'asset:gsl-outbound-latam' : 'asset:gsl-host-meal',
                photoAlt: 'GSL exchange participants',
                photoCaption: 'Caption describing the exchange experience.',
                photoLocation: 'Indonesia',
                focal_position: 'center',
                summary: 'Narrative summary of this exchange journey stage.',
              },
            ]);
            const recId = `${prefix}-${newIdx}`;
            setIdMap((prev) => ({
              ...prev,
              [recId]: prev[recId] || {
                title: '',
                subtitle: '',
                shortTag: '',
                photoCaption: '',
                summary: '',
              },
            }));
          }}
          className="px-3.5 py-2 rounded-lg border border-[#165B68]/40 text-[#165B68] hover:bg-teal-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Chapter</span>
        </button>
      </div>

      {list.map((chapter, idx) => {
        const recId = `${prefix}-${chapter.index}`;
        const idVals = idMap[recId] || {
          title: '',
          subtitle: '',
          shortTag: '',
          photoCaption: '',
          summary: '',
        };

        const updateIdField = (field: keyof GslChapterIdState, value: string) => {
          setIdMap((prev) => ({
            ...prev,
            [recId]: {
              ...(prev[recId] || {
                title: '',
                subtitle: '',
                shortTag: '',
                photoCaption: '',
                summary: '',
              }),
              [field]: value,
            },
          }));
        };

        return (
          <div
            key={`${prefix}-${idx}`}
            className="p-5 rounded-xl border border-stone-200 bg-white space-y-4"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-100">
              <div className="flex items-center gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-stone-500 mb-0.5">
                    Chapter #
                  </label>
                  <input
                    type="text"
                    value={chapter.index}
                    onChange={(e) => {
                      const nextIndex = e.target.value;
                      const oldKey = `${prefix}-${chapter.index}`;
                      const newKey = `${prefix}-${nextIndex}`;
                      const next = [...list];
                      next[idx] = { ...next[idx], index: nextIndex };
                      setList(next);
                      if (oldKey !== newKey) {
                        setIdMap((prev) => {
                          const existing = prev[oldKey];
                          if (!existing) return prev;
                          const copy = { ...prev };
                          delete copy[oldKey];
                          copy[newKey] = existing;
                          return copy;
                        });
                      }
                    }}
                    className="w-16 px-2 py-1.5 rounded-lg border border-stone-200 text-xs font-bold text-center"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase text-stone-500 mb-0.5">
                    Location (Shared)
                  </label>
                  <input
                    type="text"
                    value={chapter.photoLocation}
                    onChange={(e) => {
                      const next = [...list];
                      next[idx] = { ...next[idx], photoLocation: e.target.value };
                      setList(next);
                    }}
                    className="w-52 px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                  />
                </div>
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

            <BilingualField
              label="Chapter Title"
              valueId={idVals.title}
              valueEn={chapter.title}
              onChangeId={(val) => updateIdField('title', val)}
              onChangeEn={(val) => {
                const next = [...list];
                next[idx] = { ...next[idx], title: val };
                setList(next);
              }}
              placeholderId="Judul bab pertukaran (Bahasa Indonesia)"
              placeholderEn="Exchange chapter title (English)"
            />

            <BilingualField
              label="Subtitle"
              compact
              valueId={idVals.subtitle}
              valueEn={chapter.subtitle}
              onChangeId={(val) => updateIdField('subtitle', val)}
              onChangeEn={(val) => {
                const next = [...list];
                next[idx] = { ...next[idx], subtitle: val };
                setList(next);
              }}
              placeholderId="Subjudul bab (Bahasa Indonesia)"
              placeholderEn="Chapter subtitle (English)"
            />

            <BilingualField
              label="Short Tag"
              compact
              valueId={idVals.shortTag}
              valueEn={chapter.shortTag}
              onChangeId={(val) => updateIdField('shortTag', val)}
              onChangeEn={(val) => {
                const next = [...list];
                next[idx] = { ...next[idx], shortTag: val };
                setList(next);
              }}
              placeholderId="Tag singkat (Bahasa Indonesia)"
              placeholderEn="Short tag (English)"
            />

            <BilingualField
              label="Summary"
              multiline
              rows={2}
              valueId={idVals.summary}
              valueEn={chapter.summary}
              onChangeId={(val) => updateIdField('summary', val)}
              onChangeEn={(val) => {
                const next = [...list];
                next[idx] = { ...next[idx], summary: val };
                setList(next);
              }}
              placeholderId="Ringkasan naratif tahap pertukaran ini..."
              placeholderEn="Narrative summary of this exchange journey stage..."
            />

            <AdminImageControl
              label="Chapter Photograph"
              value={chapter.photo}
              onChange={(url) => {
                const next = [...list];
                next[idx] = { ...next[idx], photo: url };
                setList(next);
              }}
              category="Volunteer Photography"
              aspectClass="aspect-[16/10]"
              defaultValue={prefix === 'outbound' ? 'asset:gsl-outbound-latam' : 'asset:gsl-host-meal'}
              focalPosition={chapter.focal_position || 'center'}
              onFocalChange={(pos) => {
                const next = [...list];
                next[idx] = { ...next[idx], focal_position: pos };
                setList(next);
              }}
              altText={chapter.photoAlt}
              onAltChange={(alt) => {
                const next = [...list];
                next[idx] = { ...next[idx], photoAlt: alt };
                setList(next);
              }}
            />

            <BilingualField
              label="Photo Caption"
              compact
              valueId={idVals.photoCaption}
              valueEn={chapter.photoCaption}
              onChangeId={(val) => updateIdField('photoCaption', val)}
              onChangeEn={(val) => {
                const next = [...list];
                next[idx] = { ...next[idx], photoCaption: val };
                setList(next);
              }}
              placeholderId="Keterangan foto (Bahasa Indonesia)"
              placeholderEn="Photo caption (English)"
            />
          </div>
        );
      })}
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
            Manage MCC partnership links, YAMEN/IVEP/SALT program cards, incoming &amp; outbound exchange chapters, and selection committee members in Bahasa Indonesia and English.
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
        <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-5">
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Partner Organization Name (Shared)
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

          <BilingualField
            label="WIJNA Role Label"
            valueId={configId.wijnaRoleLabel}
            valueEn={gsl.config.wijnaRoleLabel}
            onChangeId={(val) => setConfigId((prev) => ({ ...prev, wijnaRoleLabel: val }))}
            onChangeEn={(val) =>
              setGsl((prev) => ({
                ...prev,
                config: { ...prev.config, wijnaRoleLabel: val },
              }))
            }
            placeholderId="Label peran WIJNA (Bahasa Indonesia)"
            placeholderEn="WIJNA role label (English)"
          />

          <BilingualField
            label="Official Partnership Statement"
            multiline
            rows={2}
            valueId={configId.partnerStatement}
            valueEn={gsl.config.partnerStatement}
            onChangeId={(val) => setConfigId((prev) => ({ ...prev, partnerStatement: val }))}
            onChangeEn={(val) =>
              setGsl((prev) => ({
                ...prev,
                config: { ...prev.config, partnerStatement: val },
              }))
            }
            placeholderId="Pernyataan kemitraan resmi (Bahasa Indonesia)"
            placeholderEn="Official partnership statement (English)"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-100">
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
          {gsl.programs.map((prog, idx) => {
            const defaultProgramImage =
              prog.id === 'ivep'
                ? 'asset:gsl-host-meal'
                : prog.id === 'salt'
                  ? 'asset:gsl-friendship'
                  : 'asset:gsl-youth-circle';
            const idVals = programsId[prog.id] || {
              fullName: '',
              ownershipLabel: '',
              description: '',
              learnMoreLabel: '',
            };
            const updateProgramId = (field: keyof GslProgramIdState, val: string) => {
              setProgramsId((prev) => ({
                ...prev,
                [prog.id]: {
                  ...(prev[prog.id] || {
                    fullName: '',
                    ownershipLabel: '',
                    description: '',
                    learnMoreLabel: '',
                  }),
                  [field]: val,
                },
              }));
            };

            return (
              <div
                key={prog.id}
                className="p-5 rounded-xl border border-stone-200 bg-white space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Acronym (Shared)
                    </label>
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
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Learn More URL (Shared)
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

                <BilingualField
                  label="Full Name"
                  valueId={idVals.fullName}
                  valueEn={prog.fullName}
                  onChangeId={(val) => updateProgramId('fullName', val)}
                  onChangeEn={(val) => {
                    const next = [...gsl.programs];
                    next[idx] = { ...next[idx], fullName: val };
                    setGsl((prev) => ({ ...prev, programs: next }));
                  }}
                  placeholderId="Nama lengkap program (Bahasa Indonesia)"
                  placeholderEn="Program full name (English)"
                />

                <BilingualField
                  label="Ownership Label"
                  compact
                  valueId={idVals.ownershipLabel}
                  valueEn={prog.ownershipLabel}
                  onChangeId={(val) => updateProgramId('ownershipLabel', val)}
                  onChangeEn={(val) => {
                    const next = [...gsl.programs];
                    next[idx] = { ...next[idx], ownershipLabel: val };
                    setGsl((prev) => ({ ...prev, programs: next }));
                  }}
                  placeholderId="Label penyelenggara program (Bahasa Indonesia)"
                  placeholderEn="Program ownership label (English)"
                />

                <BilingualField
                  label="Description"
                  multiline
                  rows={3}
                  valueId={idVals.description}
                  valueEn={prog.description}
                  onChangeId={(val) => updateProgramId('description', val)}
                  onChangeEn={(val) => {
                    const next = [...gsl.programs];
                    next[idx] = { ...next[idx], description: val };
                    setGsl((prev) => ({ ...prev, programs: next }));
                  }}
                  placeholderId="Deskripsi program pertukaran (Bahasa Indonesia)"
                  placeholderEn="Program description (English)"
                />

                <BilingualField
                  label="Learn More Button Label"
                  compact
                  valueId={idVals.learnMoreLabel}
                  valueEn={prog.learnMoreLabel}
                  onChangeId={(val) => updateProgramId('learnMoreLabel', val)}
                  onChangeEn={(val) => {
                    const next = [...gsl.programs];
                    next[idx] = { ...next[idx], learnMoreLabel: val };
                    setGsl((prev) => ({ ...prev, programs: next }));
                  }}
                  placeholderId="Label tombol selengkapnya (Bahasa Indonesia)"
                  placeholderEn="Learn more button label (English)"
                />

                <AdminImageControl
                  label={`${prog.acronym || 'Program'} Photograph`}
                  value={prog.imageUrl || defaultProgramImage}
                  onChange={(url) => {
                    const next = [...gsl.programs];
                    next[idx] = { ...next[idx], imageUrl: url };
                    setGsl((prev) => ({ ...prev, programs: next }));
                  }}
                  category="Volunteer Photography"
                  aspectClass="aspect-[16/10]"
                  defaultValue={defaultProgramImage}
                  focalPosition={prog.focal_position || 'center'}
                  onFocalChange={(pos) => {
                    const next = [...gsl.programs];
                    next[idx] = { ...next[idx], focal_position: pos };
                    setGsl((prev) => ({ ...prev, programs: next }));
                  }}
                  altText={prog.imageAlt}
                  onAltChange={(alt) => {
                    const next = [...gsl.programs];
                    next[idx] = { ...next[idx], imageAlt: alt };
                    setGsl((prev) => ({ ...prev, programs: next }));
                  }}
                  helperText="Foto ini tampil langsung pada slider YAMEN / IVEP / SALT di halaman Global Service Learning (otomatis dioptimalkan ke WebP)."
                />
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: INCOMING CHAPTERS */}
      {activeTab === 'incoming' &&
        renderChapterList(
          gsl.incomingChapters,
          (next) => setGsl((prev) => ({ ...prev, incomingChapters: next })),
          incomingId,
          setIncomingId,
          'incoming'
        )}

      {/* TAB 4: OUTBOUND CHAPTERS */}
      {activeTab === 'outbound' &&
        renderChapterList(
          gsl.outboundChapters,
          (next) => setGsl((prev) => ({ ...prev, outboundChapters: next })),
          outboundId,
          setOutboundId,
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
                  imageUrl: '/branding/team/fuad-jamil.webp',
                  imageAlt: 'Committee member portrait',
                  focal_position: 'top-center',
                };
                setGsl((prev) => ({
                  ...prev,
                  selectionCommittee: [...prev.selectionCommittee, newMember],
                }));
                setCommitteeId((prev) => ({
                  ...prev,
                  [newMember.id]: { committeeRole: '', focusNote: '' },
                }));
              }}
              className="px-3.5 py-2 rounded-lg border border-[#165B68]/40 text-[#165B68] hover:bg-teal-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Committee Member</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {gsl.selectionCommittee.map((member, idx) => {
              const idVals = committeeId[member.id] || { committeeRole: '', focusNote: '' };
              const updateCommitteeId = (field: keyof GslCommitteeIdState, val: string) => {
                setCommitteeId((prev) => ({
                  ...prev,
                  [member.id]: {
                    ...(prev[member.id] || { committeeRole: '', focusNote: '' }),
                    [field]: val,
                  },
                }));
              };

              return (
                <div
                  key={member.id}
                  className="p-5 rounded-xl border border-stone-200 bg-white space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                      <div>
                        <label className="block text-[11px] font-bold text-stone-600 mb-1">
                          Member Name (Shared)
                        </label>
                        <input
                          type="text"
                          value={member.name}
                          onChange={(e) => {
                            const next = [...gsl.selectionCommittee];
                            next[idx] = { ...next[idx], name: e.target.value };
                            setGsl((prev) => ({ ...prev, selectionCommittee: next }));
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-sm font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-stone-600 mb-1">
                          Location (Shared)
                        </label>
                        <input
                          type="text"
                          placeholder="Location"
                          value={member.location}
                          onChange={(e) => {
                            const next = [...gsl.selectionCommittee];
                            next[idx] = { ...next[idx], location: e.target.value };
                            setGsl((prev) => ({ ...prev, selectionCommittee: next }));
                          }}
                          className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setGsl((prev) => ({
                          ...prev,
                          selectionCommittee: prev.selectionCommittee.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer mt-5"
                      aria-label="Remove committee member"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <BilingualField
                    label="Committee Role"
                    compact
                    valueId={idVals.committeeRole}
                    valueEn={member.committeeRole}
                    onChangeId={(val) => updateCommitteeId('committeeRole', val)}
                    onChangeEn={(val) => {
                      const next = [...gsl.selectionCommittee];
                      next[idx] = { ...next[idx], committeeRole: val };
                      setGsl((prev) => ({ ...prev, selectionCommittee: next }));
                    }}
                    placeholderId="Peran komite seleksi (Bahasa Indonesia)"
                    placeholderEn="Selection committee role (English)"
                  />

                  <BilingualField
                    label="Focus Note"
                    multiline
                    rows={2}
                    compact
                    valueId={idVals.focusNote}
                    valueEn={member.focusNote}
                    onChangeId={(val) => updateCommitteeId('focusNote', val)}
                    onChangeEn={(val) => {
                      const next = [...gsl.selectionCommittee];
                      next[idx] = { ...next[idx], focusNote: val };
                      setGsl((prev) => ({ ...prev, selectionCommittee: next }));
                    }}
                    placeholderId="Catatan fokus pendampingan (Bahasa Indonesia)"
                    placeholderEn="Mentoring & accompaniment focus note (English)"
                  />

                  <AdminImageControl
                    label="Committee Portrait"
                    value={member.imageUrl}
                    onChange={(url) => {
                      const next = [...gsl.selectionCommittee];
                      next[idx] = { ...next[idx], imageUrl: url };
                      setGsl((prev) => ({ ...prev, selectionCommittee: next }));
                    }}
                    category="Volunteer Photography"
                    aspectClass="aspect-[4/5]"
                    defaultValue="/branding/team/fuad-jamil.webp"
                    focalPosition={member.focal_position || 'top-center'}
                    onFocalChange={(pos) => {
                      const next = [...gsl.selectionCommittee];
                      next[idx] = { ...next[idx], focal_position: pos };
                      setGsl((prev) => ({ ...prev, selectionCommittee: next }));
                    }}
                    altText={member.imageAlt}
                    onAltChange={(alt) => {
                      const next = [...gsl.selectionCommittee];
                      next[idx] = { ...next[idx], imageAlt: alt };
                      setGsl((prev) => ({ ...prev, selectionCommittee: next }));
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
