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

const POLICY_CATEGORIES: { id: PolicyCategoryId; label: string }[] = [
  { id: 'safeguarding', label: 'Safeguarding & Protection' },
  { id: 'governance', label: 'Governance & Integrity' },
  { id: 'operations', label: 'Operations & Ethics' },
];

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

export const PoliciesManager: React.FC = () => {
  const { siteContent, updatePoliciesBundle, uploadSiteContentImage } = useCms();

  const [activeTab, setActiveTab] = useState<'documents' | 'settings'>('documents');
  const [draft, setDraft] = useState<PoliciesCmsBundle>(siteContent.policies);
  const [selectedId, setSelectedId] = useState<string>(
    siteContent.policies.policies[0]?.id || ''
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    setDraft(siteContent.policies);
    if (
      siteContent.policies.policies.length > 0 &&
      !siteContent.policies.policies.some((p) => p.id === selectedId)
    ) {
      setSelectedId(siteContent.policies.policies[0].id);
    }
  }, [siteContent.policies, selectedId]);

  const selectedPolicy = draft.policies.find((p) => p.id === selectedId) || null;

  const handleSave = async () => {
    setIsSaving(true);
    setFeedback(null);
    const res = await updatePoliciesBundle(draft);
    setIsSaving(false);
    if (res.success) {
      setFeedback({
        type: 'success',
        text: 'Institutional policies, commitments, and page metrics saved and published.',
      });
    } else {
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
      coverImage: 'asset:policy-child-protection',
      coverAlt: 'Institutional policy cover photograph',
      coverAccent: '#165B68',
      display_order: nextNum,
      is_active: true,
    };
    setDraft((prev) => ({
      ...prev,
      policies: [...prev.policies, newDoc],
    }));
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

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedPolicy) return;
    setIsUploading(true);
    setFeedback(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await uploadSiteContentImage(
        file.name,
        dataUrl,
        'Publications & Documents',
        selectedPolicy.coverAlt || selectedPolicy.title
      );
      if (res.success && res.url) {
        updateSelectedPolicy({ coverImage: res.url });
        setFeedback({ type: 'success', text: 'Policy cover image uploaded and optimized.' });
      } else {
        setFeedback({ type: 'error', text: res.error || 'Image upload failed.' });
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
            Our Policy &amp; Safeguarding Library
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage WIJNA institutional policies, core commitments, cover photography, and governance statistics.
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
                        const label =
                          POLICY_CATEGORIES.find((c) => c.id === cat)?.label || cat;
                        updateSelectedPolicy({ category: cat, policyTypeLabel: label });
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">Short Title</label>
                    <input
                      type="text"
                      value={selectedPolicy.title}
                      onChange={(e) => updateSelectedPolicy({ title: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Full Formal Document Title
                    </label>
                    <input
                      type="text"
                      value={selectedPolicy.documentTitle}
                      onChange={(e) => updateSelectedPolicy({ documentTitle: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                    />
                  </div>
                </div>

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

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Card Abstract
                  </label>
                  <textarea
                    rows={2}
                    value={selectedPolicy.abstract}
                    onChange={(e) => updateSelectedPolicy({ abstract: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Purpose &amp; Institutional Scope
                  </label>
                  <textarea
                    rows={3}
                    value={selectedPolicy.purposeSummary}
                    onChange={(e) => updateSelectedPolicy({ purposeSummary: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Core Commitments (One per line)
                  </label>
                  <textarea
                    rows={4}
                    value={(selectedPolicy.coreCommitments || []).join('\n')}
                    onChange={(e) =>
                      updateSelectedPolicy({
                        coreCommitments: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Applicability
                    </label>
                    <input
                      type="text"
                      value={selectedPolicy.applicability}
                      onChange={(e) => updateSelectedPolicy({ applicability: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Review Cycle
                    </label>
                    <input
                      type="text"
                      value={selectedPolicy.reviewCycle}
                      onChange={(e) => updateSelectedPolicy({ reviewCycle: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#221F1F]">Policy Cover Image</p>
                      <p className="text-[11px] text-stone-500">
                        Upload a new cover photo or retain the existing asset token.
                      </p>
                    </div>
                    <label className="px-3 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploading ? 'Uploading...' : 'Upload Cover'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        className="hidden"
                        disabled={isUploading}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={selectedPolicy.coverImage}
                      onChange={(e) => updateSelectedPolicy({ coverImage: e.target.value })}
                      className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-xs"
                      placeholder="/uploads/... or asset:policy-..."
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-stone-600 font-semibold">Accent:</span>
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
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs"
                      />
                    </div>
                  </div>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Hero Eyebrow</label>
                <input
                  type="text"
                  value={draft.settings.hero_eyebrow}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, hero_eyebrow: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Hero Title</label>
                <input
                  type="text"
                  value={draft.settings.hero_title}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, hero_title: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Hero Description</label>
              <textarea
                rows={3}
                value={draft.settings.hero_description}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, hero_description: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Library Eyebrow</label>
                <input
                  type="text"
                  value={draft.settings.library_eyebrow}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, library_eyebrow: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Library Title</label>
                <input
                  type="text"
                  value={draft.settings.library_title}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      settings: { ...prev.settings, library_title: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Library Description
              </label>
              <textarea
                rows={2}
                value={draft.settings.library_description}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, library_description: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm"
              />
            </div>
          </div>

          <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
            <h2 className="text-sm font-extrabold text-[#221F1F] uppercase tracking-wider">
              Governance Commitment Stats (4 Counters)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.stats.map((stat, idx) => (
                <div
                  key={stat.id}
                  className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 space-y-3"
                >
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-2">
                      <label className="block text-[11px] font-bold text-stone-600 mb-1">Value</label>
                      <input
                        type="text"
                        value={stat.value}
                        onChange={(e) => {
                          const next = [...draft.stats];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setDraft((prev) => ({ ...prev, stats: next }));
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-600 mb-1">Suffix</label>
                      <input
                        type="text"
                        value={stat.suffix}
                        onChange={(e) => {
                          const next = [...draft.stats];
                          next[idx] = { ...next[idx], suffix: e.target.value };
                          setDraft((prev) => ({ ...prev, stats: next }));
                        }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">Label</label>
                    <input
                      type="text"
                      value={stat.label}
                      onChange={(e) => {
                        const next = [...draft.stats];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setDraft((prev) => ({ ...prev, stats: next }));
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-stone-600 mb-1">
                      Sub-label
                    </label>
                    <input
                      type="text"
                      value={stat.sublabel}
                      onChange={(e) => {
                        const next = [...draft.stats];
                        next[idx] = { ...next[idx], sublabel: e.target.value };
                        setDraft((prev) => ({ ...prev, stats: next }));
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
