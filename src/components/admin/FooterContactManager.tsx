import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  FooterContactRecord,
  FooterCtaDestinationType,
  FooterExploreDestinationType,
  FooterExploreMenuRecord,
  FooterManagementBundle,
  MediaItem,
  OrganizationLocationRecord,
} from '../../types/cms';
import { CORE_AVAILABLE_PAGES, DEFAULT_FOOTER_BUNDLE } from '../../data/defaultContent';
import { useCms } from '../../context/CmsContext';
import { useLanguage } from '../../context/LanguageContext';
import { BilingualField } from './BilingualField';
import {
  FooterSectionView,
  HOMEPAGE_SECTION_ANCHORS,
  normalizeMailtoHref,
  normalizeTelHref,
  resolveFooterCtaHref,
  resolveFooterExploreHref,
} from '../Footer';
import {
  ArrowDown,
  ArrowUp,
  Check,
  AlertCircle,
  Eye,
  FolderOpen,
  Lock,
  Monitor,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Send,
  Smartphone,
  Trash2,
  Upload,
  X,
  ArrowRight,
} from 'lucide-react';

interface FooterContactManagerProps {
  onOpenWebsiteSettings?: () => void;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file logo dari perangkat.'));
    reader.readAsDataURL(file);
  });
}

function isValidEmailFormat(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

function isValidPhoneFormat(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 6 && /^[+\d\s\-().]+$/.test(trimmed);
}

function normalizePageIdForSelect(pageId: string | null | undefined): string {
  const raw = String(pageId || '').trim().toLowerCase();
  if (!raw) return 'about';
  if (raw === 'about-us') return 'about';
  if (raw === 'our-stories') return 'stories';
  if (raw === 'work') return 'our-work';
  if (raw === 'partner') return 'give-peace-a-chance';
  if (raw === 'exchange-program' || raw === 'exchange') return 'global-service-learning';
  if (raw === 'faith-partner') return 'faith-based-partner';
  return raw;
}

function cloneBundle(source: FooterManagementBundle): FooterManagementBundle {
  const safe = source || DEFAULT_FOOTER_BUNDLE;
  return {
    settings: { ...(safe.settings || DEFAULT_FOOTER_BUNDLE.settings) },
    explore_menus: [...(safe.explore_menus || DEFAULT_FOOTER_BUNDLE.explore_menus)]
      .map((item) => ({ ...item }))
      .sort((a, b) => a.display_order - b.display_order)
      .map((item, idx) => ({ ...item, display_order: idx + 1 })),
    contacts: [
      {
        ...((safe.contacts || []).find((c) => c.contact_type === 'office') ||
          DEFAULT_FOOTER_BUNDLE.contacts[0]),
      },
      {
        ...((safe.contacts || []).find((c) => c.contact_type === 'safeguarding') ||
          DEFAULT_FOOTER_BUNDLE.contacts[1]),
      },
    ],
    locations: [...(safe.locations || DEFAULT_FOOTER_BUNDLE.locations)]
      .map((loc) => ({ ...loc }))
      .sort((a, b) => a.display_order - b.display_order)
      .map((loc, idx) => ({ ...loc, display_order: idx + 1 })),
    website_branding: {
      ...(safe.website_branding || DEFAULT_FOOTER_BUNDLE.website_branding),
    },
    has_unpublished_draft: Boolean(safe.has_unpublished_draft),
    draft_saved_at: safe.draft_saved_at || null,
  };
}

export const FooterContactManager: React.FC<FooterContactManagerProps> = ({
  onOpenWebsiteSettings,
}) => {
  const {
    footerBundle,
    footerDraftBundle,
    hasFooterUnpublishedDraft,
    isFooterLoading,
    availablePages,
    media,
    websiteIdentity,
    uploadFooterLogo,
    selectFooterLogoFromMedia,
    saveFooterDraft,
    discardFooterDraft,
    publishFooterBundle,
  } = useCms();

  const { getCmsIdField, patchCmsTranslations } = useLanguage();

  const pageOptions = useMemo(
    () => (availablePages && availablePages.length > 0 ? availablePages : CORE_AVAILABLE_PAGES),
    [availablePages]
  );

  const initialSource = footerDraftBundle || footerBundle || DEFAULT_FOOTER_BUNDLE;
  const [workingBundle, setWorkingBundle] = useState<FooterManagementBundle>(() =>
    cloneBundle(initialSource)
  );
  const [hasLocalEdits, setHasLocalEdits] = useState(false);

  // Bilingual Indonesian state for Footer settings, Explore menus, and Contact titles
  const [settingsIdDraft, setSettingsIdDraft] = useState(() => ({
    organization_description: getCmsIdField('footer', 'settings', 'organization_description'),
    cta_text: getCmsIdField('footer', 'settings', 'cta_text'),
    legal_information: getCmsIdField('footer', 'settings', 'legal_information'),
    admin_link_label: getCmsIdField('footer', 'settings', 'admin_link_label'),
  }));
  const [exploreIdMap, setExploreIdMap] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    for (const item of initialSource.explore_menus || []) {
      m[item.id] = getCmsIdField('footer', item.id, 'label');
    }
    return m;
  });
  const [contactIdMap, setContactIdMap] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    for (const c of initialSource.contacts || []) {
      m[c.id] = getCmsIdField('footer', c.id, 'title');
    }
    return m;
  });

  const syncBilingualStateFromBundle = (src: FooterManagementBundle) => {
    setSettingsIdDraft({
      organization_description: getCmsIdField('footer', 'settings', 'organization_description'),
      cta_text: getCmsIdField('footer', 'settings', 'cta_text'),
      legal_information: getCmsIdField('footer', 'settings', 'legal_information'),
      admin_link_label: getCmsIdField('footer', 'settings', 'admin_link_label'),
    });
    const exMap: Record<string, string> = {};
    for (const item of src.explore_menus || []) {
      exMap[item.id] = getCmsIdField('footer', item.id, 'label');
    }
    setExploreIdMap(exMap);
    const ctMap: Record<string, string> = {};
    for (const c of src.contacts || []) {
      ctMap[c.id] = getCmsIdField('footer', c.id, 'title');
    }
    setContactIdMap(ctMap);
  };

  // Sync workingBundle when server data finishes loading (unless Admin already edited locally)
  useEffect(() => {
    if (!hasLocalEdits) {
      const next = cloneBundle(footerDraftBundle || footerBundle || DEFAULT_FOOTER_BUNDLE);
      setWorkingBundle(next);
      syncBilingualStateFromBundle(next);
    }
  }, [footerBundle, footerDraftBundle, hasLocalEdits, getCmsIdField]);

  // Keep global branding preview inside workingBundle synced when WebsiteIdentity updates
  useEffect(() => {
    if (websiteIdentity?.logo_url) {
      setWorkingBundle((prev) => ({
        ...prev,
        website_branding: {
          ...prev.website_branding,
          primary_logo_url: websiteIdentity.logo_url,
          favicon_url: websiteIdentity.favicon_url || prev.website_branding.favicon_url,
          updated_at: websiteIdentity.updated_at || prev.website_branding.updated_at,
        },
      }));
    }
  }, [websiteIdentity?.logo_url, websiteIdentity?.favicon_url, websiteIdentity?.updated_at]);

  // Status & busy states
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isDiscarding, setIsDiscarding] = useState(false);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  // Explore menu form state
  const [exploreFormOpen, setExploreFormOpen] = useState(false);
  const [editingExploreId, setEditingExploreId] = useState<string | null>(null);
  const [exploreLabel, setExploreLabel] = useState('');
  const [exploreLabelId, setExploreLabelId] = useState('');
  const [exploreDestType, setExploreDestType] =
    useState<FooterExploreDestinationType>('internal_page');
  const [explorePageId, setExplorePageId] = useState('about');
  const [exploreAnchor, setExploreAnchor] = useState(HOMEPAGE_SECTION_ANCHORS[0].id);
  const [exploreUrl, setExploreUrl] = useState('');
  const [exploreNewTab, setExploreNewTab] = useState(false);
  const [deletingExploreId, setDeletingExploreId] = useState<string | null>(null);

  // Location / Hub form state
  const [locationFormOpen, setLocationFormOpen] = useState(false);
  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);
  const [locName, setLocName] = useState('');
  const [locRegion, setLocRegion] = useState('');
  const [locActive, setLocActive] = useState(true);
  const [deletingLocationId, setDeletingLocationId] = useState<string | null>(null);

  // Media Library modal state
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [mediaSearch, setMediaSearch] = useState('');
  const [selectingMediaId, setSelectingMediaId] = useState<string | null>(null);

  // Preview viewport state
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [logoPreviewError, setLogoPreviewError] = useState(false);

  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const previewSectionRef = useRef<HTMLDivElement>(null);

  const settings = workingBundle.settings;
  const officeContact =
    workingBundle.contacts.find((c) => c.contact_type === 'office') ||
    DEFAULT_FOOTER_BUNDLE.contacts[0];
  const safeguardingContact =
    workingBundle.contacts.find((c) => c.contact_type === 'safeguarding') ||
    DEFAULT_FOOTER_BUNDLE.contacts[1];

  const effectiveLogoPreviewUrl = useMemo(() => {
    const raw = settings.use_global_logo
      ? workingBundle.website_branding.primary_logo_url || settings.logo_url
      : settings.logo_url;
    if (
      raw === '/branding/wijna-logo.svg' ||
      raw === '/branding/wijna-logo-alt.svg' ||
      raw === '/branding/wijna-favicon.svg'
    ) {
      return '/branding/wijna-emblem-footer.svg';
    }
    return raw;
  }, [
    settings.use_global_logo,
    settings.logo_url,
    workingBundle.website_branding.primary_logo_url,
  ]);

  useEffect(() => {
    setLogoPreviewError(false);
  }, [effectiveLogoPreviewUrl]);

  const filteredMediaItems = useMemo(() => {
    const q = mediaSearch.trim().toLowerCase();
    return (media || []).filter((item: MediaItem) => {
      if (!item.url) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        String(item.altText || '').toLowerCase().includes(q) ||
        String(item.category || '').toLowerCase().includes(q)
      );
    });
  }, [media, mediaSearch]);

  const updateSettings = (patch: Partial<typeof settings>) => {
    setWorkingBundle((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
    setHasLocalEdits(true);
  };

  const updateContact = (
    contactType: 'office' | 'safeguarding',
    patch: Partial<FooterContactRecord>
  ) => {
    setWorkingBundle((prev) => ({
      ...prev,
      contacts: prev.contacts.map((c) =>
        c.contact_type === contactType ? { ...c, ...patch } : c
      ),
    }));
    setHasLocalEdits(true);
  };

  // Validate bundle before Save Draft or Publish
  const validateWorkingBundle = (): string | null => {
    if (!settings.organization_name.trim()) {
      return 'Nama Organisasi wajib diisi.';
    }
    if (settings.cta_is_active) {
      if (!settings.cta_text.trim()) {
        return 'Teks tombol CTA utama wajib diisi ketika CTA berstatus Aktif.';
      }
      if (
        settings.cta_destination_type === 'custom_url' &&
        !String(settings.cta_url || '').trim()
      ) {
        return 'Custom URL pada tombol CTA wajib diisi ketika memilih tujuan Custom URL.';
      }
    }
    for (const contact of workingBundle.contacts) {
      if (!contact.is_active) continue;
      if (!contact.title.trim()) {
        return `Judul kontak (${contact.contact_type}) wajib diisi.`;
      }
      if (!isValidPhoneFormat(contact.phone)) {
        return `Format nomor telepon pada "${contact.title}" tidak valid (gunakan angka dan kode negara, mis. +62-21-3192-4890).`;
      }
      if (!isValidEmailFormat(contact.email)) {
        return `Format alamat email pada "${contact.title}" tidak valid.`;
      }
    }
    if (!settings.legal_information.trim()) {
      return 'Informasi Legal & Registrasi Organisasi pada bagian bawah footer wajib diisi.';
    }
    return null;
  };

  // Upload custom footer logo
  const handleLogoUploadChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (e.target) e.target.value = '';
    if (!file) return;

    setBanner(null);
    setIsUploadingLogo(true);
    try {
      const base64 = await fileToBase64(file);
      const res = await uploadFooterLogo(file.name, file.type || 'image/png', base64);
      if (!res.success || !res.logo) {
        setBanner({
          type: 'error',
          message: res.error || 'Gagal mengunggah dan mengoptimalkan logo organisasi.',
        });
        return;
      }
      updateSettings({
        use_global_logo: false,
        logo_url: res.logo.logo_url,
        logo_original_name: res.logo.logo_original_name,
        logo_file_size: res.logo.logo_file_size,
        logo_original_size: res.logo.logo_original_size,
        logo_width: res.logo.logo_width,
        logo_height: res.logo.logo_height,
      });
      setBanner({
        type: 'success',
        message: `Logo "${res.logo.logo_original_name}" berhasil dioptimalkan (${formatBytes(
          res.logo.logo_file_size
        )}). Klik Simpan Draft atau Publish untuk menerapkan.`,
      });
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Terjadi kesalahan saat mengunggah logo.',
      });
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleSelectMediaLogo = async (item: MediaItem) => {
    setBanner(null);
    setSelectingMediaId(item.id);
    try {
      const res = await selectFooterLogoFromMedia(item.id);
      if (!res.success || !res.logo) {
        setBanner({
          type: 'error',
          message: res.error || 'Gagal memilih logo dari Media Library.',
        });
        return;
      }
      updateSettings({
        use_global_logo: false,
        logo_url: res.logo.logo_url,
        logo_alt: res.altText || settings.logo_alt || settings.organization_name,
        logo_original_name: res.logo.logo_original_name,
        logo_file_size: res.logo.logo_file_size,
        logo_original_size: res.logo.logo_original_size,
        logo_width: res.logo.logo_width,
        logo_height: res.logo.logo_height,
      });
      setMediaModalOpen(false);
      setBanner({
        type: 'success',
        message: `Logo "${res.logo.logo_original_name}" dipilih dari Media Library. Klik Simpan Draft atau Publish untuk menyimpan.`,
      });
    } finally {
      setSelectingMediaId(null);
    }
  };

  // Explore Menu CRUD
  const openAddExploreForm = () => {
    setEditingExploreId(null);
    setExploreLabel('');
    setExploreLabelId('');
    setExploreDestType('internal_page');
    setExplorePageId(pageOptions[0]?.id || 'about');
    setExploreAnchor(HOMEPAGE_SECTION_ANCHORS[0].id);
    setExploreUrl('');
    setExploreNewTab(false);
    setExploreFormOpen(true);
  };

  const openEditExploreForm = (item: FooterExploreMenuRecord) => {
    setEditingExploreId(item.id);
    setExploreLabel(item.label);
    setExploreLabelId(exploreIdMap[item.id] ?? getCmsIdField('footer', item.id, 'label'));
    setExploreDestType(item.destination_type);
    setExplorePageId(normalizePageIdForSelect(item.page_id));
    setExploreAnchor(item.section_anchor || HOMEPAGE_SECTION_ANCHORS[0].id);
    setExploreUrl(item.url || '');
    setExploreNewTab(Boolean(item.open_in_new_tab));
    setExploreFormOpen(true);
  };

  const handleSaveExploreItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exploreLabel.trim()) {
      setBanner({ type: 'error', message: 'Nama menu pada kolom Explore wajib diisi.' });
      return;
    }
    if (exploreDestType === 'custom_url' && !exploreUrl.trim()) {
      setBanner({ type: 'error', message: 'URL tujuan wajib diisi untuk tipe Custom URL.' });
      return;
    }

    const now = new Date().toISOString();
    const targetId = editingExploreId || `fmenu-${Date.now()}`;
    setWorkingBundle((prev) => {
      let nextMenus: FooterExploreMenuRecord[];
      if (editingExploreId) {
        nextMenus = prev.explore_menus.map((item) =>
          item.id === editingExploreId
            ? {
                ...item,
                label: exploreLabel.trim(),
                destination_type: exploreDestType,
                page_id:
                  exploreDestType === 'internal_page' || exploreDestType === 'page_section'
                    ? explorePageId
                    : null,
                section_anchor: exploreDestType === 'page_section' ? exploreAnchor : null,
                url: exploreDestType === 'custom_url' ? exploreUrl.trim() : null,
                open_in_new_tab: exploreNewTab,
                updated_at: now,
              }
            : item
        );
      } else {
        const newItem: FooterExploreMenuRecord = {
          id: targetId,
          label: exploreLabel.trim(),
          destination_type: exploreDestType,
          page_id:
            exploreDestType === 'internal_page' || exploreDestType === 'page_section'
              ? explorePageId
              : null,
          section_anchor: exploreDestType === 'page_section' ? exploreAnchor : null,
          url: exploreDestType === 'custom_url' ? exploreUrl.trim() : null,
          open_in_new_tab: exploreNewTab,
          display_order: prev.explore_menus.length + 1,
          is_active: true,
          created_at: now,
          updated_at: now,
        };
        nextMenus = [...prev.explore_menus, newItem];
      }
      return {
        ...prev,
        explore_menus: nextMenus.map((m, idx) => ({ ...m, display_order: idx + 1 })),
      };
    });
    setExploreIdMap((prev) => ({
      ...prev,
      [targetId]: exploreLabelId.trim(),
    }));
    setHasLocalEdits(true);
    setExploreFormOpen(false);
    setEditingExploreId(null);
  };

  const handleMoveExplore = (index: number, direction: -1 | 1) => {
    setWorkingBundle((prev) => {
      const list = [...prev.explore_menus].sort((a, b) => a.display_order - b.display_order);
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= list.length) return prev;
      const swapped = [...list];
      const temp = swapped[index];
      swapped[index] = swapped[targetIndex];
      swapped[targetIndex] = temp;
      return {
        ...prev,
        explore_menus: swapped.map((item, idx) => ({ ...item, display_order: idx + 1 })),
      };
    });
    setHasLocalEdits(true);
  };

  const handleToggleExploreActive = (id: string) => {
    setWorkingBundle((prev) => ({
      ...prev,
      explore_menus: prev.explore_menus.map((item) =>
        item.id === id ? { ...item, is_active: !item.is_active } : item
      ),
    }));
    setHasLocalEdits(true);
  };

  const handleConfirmDeleteExplore = (id: string) => {
    setWorkingBundle((prev) => ({
      ...prev,
      explore_menus: prev.explore_menus
        .filter((item) => item.id !== id)
        .map((item, idx) => ({ ...item, display_order: idx + 1 })),
    }));
    setDeletingExploreId(null);
    setHasLocalEdits(true);
  };

  // Locations / Hubs CRUD
  const openAddLocationForm = () => {
    setEditingLocationId(null);
    setLocName('');
    setLocRegion('');
    setLocActive(true);
    setLocationFormOpen(true);
  };

  const openEditLocationForm = (loc: OrganizationLocationRecord) => {
    setEditingLocationId(loc.id);
    setLocName(loc.location_name);
    setLocRegion(loc.region || '');
    setLocActive(loc.is_active);
    setLocationFormOpen(true);
  };

  const handleSaveLocationItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locName.trim()) {
      setBanner({ type: 'error', message: 'Nama kota atau hub WIJNA wajib diisi.' });
      return;
    }
    const now = new Date().toISOString();
    setWorkingBundle((prev) => {
      let nextLocs: OrganizationLocationRecord[];
      if (editingLocationId) {
        nextLocs = prev.locations.map((loc) =>
          loc.id === editingLocationId
            ? {
                ...loc,
                location_name: locName.trim(),
                region: locRegion.trim(),
                is_active: locActive,
                updated_at: now,
              }
            : loc
        );
      } else {
        const newLoc: OrganizationLocationRecord = {
          id: `loc-${Date.now()}`,
          location_name: locName.trim(),
          region: locRegion.trim(),
          display_order: prev.locations.length + 1,
          is_active: locActive,
          created_at: now,
          updated_at: now,
        };
        nextLocs = [...prev.locations, newLoc];
      }
      return {
        ...prev,
        locations: nextLocs.map((l, idx) => ({ ...l, display_order: idx + 1 })),
      };
    });
    setHasLocalEdits(true);
    setLocationFormOpen(false);
    setEditingLocationId(null);
  };

  const handleMoveLocation = (index: number, direction: -1 | 1) => {
    setWorkingBundle((prev) => {
      const list = [...prev.locations].sort((a, b) => a.display_order - b.display_order);
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= list.length) return prev;
      const swapped = [...list];
      const temp = swapped[index];
      swapped[index] = swapped[targetIndex];
      swapped[targetIndex] = temp;
      return {
        ...prev,
        locations: swapped.map((loc, idx) => ({ ...loc, display_order: idx + 1 })),
      };
    });
    setHasLocalEdits(true);
  };

  const handleToggleLocationActive = (id: string) => {
    setWorkingBundle((prev) => ({
      ...prev,
      locations: prev.locations.map((loc) =>
        loc.id === id ? { ...loc, is_active: !loc.is_active } : loc
      ),
    }));
    setHasLocalEdits(true);
  };

  const handleConfirmDeleteLocation = (id: string) => {
    setWorkingBundle((prev) => ({
      ...prev,
      locations: prev.locations
        .filter((loc) => loc.id !== id)
        .map((loc, idx) => ({ ...loc, display_order: idx + 1 })),
    }));
    setDeletingLocationId(null);
    setHasLocalEdits(true);
  };

  // Workflow Actions: Preview -> Save Draft -> Publish
  const handleScrollToPreview = () => {
    previewSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const buildBilingualFooterPatches = (source: FooterManagementBundle) => [
    {
      section: 'footer',
      recordId: 'settings',
      en: {
        organization_description: source.settings.organization_description,
        cta_text: source.settings.cta_text,
        legal_information: source.settings.legal_information,
        admin_link_label: source.settings.admin_link_label,
      },
      id: {
        organization_description: settingsIdDraft.organization_description,
        cta_text: settingsIdDraft.cta_text,
        legal_information: settingsIdDraft.legal_information,
        admin_link_label: settingsIdDraft.admin_link_label,
      },
    },
    ...source.explore_menus.map((item) => ({
      section: 'footer',
      recordId: item.id,
      en: { label: item.label },
      id: { label: exploreIdMap[item.id] ?? '' },
    })),
    ...source.contacts.map((c) => ({
      section: 'footer',
      recordId: c.id,
      en: { title: c.title },
      id: { title: contactIdMap[c.id] ?? '' },
    })),
  ];

  const handleSaveDraft = async () => {
    setBanner(null);
    const validationErr = validateWorkingBundle();
    if (validationErr) {
      setBanner({ type: 'error', message: validationErr });
      return;
    }
    setIsSavingDraft(true);
    try {
      const res = await saveFooterDraft({
        settings: workingBundle.settings,
        explore_menus: workingBundle.explore_menus,
        contacts: workingBundle.contacts,
        locations: workingBundle.locations,
      });
      if (!res.success) {
        setBanner({
          type: 'error',
          message: res.error || 'Gagal menyimpan draft pengaturan Footer.',
        });
        return;
      }
      await patchCmsTranslations(buildBilingualFooterPatches(res.draft || workingBundle));
      if (res.draft) {
        setWorkingBundle(cloneBundle(res.draft));
      }
      setHasLocalEdits(false);
      setBanner({
        type: 'success',
        message:
          'Draft Footer (EN & ID) berhasil disimpan. Periksa Live Preview di bawah, lalu klik "Publish ke Seluruh Website" untuk menerapkan secara global.',
      });
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handlePublish = async () => {
    setBanner(null);
    const validationErr = validateWorkingBundle();
    if (validationErr) {
      setBanner({ type: 'error', message: validationErr });
      return;
    }
    setIsPublishing(true);
    try {
      const res = await publishFooterBundle({
        settings: workingBundle.settings,
        explore_menus: workingBundle.explore_menus,
        contacts: workingBundle.contacts,
        locations: workingBundle.locations,
      });
      if (!res.success) {
        setBanner({
          type: 'error',
          message: res.error || 'Gagal mempublikasikan Footer ke seluruh website.',
        });
        return;
      }
      await patchCmsTranslations(buildBilingualFooterPatches(res.data || workingBundle));
      if (res.data) {
        setWorkingBundle(cloneBundle(res.data));
      }
      setHasLocalEdits(false);
      setBanner({
        type: 'success',
        message:
          'Perubahan Footer & Informasi Kontak (EN & ID) berhasil dipublikasikan dan kini aktif secara konsisten di seluruh halaman website WIJNA.',
      });
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDiscardChanges = async () => {
    setBanner(null);
    setIsDiscarding(true);
    try {
      let restored: FooterManagementBundle;
      if (hasFooterUnpublishedDraft) {
        const res = await discardFooterDraft();
        if (!res.success) {
          setBanner({
            type: 'error',
            message: res.error || 'Gagal membatalkan draft Footer.',
          });
          return;
        }
        restored = cloneBundle(res.published || footerBundle);
      } else {
        restored = cloneBundle(footerBundle);
      }
      setWorkingBundle(restored);
      syncBilingualStateFromBundle(restored);
      setHasLocalEdits(false);
      setConfirmDiscardOpen(false);
      setBanner({
        type: 'success',
        message: 'Perubahan yang belum dipublikasikan telah dikembalikan ke versi Live saat ini.',
      });
    } finally {
      setIsDiscarding(false);
    }
  };

  const activeHubsPreview = useMemo(() => {
    return workingBundle.locations
      .filter((l) => l.is_active && l.location_name.trim())
      .sort((a, b) => a.display_order - b.display_order)
      .map((l) => (l.region.trim() ? `${l.location_name} (${l.region.trim()})` : l.location_name))
      .join(' · ');
  }, [workingBundle.locations]);

  if (isFooterLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-16">
        <div className="h-20 rounded-xl bg-stone-100 animate-pulse" />
        <div className="h-64 rounded-xl bg-stone-100 animate-pulse" />
        <div className="h-64 rounded-xl bg-stone-100 animate-pulse" />
      </div>
    );
  }

  const hasPendingChanges = hasLocalEdits || hasFooterUnpublishedDraft;

  return (
    <div id="admin-footer-contact-manager" className="max-w-5xl mx-auto space-y-8 pb-20">
      {/* Top Action & Workflow Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-6 border-b border-stone-200">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-medium">
            <span>Global Website Element</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-stone-600">
              <Lock className="w-3 h-3" />
              <span>Content Editable, Design Locked</span>
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={
                hasPendingChanges
                  ? 'text-amber-700 font-bold'
                  : 'text-emerald-700 font-semibold'
              }
            >
              {hasLocalEdits
                ? 'Perubahan Lokal Belum Disimpan'
                : hasFooterUnpublishedDraft
                  ? 'Draft Tersimpan (Menunggu Publish)'
                  : 'Tersinkronisasi dengan Website Publik'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#221F1F]">
            Footer &amp; Contact Information
          </h1>
          <p className="text-sm text-stone-600 max-w-2xl leading-relaxed">
            Kelola informasi organisasi, navigasi Explore, kontak kantor &amp; hotline Safeguarding,
            registrasi legal, serta daftar hub WIJNA dari satu pusat pengaturan untuk seluruh halaman
            website.
          </p>
        </div>

        {/* Edit -> Preview -> Save -> Publish Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            id="btn-footer-scroll-preview"
            onClick={handleScrollToPreview}
            className="px-3.5 py-2 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-bold text-stone-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            id="btn-footer-save-draft"
            disabled={isSavingDraft || isPublishing}
            onClick={handleSaveDraft}
            className="px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-50 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSavingDraft ? 'Menyimpan...' : 'Save Draft'}</span>
          </button>

          <button
            type="button"
            id="btn-footer-publish"
            disabled={isPublishing || isSavingDraft}
            onClick={handlePublish}
            className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#114852] disabled:opacity-50 text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isPublishing ? 'Mempublikasikan...' : 'Publish'}</span>
          </button>
        </div>
      </div>

      {/* Status Notification Banner */}
      {banner && (
        <div
          role="status"
          className={`px-4 py-3 rounded-lg border flex items-start justify-between gap-3 text-xs sm:text-sm font-medium ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {banner.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
            )}
            <span>{banner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="p-1 rounded hover:bg-black/5 text-current cursor-pointer shrink-0"
            aria-label="Tutup pesan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Discard Draft Bar when pending changes exist */}
      {hasPendingChanges && (
        <div className="px-4 py-3 rounded-lg bg-amber-50/70 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950">
          <div>
            <span className="font-bold">Alur Publikasi Aman:</span> Perubahan Anda saat ini belum
            mengubah tampilan pengunjung publik hingga tombol <strong>Publish</strong> ditekan.
          </div>
          {confirmDiscardOpen ? (
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-semibold">Batalkan draft?</span>
              <button
                type="button"
                disabled={isDiscarding}
                onClick={handleDiscardChanges}
                className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-700 text-white font-bold cursor-pointer whitespace-nowrap"
              >
                {isDiscarding ? 'Memulihkan...' : 'Ya, Kembalikan'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDiscardOpen(false)}
                className="px-2.5 py-1 rounded border border-amber-300 bg-white hover:bg-stone-50 text-stone-700 font-semibold cursor-pointer whitespace-nowrap"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDiscardOpen(true)}
              className="px-3 py-1.5 rounded-md border border-amber-300 bg-white hover:bg-stone-50 text-xs font-bold text-stone-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Kembalikan ke Versi Live</span>
            </button>
          )}
        </div>
      )}

      {/* 1. Organization Information & Branding Sync */}
      <section className="border border-stone-200 rounded-xl p-6 sm:p-7 space-y-6 bg-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200">
          <div>
            <h2 className="text-lg font-extrabold text-[#221F1F]">
              01. Organization Information
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Nama resmi organisasi, logo atau emblem yayasan, dan deskripsi singkat pada kolom kiri
              Footer.
            </p>
          </div>
          {onOpenWebsiteSettings && (
            <button
              type="button"
              onClick={onOpenWebsiteSettings}
              className="px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-bold text-[#165B68] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <span>Website Settings → Branding &amp; Icons</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="footer-org-name"
                className="block text-xs font-bold text-stone-800 mb-1.5"
              >
                Organization Name *
              </label>
              <input
                id="footer-org-name"
                type="text"
                maxLength={140}
                value={settings.organization_name}
                onChange={(e) => updateSettings({ organization_name: e.target.value })}
                placeholder="Wahana Wijnamurti Indonesia"
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
              />
            </div>

            <BilingualField
              label="Short Description (Deskripsi Singkat Organisasi)"
              multiline
              rows={4}
              compact
              valueId={settingsIdDraft.organization_description}
              valueEn={settings.organization_description}
              onChangeId={(val) => {
                setSettingsIdDraft((prev) => ({ ...prev, organization_description: val }));
                setHasLocalEdits(true);
              }}
              onChangeEn={(val) => updateSettings({ organization_description: val })}
              placeholderId="Deskripsi singkat misi dan peran WIJNA bersama komunitas..."
              placeholderEn="Brief description of WIJNA's mission and community work..."
            />
          </div>

          {/* Organization Logo & Global Branding Sync */}
          <div className="space-y-4">
            <div>
              <span className="block text-xs font-bold text-stone-800 mb-1.5">
                Sumber Organization Logo
              </span>
              <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => updateSettings({ use_global_logo: true })}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    settings.use_global_logo
                      ? 'bg-white text-[#221F1F] shadow-xs'
                      : 'text-stone-600 hover:text-[#221F1F]'
                  }`}
                >
                  Sinkron Logo Global Website
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ use_global_logo: false })}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    !settings.use_global_logo
                      ? 'bg-white text-[#221F1F] shadow-xs'
                      : 'text-stone-600 hover:text-[#221F1F]'
                  }`}
                >
                  Logo Khusus Footer
                </button>
              </div>
            </div>

            {/* Dark Footer Surface Preview */}
            <div className="rounded-lg bg-[#221F1F] p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                {effectiveLogoPreviewUrl && !logoPreviewError ? (
                  <img
                    src={effectiveLogoPreviewUrl}
                    alt={settings.logo_alt || settings.organization_name}
                    referrerPolicy="no-referrer"
                    onError={() => setLogoPreviewError(true)}
                    className="h-14 sm:h-16 w-auto max-w-[200px] object-contain shrink-0"
                   loading="lazy" decoding="async" />
                ) : (
                  <span className="w-14 h-14 rounded-2xl bg-[#27A5BD] flex items-center justify-center text-white font-extrabold text-xl shrink-0">
                    {(settings.organization_name || 'W').trim().charAt(0).toUpperCase() || 'W'}
                  </span>
                )}
                <span className="text-white font-extrabold text-lg sm:text-xl leading-tight">
                  {settings.organization_name || 'Wahana Wijnamurti Indonesia'}
                </span>
              </div>
              <span className="text-[11px] text-stone-400 whitespace-nowrap shrink-0 tabular-nums">
                {settings.use_global_logo
                  ? 'Global Branding'
                  : formatBytes(settings.logo_file_size)}
              </span>
            </div>

            {!settings.use_global_logo ? (
              <div className="space-y-3">
                <input
                  ref={logoFileInputRef}
                  type="file"
                  accept=".svg,.png,.webp,.jpg,.jpeg,image/svg+xml,image/png,image/webp,image/jpeg"
                  onChange={handleLogoUploadChange}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isUploadingLogo}
                    onClick={() => logoFileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-lg bg-[#165B68] hover:bg-[#114852] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingLogo ? 'Mengoptimalkan...' : 'Unggah Logo Baru'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaModalOpen(true)}
                    className="px-3.5 py-2 rounded-lg border border-stone-300 hover:bg-stone-50 text-xs font-bold text-stone-800 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>Pilih dari Media Library</span>
                  </button>
                </div>
                <p className="text-[11px] text-stone-500">
                  Mendukung SVG (direkomendasikan), PNG transparan, WEBP, atau JPG. File otomatis
                  dikompresi agar ringan untuk seluruh halaman.
                </p>
              </div>
            ) : (
              <p className="text-xs text-stone-500 leading-relaxed">
                Menggunakan logo utama dari pusat{' '}
                <strong>Website Settings → Branding &amp; Icons</strong> secara otomatis agar
                identitas Navigation Bar dan Footer selalu seragam.
              </p>
            )}

            <div>
              <label
                htmlFor="footer-logo-alt"
                className="block text-xs font-bold text-stone-800 mb-1"
              >
                Alt Text Logo (Aksesibilitas)
              </label>
              <input
                id="footer-logo-alt"
                type="text"
                maxLength={160}
                value={settings.logo_alt}
                onChange={(e) => updateSettings({ logo_alt: e.target.value })}
                placeholder="Wahana Wijnamurti Indonesia (WIJNA)"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs text-[#221F1F] focus:outline-none focus:border-[#165B68]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Primary Footer Call to Action */}
      <section className="border border-stone-200 rounded-xl p-6 sm:p-7 space-y-5 bg-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200">
          <div>
            <h2 className="text-lg font-extrabold text-[#221F1F]">
              02. Footer Call to Action (CTA)
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Tombol aksi utama di bawah deskripsi organisasi (contoh: Partner With Us). Warna dan
              bentuk tombol terkunci sesuai identitas WIJNA.
            </p>
          </div>
          <button
            type="button"
            onClick={() => updateSettings({ cta_is_active: !settings.cta_is_active })}
            className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto ${
              settings.cta_is_active
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-stone-300 bg-stone-100 text-stone-600'
            }`}
          >
            {settings.cta_is_active ? 'Status CTA: Aktif' : 'Status CTA: Nonaktif'}
          </button>
        </div>

        <BilingualField
          label="Teks Tombol CTA (Footer Button Text)"
          compact
          valueId={settingsIdDraft.cta_text}
          valueEn={settings.cta_text}
          onChangeId={(val) => {
            setSettingsIdDraft((prev) => ({ ...prev, cta_text: val }));
            setHasLocalEdits(true);
          }}
          onChangeEn={(val) => updateSettings({ cta_text: val })}
          placeholderId="Bermitra Bersama Kami"
          placeholderEn="Partner With Us"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label
              htmlFor="footer-cta-dest-type"
              className="block text-xs font-bold text-stone-800 mb-1.5"
            >
              Tujuan Tombol CTA
            </label>
            <select
              id="footer-cta-dest-type"
              value={settings.cta_destination_type}
              onChange={(e) =>
                updateSettings({
                  cta_destination_type: e.target.value as FooterCtaDestinationType,
                })
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
            >
              <option value="partnership_form">
                Formulir Kemitraan (Give Peace a Chance / Partner)
              </option>
              <option value="contact_page">Halaman Kontak &amp; Kantor WIJNA</option>
              <option value="internal_page">Halaman Internal Website Lainnya</option>
              <option value="custom_url">Custom URL (Tautan Khusus / Eksternal)</option>
            </select>
          </div>

          {settings.cta_destination_type === 'internal_page' && (
            <div>
              <label
                htmlFor="footer-cta-page-id"
                className="block text-xs font-bold text-stone-800 mb-1.5"
              >
                Pilih Halaman Internal
              </label>
              <select
                id="footer-cta-page-id"
                value={normalizePageIdForSelect(settings.cta_page_id)}
                onChange={(e) => updateSettings({ cta_page_id: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
              >
                {pageOptions.map((page) => (
                  <option key={page.id} value={page.id}>
                    {page.title} ({page.path})
                  </option>
                ))}
              </select>
            </div>
          )}

          {settings.cta_destination_type === 'custom_url' && (
            <div>
              <label
                htmlFor="footer-cta-custom-url"
                className="block text-xs font-bold text-stone-800 mb-1.5"
              >
                Alamat Custom URL *
              </label>
              <input
                id="footer-cta-custom-url"
                type="text"
                maxLength={500}
                value={settings.cta_url || ''}
                onChange={(e) => updateSettings({ cta_url: e.target.value })}
                placeholder="https://... atau mailto:partnership@wijna.org"
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
              />
            </div>
          )}

          <div>
            <span className="block text-xs font-bold text-stone-800 mb-1.5">
              Target Pembukaan Halaman
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
              <button
                type="button"
                onClick={() => updateSettings({ cta_open_in_new_tab: false })}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  !settings.cta_open_in_new_tab
                    ? 'bg-white text-[#221F1F] shadow-xs'
                    : 'text-stone-600 hover:text-[#221F1F]'
                }`}
              >
                Tab yang Sama
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ cta_open_in_new_tab: true })}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  settings.cta_open_in_new_tab
                    ? 'bg-white text-[#221F1F] shadow-xs'
                    : 'text-stone-600 hover:text-[#221F1F]'
                }`}
              >
                Tab Baru
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2 text-xs text-stone-500 flex items-center gap-2">
          <span>Tujuan aktif:</span>
          <span className="font-mono text-stone-800">
            {resolveFooterCtaHref(settings, pageOptions)}
          </span>
        </div>
      </section>

      {/* 3. Explore Navigation Management */}
      <section className="border border-stone-200 rounded-xl p-6 sm:p-7 space-y-5 bg-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200">
          <div>
            <h2 className="text-lg font-extrabold text-[#221F1F]">
              03. Explore Navigation Management
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Kelola daftar tautan navigasi pada kolom <strong>EXPLORE</strong> beserta urutan
              tampilannya.
            </p>
          </div>
          <button
            type="button"
            id="btn-footer-add-explore"
            onClick={openAddExploreForm}
            className="px-3.5 py-2 rounded-lg bg-[#165B68] hover:bg-[#114852] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Menu Explore</span>
          </button>
        </div>

        {exploreFormOpen && (
          <form
            onSubmit={handleSaveExploreItem}
            className="p-5 rounded-lg bg-stone-50 border border-stone-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#221F1F]">
                {editingExploreId ? 'Edit Menu Explore' : 'Tambah Menu Explore Baru'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setExploreFormOpen(false);
                  setEditingExploreId(null);
                }}
                className="text-xs font-semibold text-stone-500 hover:text-stone-800 cursor-pointer"
              >
                Tutup
              </button>
            </div>

            <BilingualField
              label="Nama Menu Explore"
              requiredEn
              compact
              valueId={exploreLabelId}
              valueEn={exploreLabel}
              onChangeId={setExploreLabelId}
              onChangeEn={setExploreLabel}
              placeholderId="Contoh: Tentang WIJNA"
              placeholderEn="Example: About WIJNA"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1">
                  Tipe Tujuan
                </label>
                <select
                  value={exploreDestType}
                  onChange={(e) =>
                    setExploreDestType(e.target.value as FooterExploreDestinationType)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F]"
                >
                  <option value="internal_page">Halaman Internal Website</option>
                  <option value="page_section">Section Tertentu pada Halaman (Anchor)</option>
                  <option value="custom_url">Custom URL / Tautan Eksternal</option>
                </select>
              </div>

              {(exploreDestType === 'internal_page' || exploreDestType === 'page_section') && (
                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Pilih Halaman Internal
                  </label>
                  <select
                    value={explorePageId}
                    onChange={(e) => setExplorePageId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F]"
                  >
                    {pageOptions.map((page) => (
                      <option key={page.id} value={page.id}>
                        {page.title} ({page.path})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {exploreDestType === 'page_section' && (
                <div>
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Pilih Section Halaman
                  </label>
                  <select
                    value={exploreAnchor}
                    onChange={(e) => setExploreAnchor(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F]"
                  >
                    {HOMEPAGE_SECTION_ANCHORS.map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.label} (#{sec.id})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {exploreDestType === 'custom_url' && (
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-stone-800 mb-1">
                    Alamat URL *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={500}
                    value={exploreUrl}
                    onChange={(e) => setExploreUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F]"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exploreNewTab}
                  onChange={(e) => setExploreNewTab(e.target.checked)}
                  className="rounded border-stone-300 text-[#165B68]"
                />
                <span>Buka tautan di tab baru</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setExploreFormOpen(false);
                    setEditingExploreId(null);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-stone-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#114852] text-white text-xs font-bold cursor-pointer"
                >
                  {editingExploreId ? 'Perbarui Menu' : 'Tambahkan ke Explore'}
                </button>
              </div>
            </div>
          </form>
        )}

        {workingBundle.explore_menus.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-stone-300 rounded-lg space-y-2">
            <p className="text-sm font-semibold text-stone-700">
              Belum ada tautan pada kolom Explore.
            </p>
            <button
              type="button"
              onClick={openAddExploreForm}
              className="px-3.5 py-1.5 rounded-lg bg-[#165B68] text-white text-xs font-bold cursor-pointer"
            >
              Tambah Menu Pertama
            </button>
          </div>
        ) : (
          <div className="divide-y divide-stone-200 border border-stone-200 rounded-lg">
            {workingBundle.explore_menus.map((item, idx) => {
              const resolvedHref = resolveFooterExploreHref(item, pageOptions);
              const typeLabel =
                item.destination_type === 'page_section'
                  ? 'Section Halaman'
                  : item.destination_type === 'custom_url'
                    ? 'Custom URL'
                    : 'Halaman Internal';

              return (
                <div
                  key={item.id}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/80 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <span className="font-mono text-xs font-bold text-stone-400 tabular-nums w-6 shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#221F1F] truncate">
                        {item.label}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-stone-500 mt-0.5">
                        <span>{typeLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[11px] text-stone-600 truncate max-w-[240px]">
                          {resolvedHref}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            item.is_active
                              ? 'text-emerald-700 font-semibold'
                              : 'text-stone-400 font-medium'
                          }
                        >
                          {item.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                        {item.open_in_new_tab && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Tab Baru</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMoveExplore(idx, -1)}
                      className="p-1.5 rounded border border-stone-200 hover:bg-stone-100 disabled:opacity-35 text-stone-700 cursor-pointer"
                      aria-label="Naikkan urutan"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === workingBundle.explore_menus.length - 1}
                      onClick={() => handleMoveExplore(idx, 1)}
                      className="p-1.5 rounded border border-stone-200 hover:bg-stone-100 disabled:opacity-35 text-stone-700 cursor-pointer"
                      aria-label="Turunkan urutan"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleExploreActive(item.id)}
                      className="px-2.5 py-1 rounded border border-stone-200 hover:bg-stone-100 text-xs font-semibold text-stone-700 cursor-pointer whitespace-nowrap"
                    >
                      {item.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditExploreForm(item)}
                      className="p-1.5 rounded border border-stone-200 hover:bg-stone-100 text-stone-700 cursor-pointer"
                      aria-label="Edit menu"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>

                    {deletingExploreId === item.id ? (
                      <div className="inline-flex items-center gap-1 pl-1">
                        <button
                          type="button"
                          onClick={() => handleConfirmDeleteExplore(item.id)}
                          className="px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingExploreId(null)}
                          className="px-2 py-1 rounded border border-stone-300 bg-white text-xs font-semibold text-stone-700 cursor-pointer whitespace-nowrap"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDeletingExploreId(item.id)}
                        className="p-1.5 rounded border border-stone-200 hover:bg-red-50 hover:border-red-200 text-stone-600 hover:text-red-700 cursor-pointer"
                        aria-label="Hapus menu"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4 & 5. Office Contact & Safeguarding Hotline Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 4. Office Contact Information */}
        <section className="border border-stone-200 rounded-xl p-6 space-y-4 bg-white">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-stone-200">
            <div>
              <h2 className="text-base font-extrabold text-[#221F1F]">
                04. Office Contact Information
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Kartu kontak kantor utama WIJNA pada kolom kanan Footer.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateContact('office', { is_active: !officeContact.is_active })
              }
              className={`px-3 py-1 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                officeContact.is_active
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-stone-300 bg-stone-100 text-stone-600'
              }`}
            >
              {officeContact.is_active ? 'Aktif' : 'Nonaktif'}
            </button>
          </div>

          <div className="space-y-3.5">
            <BilingualField
              label="Contact Title (Judul Kontak Kantor)"
              requiredEn
              compact
              valueId={contactIdMap[officeContact.id] ?? ''}
              valueEn={officeContact.title}
              onChangeId={(val) => {
                setContactIdMap((prev) => ({ ...prev, [officeContact.id]: val }));
                setHasLocalEdits(true);
              }}
              onChangeEn={(val) => updateContact('office', { title: val })}
              placeholderId="KANTOR WIJNA"
              placeholderEn="WIJNA OFFICE"
            />

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-stone-800">
                  Phone Number *
                </label>
                <a
                  href={normalizeTelHref(officeContact.phone)}
                  className="text-[11px] font-semibold text-[#165B68] hover:underline tabular-nums"
                >
                  Uji {normalizeTelHref(officeContact.phone)}
                </a>
              </div>
              <input
                type="tel"
                maxLength={40}
                value={officeContact.phone}
                onChange={(e) => updateContact('office', { phone: e.target.value })}
                placeholder="+62-21-3192-4890"
                className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F] tabular-nums"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-stone-800">
                  Email Address *
                </label>
                <a
                  href={normalizeMailtoHref(officeContact.email)}
                  className="text-[11px] font-semibold text-[#165B68] hover:underline truncate max-w-[180px]"
                >
                  Uji mailto:
                </a>
              </div>
              <input
                type="email"
                maxLength={120}
                value={officeContact.email}
                onChange={(e) => updateContact('office', { email: e.target.value })}
                placeholder="office@wijna.org"
                className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F]"
              />
            </div>
          </div>
        </section>

        {/* 5. Feedback & Safeguarding Contact */}
        <section className="border border-stone-200 rounded-xl p-6 space-y-4 bg-white">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-stone-200">
            <div>
              <h2 className="text-base font-extrabold text-[#221F1F]">
                05. Feedback &amp; Safeguarding
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Ditampilkan sebagai pita akuntabilitas statis (tidak mengambang/floating) tepat di
                atas Footer pada seluruh halaman website.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateContact('safeguarding', {
                  is_active: !safeguardingContact.is_active,
                })
              }
              className={`px-3 py-1 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                safeguardingContact.is_active
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-stone-300 bg-stone-100 text-stone-600'
              }`}
            >
              {safeguardingContact.is_active ? 'Aktif' : 'Dinonaktifkan'}
            </button>
          </div>

          <div className="space-y-3.5">
            <BilingualField
              label="Title (Judul Hotline Safeguarding)"
              requiredEn
              compact
              valueId={contactIdMap[safeguardingContact.id] ?? ''}
              valueEn={safeguardingContact.title}
              onChangeId={(val) => {
                setContactIdMap((prev) => ({ ...prev, [safeguardingContact.id]: val }));
                setHasLocalEdits(true);
              }}
              onChangeEn={(val) => updateContact('safeguarding', { title: val })}
              placeholderId="UMPAN BALIK & PERLINDUNGAN"
              placeholderEn="FEEDBACK & SAFEGUARDING"
            />

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-stone-800">
                  Phone / Hotline *
                </label>
                <a
                  href={normalizeTelHref(safeguardingContact.phone)}
                  className="text-[11px] font-semibold text-[#165B68] hover:underline tabular-nums"
                >
                  Uji {normalizeTelHref(safeguardingContact.phone)}
                </a>
              </div>
              <input
                type="tel"
                maxLength={40}
                value={safeguardingContact.phone}
                onChange={(e) => updateContact('safeguarding', { phone: e.target.value })}
                placeholder="+62-811-9456-2026"
                className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F] tabular-nums"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-stone-800">
                  Email *
                </label>
                <a
                  href={normalizeMailtoHref(safeguardingContact.email)}
                  className="text-[11px] font-semibold text-[#165B68] hover:underline truncate max-w-[180px]"
                >
                  Uji mailto:
                </a>
              </div>
              <input
                type="email"
                maxLength={120}
                value={safeguardingContact.email}
                onChange={(e) => updateContact('safeguarding', { email: e.target.value })}
                placeholder="safeguarding@wijna.org"
                className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F]"
              />
            </div>
          </div>
        </section>
      </div>

      {/* 6. Legal & Registration Information + Conditional Admin Panel Link */}
      <section className="border border-stone-200 rounded-xl p-6 sm:p-7 space-y-5 bg-white">
        <div className="pb-4 border-b border-stone-200">
          <h2 className="text-lg font-extrabold text-[#221F1F]">
            06. Legal, Registration &amp; Admin Access Link
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Teks legalitas resmi yayasan di bagian bawah Footer serta visibilitas tautan menuju
            Admin Panel.
          </p>
        </div>

        <div className="space-y-4">
          <BilingualField
            label="Informasi Legal & Nomor Registrasi Resmi"
            requiredEn
            multiline
            rows={2}
            valueId={settingsIdDraft.legal_information}
            valueEn={settings.legal_information}
            onChangeId={(val) => {
              setSettingsIdDraft((prev) => ({ ...prev, legal_information: val }));
              setHasLocalEdits(true);
            }}
            onChangeEn={(val) => updateSettings({ legal_information: val })}
            placeholderId="Yayasan Wahana Wijnamurti Indonesia terdaftar di Kementerian Hukum dan HAM RI..."
            placeholderEn="Yayasan Wahana Wijnamurti Indonesia is registered with the Ministry of Law and Human Rights..."
          />

          <div className="pt-2 border-t border-stone-100 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-stone-800">
                  Tampilkan Link Admin Panel pada Footer
                </div>
                <p className="text-xs text-stone-500">
                  Jika dinonaktifkan, pengunjung tidak melihat tautan Admin Panel di Footer (halaman
                  tetap dapat diakses langsung melalui URL <span className="font-mono">#/admin</span>
                  ).
                </p>
              </div>

              <button
                type="button"
                onClick={() => updateSettings({ show_admin_link: !settings.show_admin_link })}
                className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap self-start sm:self-auto ${
                  settings.show_admin_link
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-stone-300 bg-stone-100 text-stone-600'
                }`}
              >
                {settings.show_admin_link ? 'Ditampilkan' : 'Disembunyikan'}
              </button>
            </div>

            {settings.show_admin_link && (
              <BilingualField
                label="Label Link Admin Panel"
                compact
                valueId={settingsIdDraft.admin_link_label}
                valueEn={settings.admin_link_label}
                onChangeId={(val) => {
                  setSettingsIdDraft((prev) => ({ ...prev, admin_link_label: val }));
                  setHasLocalEdits(true);
                }}
                onChangeEn={(val) => updateSettings({ admin_link_label: val })}
                placeholderId="Panel Admin"
                placeholderEn="Admin Panel"
              />
            )}
          </div>
        </div>
      </section>

      {/* 7. Locations / Hubs WIJNA */}
      <section className="border border-stone-200 rounded-xl p-6 sm:p-7 space-y-5 bg-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200">
          <div>
            <h2 className="text-lg font-extrabold text-[#221F1F]">
              07. Locations &amp; Regional Hubs WIJNA
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Daftar kota operasional atau hub program WIJNA pada baris bawah Footer.
            </p>
          </div>
          <button
            type="button"
            id="btn-footer-add-location"
            onClick={openAddLocationForm}
            className="px-3.5 py-2 rounded-lg bg-[#165B68] hover:bg-[#114852] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Hub / Lokasi</span>
          </button>
        </div>

        {locationFormOpen && (
          <form
            onSubmit={handleSaveLocationItem}
            className="p-5 rounded-lg bg-stone-50 border border-stone-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#221F1F]">
                {editingLocationId ? 'Edit Lokasi / Hub WIJNA' : 'Tambah Lokasi / Hub Baru'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setLocationFormOpen(false);
                  setEditingLocationId(null);
                }}
                className="text-xs font-semibold text-stone-500 hover:text-stone-800 cursor-pointer"
              >
                Tutup
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1">
                  Nama Kota / Hub *
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={locName}
                  onChange={(e) => setLocName(e.target.value)}
                  placeholder="Contoh: Kupang"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1">
                  Wilayah / Provinsi (Opsional)
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={locRegion}
                  onChange={(e) => setLocRegion(e.target.value)}
                  placeholder="Contoh: Nusa Tenggara Timur (kosongkan jika hanya nama kota)"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={locActive}
                  onChange={(e) => setLocActive(e.target.checked)}
                  className="rounded border-stone-300 text-[#165B68]"
                />
                <span>Tampilkan lokasi ini pada Footer</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLocationFormOpen(false);
                    setEditingLocationId(null);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-stone-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#114852] text-white text-xs font-bold cursor-pointer"
                >
                  {editingLocationId ? 'Perbarui Lokasi' : 'Tambahkan Lokasi'}
                </button>
              </div>
            </div>
          </form>
        )}

        {workingBundle.locations.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-stone-300 rounded-lg space-y-2">
            <p className="text-sm font-semibold text-stone-700">
              Belum ada lokasi atau hub WIJNA yang terdaftar.
            </p>
            <button
              type="button"
              onClick={openAddLocationForm}
              className="px-3.5 py-1.5 rounded-lg bg-[#165B68] text-white text-xs font-bold cursor-pointer"
            >
              Tambah Lokasi Pertama
            </button>
          </div>
        ) : (
          <div className="divide-y divide-stone-200 border border-stone-200 rounded-lg">
            {workingBundle.locations.map((loc, idx) => (
              <div
                key={loc.id}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-stone-50/80 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs font-bold text-stone-400 tabular-nums w-6 shrink-0">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 text-sm">
                    <span className="font-bold text-[#221F1F]">{loc.location_name}</span>
                    {loc.region && (
                      <>
                        <span aria-hidden="true" className="text-stone-400">
                          ·
                        </span>
                        <span className="text-xs text-stone-600">{loc.region}</span>
                      </>
                    )}
                    <span aria-hidden="true" className="text-stone-400">
                      ·
                    </span>
                    <span
                      className={`text-xs ${
                        loc.is_active
                          ? 'text-emerald-700 font-semibold'
                          : 'text-stone-400 font-medium'
                      }`}
                    >
                      {loc.is_active ? 'Aktif' : 'Nonaktif'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveLocation(idx, -1)}
                    className="p-1.5 rounded border border-stone-200 hover:bg-stone-100 disabled:opacity-35 text-stone-700 cursor-pointer"
                    aria-label="Naikkan urutan lokasi"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === workingBundle.locations.length - 1}
                    onClick={() => handleMoveLocation(idx, 1)}
                    className="p-1.5 rounded border border-stone-200 hover:bg-stone-100 disabled:opacity-35 text-stone-700 cursor-pointer"
                    aria-label="Turunkan urutan lokasi"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleLocationActive(loc.id)}
                    className="px-2.5 py-1 rounded border border-stone-200 hover:bg-stone-100 text-xs font-semibold text-stone-700 cursor-pointer whitespace-nowrap"
                  >
                    {loc.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditLocationForm(loc)}
                    className="p-1.5 rounded border border-stone-200 hover:bg-stone-100 text-stone-700 cursor-pointer"
                    aria-label="Edit lokasi"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>

                  {deletingLocationId === loc.id ? (
                    <div className="inline-flex items-center gap-1 pl-1">
                      <button
                        type="button"
                        onClick={() => handleConfirmDeleteLocation(loc.id)}
                        className="px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingLocationId(null)}
                        className="px-2 py-1 rounded border border-stone-300 bg-white text-xs font-semibold text-stone-700 cursor-pointer whitespace-nowrap"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeletingLocationId(loc.id)}
                      className="p-1.5 rounded border border-stone-200 hover:bg-red-50 hover:border-red-200 text-stone-600 hover:text-red-700 cursor-pointer"
                      aria-label="Hapus lokasi"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="text-xs text-stone-500">
          <span>Format tampilan baris bawah: </span>
          <span className="font-semibold text-stone-800">
            {activeHubsPreview || '(Tidak ada lokasi aktif)'}
          </span>
        </div>
      </section>

      {/* 8. Live Preview Sebelum Publikasi (Desktop & Mobile) */}
      <section
        ref={previewSectionRef}
        id="footer-live-preview-panel"
        className="border border-stone-200 rounded-xl p-6 sm:p-7 space-y-5 bg-white"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
          <div>
            <h2 className="text-lg font-extrabold text-[#221F1F]">
              08. Live Preview Sebelum Publikasi
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Pratinjau akurat tampilan Footer global pada layar Desktop dan Mobile sebelum
              dipublikasikan ke seluruh website.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setPreviewViewport('desktop')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                previewViewport === 'desktop'
                  ? 'bg-white text-[#221F1F] shadow-xs'
                  : 'text-stone-600 hover:text-[#221F1F]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop View</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewViewport('mobile')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                previewViewport === 'mobile'
                  ? 'bg-white text-[#221F1F] shadow-xs'
                  : 'text-stone-600 hover:text-[#221F1F]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile View (390px)</span>
            </button>
          </div>
        </div>

        <div className="bg-stone-100 rounded-xl p-3 sm:p-5 overflow-x-auto">
          <div
            className={
              previewViewport === 'mobile'
                ? 'w-full max-w-[390px] mx-auto rounded-lg overflow-hidden border border-stone-300'
                : 'w-full rounded-lg overflow-hidden border border-stone-300'
            }
          >
            <FooterSectionView
              bundle={workingBundle}
              availablePages={pageOptions}
              isPreview={true}
              previewViewport={previewViewport}
            />
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-stone-500">
            Alur rekomendasi: <strong>Edit → Preview → Save Draft → Publish</strong>.
          </p>
          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <button
              type="button"
              disabled={isSavingDraft || isPublishing}
              onClick={handleSaveDraft}
              className="px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 disabled:opacity-50 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSavingDraft ? 'Menyimpan Draft...' : 'Save Draft'}</span>
            </button>
            <button
              type="button"
              disabled={isPublishing || isSavingDraft}
              onClick={handlePublish}
              className="px-5 py-2 rounded-lg bg-[#165B68] hover:bg-[#114852] disabled:opacity-50 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isPublishing ? 'Mempublikasikan...' : 'Publish ke Seluruh Website'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Media Library Picker Modal for Organization Logo */}
      {mediaModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setMediaModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl border border-stone-200 max-w-3xl w-full max-h-[82vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-extrabold text-[#221F1F]">
                  Pilih Organization Logo dari Media Library
                </h3>
                <p className="text-xs text-stone-500">
                  Pilih aset logo atau emblem organisasi yang tersedia pada pustaka media WIJNA.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMediaModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-600 cursor-pointer"
                aria-label="Tutup Media Library"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 py-3 border-b border-stone-200 bg-stone-50">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={mediaSearch}
                  onChange={(e) => setMediaSearch(e.target.value)}
                  placeholder="Cari nama file atau alt text..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                />
              </div>
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filteredMediaItems.map((item) => {
                const isSelecting = selectingMediaId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={Boolean(selectingMediaId)}
                    onClick={() => handleSelectMediaLogo(item)}
                    className="group border border-stone-200 hover:border-[#165B68] rounded-lg p-3 text-left transition-colors cursor-pointer flex flex-col justify-between gap-2 bg-white"
                  >
                    <div className="h-24 rounded bg-[#221F1F] flex items-center justify-center p-3 overflow-hidden">
                      <img
                        src={item.url}
                        alt={item.altText || item.name}
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full object-contain"
                       loading="lazy" decoding="async" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[#221F1F] truncate">{item.name}</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">
                        {isSelecting ? 'Memproses...' : item.size || 'Pilih Aset'}
                      </div>
                    </div>
                  </button>
                );
              })}

              {filteredMediaItems.length === 0 && (
                <div className="col-span-full py-10 text-center text-xs text-stone-500">
                  Tidak ada aset media yang cocok dengan pencarian Anda.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
