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
  Building2,
  Award,
  Settings,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  PartnersCmsBundle,
  NgoPartnerRecord,
  GrantPartnerRecord,
  PartnerCategoryId,
  GrantLogoVariant,
} from '../../types/siteContent';

type PartnersSubTab = 'ngo-partners' | 'grant-partners' | 'settings';

const CATEGORY_OPTIONS: { id: PartnerCategoryId; label: string }[] = [
  { id: 'international-ngo', label: 'International NGO & Development' },
  { id: 'peace-interfaith', label: 'Peacebuilding & Faith Networks' },
  { id: 'humanitarian-climate', label: 'Humanitarian & Climate Resilience' },
  { id: 'civil-indigenous', label: 'Civil Society & Indigenous Rights' },
];

const GRANT_LOGO_VARIANTS: { id: GrantLogoVariant; label: string }[] = [
  { id: 'multiplier', label: 'Multiplier (Built-in Logo)' },
  { id: 'mcc', label: 'MCC (Built-in Logo)' },
  { id: 'greengrants', label: 'Global Greengrants (Built-in Logo)' },
  { id: 'misereor', label: 'Misereor (Built-in Logo)' },
  { id: 'asia-foundation', label: 'The Asia Foundation (Built-in Logo)' },
  { id: 'ford', label: 'Ford Foundation (Built-in Logo)' },
];

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

