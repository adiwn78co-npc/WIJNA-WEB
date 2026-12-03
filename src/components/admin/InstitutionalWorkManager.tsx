import React, { useState, useEffect } from 'react';
import {
  Save,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Compass,
  Briefcase,
  BookMarked,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  InstitutionalWorkCmsBundle,
  PublicationCmsRecord,
} from '../../types/siteContent';
import { useLanguage } from '../../context/LanguageContext';
import { AdminImageControl } from './AdminImageControl';
import { BilingualField } from './BilingualField';

type InstTab = 'vision-mission' | 'what-we-do' | 'publications';

const REPORT_TYPES: { id: 'impact' | 'meal' | 'project-reports'; label: string; labelId: string }[] = [
  { id: 'impact', label: 'Impact Report', labelId: 'Laporan Dampak' },
  { id: 'meal', label: 'MEAL Study', labelId: 'Studi MEAL' },
  { id: 'project-reports', label: 'Project Report', labelId: 'Laporan Proyek' },
];

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

export const InstitutionalWorkManager: React.FC = () => {
  const { siteContent, updateInstitutionalWorkBundle, uploadSiteContentImage } = useCms();
  const { getCmsIdField, patchCmsTranslations } = useLanguage();

  const [activeTab, setActiveTab] = useState<InstTab>('vision-mission');
  const [draft, setDraft] = useState<InstitutionalWorkCmsBundle>(siteContent.institutionalWork);
  const [selectedPubId, setSelectedPubId] = useState<string>(
    siteContent.institutionalWork.publications[0]?.id || ''
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [confirmDeletePubId, setConfirmDeletePubId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const [visionId, setVisionId] = useState(() =>
    getCmsIdField('institutional', 'vision', 'visionStatement')
  );
  const [missionIdMap, setMissionIdMap] = useState<
    Record<string, { title: string; description: string }>
  >(() => {
    const m: Record<string, { title: string; description: string }> = {};
    for (const item of siteContent.institutionalWork.missionStatements) {
      m[item.number] = {
        title: getCmsIdField('institutional', `mission-${item.number}`, 'title'),
        description: getCmsIdField('institutional', `mission-${item.number}`, 'description'),
      };
    }
    return m;
  });
  const [wwdIdMap, setWwdIdMap] = useState<
    Record<string, { title: string; description: string }>
  >(() => {
    const m: Record<string, { title: string; description: string }> = {};
    for (const item of siteContent.institutionalWork.whatWeDoItems) {
      m[item.number] = {
        title: getCmsIdField('institutional', `wwd-${item.number}`, 'title'),
        description: getCmsIdField('institutional', `wwd-${item.number}`, 'description'),
      };
    }
    return m;
  });
  const [pubIdMap, setPubIdMap] = useState<
    Record<
      string,
      {
        projectName: string;
        documentTitle: string;
        reportTypeLabel: string;
        abstract: string;
        executiveSummary: string;
        keyFindings: string;
        methodology: string;
      }
    >
  >(() => {
    const m: Record<
      string,
      {
        projectName: string;
        documentTitle: string;
        reportTypeLabel: string;
        abstract: string;
        executiveSummary: string;
        keyFindings: string;
        methodology: string;
      }
    > = {};
    for (const p of siteContent.institutionalWork.publications) {
      m[p.id] = {
        projectName: getCmsIdField('institutional', p.id, 'projectName'),
        documentTitle: getCmsIdField('institutional', p.id, 'documentTitle'),
        reportTypeLabel: getCmsIdField('institutional', p.id, 'reportTypeLabel'),
        abstract: getCmsIdField('institutional', p.id, 'abstract'),
        executiveSummary: getCmsIdField('institutional', p.id, 'executiveSummary'),
        keyFindings: getCmsIdField('institutional', p.id, 'keyFindings'),
        methodology: getCmsIdField('institutional', p.id, 'methodology'),
      };
    }
    return m;
  });

  useEffect(() => {
    setDraft(siteContent.institutionalWork);
    setVisionId(getCmsIdField('institutional', 'vision', 'visionStatement'));
    const mm: Record<string, { title: string; description: string }> = {};
    for (const item of siteContent.institutionalWork.missionStatements) {
      mm[item.number] = {
        title: getCmsIdField('institutional', `mission-${item.number}`, 'title'),
        description: getCmsIdField('institutional', `mission-${item.number}`, 'description'),
      };
    }
    setMissionIdMap(mm);
    const wm: Record<string, { title: string; description: string }> = {};
    for (const item of siteContent.institutionalWork.whatWeDoItems) {
      wm[item.number] = {
        title: getCmsIdField('institutional', `wwd-${item.number}`, 'title'),
        description: getCmsIdField('institutional', `wwd-${item.number}`, 'description'),
      };
    }
    setWwdIdMap(wm);
    const pm: Record<
      string,
      {
        projectName: string;
        documentTitle: string;
        reportTypeLabel: string;
        abstract: string;
        executiveSummary: string;
        keyFindings: string;
        methodology: string;
      }
    > = {};
    for (const p of siteContent.institutionalWork.publications) {
      pm[p.id] = {
        projectName: getCmsIdField('institutional', p.id, 'projectName'),
        documentTitle: getCmsIdField('institutional', p.id, 'documentTitle'),
        reportTypeLabel: getCmsIdField('institutional', p.id, 'reportTypeLabel'),
        abstract: getCmsIdField('institutional', p.id, 'abstract'),
        executiveSummary: getCmsIdField('institutional', p.id, 'executiveSummary'),
        keyFindings: getCmsIdField('institutional', p.id, 'keyFindings'),
        methodology: getCmsIdField('institutional', p.id, 'methodology'),
      };
    }
    setPubIdMap(pm);
    if (
      siteContent.institutionalWork.publications.length > 0 &&
      !siteContent.institutionalWork.publications.some((p) => p.id === selectedPubId)
    ) {
      setSelectedPubId(siteContent.institutionalWork.publications[0].id);
    }
  }, [siteContent.institutionalWork, selectedPubId, getCmsIdField]);

  const selectedPub = draft.publications.find((p) => p.id === selectedPubId) || null;

  const updatePubId = (
    id: string,
    patch: Partial<{
      projectName: string;
      documentTitle: string;
      reportTypeLabel: string;
      abstract: string;
      executiveSummary: string;
      keyFindings: string;
      methodology: string;
    }>
  ) => {
    setPubIdMap((prev) => ({
      ...prev,
      [id]: {
        projectName: prev[id]?.projectName ?? '',
        documentTitle: prev[id]?.documentTitle ?? '',
        reportTypeLabel: prev[id]?.reportTypeLabel ?? '',
        abstract: prev[id]?.abstract ?? '',
        executiveSummary: prev[id]?.executiveSummary ?? '',
        keyFindings: prev[id]?.keyFindings ?? '',
        methodology: prev[id]?.methodology ?? '',
        ...patch,
      },
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setFeedback(null);
    const res = await updateInstitutionalWorkBundle(draft);
    if (res.success) {
      await patchCmsTranslations([
        {
          section: 'institutional',
          recordId: 'vision',
          en: { visionStatement: draft.visionStatement },
          id: { visionStatement: visionId },
        },
        ...draft.missionStatements.map((m) => ({
          section: 'institutional',
          recordId: `mission-${m.number}`,
          en: { title: m.title, description: m.description },
          id: {
            title: missionIdMap[m.number]?.title ?? '',
            description: missionIdMap[m.number]?.description ?? '',
          },
        })),
        ...draft.whatWeDoItems.map((w) => ({
          section: 'institutional',
          recordId: `wwd-${w.number}`,
          en: { title: w.title, description: w.description },
          id: {
            title: wwdIdMap[w.number]?.title ?? '',
            description: wwdIdMap[w.number]?.description ?? '',
          },
        })),
        ...draft.publications.map((p) => {
          const typeFallbackId =
            REPORT_TYPES.find((r) => r.id === p.reportType)?.labelId || '';
          const entryId = pubIdMap[p.id];
          return {
            section: 'institutional',
            recordId: p.id,
            en: {
              projectName: p.projectName,
              documentTitle: p.documentTitle,
              reportTypeLabel: p.reportTypeLabel,
              abstract: p.abstract,
              executiveSummary: p.executiveSummary,
              keyFindings: (p.keyFindings || []).join('\n'),
              methodology: p.methodology,
            },
            id: {
              projectName: entryId?.projectName ?? '',
              documentTitle: entryId?.documentTitle ?? '',
              reportTypeLabel: entryId?.reportTypeLabel || typeFallbackId,
              abstract: entryId?.abstract ?? '',
              executiveSummary: entryId?.executiveSummary ?? '',
              keyFindings: entryId?.keyFindings ?? '',
              methodology: entryId?.methodology ?? '',
            },
          };
        }),
      ]);
      setIsSaving(false);
      setFeedback({
        type: 'success',
        text: 'Vision, Mission, What We Do, and Publications library (EN & ID) saved and published.',
      });
    } else {
      setIsSaving(false);
      setFeedback({
        type: 'error',
        text: res.error || 'Failed to save institutional work content.',
      });
    }
  };

  const handleAddPublication = () => {
    const newId = `pub-${Date.now()}`;
    const newPub: PublicationCmsRecord = {
      id: newId,
      projectName: 'New Research & Learning Initiative',
      documentTitle: 'New WIJNA Publication Report',
      reportType: 'impact',
      reportTypeLabel: 'Impact Report',
      year: String(new Date().getFullYear()),
      datePublished: `January ${new Date().getFullYear()}`,
      coverImage: '',
      coverAccent: '#165B68',
      abstract: 'Concise summary of the publication.',
      executiveSummary: 'Full executive summary of research findings and community learnings.',
      keyFindings: ['Key learning finding #1', 'Key learning finding #2'],
      methodology: 'Participatory action research and community focus groups.',
      leadAuthors: 'WIJNA MEAL & Learning Team',
      partnerOrganizations: ['WIJNA'],
      pageCount: 28,
      fileSize: '2.4 MB',
      display_order: draft.publications.length + 1,
      is_active: true,
    };
    setDraft((prev) => ({
      ...prev,
      publications: [...prev.publications, newPub],
    }));
    updatePubId(newId, { reportTypeLabel: 'Laporan Dampak' });
    setSelectedPubId(newId);
    setConfirmDeletePubId(null);
  };

  const updateSelectedPub = (patch: Partial<PublicationCmsRecord>) => {
    if (!selectedPub) return;
    setDraft((prev) => ({
      ...prev,
      publications: prev.publications.map((p) =>
        p.id === selectedPub.id ? { ...p, ...patch } : p
      ),
    }));
  };

  const handleDeletePub = (id: string) => {
    const next = draft.publications
      .filter((p) => p.id !== id)
      .map((p, i) => ({ ...p, display_order: i + 1 }));
    setDraft((prev) => ({ ...prev, publications: next }));
    setSelectedPubId(next[0]?.id || '');
    setConfirmDeletePubId(null);
  };

  const handleUploadPubCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedPub) return;
    setIsUploading(true);
    setFeedback(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await uploadSiteContentImage(
        file.name,
        dataUrl,
        'Publications & Documents',
        selectedPub.documentTitle
      );
      if (res.success && res.url) {
        updateSelectedPub({ coverImage: res.url });
        setFeedback({ type: 'success', text: 'Publication cover uploaded and optimized.' });
      } else {
        setFeedback({ type: 'error', text: res.error || 'Upload failed.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Could not read image file.' });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <h1 className="text-xl font-extrabold text-[#221F1F]">
            Vision, Mission, What We Do &amp; Publications
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage WIJNA&apos;s institutional identity showcase and research publications repository.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="px-4 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving...' : 'Save & Publish Changes'}</span>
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
        <button
          type="button"
          onClick={() => setActiveTab('vision-mission')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'vision-mission'
              ? 'bg-[#165B68] text-white'
              : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Vision &amp; Mission ({draft.missionStatements.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('what-we-do')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'what-we-do'
              ? 'bg-[#165B68] text-white'
              : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>What We Do ({draft.whatWeDoItems.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('publications')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'publications'
              ? 'bg-[#165B68] text-white'
              : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
          }`}
        >
          <BookMarked className="w-3.5 h-3.5" />
          <span>Publications Library ({draft.publications.length})</span>
        </button>
      </div>

      {/* TAB 1: VISION & MISSION */}
      {activeTab === 'vision-mission' && (
        <div className="space-y-6">
          <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-3">
            <BilingualField
              label="WIJNA Vision Statement (Pernyataan Visi WIJNA)"
              multiline
              rows={3}
              valueId={visionId}
              valueEn={draft.visionStatement}
              onChangeId={setVisionId}
              onChangeEn={(val) => setDraft((prev) => ({ ...prev, visionStatement: val }))}
            />
          </div>

          <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#221F1F] uppercase tracking-wider">
                Mission Statements
              </h2>
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    missionStatements: [
                      ...prev.missionStatements,
                      {
                        number: String(prev.missionStatements.length + 1).padStart(2, '0'),
                        title: 'New Mission Pillar',
                        description: 'Mission description.',
                      },
                    ],
                  }))
                }
                className="px-3 py-1.5 rounded-lg border border-[#165B68]/40 text-[#165B68] hover:bg-teal-50 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Mission</span>
              </button>
            </div>

            <div className="space-y-3">
              {draft.missionStatements.map((item, idx) => (
                <div
                  key={`${item.number}-${idx}`}
                  className="p-4 rounded-xl border border-stone-200 bg-stone-50/40 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-stone-600">No:</span>
                      <input
                        type="text"
                        value={item.number}
                        onChange={(e) => {
                          const next = [...draft.missionStatements];
                          next[idx] = { ...next[idx], number: e.target.value };
                          setDraft((prev) => ({ ...prev, missionStatements: next }));
                        }}
                        className="w-16 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-bold text-center"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          missionStatements: prev.missionStatements.filter((_, i) => i !== idx),
                        }))
                      }
                      className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <BilingualField
                    label="Mission Title"
                    compact
                    valueId={missionIdMap[item.number]?.title ?? ''}
                    valueEn={item.title}
                    onChangeId={(val) =>
                      setMissionIdMap((prev) => ({
                        ...prev,
                        [item.number]: {
                          description: prev[item.number]?.description ?? '',
                          title: val,
                        },
                      }))
                    }
                    onChangeEn={(val) => {
                      const next = [...draft.missionStatements];
                      next[idx] = { ...next[idx], title: val };
                      setDraft((prev) => ({ ...prev, missionStatements: next }));
                    }}
                  />
                  <BilingualField
                    label="Mission Description"
                    multiline
                    rows={2}
                    compact
                    valueId={missionIdMap[item.number]?.description ?? ''}
                    valueEn={item.description}
                    onChangeId={(val) =>
                      setMissionIdMap((prev) => ({
                        ...prev,
                        [item.number]: {
                          title: prev[item.number]?.title ?? '',
                          description: val,
                        },
                      }))
                    }
                    onChangeEn={(val) => {
                      const next = [...draft.missionStatements];
                      next[idx] = { ...next[idx], description: val };
                      setDraft((prev) => ({ ...prev, missionStatements: next }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WHAT WE DO */}
      {activeTab === 'what-we-do' && (
        <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#221F1F] uppercase tracking-wider">
              Practice Areas (What We Do)
            </h2>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  whatWeDoItems: [
                    ...prev.whatWeDoItems,
                    {
                      number: String(prev.whatWeDoItems.length + 1).padStart(2, '0'),
                      title: 'New Practice Area',
                      description: 'Describe this practice area.',
                    },
                  ],
                }))
              }
              className="px-3 py-1.5 rounded-lg border border-[#165B68]/40 text-[#165B68] hover:bg-teal-50 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Practice Area</span>
            </button>
          </div>

          <div className="space-y-4">
            {draft.whatWeDoItems.map((item, idx) => (
              <div
                key={`${item.number}-${idx}`}
                className="p-4 rounded-xl border border-stone-200 bg-stone-50/40 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-stone-600">No:</span>
                    <input
                      type="text"
                      value={item.number}
                      onChange={(e) => {
                        const next = [...draft.whatWeDoItems];
                        next[idx] = { ...next[idx], number: e.target.value };
                        setDraft((prev) => ({ ...prev, whatWeDoItems: next }));
                      }}
                      className="w-14 px-2 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-bold text-center"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        whatWeDoItems: prev.whatWeDoItems.filter((_, i) => i !== idx),
                      }))
                    }
                    className="p-1.5 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <BilingualField
                  label="Practice Area Title"
                  compact
                  valueId={wwdIdMap[item.number]?.title ?? ''}
                  valueEn={item.title}
                  onChangeId={(val) =>
                    setWwdIdMap((prev) => ({
                      ...prev,
                      [item.number]: {
                        description: prev[item.number]?.description ?? '',
                        title: val,
                      },
                    }))
                  }
                  onChangeEn={(val) => {
                    const next = [...draft.whatWeDoItems];
                    next[idx] = { ...next[idx], title: val };
                    setDraft((prev) => ({ ...prev, whatWeDoItems: next }));
                  }}
                />
                <BilingualField
                  label="Practice Area Description"
                  multiline
                  rows={3}
                  compact
                  valueId={wwdIdMap[item.number]?.description ?? ''}
                  valueEn={item.description}
                  onChangeId={(val) =>
                    setWwdIdMap((prev) => ({
                      ...prev,
                      [item.number]: {
                        title: prev[item.number]?.title ?? '',
                        description: val,
                      },
                    }))
                  }
                  onChangeEn={(val) => {
                    const next = [...draft.whatWeDoItems];
                    next[idx] = { ...next[idx], description: val };
                    setDraft((prev) => ({ ...prev, whatWeDoItems: next }));
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PUBLICATIONS */}
      {activeTab === 'publications' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            <button
              type="button"
              onClick={handleAddPublication}
              className="w-full py-2.5 px-3.5 rounded-lg border border-dashed border-[#165B68]/50 text-[#165B68] hover:bg-teal-50/60 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Publication / Report</span>
            </button>

            <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
              {draft.publications.map((pub) => (
                <div
                  key={pub.id}
                  onClick={() => {
                    setSelectedPubId(pub.id);
                    setConfirmDeletePubId(null);
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    selectedPubId === pub.id
                      ? 'border-[#165B68] bg-teal-50/40'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">
                      {pub.reportTypeLabel} · {pub.year}
                    </span>
                    {!pub.is_active && (
                      <span className="text-[10px] text-stone-400 font-semibold">Hidden</span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-[#221F1F] mt-1 line-clamp-2">
                    {pub.documentTitle}
                  </p>
                  <p className="text-[11px] text-stone-500 truncate mt-0.5">{pub.projectName}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            {selectedPub ? (
              <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
                  <div className="min-w-0">
                    <h2 className="text-base font-extrabold text-[#221F1F] truncate">
                      {selectedPub.documentTitle}
                    </h2>
                    <p className="text-[11px] text-stone-400">
                      {selectedPub.projectName} · {selectedPub.datePublished}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateSelectedPub({ is_active: !selectedPub.is_active })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                        selectedPub.is_active
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-stone-100 border-stone-200 text-stone-600'
                      }`}
                    >
                      {selectedPub.is_active ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Published</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>

                    {confirmDeletePubId === selectedPub.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeletePub(selectedPub.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeletePubId(null)}
                          className="px-2.5 py-1.5 rounded-lg bg-stone-100 text-stone-700 text-xs font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeletePubId(selectedPub.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <BilingualField
                  label="Document Title"
                  compact
                  valueId={pubIdMap[selectedPub.id]?.documentTitle ?? ''}
                  valueEn={selectedPub.documentTitle}
                  onChangeId={(val) => updatePubId(selectedPub.id, { documentTitle: val })}
                  onChangeEn={(val) => updateSelectedPub({ documentTitle: val })}
                />

                <BilingualField
                  label="Project / Program Name"
                  compact
                  valueId={pubIdMap[selectedPub.id]?.projectName ?? ''}
                  valueEn={selectedPub.projectName}
                  onChangeId={(val) => updatePubId(selectedPub.id, { projectName: val })}
                  onChangeEn={(val) => updateSelectedPub({ projectName: val })}
                />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Report Type
                    </label>
                    <select
                      value={selectedPub.reportType}
                      onChange={(e) => {
                        const val = e.target.value as 'impact' | 'meal' | 'project-reports';
                        const opt = REPORT_TYPES.find((r) => r.id === val);
                        updateSelectedPub({ reportType: val, reportTypeLabel: opt?.label || val });
                        if (opt) updatePubId(selectedPub.id, { reportTypeLabel: opt.labelId });
                      }}
                      className="w-full px-2.5 py-2 rounded-lg border border-stone-200 bg-white text-xs"
                    >
                      {REPORT_TYPES.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Year</label>
                    <input
                      type="text"
                      value={selectedPub.year}
                      onChange={(e) => updateSelectedPub({ year: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-lg border border-stone-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Pages</label>
                    <input
                      type="number"
                      value={selectedPub.pageCount}
                      onChange={(e) =>
                        updateSelectedPub({ pageCount: Number(e.target.value) || 1 })
                      }
                      className="w-full px-2.5 py-2 rounded-lg border border-stone-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">File Size</label>
                    <input
                      type="text"
                      value={selectedPub.fileSize}
                      onChange={(e) => updateSelectedPub({ fileSize: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-lg border border-stone-200 text-xs"
                    />
                  </div>
                </div>

                <BilingualField
                  label="Abstract"
                  multiline
                  rows={2}
                  compact
                  valueId={pubIdMap[selectedPub.id]?.abstract ?? ''}
                  valueEn={selectedPub.abstract}
                  onChangeId={(val) => updatePubId(selectedPub.id, { abstract: val })}
                  onChangeEn={(val) => updateSelectedPub({ abstract: val })}
                />

                <BilingualField
                  label="Executive Summary"
                  multiline
                  rows={3}
                  compact
                  valueId={pubIdMap[selectedPub.id]?.executiveSummary ?? ''}
                  valueEn={selectedPub.executiveSummary}
                  onChangeId={(val) => updatePubId(selectedPub.id, { executiveSummary: val })}
                  onChangeEn={(val) => updateSelectedPub({ executiveSummary: val })}
                />

                <BilingualField
                  label="Key Findings"
                  helperText="Satu temuan per baris / One finding per line"
                  multiline
                  rows={3}
                  compact
                  valueId={pubIdMap[selectedPub.id]?.keyFindings ?? ''}
                  valueEn={(selectedPub.keyFindings || []).join('\n')}
                  onChangeId={(val) => updatePubId(selectedPub.id, { keyFindings: val })}
                  onChangeEn={(val) =>
                    updateSelectedPub({
                      keyFindings: val
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />

                <BilingualField
                  label="Methodology"
                  compact
                  valueId={pubIdMap[selectedPub.id]?.methodology ?? ''}
                  valueEn={selectedPub.methodology}
                  onChangeId={(val) => updatePubId(selectedPub.id, { methodology: val })}
                  onChangeEn={(val) => updateSelectedPub({ methodology: val })}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Lead Authors
                    </label>
                    <input
                      type="text"
                      value={selectedPub.leadAuthors}
                      onChange={(e) => updateSelectedPub({ leadAuthors: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Partner Organizations (Comma separated)
                    </label>
                    <input
                      type="text"
                      value={(selectedPub.partnerOrganizations || []).join(', ')}
                      onChange={(e) =>
                        updateSelectedPub({
                          partnerOrganizations: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <AdminImageControl
                    label="Publication Cover Photo"
                    value={selectedPub.coverImage}
                    onChange={(url) => updateSelectedPub({ coverImage: url })}
                    category="Publications & Documents"
                    aspectClass="aspect-[3/4]"
                    focalPosition={selectedPub.focal_position || 'center'}
                    onFocalChange={(pos) => updateSelectedPub({ focal_position: pos })}
                    altText={selectedPub.coverAlt || ''}
                    onAltChange={(alt) => updateSelectedPub({ coverAlt: alt })}
                    helperText="Rasio sampul vertikal (3:4). Atur titik fokus agar subjek utama tetap terlihat rapi."
                  />
                  <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
                    <span className="text-xs text-stone-700 font-bold">Cover Accent Color:</span>
                    <input
                      type="color"
                      value={selectedPub.coverAccent}
                      onChange={(e) => updateSelectedPub({ coverAccent: e.target.value })}
                      className="w-8 h-8 rounded border border-stone-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={selectedPub.coverAccent}
                      onChange={(e) => updateSelectedPub({ coverAccent: e.target.value })}
                      className="w-32 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-stone-500 border border-dashed border-stone-200 rounded-xl">
                Select or add a publication to edit.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
