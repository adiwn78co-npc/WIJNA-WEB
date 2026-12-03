import React, { useState, useEffect } from 'react';
import {
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  ShieldCheck,
  Settings,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  PoliciesCmsBundle,
  PolicyDocumentRecord,
  PolicyCategoryId,
} from '../../types/siteContent';

import { useLanguage } from '../../context/LanguageContext';
import { BilingualField } from './BilingualField';

const POLICY_CATEGORIES: { id: PolicyCategoryId; label: string; labelId: string }[] = [
  { id: 'safeguarding', label: 'Safeguarding & Protection', labelId: 'Perlindungan & Pengamanan' },
  { id: 'governance', label: 'Governance & Integrity', labelId: 'Tata Kelola & Integritas' },
  { id: 'operations', label: 'Operations & Ethics', labelId: 'Operasional & Etika' },
];

export const PoliciesManager: React.FC = () => {
  const { siteContent, updatePoliciesBundle } = useCms();
  const { getCmsIdField, patchCmsTranslations } = useLanguage();

  const [activeTab, setActiveTab] = useState<'documents' | 'settings'>('documents');
  const [draft, setDraft] = useState<PoliciesCmsBundle>(siteContent.policies);
  const [selectedId, setSelectedId] = useState<string>(
    siteContent.policies.policies[0]?.id || ''
  );
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const [settingsIdDraft, setSettingsIdDraft] = useState(() => ({
    hero_eyebrow: getCmsIdField('policies', 'settings', 'hero_eyebrow'),
    hero_title: getCmsIdField('policies', 'settings', 'hero_title'),
    hero_description: getCmsIdField('policies', 'settings', 'hero_description'),
    library_eyebrow: getCmsIdField('policies', 'settings', 'library_eyebrow'),
    library_title: getCmsIdField('policies', 'settings', 'library_title'),
    library_description: getCmsIdField('policies', 'settings', 'library_description'),
    request_recipient_note: getCmsIdField('policies', 'settings', 'request_recipient_note'),
  }));

  const [statIdMap, setStatIdMap] = useState<
    Record<string, { value: string; label: string; sublabel: string }>
  >(() => {
    const m: Record<string, { value: string; label: string; sublabel: string }> = {};
    for (const st of siteContent.policies.stats) {
      m[st.id] = {
        value: getCmsIdField('policies', st.id, 'value'),
        label: getCmsIdField('policies', st.id, 'label'),
        sublabel: getCmsIdField('policies', st.id, 'sublabel'),
      };
    }
    return m;
  });

  const [policyIdMap, setPolicyIdMap] = useState<
    Record<
      string,
      {
        policyTypeLabel: string;
        title: string;
        documentTitle: string;
        abstract: string;
        purposeSummary: string;
        coreCommitments: string;
        applicability: string;
        reviewCycle: string;
      }
    >
  >(() => {
    const m: Record<
      string,
      {
        policyTypeLabel: string;
        title: string;
        documentTitle: string;
        abstract: string;
        purposeSummary: string;
        coreCommitments: string;
        applicability: string;
        reviewCycle: string;
      }
    > = {};
    for (const p of siteContent.policies.policies) {
      m[p.id] = {
        policyTypeLabel: getCmsIdField('policies', p.id, 'policyTypeLabel'),
        title: getCmsIdField('policies', p.id, 'title'),
        documentTitle: getCmsIdField('policies', p.id, 'documentTitle'),
        abstract: getCmsIdField('policies', p.id, 'abstract'),
        purposeSummary: getCmsIdField('policies', p.id, 'purposeSummary'),
        coreCommitments: getCmsIdField('policies', p.id, 'coreCommitments'),
        applicability: getCmsIdField('policies', p.id, 'applicability'),
        reviewCycle: getCmsIdField('policies', p.id, 'reviewCycle'),
      };
    }
    return m;
  });

  useEffect(() => {
    setDraft(siteContent.policies);
    setSettingsIdDraft({
      hero_eyebrow: getCmsIdField('policies', 'settings', 'hero_eyebrow'),
      hero_title: getCmsIdField('policies', 'settings', 'hero_title'),
      hero_description: getCmsIdField('policies', 'settings', 'hero_description'),
      library_eyebrow: getCmsIdField('policies', 'settings', 'library_eyebrow'),
      library_title: getCmsIdField('policies', 'settings', 'library_title'),
      library_description: getCmsIdField('policies', 'settings', 'library_description'),
      request_recipient_note: getCmsIdField('policies', 'settings', 'request_recipient_note'),
    });
    const sm: Record<string, { value: string; label: string; sublabel: string }> = {};
    for (const st of siteContent.policies.stats) {
      sm[st.id] = {
        value: getCmsIdField('policies', st.id, 'value'),
        label: getCmsIdField('policies', st.id, 'label'),
        sublabel: getCmsIdField('policies', st.id, 'sublabel'),
      };
    }
    setStatIdMap(sm);
    const pm: Record<
      string,
      {
        policyTypeLabel: string;
        title: string;
        documentTitle: string;
        abstract: string;
        purposeSummary: string;
        coreCommitments: string;
        applicability: string;
        reviewCycle: string;
      }
    > = {};
    for (const p of siteContent.policies.policies) {
      pm[p.id] = {
        policyTypeLabel: getCmsIdField('policies', p.id, 'policyTypeLabel'),
        title: getCmsIdField('policies', p.id, 'title'),
        documentTitle: getCmsIdField('policies', p.id, 'documentTitle'),
        abstract: getCmsIdField('policies', p.id, 'abstract'),
        purposeSummary: getCmsIdField('policies', p.id, 'purposeSummary'),
        coreCommitments: getCmsIdField('policies', p.id, 'coreCommitments'),
        applicability: getCmsIdField('policies', p.id, 'applicability'),
        reviewCycle: getCmsIdField('policies', p.id, 'reviewCycle'),
      };
    }
    setPolicyIdMap(pm);
    if (
      siteContent.policies.policies.length > 0 &&
      !siteContent.policies.policies.some((p) => p.id === selectedId)
    ) {
      setSelectedId(siteContent.policies.policies[0].id);
    }
  }, [siteContent.policies, selectedId, getCmsIdField]);

  const selectedPolicy = draft.policies.find((p) => p.id === selectedId) || null;

  const updatePolicyId = (
    id: string,
    patch: Partial<{
      policyTypeLabel: string;
      title: string;
      documentTitle: string;
      abstract: string;
      purposeSummary: string;
      coreCommitments: string;
      applicability: string;
      reviewCycle: string;
    }>
  ) => {
    setPolicyIdMap((prev) => ({
      ...prev,
      [id]: {
        policyTypeLabel: prev[id]?.policyTypeLabel ?? '',
        title: prev[id]?.title ?? '',
        documentTitle: prev[id]?.documentTitle ?? '',
        abstract: prev[id]?.abstract ?? '',
        purposeSummary: prev[id]?.purposeSummary ?? '',
        coreCommitments: prev[id]?.coreCommitments ?? '',
        applicability: prev[id]?.applicability ?? '',
        reviewCycle: prev[id]?.reviewCycle ?? '',
        ...patch,
      },
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setFeedback(null);
    const res = await updatePoliciesBundle(draft);
    if (res.success) {
      await patchCmsTranslations([
        {
          section: 'policies',
          recordId: 'settings',
          en: {
            hero_eyebrow: draft.settings.hero_eyebrow,
            hero_title: draft.settings.hero_title,
            hero_description: draft.settings.hero_description,
            library_eyebrow: draft.settings.library_eyebrow,
            library_title: draft.settings.library_title,
            library_description: draft.settings.library_description,
            request_recipient_note: draft.settings.request_recipient_note || '',
          },
          id: { ...settingsIdDraft },
        },
        ...draft.stats.map((st) => ({
          section: 'policies',
          recordId: st.id,
          en: {
            value: st.value,
            label: st.label,
            sublabel: st.sublabel,
          },
          id: {
            value: statIdMap[st.id]?.value ?? '',
            label: statIdMap[st.id]?.label ?? '',
            sublabel: statIdMap[st.id]?.sublabel ?? '',
          },
        })),
        ...draft.policies.map((p) => {
          const catFallbackId =
            POLICY_CATEGORIES.find((c) => c.id === p.category)?.labelId || '';
          const entryId = policyIdMap[p.id];
          return {
            section: 'policies',
            recordId: p.id,
            en: {
              policyTypeLabel: p.policyTypeLabel,
              title: p.title,
              documentTitle: p.documentTitle,
              abstract: p.abstract,
              purposeSummary: p.purposeSummary,
              coreCommitments: (p.coreCommitments || []).join('\n'),
              applicability: p.applicability,
              reviewCycle: p.reviewCycle,
            },
            id: {
              policyTypeLabel: entryId?.policyTypeLabel || catFallbackId,
              title: entryId?.title ?? '',
              documentTitle: entryId?.documentTitle ?? '',
              abstract: entryId?.abstract ?? '',
              purposeSummary: entryId?.purposeSummary ?? '',
              coreCommitments: entryId?.coreCommitments ?? '',
              applicability: entryId?.applicability ?? '',
              reviewCycle: entryId?.reviewCycle ?? '',
            },
          };
        }),
      ]);
      setIsSaving(false);
      setFeedback({
        type: 'success',
        text: 'Institutional policies, commitments, and page metrics (EN & ID) saved and published.',
      });
    } else {
      setIsSaving(false);
      setFeedback({ type: 'error', text: res.error || 'Failed to save policies.' });
    }
  };

  const handleAddPolicy = () => {
    const nextNum = draft.policies.length + 1;
    const newId = `policy-${Date.now()}`;
    const newDoc: PolicyDocumentRecord = {
      id: newId,
      code: `POL-${String(nextNum).padStart(2, '0')}`,
      category: 'governance',
      policyTypeLabel: 'Governance & Integrity',
      year: String(new Date().getFullYear()),
      pageCount: 16,
      fileSize: '1.2 MB',
      dateEffective: `January ${new Date().getFullYear()}`,
      title: 'New Institutional Policy',
      documentTitle: 'WIJNA New Institutional Policy Framework',
      abstract: 'Concise summary of the institutional policy scope and purpose.',
      purposeSummary: 'Detailed purpose statement explaining how WIJNA implements this standard.',
      coreCommitments: [
        'Uphold accountability and transparent institutional governance.',
        'Ensure annual compliance review across all staff and partners.',
      ],
      applicability: 'All WIJNA personnel, board members, volunteers, and implementing partners.',
      reviewCycle: 'Reviewed every 2 years by the Executive Board',
      coverImage: 'asset:policy-safeguarding',
      coverAlt: 'Institutional policy cover photograph',
      coverAccent: '#165B68',
      focal_position: 'center',
      display_order: nextNum,
      is_active: true,
    };
    setDraft((prev) => ({
      ...prev,
      policies: [...prev.policies, newDoc],
    }));
    updatePolicyId(newId, { policyTypeLabel: 'Tata Kelola & Integritas' });
    setSelectedId(newId);
    setConfirmDeleteId(null);
  };

  const updateSelectedPolicy = (patch: Partial<PolicyDocumentRecord>) => {
    if (!selectedPolicy) return;
    setDraft((prev) => ({
      ...prev,
      policies: prev.policies.map((p) =>
        p.id === selectedPolicy.id ? { ...p, ...patch } : p
      ),
    }));
  };

  const handleMove = (id: string, dir: -1 | 1) => {
    const idx = draft.policies.findIndex((p) => p.id === id);
    if (idx < 0) return;
    const target = idx + dir;
    if (target < 0 || target >= draft.policies.length) return;
    const next = [...draft.policies];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setDraft((prev) => ({
      ...prev,
      policies: next.map((p, i) => ({ ...p, display_order: i + 1 })),
    }));
  };

  const handleDelete = (id: string) => {
    const next = draft.policies
      .filter((p) => p.id !== id)
      .map((p, i) => ({ ...p, display_order: i + 1 }));
    setDraft((prev) => ({ ...prev, policies: next }));
    setSelectedId(next[0]?.id || '');
    setConfirmDeleteId(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <h1 className="text-xl font-extrabold text-[#221F1F]">
            Our Policy &amp; Safeguarding Library
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage WIJNA institutional policies, core commitments, document metadata, and governance statistics.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="px-4 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving...' : 'Save & Publish Policies'}</span>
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

      <div className="flex gap-2 border-b border-stone-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('documents')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'documents'
              ? 'bg-[#165B68] text-white'
              : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Policy Documents ({draft.policies.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-[#165B68] text-white'
              : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Page Settings &amp; Metrics ({draft.stats.length})</span>
        </button>
      </div>

      {activeTab === 'documents' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            <button
              type="button"
              onClick={handleAddPolicy}
              className="w-full py-2.5 px-3.5 rounded-lg border border-dashed border-[#165B68]/50 text-[#165B68] hover:bg-teal-50/60 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Policy Document</span>
            </button>

            <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
              {draft.policies.map((doc, idx) => (
                <div
                  key={doc.id}
                  onClick={() => {
                    setSelectedId(doc.id);
                    setConfirmDeleteId(null);
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    selectedId === doc.id
                      ? 'border-[#165B68] bg-teal-50/40'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">
                        {doc.code}
                      </span>
                      <span className="text-xs font-bold text-[#221F1F] truncate">{doc.title}</span>
                    </div>
                    <p className="text-[11px] text-stone-500 truncate mt-0.5">
                      {doc.policyTypeLabel} · {doc.year}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(doc.id, -1)}
                      className="p-1 rounded hover:bg-stone-200 text-stone-500 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.policies.length - 1}
                      onClick={() => handleMove(doc.id, 1)}
                      className="p-1 rounded hover:bg-stone-200 text-stone-500 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            {selectedPolicy ? (
              <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
                  <div>
                    <h2 className="text-base font-extrabold text-[#221F1F]">
                      {selectedPolicy.title}
                    </h2>
                    <p className="text-[11px] text-stone-400">
                      {selectedPolicy.code} · {selectedPolicy.dateEffective}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateSelectedPolicy({ is_active: !selectedPolicy.is_active })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                        selectedPolicy.is_active
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-stone-100 border-stone-200 text-stone-600'
                      }`}
                    >
                      {selectedPolicy.is_active ? (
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

                    {confirmDeleteId === selectedPolicy.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDelete(selectedPolicy.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Confirm Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-lg bg-stone-100 text-stone-700 text-xs font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(selectedPolicy.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Delete policy"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Code</label>
                    <input
                      type="text"
                      value={selectedPolicy.code}
                      onChange={(e) => updateSelectedPolicy({ code: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1">Category</label>
                    <select
                      value={selectedPolicy.category}
                      onChange={(e) => {
                        const cat = e.target.value as PolicyCategoryId;
                        const opt = POLICY_CATEGORIES.find((c) => c.id === cat);
                        updateSelectedPolicy({ category: cat, policyTypeLabel: opt?.label || cat });
                        if (opt) updatePolicyId(selectedPolicy.id, { policyTypeLabel: opt.labelId });
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm bg-white focus:outline-none focus:border-[#165B68]"
                    >
                      {POLICY_CATEGORIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <BilingualField
                  label="Short Title"
                  compact
                  valueId={policyIdMap[selectedPolicy.id]?.title ?? ''}
                  valueEn={selectedPolicy.title}
                  onChangeId={(val) => updatePolicyId(selectedPolicy.id, { title: val })}
                  onChangeEn={(val) => updateSelectedPolicy({ title: val })}
                />

                <BilingualField
                  label="Full Formal Document Title"
                  compact
                  valueId={policyIdMap[selectedPolicy.id]?.documentTitle ?? ''}
                  valueEn={selectedPolicy.documentTitle}
                  onChangeId={(val) => updatePolicyId(selectedPolicy.id, { documentTitle: val })}
                  onChangeEn={(val) => updateSelectedPolicy({ documentTitle: val })}
                />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Year</label>
                    <input
                      type="text"
                      value={selectedPolicy.year}
                      onChange={(e) => updateSelectedPolicy({ year: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Effective Date</label>
                    <input
                      type="text"
                      value={selectedPolicy.dateEffective}
                      onChange={(e) => updateSelectedPolicy({ dateEffective: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Pages</label>
                    <input
                      type="number"
                      value={selectedPolicy.pageCount}
                      onChange={(e) =>
                        updateSelectedPolicy({ pageCount: Number(e.target.value) || 1 })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">File Size</label>
                    <input
                      type="text"
                      value={selectedPolicy.fileSize}
                      onChange={(e) => updateSelectedPolicy({ fileSize: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                    />
                  </div>
                </div>

                <BilingualField
                  label="Card Abstract"
                  multiline
                  rows={2}
                  compact
                  valueId={policyIdMap[selectedPolicy.id]?.abstract ?? ''}
                  valueEn={selectedPolicy.abstract}
                  onChangeId={(val) => updatePolicyId(selectedPolicy.id, { abstract: val })}
                  onChangeEn={(val) => updateSelectedPolicy({ abstract: val })}
                />

                <BilingualField
                  label="Purpose & Institutional Scope"
                  multiline
                  rows={3}
                  compact
                  valueId={policyIdMap[selectedPolicy.id]?.purposeSummary ?? ''}
                  valueEn={selectedPolicy.purposeSummary}
                  onChangeId={(val) => updatePolicyId(selectedPolicy.id, { purposeSummary: val })}
                  onChangeEn={(val) => updateSelectedPolicy({ purposeSummary: val })}
                />

                <BilingualField
                  label="Core Commitments"
                  helperText="Satu komitmen per baris / One commitment per line"
                  multiline
                  rows={4}
                  compact
                  valueId={policyIdMap[selectedPolicy.id]?.coreCommitments ?? ''}
                  valueEn={(selectedPolicy.coreCommitments || []).join('\n')}
                  onChangeId={(val) => updatePolicyId(selectedPolicy.id, { coreCommitments: val })}
                  onChangeEn={(val) =>
                    updateSelectedPolicy({
                      coreCommitments: val
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />

                <BilingualField
                  label="Applicability"
                  compact
                  valueId={policyIdMap[selectedPolicy.id]?.applicability ?? ''}
                  valueEn={selectedPolicy.applicability}
                  onChangeId={(val) => updatePolicyId(selectedPolicy.id, { applicability: val })}
                  onChangeEn={(val) => updateSelectedPolicy({ applicability: val })}
                />

                <BilingualField
                  label="Review Cycle"
                  compact
                  valueId={policyIdMap[selectedPolicy.id]?.reviewCycle ?? ''}
                  valueEn={selectedPolicy.reviewCycle}
                  onChangeId={(val) => updatePolicyId(selectedPolicy.id, { reviewCycle: val })}
                  onChangeEn={(val) => updateSelectedPolicy({ reviewCycle: val })}
                />

                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200">
                  <span className="text-xs text-stone-700 font-bold">Card Accent Color:</span>
                  <input
                    type="color"
                    value={selectedPolicy.coverAccent}
                    onChange={(e) => updateSelectedPolicy({ coverAccent: e.target.value })}
                    className="w-8 h-8 rounded border border-stone-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={selectedPolicy.coverAccent}
                    onChange={(e) => updateSelectedPolicy({ coverAccent: e.target.value })}
                    className="w-32 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-mono"
                  />
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-stone-500 border border-dashed border-stone-200 rounded-xl">
                Select or create a policy document to edit.
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
            <h2 className="text-sm font-extrabold text-[#221F1F] uppercase tracking-wider">
              Page Headings &amp; Request Copy
            </h2>
            <BilingualField
              label="Hero Eyebrow"
              compact
              valueId={settingsIdDraft.hero_eyebrow}
              valueEn={draft.settings.hero_eyebrow}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, hero_eyebrow: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, hero_eyebrow: val },
                }))
              }
            />
            <BilingualField
              label="Hero Title"
              compact
              valueId={settingsIdDraft.hero_title}
              valueEn={draft.settings.hero_title}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, hero_title: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, hero_title: val },
                }))
              }
            />
            <BilingualField
              label="Hero Description"
              multiline
              rows={3}
              compact
              valueId={settingsIdDraft.hero_description}
              valueEn={draft.settings.hero_description}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, hero_description: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, hero_description: val },
                }))
              }
            />
            <BilingualField
              label="Library Eyebrow"
              compact
              valueId={settingsIdDraft.library_eyebrow}
              valueEn={draft.settings.library_eyebrow}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, library_eyebrow: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, library_eyebrow: val },
                }))
              }
            />
            <BilingualField
              label="Library Title"
              compact
              valueId={settingsIdDraft.library_title}
              valueEn={draft.settings.library_title}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, library_title: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, library_title: val },
                }))
              }
            />
            <BilingualField
              label="Library Description"
              multiline
              rows={2}
              compact
              valueId={settingsIdDraft.library_description}
              valueEn={draft.settings.library_description}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, library_description: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, library_description: val },
                }))
              }
            />
            <BilingualField
              label="Request Recipient Note"
              compact
              valueId={settingsIdDraft.request_recipient_note}
              valueEn={draft.settings.request_recipient_note || ''}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, request_recipient_note: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, request_recipient_note: val },
                }))
              }
            />
          </div>

          <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
            <h2 className="text-sm font-extrabold text-[#221F1F] uppercase tracking-wider">
              Governance Commitment Stats (4 Counters)
            </h2>
            <div className="space-y-4">
              {draft.stats.map((stat, idx) => (
                <div
                  key={stat.id}
                  className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 space-y-3"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                    <div className="md:col-span-9">
                      <BilingualField
                        label="Value (Angka / Nilai Metrik)"
                        compact
                        valueId={statIdMap[stat.id]?.value ?? ''}
                        valueEn={stat.value}
                        onChangeId={(val) =>
                          setStatIdMap((prev) => ({
                            ...prev,
                            [stat.id]: {
                              label: prev[stat.id]?.label ?? '',
                              sublabel: prev[stat.id]?.sublabel ?? '',
                              value: val,
                            },
                          }))
                        }
                        onChangeEn={(val) => {
                          const next = [...draft.stats];
                          next[idx] = { ...next[idx], value: val };
                          setDraft((prev) => ({ ...prev, stats: next }));
                        }}
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="block text-xs font-bold text-stone-700 mb-1">Suffix</label>
                      <input
                        type="text"
                        value={stat.suffix}
                        onChange={(e) => {
                          const next = [...draft.stats];
                          next[idx] = { ...next[idx], suffix: e.target.value };
                          setDraft((prev) => ({ ...prev, stats: next }));
                        }}
                        className="w-full px-2.5 py-2 rounded-lg border border-stone-200 bg-white text-sm"
                      />
                    </div>
                  </div>
                  <BilingualField
                    label="Label"
                    compact
                    valueId={statIdMap[stat.id]?.label ?? ''}
                    valueEn={stat.label}
                    onChangeId={(val) =>
                      setStatIdMap((prev) => ({
                        ...prev,
                        [stat.id]: {
                          value: prev[stat.id]?.value ?? '',
                          sublabel: prev[stat.id]?.sublabel ?? '',
                          label: val,
                        },
                      }))
                    }
                    onChangeEn={(val) => {
                      const next = [...draft.stats];
                      next[idx] = { ...next[idx], label: val };
                      setDraft((prev) => ({ ...prev, stats: next }));
                    }}
                  />
                  <BilingualField
                    label="Sub-label"
                    compact
                    valueId={statIdMap[stat.id]?.sublabel ?? ''}
                    valueEn={stat.sublabel}
                    onChangeId={(val) =>
                      setStatIdMap((prev) => ({
                        ...prev,
                        [stat.id]: {
                          value: prev[stat.id]?.value ?? '',
                          label: prev[stat.id]?.label ?? '',
                          sublabel: val,
                        },
                      }))
                    }
                    onChangeEn={(val) => {
                      const next = [...draft.stats];
                      next[idx] = { ...next[idx], sublabel: val };
                      setDraft((prev) => ({ ...prev, stats: next }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
