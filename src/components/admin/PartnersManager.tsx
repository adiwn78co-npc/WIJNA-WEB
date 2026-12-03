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
import { useLanguage } from '../../context/LanguageContext';
import { AdminImageControl } from './AdminImageControl';
import { BilingualField } from './BilingualField';

type PartnersSubTab = 'ngo-partners' | 'grant-partners' | 'settings';

const CATEGORY_OPTIONS: { id: PartnerCategoryId; label: string; labelId: string }[] = [
  { id: 'international-ngo', label: 'International NGO & Development', labelId: 'LSM Internasional & Pembangunan' },
  { id: 'peace-interfaith', label: 'Peacebuilding & Faith Networks', labelId: 'Bina Damai & Jaringan Lintas Iman' },
  { id: 'humanitarian-climate', label: 'Humanitarian & Climate Resilience', labelId: 'Kemanusiaan & Ketangguhan Iklim' },
  { id: 'civil-indigenous', label: 'Civil Society & Indigenous Rights', labelId: 'Masyarakat Sipil & Hak Masyarakat Adat' },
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
  const { getCmsIdField, patchCmsTranslations } = useLanguage();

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

  const [settingsIdDraft, setSettingsIdDraft] = useState(() => ({
    hero_eyebrow: getCmsIdField('partners', 'settings', 'hero_eyebrow'),
    hero_title: getCmsIdField('partners', 'settings', 'hero_title'),
    hero_description: getCmsIdField('partners', 'settings', 'hero_description'),
    marquee_eyebrow: getCmsIdField('partners', 'settings', 'marquee_eyebrow'),
    marquee_title: getCmsIdField('partners', 'settings', 'marquee_title'),
    marquee_subtitle: getCmsIdField('partners', 'settings', 'marquee_subtitle'),
    cta_eyebrow: getCmsIdField('partners', 'settings', 'cta_eyebrow'),
    cta_title: getCmsIdField('partners', 'settings', 'cta_title'),
    cta_description: getCmsIdField('partners', 'settings', 'cta_description'),
    cta_button_label: getCmsIdField('partners', 'settings', 'cta_button_label'),
  }));

  const [ngoIdMap, setNgoIdMap] = useState<
    Record<
      string,
      { categoryLabel: string; region: string; partnerIn: string; description: string; highlights: string }
    >
  >(() => {
    const m: Record<
      string,
      { categoryLabel: string; region: string; partnerIn: string; description: string; highlights: string }
    > = {};
    for (const p of siteContent.partners.ngoPartners) {
      m[p.id] = {
        categoryLabel: getCmsIdField('partners', p.id, 'categoryLabel'),
        region: getCmsIdField('partners', p.id, 'region'),
        partnerIn: getCmsIdField('partners', p.id, 'partnerIn'),
        description: getCmsIdField('partners', p.id, 'description'),
        highlights: getCmsIdField('partners', p.id, 'highlights'),
      };
    }
    return m;
  });

  const [grantIdMap, setGrantIdMap] = useState<
    Record<string, { programFocus: string; period: string }>
  >(() => {
    const m: Record<string, { programFocus: string; period: string }> = {};
    for (const g of siteContent.partners.grantPartners) {
      m[g.id] = {
        programFocus: getCmsIdField('partners', g.id, 'programFocus'),
        period: getCmsIdField('partners', g.id, 'period'),
      };
    }
    return m;
  });

  useEffect(() => {
    setDraft(siteContent.partners);
    setSettingsIdDraft({
      hero_eyebrow: getCmsIdField('partners', 'settings', 'hero_eyebrow'),
      hero_title: getCmsIdField('partners', 'settings', 'hero_title'),
      hero_description: getCmsIdField('partners', 'settings', 'hero_description'),
      marquee_eyebrow: getCmsIdField('partners', 'settings', 'marquee_eyebrow'),
      marquee_title: getCmsIdField('partners', 'settings', 'marquee_title'),
      marquee_subtitle: getCmsIdField('partners', 'settings', 'marquee_subtitle'),
      cta_eyebrow: getCmsIdField('partners', 'settings', 'cta_eyebrow'),
      cta_title: getCmsIdField('partners', 'settings', 'cta_title'),
      cta_description: getCmsIdField('partners', 'settings', 'cta_description'),
      cta_button_label: getCmsIdField('partners', 'settings', 'cta_button_label'),
    });
    const nm: Record<
      string,
      { categoryLabel: string; region: string; partnerIn: string; description: string; highlights: string }
    > = {};
    for (const p of siteContent.partners.ngoPartners) {
      nm[p.id] = {
        categoryLabel: getCmsIdField('partners', p.id, 'categoryLabel'),
        region: getCmsIdField('partners', p.id, 'region'),
        partnerIn: getCmsIdField('partners', p.id, 'partnerIn'),
        description: getCmsIdField('partners', p.id, 'description'),
        highlights: getCmsIdField('partners', p.id, 'highlights'),
      };
    }
    setNgoIdMap(nm);
    const gm: Record<string, { programFocus: string; period: string }> = {};
    for (const g of siteContent.partners.grantPartners) {
      gm[g.id] = {
        programFocus: getCmsIdField('partners', g.id, 'programFocus'),
        period: getCmsIdField('partners', g.id, 'period'),
      };
    }
    setGrantIdMap(gm);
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
  }, [siteContent.partners, selectedNgoId, selectedGrantId, getCmsIdField]);

  const selectedNgo = draft.ngoPartners.find((p) => p.id === selectedNgoId) || null;
  const selectedGrant = draft.grantPartners.find((p) => p.id === selectedGrantId) || null;

  const updateNgoId = (
    id: string,
    patch: Partial<{ categoryLabel: string; region: string; partnerIn: string; description: string; highlights: string }>
  ) => {
    setNgoIdMap((prev) => ({
      ...prev,
      [id]: {
        categoryLabel: prev[id]?.categoryLabel ?? '',
        region: prev[id]?.region ?? '',
        partnerIn: prev[id]?.partnerIn ?? '',
        description: prev[id]?.description ?? '',
        highlights: prev[id]?.highlights ?? '',
        ...patch,
      },
    }));
  };

  const updateGrantId = (id: string, patch: Partial<{ programFocus: string; period: string }>) => {
    setGrantIdMap((prev) => ({
      ...prev,
      [id]: {
        programFocus: prev[id]?.programFocus ?? '',
        period: prev[id]?.period ?? '',
        ...patch,
      },
    }));
  };

  const handleSaveBundle = async (overrideDraft?: PartnersCmsBundle) => {
    setIsSaving(true);
    setFeedback(null);
    const payload = overrideDraft || draft;
    const res = await updatePartnersBundle(payload);
    if (res.success) {
      await patchCmsTranslations([
        {
          section: 'partners',
          recordId: 'settings',
          en: {
            hero_eyebrow: payload.settings.hero_eyebrow,
            hero_title: payload.settings.hero_title,
            hero_description: payload.settings.hero_description,
            marquee_eyebrow: payload.settings.marquee_eyebrow,
            marquee_title: payload.settings.marquee_title,
            marquee_subtitle: payload.settings.marquee_subtitle,
            cta_eyebrow: payload.settings.cta_eyebrow,
            cta_title: payload.settings.cta_title,
            cta_description: payload.settings.cta_description,
            cta_button_label: payload.settings.cta_button_label,
          },
          id: { ...settingsIdDraft },
        },
        ...payload.ngoPartners.map((p) => {
          const catFallbackId =
            CATEGORY_OPTIONS.find((c) => c.id === p.category)?.labelId || '';
          const entryId = ngoIdMap[p.id];
          return {
            section: 'partners',
            recordId: p.id,
            en: {
              categoryLabel: p.categoryLabel,
              region: p.region,
              partnerIn: p.partnerIn,
              description: p.description,
              highlights: (p.highlights || []).join('\n'),
            },
            id: {
              categoryLabel: entryId?.categoryLabel || catFallbackId,
              region: entryId?.region ?? '',
              partnerIn: entryId?.partnerIn ?? '',
              description: entryId?.description ?? '',
              highlights: entryId?.highlights ?? '',
            },
          };
        }),
        ...payload.grantPartners.map((g) => ({
          section: 'partners',
          recordId: g.id,
          en: {
            programFocus: g.programFocus,
            period: g.period,
          },
          id: {
            programFocus: grantIdMap[g.id]?.programFocus ?? '',
            period: grantIdMap[g.id]?.period ?? '',
          },
        })),
      ]);
      setIsSaving(false);
      setFeedback({
        type: 'success',
        text: 'Partners directory, grant marquee, and page settings (EN & ID) saved and published.',
      });
    } else {
      setIsSaving(false);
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
    updateNgoId(newId, {
      categoryLabel: 'LSM Internasional & Pembangunan',
      region: 'Indonesia',
      partnerIn: '',
      description: '',
      highlights: '',
    });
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
                        const opt = CATEGORY_OPTIONS.find((c) => c.id === catId);
                        updateSelectedNgo({ category: catId, categoryLabel: opt?.label || catId });
                        if (opt) updateNgoId(selectedNgo.id, { categoryLabel: opt.labelId });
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
                </div>

                <BilingualField
                  label="Region / Country"
                  compact
                  valueId={ngoIdMap[selectedNgo.id]?.region ?? ''}
                  valueEn={selectedNgo.region}
                  onChangeId={(val) => updateNgoId(selectedNgo.id, { region: val })}
                  onChangeEn={(val) => updateSelectedNgo({ region: val })}
                  placeholderId="Indonesia / Internasional"
                  placeholderEn="Indonesia / International"
                />

                <BilingualField
                  label="Partner In (Collaboration Theme)"
                  compact
                  valueId={ngoIdMap[selectedNgo.id]?.partnerIn ?? ''}
                  valueEn={selectedNgo.partnerIn}
                  onChangeId={(val) => updateNgoId(selectedNgo.id, { partnerIn: val })}
                  onChangeEn={(val) => updateSelectedNgo({ partnerIn: val })}
                  placeholderId="Ketangguhan Komunitas & Program Kolaboratif"
                  placeholderEn="Community Resilience & Collaborative Programs"
                />

                <BilingualField
                  label="Partnership Description (Shown in Modal)"
                  multiline
                  rows={4}
                  compact
                  valueId={ngoIdMap[selectedNgo.id]?.description ?? ''}
                  valueEn={selectedNgo.description}
                  onChangeId={(val) => updateNgoId(selectedNgo.id, { description: val })}
                  onChangeEn={(val) => updateSelectedNgo({ description: val })}
                  placeholderId="Jelaskan kolaborasi dan dampak bersama WIJNA..."
                  placeholderEn="Describe the collaboration and shared impact with WIJNA..."
                />

                <BilingualField
                  label="Key Highlights"
                  helperText="Satu poin per baris / One highlight per line"
                  multiline
                  rows={3}
                  compact
                  valueId={ngoIdMap[selectedNgo.id]?.highlights ?? ''}
                  valueEn={(selectedNgo.highlights || []).join('\n')}
                  onChangeId={(val) => updateNgoId(selectedNgo.id, { highlights: val })}
                  onChangeEn={(val) =>
                    updateSelectedNgo({
                      highlights: val
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />

                {/* Custom Logo Upload, Preview & Media Picker */}
                <AdminImageControl
                  label="Custom Partner Logo (Optional)"
                  value={selectedNgo.logo_url || ''}
                  onChange={(url) => updateSelectedNgo({ logo_url: url })}
                  category="Organization Branding"
                  aspectClass="aspect-[3/1]"
                  objectFit="contain"
                  altText={selectedNgo.logo_alt || ''}
                  onAltChange={(alt) => updateSelectedNgo({ logo_alt: alt })}
                  helperText="Kosongkan untuk memakai logo vektor bawaan, atau unggah PNG/SVG/WebP transparan."
                />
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
                      Anggaran / Budget
                    </label>
                    <input
                      type="text"
                      value={selectedGrant.budget}
                      onChange={(e) => updateSelectedGrant({ budget: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:border-[#165B68]"
                    />
                  </div>
                </div>

                <BilingualField
                  label="Program Focus"
                  compact
                  valueId={grantIdMap[selectedGrant.id]?.programFocus ?? ''}
                  valueEn={selectedGrant.programFocus}
                  onChangeId={(val) => updateGrantId(selectedGrant.id, { programFocus: val })}
                  onChangeEn={(val) => updateSelectedGrant({ programFocus: val })}
                />

                <BilingualField
                  label="Periode / Grant Period"
                  compact
                  valueId={grantIdMap[selectedGrant.id]?.period ?? ''}
                  valueEn={selectedGrant.period}
                  onChangeId={(val) => updateGrantId(selectedGrant.id, { period: val })}
                  onChangeEn={(val) => updateSelectedGrant({ period: val })}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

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

                {/* Custom Logo Upload, Preview & Media Picker */}
                <AdminImageControl
                  label="Custom Grant Partner Logo (Optional)"
                  value={selectedGrant.logo_url || ''}
                  onChange={(url) => updateSelectedGrant({ logo_url: url })}
                  category="Organization Branding"
                  aspectClass="aspect-[3/1]"
                  objectFit="contain"
                  altText={selectedGrant.logo_alt || ''}
                  onAltChange={(alt) => updateSelectedGrant({ logo_alt: alt })}
                  helperText="Menggantikan varian logo bawaan saat diisi. Mendukung PNG transparan, SVG, atau WebP."
                />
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
        <div className="space-y-6">
          <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
            <h2 className="text-sm font-extrabold text-[#221F1F] uppercase tracking-wider">
              Partners Page Header &amp; CTA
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
              label="CTA Eyebrow"
              compact
              valueId={settingsIdDraft.cta_eyebrow}
              valueEn={draft.settings.cta_eyebrow}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, cta_eyebrow: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, cta_eyebrow: val },
                }))
              }
            />
            <BilingualField
              label="CTA Title"
              compact
              valueId={settingsIdDraft.cta_title}
              valueEn={draft.settings.cta_title}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, cta_title: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, cta_title: val },
                }))
              }
            />
            <BilingualField
              label="CTA Description"
              multiline
              rows={2}
              compact
              valueId={settingsIdDraft.cta_description}
              valueEn={draft.settings.cta_description}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, cta_description: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, cta_description: val },
                }))
              }
            />
            <BilingualField
              label="CTA Button Label"
              compact
              valueId={settingsIdDraft.cta_button_label}
              valueEn={draft.settings.cta_button_label}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, cta_button_label: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, cta_button_label: val },
                }))
              }
            />
          </div>

          <div className="p-6 rounded-xl border border-stone-200 bg-white space-y-4">
            <h2 className="text-sm font-extrabold text-[#221F1F] uppercase tracking-wider">
              Homepage Grant Marquee Headings
            </h2>
            <BilingualField
              label="Marquee Eyebrow"
              compact
              valueId={settingsIdDraft.marquee_eyebrow}
              valueEn={draft.settings.marquee_eyebrow}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, marquee_eyebrow: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, marquee_eyebrow: val },
                }))
              }
            />
            <BilingualField
              label="Marquee Title"
              compact
              valueId={settingsIdDraft.marquee_title}
              valueEn={draft.settings.marquee_title}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, marquee_title: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, marquee_title: val },
                }))
              }
            />
            <BilingualField
              label="Marquee Subtitle"
              multiline
              rows={3}
              compact
              valueId={settingsIdDraft.marquee_subtitle}
              valueEn={draft.settings.marquee_subtitle}
              onChangeId={(val) =>
                setSettingsIdDraft((prev) => ({ ...prev, marquee_subtitle: val }))
              }
              onChangeEn={(val) =>
                setDraft((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, marquee_subtitle: val },
                }))
              }
            />
          </div>
        </div>
      )}
    </div>
  );
};