export const PartnersManager: React.FC = () => {
  const { siteContent, updatePartnersBundle, uploadSiteContentImage } = useCms();

  const [activeTab, setActiveTab] = useState<PartnersSubTab>('ngo-partners');
  const [draft, setDraft] = useState<PartnersCmsBundle>(siteContent.partners);
  const [selectedNgoId, setSelectedNgoId] = useState<string>(
    siteContent.partners.ngoPartners[0]?.id || ''
  );
  const [selectedGrantId, setSelectedGrantId] = useState<string>(
    siteContent.partners.grantPartners[0]?.id || ''
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setDraft(siteContent.partners);
    if (
      siteContent.partners.ngoPartners.length > 0 &&
      !siteContent.partners.ngoPartners.some((p) => p.id === selectedNgoId)
    ) {
      setSelectedNgoId(siteContent.partners.ngoPartners[0].id);
    }
    if (
      siteContent.partners.grantPartners.length > 0 &&
      !siteContent.partners.grantPartners.some((p) => p.id === selectedGrantId)
    ) {
      setSelectedGrantId(siteContent.partners.grantPartners[0].id);
    }
  }, [siteContent.partners, selectedNgoId, selectedGrantId]);

  const selectedNgo = draft.ngoPartners.find((p) => p.id === selectedNgoId) || null;
  const selectedGrant = draft.grantPartners.find((p) => p.id === selectedGrantId) || null;

  const handleSaveBundle = async (overrideDraft?: PartnersCmsBundle) => {
    setIsSaving(true);
    setFeedback(null);
    const payload = overrideDraft || draft;
    const res = await updatePartnersBundle(payload);
    setIsSaving(false);
    if (res.success) {
      setFeedback({
        type: 'success',
        text: 'Partners directory, grant marquee, and page settings saved and published.',
      });
    } else {
      setFeedback({
        type: 'error',
        text: res.error || 'Failed to save Partners configuration.',
      });
    }
  };

  // --- NGO Partner Handlers ---
  const handleAddNgo = () => {
    const newId = `partner-${Date.now()}`;
    const newPartner: NgoPartnerRecord = {
      id: newId,
      name: 'New Partner Organization',
      category: 'international-ngo',
      categoryLabel: 'International NGO & Development',
      region: 'Indonesia',
      partnerIn: 'Community Resilience & Collaborative Programs',
      highlights: ['Joint Community Initiatives', 'Capacity Strengthening'],
      description: 'Describe the collaboration and shared impact with WIJNA.',
      logo_url: '',
      website_url: '',
      display_order: draft.ngoPartners.length + 1,
      is_active: true,
    };
    setDraft((prev) => ({
      ...prev,
      ngoPartners: [...prev.ngoPartners, newPartner],
    }));
    setSelectedNgoId(newId);
    setConfirmDeleteId(null);
  };

  const updateSelectedNgo = (patch: Partial<NgoPartnerRecord>) => {
    if (!selectedNgo) return;
    setDraft((prev) => ({
      ...prev,
      ngoPartners: prev.ngoPartners.map((p) =>
        p.id === selectedNgo.id ? { ...p, ...patch } : p
      ),
    }));
  };

  const handleMoveNgo = (id: string, dir: -1 | 1) => {
    const idx = draft.ngoPartners.findIndex((p) => p.id === id);
    if (idx < 0) return;
    const target = idx + dir;
    if (target < 0 || target >= draft.ngoPartners.length) return;
    const next = [...draft.ngoPartners];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setDraft((prev) => ({
      ...prev,
      ngoPartners: next.map((item, i) => ({ ...item, display_order: i + 1 })),
    }));
  };

  const handleDeleteNgo = (id: string) => {
    const next = draft.ngoPartners
      .filter((p) => p.id !== id)
      .map((item, i) => ({ ...item, display_order: i + 1 }));
    setDraft((prev) => ({ ...prev, ngoPartners: next }));
    setSelectedNgoId(next[0]?.id || '');
    setConfirmDeleteId(null);
  };

  const handleUploadNgoLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedNgo) return;
    setIsUploading(true);
    setFeedback(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await uploadSiteContentImage(
        file.name,
        dataUrl,
        'Organization Branding',
        `${selectedNgo.name} logo`
      );
      if (res.success && res.url) {
        updateSelectedNgo({ logo_url: res.url });
        setFeedback({ type: 'success', text: 'Partner logo uploaded and optimized to WebP.' });
      } else {
        setFeedback({ type: 'error', text: res.error || 'Logo upload failed.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Could not read selected image file.' });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // --- Grant Partner Handlers ---
  const handleAddGrant = () => {
    const newId = `grant-${Date.now()}`;
    const newGrant: GrantPartnerRecord = {
      id: newId,
      supporter: 'New Grant Supporter',
      programFocus: 'Community Peace & Resilience Grant',
      budget: 'USD 100,000',
      period: '2025 – 2026',
      accentColor: '#165B68',
      logoVariant: 'multiplier',
      logo_url: '',
      display_order: draft.grantPartners.length + 1,
      is_active: true,
    };
    setDraft((prev) => ({
      ...prev,
      grantPartners: [...prev.grantPartners, newGrant],
    }));
    setSelectedGrantId(newId);
    setConfirmDeleteId(null);
  };

  const updateSelectedGrant = (patch: Partial<GrantPartnerRecord>) => {
    if (!selectedGrant) return;
    setDraft((prev) => ({
      ...prev,
      grantPartners: prev.grantPartners.map((g) =>
        g.id === selectedGrant.id ? { ...g, ...patch } : g
      ),
    }));
  };

  const handleMoveGrant = (id: string, dir: -1 | 1) => {
    const idx = draft.grantPartners.findIndex((g) => g.id === id);
    if (idx < 0) return;
    const target = idx + dir;
    if (target < 0 || target >= draft.grantPartners.length) return;
    const next = [...draft.grantPartners];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setDraft((prev) => ({
      ...prev,
      grantPartners: next.map((item, i) => ({ ...item, display_order: i + 1 })),
    }));
  };

  const handleDeleteGrant = (id: string) => {
    const next = draft.grantPartners
      .filter((g) => g.id !== id)
      .map((item, i) => ({ ...item, display_order: i + 1 }));
    setDraft((prev) => ({ ...prev, grantPartners: next }));
    setSelectedGrantId(next[0]?.id || '');
    setConfirmDeleteId(null);
  };

  const handleUploadGrantLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedGrant) return;
    setIsUploading(true);
    setFeedback(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await uploadSiteContentImage(
        file.name,
        dataUrl,
        'Organization Branding',
        `${selectedGrant.supporter} grant logo`
      );
      if (res.success && res.url) {
        updateSelectedGrant({ logo_url: res.url });
        setFeedback({ type: 'success', text: 'Grant supporter logo uploaded and optimized.' });
      } else {
        setFeedback({ type: 'error', text: res.error || 'Logo upload failed.' });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Could not read selected image file.' });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-stone-200">
        <div>
          <h1 className="text-xl font-extrabold text-[#221F1F]">
            Partners &amp; Grant Supporters Management
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Manage NGO partner logos, collaboration profiles, homepage Grant Partners marquee, and page copy.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleSaveBundle()}
          disabled={isSaving}
          className="px-4 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#114651] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving...' : 'Save & Publish All Changes'}</span>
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

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('ngo-partners')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'ngo-partners'
              ? 'bg-[#165B68] text-white'
              : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>NGO Partners Directory ({draft.ngoPartners.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('grant-partners')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'grant-partners'
              ? 'bg-[#165B68] text-white'
              : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Grant Partners Marquee ({draft.grantPartners.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
            activeTab === 'settings'
              ? 'bg-[#165B68] text-white'
              : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Page &amp; Marquee Headings</span>
        </button>
      </div>

      {/* TAB 1: NGO PARTNERS */}
      {activeTab === 'ngo-partners' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* List */}
          <div className="lg:col-span-4 space-y-3">
            <button
              type="button"
              onClick={handleAddNgo}
              className="w-full py-2.5 px-3.5 rounded-lg border border-dashed border-[#165B68]/50 text-[#165B68] hover:bg-teal-50/60 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add NGO Partner</span>
            </button>

            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {draft.ngoPartners.map((partner, idx) => (
                <div
                  key={partner.id}
                  onClick={() => {
                    setSelectedNgoId(partner.id);
                    setConfirmDeleteId(null);
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    selectedNgoId === partner.id
                      ? 'border-[#165B68] bg-teal-50/40'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[#221F1F] truncate">
                        {partner.name}
                      </span>
                      {!partner.is_active && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-200 text-stone-600 font-semibold">
                          Hidden
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-500 truncate mt-0.5">
                      {partner.categoryLabel}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveNgo(partner.id, -1)}
                      className="p-1 rounded hover:bg-stone-200 text-stone-500 disabled:opacity-30 cursor-pointer"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.ngoPartners.length - 1}
                      onClick={() => handleMoveNgo(partner.id, 1)}
                      className="p-1 rounded hover:bg-stone-200 text-stone-500 disabled:opacity-30 cursor-pointer"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Detail Editor */}
          <div className="lg:col-span-8">
            {selectedNgo ? (
              <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
                  <div>
                    <h2 className="text-base font-extrabold text-[#221F1F]">
                      {selectedNgo.name}
                    </h2>
                    <p className="text-[11px] text-stone-400">ID: {selectedNgo.id}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateSelectedNgo({ is_active: !selectedNgo.is_active })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                        selectedNgo.is_active
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-stone-100 border-stone-200 text-stone-600'
                      }`}
                    >
                      {selectedNgo.is_active ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Visible on Site</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>

                    {confirmDeleteId === selectedNgo.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteNgo(selectedNgo.id)}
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
                        onClick={() => setConfirmDeleteId(selectedNgo.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Delete partner"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Organization Name
                    </label>
                    <input
                      type="text"
                      value={selectedNgo.name}
                      onChange={(e) => updateSelectedNgo({ name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Category
                    </label>
                    <select
                      value={selectedNgo.category}
                      onChange={(e) => {
                        const catId = e.target.value as PartnerCategoryId;
                        const label =
                          CATEGORY_OPTIONS.find((c) => c.id === catId)?.label || catId;
                        updateSelectedNgo({ category: catId, categoryLabel: label });
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm bg-white focus:outline-none focus:border-[#165B68]"
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Region / Country
                    </label>
                    <input
                      type="text"
                      value={selectedNgo.region}
                      onChange={(e) => updateSelectedNgo({ region: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Partner In (Collaboration Theme)
                    </label>
                    <input
                      type="text"
                      value={selectedNgo.partnerIn}
                      onChange={(e) => updateSelectedNgo({ partnerIn: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Partnership Description (Shown in Modal)
                  </label>
                  <textarea
                    rows={4}
                    value={selectedNgo.description}
                    onChange={(e) => updateSelectedNgo({ description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Key Highlights (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={(selectedNgo.highlights || []).join('\n')}
                    onChange={(e) =>
                      updateSelectedNgo({
                        highlights: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                  />
                </div>

                {/* Custom Logo Upload */}
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#221F1F]">Custom Partner Logo (Optional)</p>
                      <p className="text-[11px] text-stone-500">
                        Leave blank for built-in vector brand marks, or upload a custom logo image.
                      </p>
                    </div>
                    <label className="px-3 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploading ? 'Uploading...' : 'Upload Logo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadNgoLogo}
                        className="hidden"
                        disabled={isUploading}
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      placeholder="/uploads/... or leave empty for default brand SVG"
                      value={selectedNgo.logo_url || ''}
                      onChange={(e) => updateSelectedNgo({ logo_url: e.target.value })}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-xs focus:outline-none focus:border-[#165B68]"
                    />
                    {selectedNgo.logo_url && (
                      <img
                        src={selectedNgo.logo_url}
                        alt={selectedNgo.name}
                        className="h-10 max-w-[100px] object-contain bg-white border border-stone-200 rounded p-1"
                      />
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-stone-500 border border-dashed border-stone-200 rounded-xl">
                Select or add an NGO partner to edit.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: GRANT PARTNERS MARQUEE */}
      {activeTab === 'grant-partners' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            <button
              type="button"
              onClick={handleAddGrant}
              className="w-full py-2.5 px-3.5 rounded-lg border border-dashed border-[#165B68]/50 text-[#165B68] hover:bg-teal-50/60 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Grant Supporter</span>
            </button>

            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {draft.grantPartners.map((grant, idx) => (
                <div
                  key={grant.id}
                  onClick={() => {
                    setSelectedGrantId(grant.id);
                    setConfirmDeleteId(null);
                  }}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    selectedGrantId === grant.id
                      ? 'border-[#165B68] bg-teal-50/40'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: grant.accentColor }}
                      />
                      <span className="text-xs font-bold text-[#221F1F] truncate">
                        {grant.supporter}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 truncate mt-0.5">
                      {grant.budget} · {grant.period}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveGrant(grant.id, -1)}
                      className="p-1 rounded hover:bg-stone-200 text-stone-500 disabled:opacity-30 cursor-pointer"
                      aria-label="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.grantPartners.length - 1}
                      onClick={() => handleMoveGrant(grant.id, 1)}
                      className="p-1 rounded hover:bg-stone-200 text-stone-500 disabled:opacity-30 cursor-pointer"
                      aria-label="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            {selectedGrant ? (
              <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
                  <div>
                    <h2 className="text-base font-extrabold text-[#221F1F]">
                      {selectedGrant.supporter}
                    </h2>
                    <p className="text-[11px] text-stone-400">Marquee Card ID: {selectedGrant.id}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateSelectedGrant({ is_active: !selectedGrant.is_active })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                        selectedGrant.is_active
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-stone-100 border-stone-200 text-stone-600'
                      }`}
                    >
                      {selectedGrant.is_active ? 'Visible in Marquee' : 'Hidden'}
                    </button>

                    {confirmDeleteId === selectedGrant.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteGrant(selectedGrant.id)}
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
                        onClick={() => setConfirmDeleteId(selectedGrant.id)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Delete grant partner"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Pendukung / Grant Supporter
                    </label>
                    <input
                      type="text"
                      value={selectedGrant.supporter}
                      onChange={(e) => updateSelectedGrant({ supporter: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Program Focus
                    </label>
                    <input
                      type="text"
                      value={selectedGrant.programFocus}
                      onChange={(e) => updateSelectedGrant({ programFocus: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Anggaran / Budget
                    </label>
                    <input
                      type="text"
                      value={selectedGrant.budget}
                      onChange={(e) => updateSelectedGrant({ budget: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Periode / Grant Period
                    </label>
                    <input
                      type="text"
                      value={selectedGrant.period}
                      onChange={(e) => updateSelectedGrant({ period: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Built-in Logo Variant
                    </label>
                    <select
                      value={selectedGrant.logoVariant}
                      onChange={(e) =>
                        updateSelectedGrant({
                          logoVariant: e.target.value as GrantLogoVariant,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm bg-white focus:outline-none focus:border-[#165B68]"
                    >
                      {GRANT_LOGO_VARIANTS.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Accent Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={selectedGrant.accentColor}
                        onChange={(e) => updateSelectedGrant({ accentColor: e.target.value })}
                        className="w-10 h-9 rounded border border-stone-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={selectedGrant.accentColor}
                        onChange={(e) => updateSelectedGrant({ accentColor: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                      />
                    </div>
                  </div>
                </div>

                {/* Custom Logo Upload */}
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#221F1F]">Custom Logo Image (Optional)</p>
                      <p className="text-[11px] text-stone-500">
                        Overrides the built-in logo variant when provided.
                      </p>
                    </div>
                    <label className="px-3 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploading ? 'Uploading...' : 'Upload Logo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadGrantLogo}
                        className="hidden"
                        disabled={isUploading}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="/uploads/... (optional)"
                    value={selectedGrant.logo_url || ''}
                    onChange={(e) => updateSelectedGrant({ logo_url: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-200 bg-white text-xs focus:outline-none focus:border-[#165B68]"
                  />
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-stone-500 border border-dashed border-stone-200 rounded-xl">
                Select or add a grant supporter to edit.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PAGE & MARQUEE SETTINGS */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
            <h2 className="text-sm font-extrabold text-[#221F1F] uppercase tracking-wider">
              Partners Page Header &amp; CTA
            </h2>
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
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
              />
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
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">CTA Eyebrow</label>
              <input
                type="text"
                value={draft.settings.cta_eyebrow}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, cta_eyebrow: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">CTA Title</label>
              <input
                type="text"
                value={draft.settings.cta_title}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, cta_title: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">CTA Description</label>
              <textarea
                rows={2}
                value={draft.settings.cta_description}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, cta_description: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">CTA Button Label</label>
              <input
                type="text"
                value={draft.settings.cta_button_label}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, cta_button_label: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
              />
            </div>
          </div>

          <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
            <h2 className="text-sm font-extrabold text-[#221F1F] uppercase tracking-wider">
              Homepage Grant Marquee Headings
            </h2>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Marquee Eyebrow</label>
              <input
                type="text"
                value={draft.settings.marquee_eyebrow}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, marquee_eyebrow: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Marquee Title</label>
              <input
                type="text"
                value={draft.settings.marquee_title}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, marquee_title: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Marquee Subtitle</label>
              <textarea
                rows={4}
                value={draft.settings.marquee_subtitle}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    settings: { ...prev.settings, marquee_subtitle: e.target.value },
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
