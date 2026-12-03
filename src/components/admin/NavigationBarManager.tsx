import React, { useState, useMemo, useEffect } from 'react';
import {
  NavigationMenuItem,
  MenuDestinationType,
  NavFontFamily,
  NavFontSize,
  NavFontWeight,
} from '../../types/cms';
import { useCms } from '../../context/CmsContext';
import { useLanguage } from '../../context/LanguageContext';
import { BilingualField } from './BilingualField';
import {
  NAV_FONT_FAMILIES,
  NAV_FONT_SIZES,
  NAV_FONT_WEIGHTS,
  getNavTypographyClasses,
  getNavFontFamilyLabel,
  getNavFontWeightLabel,
} from '../../utils/navTypography';
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Search,
  Type,
  Check,
  X,
  AlertCircle,
  Eye,
  Smartphone,
  Monitor,
  CornerDownRight,
  SlidersHorizontal,
  Save,
} from 'lucide-react';
import { WebsiteIdentitySection } from './WebsiteIdentitySection';

interface MenuFormState {
  title: string;
  titleId: string;
  isSubmenu: boolean;
  parent_id: string | null;
  destination_type: MenuDestinationType;
  page_id: string;
  custom_url: string;
  open_in_new_tab: boolean;
  menu_order: number;
  font_family: NavFontFamily;
  font_size: NavFontSize;
  font_weight: NavFontWeight;
  is_active: boolean;
}

export const NavigationBarManager: React.FC = () => {
  const {
    content,
    navigationMenus,
    availablePages,
    isNavLoading,
    websiteIdentity,
    createNavigationMenu,
    updateNavigationMenu,
    deleteNavigationMenu,
    reorderNavigationMenus,
    bulkUpdateNavigationTypography,
    updateHeaderCta,
  } = useCms();
  const { getCmsIdField, patchCmsTranslations } = useLanguage();

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [previewOpenDropdownId, setPreviewOpenDropdownId] = useState<string | null>(null);
  const [stagedIdentityLogoUrl, setStagedIdentityLogoUrl] = useState<string | null>(null);

  // Top-Right Header CTA Button settings state (unified Give Peace a Chance / Contact)
  const [showHeaderCtaPanel, setShowHeaderCtaPanel] = useState(true);
  const [ctaText, setCtaText] = useState(
    content?.headerConfig?.partnerButtonText || 'Give Peace a Chance'
  );
  const [ctaTextId, setCtaTextId] = useState(() =>
    getCmsIdField('header', 'global', 'partnerButtonText')
  );
  const [ctaDestType, setCtaDestType] = useState<'internal_page' | 'custom_url'>(
    content?.headerConfig?.partnerButtonDestinationType === 'custom_url'
      ? 'custom_url'
      : 'internal_page'
  );
  const [ctaTargetPage, setCtaTargetPage] = useState(
    content?.headerConfig?.partnerButtonTarget === 'partner'
      ? 'give-peace-a-chance'
      : String(content?.headerConfig?.partnerButtonTarget || 'give-peace-a-chance')
  );
  const [ctaCustomUrl, setCtaCustomUrl] = useState(
    content?.headerConfig?.partnerButtonCustomUrl || ''
  );
  const [ctaOpenInNewTab, setCtaOpenInNewTab] = useState(
    Boolean(content?.headerConfig?.partnerButtonOpenInNewTab)
  );
  const [ctaShowButton, setCtaShowButton] = useState(
    content?.headerConfig?.showPartnerButton !== false
  );
  const [isSavingHeaderCta, setIsSavingHeaderCta] = useState(false);

  useEffect(() => {
    const hc = content?.headerConfig;
    if (!hc) return;
    setCtaText(hc.partnerButtonText || 'Give Peace a Chance');
    setCtaTextId(getCmsIdField('header', 'global', 'partnerButtonText'));
    setCtaDestType(hc.partnerButtonDestinationType === 'custom_url' ? 'custom_url' : 'internal_page');
    setCtaTargetPage(
      hc.partnerButtonTarget === 'partner'
        ? 'give-peace-a-chance'
        : String(hc.partnerButtonTarget || 'give-peace-a-chance')
    );
    setCtaCustomUrl(hc.partnerButtonCustomUrl || '');
    setCtaOpenInNewTab(Boolean(hc.partnerButtonOpenInNewTab));
    setCtaShowButton(hc.showPartnerButton !== false);
  }, [content?.headerConfig, getCmsIdField]);

  // Bulk typography drawer/bar state
  const [showBulkTypography, setShowBulkTypography] = useState(false);
  const [bulkScope, setBulkScope] = useState<'main' | 'submenu' | 'all'>('main');
  const [bulkFontFamily, setBulkFontFamily] = useState<NavFontFamily>('plus-jakarta');
  const [bulkFontSize, setBulkFontSize] = useState<NavFontSize>('14px');
  const [bulkFontWeight, setBulkFontWeight] = useState<NavFontWeight>('bold');

  // Add / Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NavigationMenuItem | null>(null);
  const [formState, setFormState] = useState<MenuFormState>({
    title: '',
    titleId: '',
    isSubmenu: false,
    parent_id: null,
    destination_type: 'internal_page',
    page_id: 'home',
    custom_url: '',
    open_in_new_tab: false,
    menu_order: 1,
    font_family: 'plus-jakarta',
    font_size: '14px',
    font_weight: 'bold',
    is_active: true,
  });

  // Delete confirmation modal state
  const [itemPendingDelete, setItemPendingDelete] = useState<NavigationMenuItem | null>(null);

  // Feedback banner & busy state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  const showToast = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.message === message ? null : prev));
    }, 4000);
  };

  // Top-level main menus & children map
  const mainMenus = useMemo(
    () =>
      navigationMenus
        .filter((item) => item.parent_id === null)
        .sort((a, b) => a.menu_order - b.menu_order),
    [navigationMenus]
  );

  const childrenByParentId = useMemo(() => {
    const map = new Map<string, NavigationMenuItem[]>();
    for (const main of mainMenus) {
      const subs = navigationMenus
        .filter((item) => item.parent_id === main.id)
        .sort((a, b) => a.menu_order - b.menu_order);
      map.set(main.id, subs);
    }
    return map;
  }, [navigationMenus, mainMenus]);

  // Active tree for live preview bar
  const activePreviewTree = useMemo(() => {
    return mainMenus
      .filter((m) => m.is_active)
      .map((m) => ({
        ...m,
        children: (childrenByParentId.get(m.id) || []).filter((c) => c.is_active),
      }));
  }, [mainMenus, childrenByParentId]);

  // Grouped internal pages for dropdown selector
  const corePages = useMemo(
    () => availablePages.filter((p) => p.group === 'Halaman Utama Website'),
    [availablePages]
  );
  const storyPages = useMemo(
    () => availablePages.filter((p) => p.group === 'Halaman Cerita & Artikel'),
    [availablePages]
  );

  const getDestinationLabel = (item: NavigationMenuItem): string => {
    if (item.destination_type === 'dropdown_only') {
      return 'Dropdown Container (Tanpa Link)';
    }
    if (item.destination_type === 'custom_url') {
      const targetNote = item.open_in_new_tab ? 'Tab Baru' : 'Halaman Sama';
      return `${item.custom_url || '-'} · ${targetNote}`;
    }
    const matched = availablePages.find((p) => p.id === item.page_id);
    return matched ? `${matched.title} (${matched.path})` : `Halaman: ${item.page_id || '-'}`;
  };

  // Filtered tree for management table
  const filteredTree = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matchesFilter = (item: NavigationMenuItem) => {
      if (statusFilter === 'active' && !item.is_active) return false;
      if (statusFilter === 'inactive' && item.is_active) return false;
      if (!q) return true;
      const destText = getDestinationLabel(item).toLowerCase();
      return item.title.toLowerCase().includes(q) || destText.includes(q);
    };

    return mainMenus
      .map((main) => {
        const allChildren = childrenByParentId.get(main.id) || [];
        const matchingChildren = allChildren.filter(matchesFilter);
        const mainMatches = matchesFilter(main);

        if (!mainMatches && matchingChildren.length === 0) {
          return null;
        }

        return {
          main,
          children: q || statusFilter !== 'all' ? matchingChildren : allChildren,
          totalChildrenCount: allChildren.length,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);
  }, [mainMenus, childrenByParentId, searchQuery, statusFilter, availablePages]);

  // Open modal to add new main menu or submenu
  const handleOpenCreateModal = (presetParentId: string | null = null) => {
    const targetSiblings = navigationMenus.filter((i) => i.parent_id === presetParentId);
    setEditingItem(null);
    setFormState({
      title: '',
      titleId: '',
      isSubmenu: Boolean(presetParentId),
      parent_id: presetParentId,
      destination_type: 'internal_page',
      page_id: 'home',
      custom_url: '',
      open_in_new_tab: false,
      menu_order: targetSiblings.length + 1,
      font_family: 'plus-jakarta',
      font_size: presetParentId ? '12px' : '14px',
      font_weight: 'bold',
      is_active: true,
    });
    setIsModalOpen(true);
  };

  // Open modal to edit existing menu or submenu
  const handleOpenEditModal = (item: NavigationMenuItem) => {
    setEditingItem(item);
    setFormState({
      title: item.title,
      titleId: getCmsIdField('navigation', item.id, 'title'),
      isSubmenu: item.parent_id !== null,
      parent_id: item.parent_id,
      destination_type: item.destination_type,
      page_id: item.page_id || 'home',
      custom_url: item.custom_url || '',
      open_in_new_tab: item.open_in_new_tab,
      menu_order: item.menu_order,
      font_family: item.font_family,
      font_size: item.font_size,
      font_weight: item.font_weight,
      is_active: item.is_active,
    });
    setIsModalOpen(true);
  };

  // Save Create / Update
  const handleSaveMenuForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = formState.title.trim();
    if (!cleanTitle) {
      showToast('error', 'Nama atau judul menu wajib diisi.');
      return;
    }

    const resolvedParentId = formState.isSubmenu ? formState.parent_id : null;
    if (formState.isSubmenu && !resolvedParentId) {
      showToast('error', 'Pilih Menu Utama induk untuk submenu ini.');
      return;
    }

    if (formState.destination_type === 'custom_url' && !formState.custom_url.trim()) {
      showToast('error', 'Masukkan alamat URL pada kolom Custom Link.');
      return;
    }

    setIsSubmitting(true);
    const payload: Partial<NavigationMenuItem> = {
      title: cleanTitle,
      parent_id: resolvedParentId,
      destination_type: formState.destination_type,
      page_id: formState.destination_type === 'internal_page' ? formState.page_id : null,
      custom_url: formState.destination_type === 'custom_url' ? formState.custom_url.trim() : null,
      open_in_new_tab:
        formState.destination_type === 'custom_url' ? formState.open_in_new_tab : false,
      menu_order: Math.max(1, Number(formState.menu_order) || 1),
      font_family: formState.font_family,
      font_size: formState.font_size,
      font_weight: formState.font_weight,
      is_active: formState.is_active,
    };

    const result = editingItem
      ? await updateNavigationMenu(editingItem.id, payload)
      : await createNavigationMenu(payload);

    if (result.success) {
      const savedId =
        editingItem?.id ||
        (result as { item?: NavigationMenuItem }).item?.id ||
        '';
      if (savedId) {
        await patchCmsTranslations([
          {
            section: 'navigation',
            recordId: savedId,
            en: { title: cleanTitle },
            id: { title: formState.titleId.trim() },
          },
        ]);
      }
      setIsSubmitting(false);
      setIsModalOpen(false);
      setEditingItem(null);
      showToast(
        'success',
        editingItem
          ? `Menu "${cleanTitle}" (EN & ID) berhasil diperbarui dan diterapkan ke website publik.`
          : `Menu "${cleanTitle}" (EN & ID) berhasil ditambahkan ke Navigation Bar.`
      );
    } else {
      setIsSubmitting(false);
      showToast('error', result.error || 'Gagal menyimpan perubahan menu.');
    }
  };

  // Toggle Active / Inactive inline
  const handleToggleActive = async (item: NavigationMenuItem) => {
    setIsSubmitting(true);
    const nextState = !item.is_active;
    const res = await updateNavigationMenu(item.id, { is_active: nextState });
    setIsSubmitting(false);

    if (res.success) {
      showToast(
        'success',
        `Menu "${item.title}" ${nextState ? 'diaktifkan' : 'dinonaktifkan'} pada website publik.`
      );
    } else {
      showToast('error', res.error || 'Gagal mengubah status menu.');
    }
  };

  // Move Up / Move Down within sibling group
  const handleMoveOrder = async (item: NavigationMenuItem, direction: 'up' | 'down') => {
    const siblings = navigationMenus
      .filter((i) => i.parent_id === item.parent_id)
      .sort((a, b) => a.menu_order - b.menu_order);

    const idx = siblings.findIndex((s) => s.id === item.id);
    if (idx === -1) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= siblings.length) return;

    const reordered = [...siblings];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, moved);

    const updates = reordered.map((sib, index) => ({
      id: sib.id,
      parent_id: sib.parent_id,
      menu_order: index + 1,
    }));

    setIsSubmitting(true);
    const res = await reorderNavigationMenus(updates);
    setIsSubmitting(false);

    if (res.success) {
      showToast('success', `Urutan menu "${item.title}" berhasil diperbarui.`);
    } else {
      showToast('error', res.error || 'Gagal mengubah urutan menu.');
    }
  };

  // Confirm delete menu / submenu
  const handleConfirmDelete = async () => {
    if (!itemPendingDelete) return;
    const targetTitle = itemPendingDelete.title;
    setIsSubmitting(true);
    const res = await deleteNavigationMenu(itemPendingDelete.id);
    setIsSubmitting(false);
    setItemPendingDelete(null);

    if (res.success) {
      showToast('success', `Menu "${targetTitle}" berhasil dihapus dari database.`);
    } else {
      showToast('error', res.error || 'Gagal menghapus menu.');
    }
  };

  // Apply bulk typography
  const handleApplyBulkTypography = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const res = await bulkUpdateNavigationTypography({
      scope: bulkScope,
      font_family: bulkFontFamily,
      font_size: bulkFontSize,
      font_weight: bulkFontWeight,
    });
    setIsSubmitting(false);

    if (res.success) {
      const scopeLabel =
        bulkScope === 'main'
          ? 'semua Menu Utama'
          : bulkScope === 'submenu'
            ? 'semua Submenu'
            : 'seluruh menu & submenu';
      showToast('success', `Pengaturan huruf berhasil diterapkan ke ${scopeLabel}.`);
      setShowBulkTypography(false);
    } else {
      showToast('error', res.error || 'Gagal menerapkan pengaturan huruf.');
    }
  };

  // Save Top-Right Header CTA Button settings
  const handleSaveHeaderCta = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = ctaText.trim();
    if (!cleanText) {
      showToast('error', 'Teks tombol pojok atas wajib diisi.');
      return;
    }
    if (ctaDestType === 'custom_url' && !ctaCustomUrl.trim()) {
      showToast('error', 'Masukkan alamat URL tujuan untuk tombol pojok atas.');
      return;
    }
    setIsSavingHeaderCta(true);
    const res = await updateHeaderCta({
      partnerButtonText: cleanText,
      partnerButtonDestinationType: ctaDestType,
      partnerButtonTarget: ctaDestType === 'internal_page' ? ctaTargetPage : 'give-peace-a-chance',
      partnerButtonCustomUrl: ctaDestType === 'custom_url' ? ctaCustomUrl.trim() : '',
      partnerButtonOpenInNewTab: ctaDestType === 'custom_url' ? ctaOpenInNewTab : false,
      showPartnerButton: ctaShowButton,
    });
    if (res.success) {
      await patchCmsTranslations([
        {
          section: 'header',
          recordId: 'global',
          en: { partnerButtonText: cleanText },
          id: { partnerButtonText: ctaTextId.trim() },
        },
      ]);
      setIsSavingHeaderCta(false);
      showToast(
        'success',
        `Pengaturan tombol pojok atas "${cleanText}" (EN & ID) berhasil disimpan dan diterapkan ke website publik.`
      );
    } else {
      setIsSavingHeaderCta(false);
      showToast('error', res.error || 'Gagal menyimpan pengaturan tombol pojok atas.');
    }
  };

  // Eligible parent menus when editing/creating a submenu (cannot pick self)
  const eligibleParentMenus = useMemo(
    () => mainMenus.filter((m) => !editingItem || m.id !== editingItem.id),
    [mainMenus, editingItem]
  );

  const editingItemHasChildren = useMemo(() => {
    if (!editingItem) return false;
    return (childrenByParentId.get(editingItem.id) || []).length > 0;
  }, [editingItem, childrenByParentId]);

  const totalMainCount = mainMenus.length;
  const totalSubCount = navigationMenus.length - totalMainCount;
  const totalActiveCount = navigationMenus.filter((i) => i.is_active).length;

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Page Heading & Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#221F1F]">
            Navigation Bar Management
          </h2>
          <p className="mt-1 text-sm text-stone-600 max-w-2xl">
            Kelola identitas visual website (Logo &amp; Favicon), menu utama, dropdown submenu,
            tujuan halaman atau custom link, urutan posisi, serta pengaturan huruf Navigation Bar
            website publik WIJNA.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-stone-500 tabular-nums">
            <span>{totalMainCount} Menu Utama</span>
            <span aria-hidden="true">·</span>
            <span>{totalSubCount} Submenu</span>
            <span aria-hidden="true">·</span>
            <span>{totalActiveCount} Aktif di Publik</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            id="btn-toggle-header-cta-settings"
            onClick={() => setShowHeaderCtaPanel((prev) => !prev)}
            className={`px-3.5 py-2 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              showHeaderCtaPanel
                ? 'border-[#165B68] bg-[#165B68]/10 text-[#165B68]'
                : 'border-stone-300 bg-white hover:bg-stone-50 text-[#221F1F]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Pengaturan Tombol Pojok Atas</span>
          </button>

          <button
            type="button"
            onClick={() => setShowBulkTypography((prev) => !prev)}
            className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-[#221F1F] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Type className="w-3.5 h-3.5 text-stone-600" />
            <span>Pengaturan Huruf Massal</span>
          </button>

          <button
            type="button"
            id="btn-add-main-menu"
            onClick={() => handleOpenCreateModal(null)}
            className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124954] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Menu Baru</span>
          </button>
        </div>
      </div>

      {/* Status Notification Banner */}
      {feedback && (
        <div
          role="status"
          className={`px-4 py-3 rounded-lg border flex items-center justify-between gap-3 text-xs font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
              : 'bg-red-50/80 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-700 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 text-stone-500 hover:text-stone-800 cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top-Right Corner Unified CTA Button Settings (Give Peace a Chance / Contact) */}
      {showHeaderCtaPanel && (
        <form
          onSubmit={handleSaveHeaderCta}
          id="header-cta-settings-panel"
          className="p-5 rounded-xl border border-stone-200 bg-white space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
            <div>
              <h3 className="text-sm font-bold text-[#221F1F]">
                Pengaturan Tombol Pojok Kanan Atas (CTA Header)
              </h3>
              <p className="text-xs text-stone-600 mt-0.5">
                Menu Contact dan tombol aksi pojok kanan atas kini disatukan menjadi satu tombol
                utama di pojok kanan atas Navigation Bar.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {ctaShowButton && (
                <span className="px-4 py-1.5 rounded-full bg-[#F8B416] text-[#221F1F] text-xs font-bold whitespace-nowrap">
                  {ctaText.trim() || 'Give Peace a Chance'}
                </span>
              )}
              <button
                type="button"
                role="switch"
                aria-checked={ctaShowButton}
                onClick={() => setCtaShowButton((prev) => !prev)}
                className="inline-flex items-center gap-2 cursor-pointer"
              >
                <span
                  className={`w-8 h-4.5 rounded-full transition-colors relative inline-flex items-center px-0.5 ${
                    ctaShowButton ? 'bg-[#165B68]' : 'bg-stone-300'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                      ctaShowButton ? 'translate-x-3.5' : 'translate-x-0'
                    }`}
                  />
                </span>
                <span className="text-xs font-semibold text-stone-700">
                  {ctaShowButton ? 'Tampil' : 'Sembunyi'}
                </span>
              </button>
            </div>
          </div>

          <BilingualField
            label="Teks Tombol Pojok Atas (Header CTA Button)"
            valueId={ctaTextId}
            valueEn={ctaText}
            onChangeId={setCtaTextId}
            onChangeEn={setCtaText}
            placeholderId="Contoh: Beri Ruang Perdamaian"
            placeholderEn="Give Peace a Chance"
            requiredEn
            compact
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Tipe Tujuan
              </label>
              <select
                value={ctaDestType}
                onChange={(e) =>
                  setCtaDestType(e.target.value as 'internal_page' | 'custom_url')
                }
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
              >
                <option value="internal_page">Halaman Internal Website</option>
                <option value="custom_url">Custom Link / URL Eksternal</option>
              </select>
            </div>

            {ctaDestType === 'internal_page' ? (
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Halaman Tujuan
                </label>
                <select
                  value={ctaTargetPage}
                  onChange={(e) => setCtaTargetPage(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
                >
                  <optgroup label="Halaman Utama Website">
                    {corePages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </optgroup>
                  {storyPages.length > 0 && (
                    <optgroup label="Halaman Cerita & Artikel">
                      {storyPages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Custom URL Tujuan
                </label>
                <input
                  type="text"
                  value={ctaCustomUrl}
                  onChange={(e) => setCtaCustomUrl(e.target.value)}
                  placeholder="https://... atau mailto:office@wijna.org"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
                />
                <label className="inline-flex items-center gap-2 text-xs text-stone-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ctaOpenInNewTab}
                    onChange={(e) => setCtaOpenInNewTab(e.target.checked)}
                    className="rounded border-stone-300 text-[#165B68]"
                  />
                  <span>Buka di tab baru</span>
                </label>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="submit"
              disabled={isSavingHeaderCta}
              className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124954] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {isSavingHeaderCta ? 'Menyimpan...' : 'Simpan Pengaturan Tombol Pojok Atas'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Website Identity Management (Global Website Logo & Multi-Size Favicon) */}
      <WebsiteIdentitySection
        onNotify={showToast}
        onStagedLogoChange={setStagedIdentityLogoUrl}
      />

      {/* Collapsible Bulk Typography Panel (Strictly Font Family, Size, Weight — NO Colors) */}
      {showBulkTypography && (
        <form
          onSubmit={handleApplyBulkTypography}
          className="p-5 rounded-xl border border-stone-200 bg-stone-50/80 space-y-4"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-[#221F1F]">
                Pengaturan Huruf Seragam (Tipografi Menu)
              </h3>
              <p className="text-xs text-stone-600 mt-0.5">
                Terapkan jenis font, ukuran huruf, dan ketebalan huruf sekaligus. Warna Navigation
                Bar dikunci mengikuti standar identitas branding WIJNA.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowBulkTypography(false)}
              className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Target Penerapan
              </label>
              <select
                value={bulkScope}
                onChange={(e) => setBulkScope(e.target.value as 'main' | 'submenu' | 'all')}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
              >
                <option value="main">Semua Menu Utama</option>
                <option value="submenu">Semua Submenu</option>
                <option value="all">Seluruh Menu & Submenu</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Jenis Font
              </label>
              <select
                value={bulkFontFamily}
                onChange={(e) => setBulkFontFamily(e.target.value as NavFontFamily)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
              >
                {NAV_FONT_FAMILIES.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Ukuran Huruf
              </label>
              <select
                value={bulkFontSize}
                onChange={(e) => setBulkFontSize(e.target.value as NavFontSize)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
              >
                {NAV_FONT_SIZES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Ketebalan Huruf
              </label>
              <select
                value={bulkFontWeight}
                onChange={(e) => setBulkFontWeight(e.target.value as NavFontWeight)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
              >
                {NAV_FONT_WEIGHTS.map((w) => (
                  <option key={w.value} value={w.value}>
                    {w.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <div className="text-xs text-stone-600 flex items-center gap-2">
              <span>Contoh tampilan huruf:</span>
              <span
                className={`text-[#221F1F] ${getNavTypographyClasses({
                  font_family: bulkFontFamily,
                  font_size: bulkFontSize,
                  font_weight: bulkFontWeight,
                })}`}
              >
                About Us · Impact · Stories
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124954] disabled:opacity-50 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Terapkan Huruf
            </button>
          </div>
        </form>
      )}

      {/* Live Public Navigation Bar Preview */}
      <section aria-label="Pratinjau Navigation Bar" className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-700">
            <Eye className="w-3.5 h-3.5 text-[#165B68]" />
            <span>Pratinjau Langsung Navigation Bar Publik</span>
          </div>

          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                previewDevice === 'desktop'
                  ? 'bg-white text-[#221F1F] shadow-xs'
                  : 'text-stone-600 hover:text-[#221F1F]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`px-2.5 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                previewDevice === 'mobile'
                  ? 'bg-white text-[#221F1F] shadow-xs'
                  : 'text-stone-600 hover:text-[#221F1F]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>

        {previewDevice === 'desktop' ? (
          <div className="border border-stone-200 rounded-xl bg-white px-5 py-4 overflow-visible">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2 shrink-0">
                {(stagedIdentityLogoUrl !== null
                  ? stagedIdentityLogoUrl
                  : websiteIdentity?.logo_url) ? (
                  <img
                    src={
                      (stagedIdentityLogoUrl !== null
                        ? stagedIdentityLogoUrl
                        : websiteIdentity?.logo_url) || ''
                    }
                    alt={websiteIdentity?.site_name || 'WIJNA'}
                    referrerPolicy="no-referrer"
                    className="h-8 max-w-[168px] w-auto object-contain select-none"
                   loading="lazy" decoding="async" />
                ) : (
                  <>
                    <span className="w-7 h-7 rounded-full bg-[#27A5BD] flex items-center justify-center text-white font-bold text-xs">
                      {content?.headerConfig?.logoMark || 'W'}
                    </span>
                    <span className="font-sans text-lg font-extrabold tracking-tight text-[#221F1F]">
                      {content?.headerConfig?.logoText || 'WIJNA'}
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center flex-wrap gap-1">
                {activePreviewTree.map((node, idx) => {
                  const hasChildren = node.children.length > 0;
                  const isOpen = previewOpenDropdownId === node.id;
                  const typo = getNavTypographyClasses(node);

                  return (
                    <div
                      key={node.id}
                      className="relative"
                      onMouseEnter={() => hasChildren && setPreviewOpenDropdownId(node.id)}
                      onMouseLeave={() => hasChildren && setPreviewOpenDropdownId(null)}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          hasChildren &&
                          setPreviewOpenDropdownId((prev) => (prev === node.id ? null : node.id))
                        }
                        className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap ${typo} ${
                          idx === 0 || isOpen
                            ? 'text-[#27A5BD]'
                            : 'text-[#221F1F] hover:text-[#27A5BD] hover:bg-stone-100/80'
                        }`}
                      >
                        <span>{node.title}</span>
                        {hasChildren && (
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform ${
                              isOpen ? 'rotate-180 text-[#27A5BD]' : ''
                            }`}
                          />
                        )}
                      </button>

                      {hasChildren && isOpen && (
                        <div className="absolute left-0 top-full pt-1 min-w-52 z-30">
                          <div className="bg-white border border-stone-200 shadow-lg py-1.5 divide-y divide-stone-100">
                            {node.children.map((sub) => (
                              <div
                                key={sub.id}
                                className={`px-4 py-2 text-[#221F1F] hover:bg-stone-100 hover:text-[#177E8E] flex items-center justify-between gap-3 whitespace-nowrap ${getNavTypographyClasses(
                                  sub
                                )}`}
                              >
                                <span>{sub.title}</span>
                                <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {ctaShowButton && (
                <span className="px-4 py-2 rounded-full bg-[#F8B416] text-[#221F1F] text-xs font-bold whitespace-nowrap shrink-0">
                  {ctaText.trim() || 'Give Peace a Chance'}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="max-w-sm border border-stone-800 rounded-xl bg-[#221F1F] text-white p-4 space-y-2">
            <div className="text-[11px] uppercase tracking-widest text-[#27A5BD] font-bold pb-2 border-b border-stone-800">
              Mobile Navigation Preview
            </div>
            {activePreviewTree.map((node) => {
              const hasChildren = node.children.length > 0;
              const isOpen = previewOpenDropdownId === node.id;
              return (
                <div
                  key={node.id}
                  className="rounded-lg border border-stone-800 bg-stone-900/70 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      hasChildren &&
                      setPreviewOpenDropdownId((prev) => (prev === node.id ? null : node.id))
                    }
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left text-stone-100 cursor-pointer ${getNavTypographyClasses(
                      node
                    )}`}
                  >
                    <span>{node.title}</span>
                    {hasChildren ? (
                      <ChevronDown
                        className={`w-4 h-4 text-stone-400 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-stone-400" />
                    )}
                  </button>
                  {hasChildren && isOpen && (
                    <div className="border-t border-stone-800 bg-stone-950/60 px-3.5 py-2 space-y-1.5">
                      {node.children.map((sub) => (
                        <div
                          key={sub.id}
                          className={`pl-4 py-1 flex items-center justify-between text-stone-300 ${getNavTypographyClasses(
                            sub
                          )}`}
                        >
                          <span>{sub.title}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-stone-500" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama menu, submenu, atau halaman tujuan..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-stone-200 bg-white text-xs text-[#221F1F] placeholder:text-stone-400 outline-none focus:border-[#27A5BD]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg self-start sm:self-auto">
          {(
            [
              { id: 'all', label: 'Semua Menu' },
              { id: 'active', label: 'Aktif' },
              { id: 'inactive', label: 'Nonaktif' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-white text-[#221F1F] shadow-xs'
                  : 'text-stone-600 hover:text-[#221F1F]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Parent-Child Menu Data Table */}
      <div className="border border-stone-200 rounded-xl bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-[11px] font-semibold text-stone-600">
                <th className="py-3 px-4 w-28">Urutan</th>
                <th className="py-3 px-4">Struktur & Judul Menu</th>
                <th className="py-3 px-4">Tujuan Menu (Link To)</th>
                <th className="py-3 px-4">Pengaturan Huruf</th>
                <th className="py-3 px-4 w-28">Status</th>
                <th className="py-3 px-4 text-right w-52">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 text-xs">
              {isNavLoading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-3.5 px-4">
                      <div className="h-4 w-14 bg-stone-100 rounded" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-4 w-40 bg-stone-100 rounded" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-4 w-48 bg-stone-100 rounded" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-4 w-36 bg-stone-100 rounded" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-4 w-16 bg-stone-100 rounded" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-4 w-28 bg-stone-100 rounded ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredTree.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-6 text-center">
                    <p className="text-sm font-semibold text-[#221F1F]">
                      Tidak ada menu yang ditemukan
                    </p>
                    <p className="text-xs text-stone-500 mt-1">
                      Tambahkan menu utama baru atau sesuaikan kata kunci pencarian Anda.
                    </p>
                    <button
                      type="button"
                      onClick={() => handleOpenCreateModal(null)}
                      className="mt-4 px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124954] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Menu Pertama</span>
                    </button>
                  </td>
                </tr>
              ) : (
                filteredTree.map(({ main, children, totalChildrenCount }, mainIdx) => {
                  const isFirstMain = main.menu_order === 1;
                  const isLastMain = main.menu_order === mainMenus.length;

                  return (
                    <React.Fragment key={main.id}>
                      {/* Parent / Main Menu Row */}
                      <tr
                        className={`hover:bg-stone-50/70 transition-colors ${
                          !main.is_active ? 'opacity-60 bg-stone-50/40' : ''
                        }`}
                      >
                        <td className="py-3 px-4 align-middle">
                          <div className="flex items-center gap-1.5 font-mono tabular-nums text-stone-700">
                            <span className="w-6 text-xs font-semibold">
                              {String(main.menu_order).padStart(2, '0')}
                            </span>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                disabled={isFirstMain || isSubmitting}
                                onClick={() => handleMoveOrder(main, 'up')}
                                title="Geser ke atas"
                                className="p-1 rounded hover:bg-stone-200/70 disabled:opacity-30 text-stone-600 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isLastMain || isSubmitting}
                                onClick={() => handleMoveOrder(main, 'down')}
                                title="Geser ke bawah"
                                className="p-1 rounded hover:bg-stone-200/70 disabled:opacity-30 text-stone-600 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 align-middle">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                              <span
                                className={`text-[#221F1F] ${getNavTypographyClasses(main)}`}
                              >
                                {main.title}
                              </span>
                              {totalChildrenCount > 0 && (
                                <ChevronDown className="w-3.5 h-3.5 text-[#165B68] shrink-0" />
                              )}
                            </div>
                            <span className="text-[11px] text-stone-500 mt-0.5 tabular-nums">
                              Menu Utama
                              {totalChildrenCount > 0
                                ? ` · ${totalChildrenCount} Submenu`
                                : ''}
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-4 align-middle text-stone-700">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate max-w-xs">{getDestinationLabel(main)}</span>
                            {main.destination_type === 'custom_url' && main.open_in_new_tab && (
                              <ExternalLink className="w-3 h-3 text-stone-400 shrink-0" />
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-4 align-middle text-stone-600 tabular-nums whitespace-nowrap">
                          <span>{getNavFontFamilyLabel(main.font_family)}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{main.font_size}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{getNavFontWeightLabel(main.font_weight)}</span>
                        </td>

                        <td className="py-3 px-4 align-middle">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={main.is_active}
                            disabled={isSubmitting}
                            onClick={() => handleToggleActive(main)}
                            className="inline-flex items-center gap-2 cursor-pointer group"
                          >
                            <span
                              className={`w-8 h-4.5 rounded-full transition-colors relative inline-flex items-center px-0.5 ${
                                main.is_active ? 'bg-[#165B68]' : 'bg-stone-300'
                              }`}
                            >
                              <span
                                className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                                  main.is_active ? 'translate-x-3.5' : 'translate-x-0'
                                }`}
                              />
                            </span>
                            <span
                              className={`text-xs font-medium ${
                                main.is_active ? 'text-[#165B68]' : 'text-stone-500'
                              }`}
                            >
                              {main.is_active ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </button>
                        </td>

                        <td className="py-3 px-4 align-middle text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenCreateModal(main.id)}
                              className="px-2.5 py-1.5 rounded-md border border-stone-200 hover:bg-stone-100 text-[11px] font-semibold text-[#165B68] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                              title={`Tambah submenu pada ${main.title}`}
                            >
                              <Plus className="w-3 h-3" />
                              <span>Submenu</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(main)}
                              className="p-1.5 rounded-md border border-stone-200 hover:bg-stone-100 text-stone-700 cursor-pointer"
                              title="Ubah menu"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setItemPendingDelete(main)}
                              className="p-1.5 rounded-md border border-stone-200 hover:bg-red-50 hover:border-red-200 text-stone-600 hover:text-red-700 cursor-pointer"
                              title="Hapus menu"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Indented Submenu Rows */}
                      {children.map((sub) => {
                        const allParentSubs = childrenByParentId.get(main.id) || [];
                        const isFirstSub = sub.menu_order === 1;
                        const isLastSub = sub.menu_order === allParentSubs.length;

                        return (
                          <tr
                            key={sub.id}
                            className={`bg-stone-50/40 hover:bg-stone-100/60 transition-colors ${
                              !sub.is_active || !main.is_active ? 'opacity-60' : ''
                            }`}
                          >
                            <td className="py-2.5 px-4 pl-7 align-middle">
                              <div className="flex items-center gap-1 font-mono tabular-nums text-stone-500">
                                <span className="w-6 text-[11px]">
                                  {main.menu_order}.{sub.menu_order}
                                </span>
                                <div className="flex items-center gap-0.5">
                                  <button
                                    type="button"
                                    disabled={isFirstSub || isSubmitting}
                                    onClick={() => handleMoveOrder(sub, 'up')}
                                    title="Geser submenu ke atas"
                                    className="p-1 rounded hover:bg-stone-200/70 disabled:opacity-30 text-stone-600 cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    <ArrowUp className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isLastSub || isSubmitting}
                                    onClick={() => handleMoveOrder(sub, 'down')}
                                    title="Geser submenu ke bawah"
                                    className="p-1 rounded hover:bg-stone-200/70 disabled:opacity-30 text-stone-600 cursor-pointer disabled:cursor-not-allowed"
                                  >
                                    <ArrowDown className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </td>

                            <td className="py-2.5 px-4 align-middle">
                              <div className="flex items-start gap-2 pl-3">
                                <CornerDownRight className="w-3.5 h-3.5 text-stone-400 mt-0.5 shrink-0" />
                                <div>
                                  <span
                                    className={`text-[#221F1F] ${getNavTypographyClasses(sub)}`}
                                  >
                                    {sub.title}
                                  </span>
                                  <div className="text-[11px] text-stone-500">
                                    Submenu dari {main.title}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="py-2.5 px-4 align-middle text-stone-700">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate max-w-xs">
                                  {getDestinationLabel(sub)}
                                </span>
                                {sub.destination_type === 'custom_url' && sub.open_in_new_tab && (
                                  <ExternalLink className="w-3 h-3 text-stone-400 shrink-0" />
                                )}
                              </div>
                            </td>

                            <td className="py-2.5 px-4 align-middle text-stone-600 tabular-nums whitespace-nowrap">
                              <span>{getNavFontFamilyLabel(sub.font_family)}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{sub.font_size}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{getNavFontWeightLabel(sub.font_weight)}</span>
                            </td>

                            <td className="py-2.5 px-4 align-middle">
                              <button
                                type="button"
                                role="switch"
                                aria-checked={sub.is_active}
                                disabled={isSubmitting}
                                onClick={() => handleToggleActive(sub)}
                                className="inline-flex items-center gap-2 cursor-pointer"
                              >
                                <span
                                  className={`w-8 h-4.5 rounded-full transition-colors relative inline-flex items-center px-0.5 ${
                                    sub.is_active ? 'bg-[#165B68]' : 'bg-stone-300'
                                  }`}
                                >
                                  <span
                                    className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                                      sub.is_active ? 'translate-x-3.5' : 'translate-x-0'
                                    }`}
                                  />
                                </span>
                                <span
                                  className={`text-xs font-medium ${
                                    sub.is_active ? 'text-[#165B68]' : 'text-stone-500'
                                  }`}
                                >
                                  {sub.is_active ? 'Aktif' : 'Nonaktif'}
                                </span>
                              </button>
                            </td>

                            <td className="py-2.5 px-4 align-middle text-right">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditModal(sub)}
                                  className="px-2.5 py-1 rounded-md border border-stone-200 bg-white hover:bg-stone-100 text-[11px] font-semibold text-stone-700 inline-flex items-center gap-1 cursor-pointer"
                                  title="Ubah atau pindahkan submenu"
                                >
                                  <Pencil className="w-3 h-3" />
                                  <span>Edit / Pindah</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setItemPendingDelete(sub)}
                                  className="p-1.5 rounded-md border border-stone-200 bg-white hover:bg-red-50 hover:border-red-200 text-stone-600 hover:text-red-700 cursor-pointer"
                                  title="Hapus submenu"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                      {mainIdx < filteredTree.length - 1 && children.length > 0 && (
                        <tr aria-hidden="true" className="h-0.5 bg-stone-100">
                          <td colSpan={6} className="p-0" />
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Menu Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-menu-title"
        >
          <div className="w-full max-w-2xl rounded-xl bg-white border border-stone-200 shadow-xl overflow-hidden my-8">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 id="modal-menu-title" className="text-base font-bold text-[#221F1F]">
                {editingItem
                  ? `Ubah Menu: ${editingItem.title}`
                  : formState.isSubmenu
                    ? 'Tambah Submenu Baru'
                    : 'Tambah Menu Utama Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-stone-500 hover:text-[#221F1F] hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMenuForm} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              {/* 1. Informasi & Posisi Menu */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-stone-800 pb-1.5 border-b border-stone-100">
                  01. Informasi & Posisi Menu
                </h4>

                <div className="space-y-4">
                  <BilingualField
                    label="Nama / Judul Menu (Menu Title)"
                    valueId={formState.titleId}
                    valueEn={formState.title}
                    onChangeId={(val) => setFormState({ ...formState, titleId: val })}
                    onChangeEn={(val) => setFormState({ ...formState, title: val })}
                    placeholderId="Contoh: Tentang Kami, Kisah Kami, Program..."
                    placeholderEn="Example: About Us, Our Stories, Programs..."
                    requiredEn
                    compact
                  />

                  <div className="max-w-[180px]">
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Urutan Posisi
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={formState.menu_order}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          menu_order: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm font-mono tabular-nums text-[#221F1F] outline-none focus:border-[#27A5BD]"
                    />
                  </div>
                </div>

                {/* Level Menu: Main Menu vs Submenu */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Tingkat Menu
                    </label>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-stone-100 rounded-lg">
                      <button
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({
                            ...prev,
                            isSubmenu: false,
                            parent_id: null,
                          }))
                        }
                        className={`py-1.5 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                          !formState.isSubmenu
                            ? 'bg-white text-[#221F1F] shadow-xs'
                            : 'text-stone-600 hover:text-[#221F1F]'
                        }`}
                      >
                        Menu Utama
                      </button>
                      <button
                        type="button"
                        disabled={editingItemHasChildren || eligibleParentMenus.length === 0}
                        onClick={() => {
                          const defaultParent =
                            formState.parent_id || eligibleParentMenus[0]?.id || null;
                          setFormState((prev) => ({
                            ...prev,
                            isSubmenu: true,
                            parent_id: defaultParent,
                            destination_type:
                              prev.destination_type === 'dropdown_only'
                                ? 'internal_page'
                                : prev.destination_type,
                          }));
                        }}
                        className={`py-1.5 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          formState.isSubmenu
                            ? 'bg-white text-[#221F1F] shadow-xs'
                            : 'text-stone-600 hover:text-[#221F1F]'
                        }`}
                      >
                        Submenu
                      </button>
                    </div>
                    {editingItemHasChildren && (
                      <p className="text-[11px] text-amber-700 mt-1">
                        Menu ini memiliki submenu aktif sehingga tetap berstatus Menu Utama.
                      </p>
                    )}
                  </div>

                  {formState.isSubmenu ? (
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Pilih Menu Utama Induk <span className="text-red-600">*</span>
                      </label>
                      <select
                        required
                        value={formState.parent_id || ''}
                        onChange={(e) =>
                          setFormState({ ...formState, parent_id: e.target.value || null })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
                      >
                        <option value="" disabled>
                          -- Pilih Menu Utama --
                        </option>
                        {eligibleParentMenus.map((parent) => (
                          <option key={parent.id} value={parent.id}>
                            {parent.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Visibilitas Publik
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({ ...prev, is_active: !prev.is_active }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white flex items-center justify-between text-xs font-medium text-[#221F1F] cursor-pointer"
                      >
                        <span>
                          {formState.is_active
                            ? 'Aktif (Tampil di Website)'
                            : 'Nonaktif (Disembunyikan)'}
                        </span>
                        <span
                          className={`w-8 h-4.5 rounded-full relative inline-flex items-center px-0.5 transition-colors ${
                            formState.is_active ? 'bg-[#165B68]' : 'bg-stone-300'
                          }`}
                        >
                          <span
                            className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                              formState.is_active ? 'translate-x-3.5' : 'translate-x-0'
                            }`}
                          />
                        </span>
                      </button>
                    </div>
                  )}
                </div>

                {formState.isSubmenu && (
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Visibilitas Submenu
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormState((prev) => ({ ...prev, is_active: !prev.is_active }))
                      }
                      className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white inline-flex items-center gap-3 text-xs font-medium text-[#221F1F] cursor-pointer"
                    >
                      <span>
                        {formState.is_active
                          ? 'Aktif (Tampil pada Dropdown)'
                          : 'Nonaktif (Disembunyikan)'}
                      </span>
                      <span
                        className={`w-8 h-4.5 rounded-full relative inline-flex items-center px-0.5 transition-colors ${
                          formState.is_active ? 'bg-[#165B68]' : 'bg-stone-300'
                        }`}
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                            formState.is_active ? 'translate-x-3.5' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* 2. Pengaturan Tujuan Menu ("Link To" / Menu Destination) */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-stone-800 pb-1.5 border-b border-stone-100">
                  02. Pengaturan Tujuan Menu (Link To / Menu Destination)
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setFormState({ ...formState, destination_type: 'internal_page' })
                    }
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      formState.destination_type === 'internal_page'
                        ? 'border-[#165B68] bg-[#165B68]/5'
                        : 'border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#221F1F]">Halaman Internal</div>
                    <div className="text-[11px] text-stone-500 mt-0.5">
                      Pilih dari halaman website yang tersedia
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormState({ ...formState, destination_type: 'custom_url' })}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      formState.destination_type === 'custom_url'
                        ? 'border-[#165B68] bg-[#165B68]/5'
                        : 'border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#221F1F]">Custom Link / URL</div>
                    <div className="text-[11px] text-stone-500 mt-0.5">
                      Tautan manual atau website eksternal
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setFormState({ ...formState, destination_type: 'dropdown_only' })
                    }
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      formState.destination_type === 'dropdown_only'
                        ? 'border-[#165B68] bg-[#165B68]/5'
                        : 'border-stone-200 hover:bg-stone-50'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#221F1F]">Menu Tanpa Link</div>
                    <div className="text-[11px] text-stone-500 mt-0.5">
                      Khusus induk dropdown submenu
                    </div>
                  </button>
                </div>

                {formState.destination_type === 'internal_page' && (
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Pilih Halaman Tujuan <span className="text-red-600">*</span>
                    </label>
                    <select
                      value={formState.page_id}
                      onChange={(e) => setFormState({ ...formState, page_id: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
                    >
                      <optgroup label="Halaman Utama Website">
                        {corePages.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title} ({p.path})
                          </option>
                        ))}
                      </optgroup>
                      {storyPages.length > 0 && (
                        <optgroup label="Halaman Cerita & Artikel Terpublikasi">
                          {storyPages.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title} ({p.path})
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>
                  </div>
                )}

                {formState.destination_type === 'custom_url' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Masukkan Alamat Link / URL <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={500}
                        value={formState.custom_url}
                        onChange={(e) =>
                          setFormState({ ...formState, custom_url: e.target.value })
                        }
                        placeholder="https://wijna.or.id/programs atau https://donation.example.org"
                        className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Cara Membuka Tautan
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setFormState({ ...formState, open_in_new_tab: false })}
                          className={`px-3.5 py-2 rounded-lg border text-xs font-medium text-left cursor-pointer ${
                            !formState.open_in_new_tab
                              ? 'border-[#165B68] bg-[#165B68]/5 text-[#221F1F] font-semibold'
                              : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                          }`}
                        >
                          Buka di halaman yang sama
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormState({ ...formState, open_in_new_tab: true })}
                          className={`px-3.5 py-2 rounded-lg border text-xs font-medium text-left inline-flex items-center justify-between cursor-pointer ${
                            formState.open_in_new_tab
                              ? 'border-[#165B68] bg-[#165B68]/5 text-[#221F1F] font-semibold'
                              : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                          }`}
                        >
                          <span>Buka di tab baru</span>
                          <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {formState.destination_type === 'dropdown_only' && (
                  <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200 text-xs text-stone-600">
                    Menu ini hanya berfungsi sebagai <strong>induk dropdown (container)</strong> dan
                    tidak mengarah ke halaman tertentu ketika diklik. Ikon panah dropdown akan
                    muncul otomatis apabila menu ini memiliki minimal satu submenu aktif.
                  </div>
                )}
              </div>

              {/* 3. Pengaturan Huruf (Strictly Typography ONLY — NO Colors) */}
              <div className="space-y-4">
                <div className="pb-1.5 border-b border-stone-100 flex items-center justify-between">
                  <h4 className="text-xs font-bold text-stone-800">
                    03. Pengaturan Huruf (Tipografi Menu)
                  </h4>
                  <span className="text-[11px] text-stone-500">
                    Warna dikunci sesuai branding WIJNA
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Jenis Font
                    </label>
                    <select
                      value={formState.font_family}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          font_family: e.target.value as NavFontFamily,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
                    >
                      {NAV_FONT_FAMILIES.map((f) => (
                        <option key={f.value} value={f.value}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Ukuran Huruf
                    </label>
                    <select
                      value={formState.font_size}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          font_size: e.target.value as NavFontSize,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
                    >
                      {NAV_FONT_SIZES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Ketebalan Huruf
                    </label>
                    <select
                      value={formState.font_weight}
                      onChange={(e) =>
                        setFormState({
                          ...formState,
                          font_weight: e.target.value as NavFontWeight,
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
                    >
                      {NAV_FONT_WEIGHTS.map((w) => (
                        <option key={w.value} value={w.value}>
                          {w.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Live Typography Preview Box */}
                <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50/70 flex items-center justify-between gap-4">
                  <span className="text-xs text-stone-500">Pratinjau Teks Menu:</span>
                  <div className="flex items-center gap-4">
                    <span
                      className={`text-[#221F1F] ${getNavTypographyClasses({
                        font_family: formState.font_family,
                        font_size: formState.font_size,
                        font_weight: formState.font_weight,
                      })}`}
                    >
                      {formState.title.trim() || 'Contoh Judul Menu'}
                    </span>
                    <span className="text-stone-300" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={`text-[#27A5BD] ${getNavTypographyClasses({
                        font_family: formState.font_family,
                        font_size: formState.font_size,
                        font_weight: formState.font_weight,
                      })}`}
                    >
                      {formState.title.trim() || 'Contoh Aktif'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-lg bg-[#165B68] hover:bg-[#124954] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  {isSubmitting
                    ? 'Menyimpan...'
                    : editingItem
                      ? 'Simpan Perubahan'
                      : 'Simpan Menu Baru'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal (No window.confirm) */}
      {itemPendingDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-white border border-stone-200 shadow-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-[#221F1F]">
              Hapus Menu &ldquo;{itemPendingDelete.title}&rdquo;?
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              {itemPendingDelete.parent_id === null &&
              (childrenByParentId.get(itemPendingDelete.id) || []).length > 0 ? (
                <>
                  Menu utama ini memiliki{' '}
                  <strong>
                    {(childrenByParentId.get(itemPendingDelete.id) || []).length} submenu
                  </strong>
                  . Menghapus menu utama ini juga akan menghapus seluruh submenu di dalamnya dari
                  database dan website publik.
                </>
              ) : (
                <>
                  Menu ini akan dihapus secara permanen dari database dan langsung dihilangkan dari
                  Navigation Bar website publik.
                </>
              )}
            </p>
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setItemPendingDelete(null)}
                className="px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
              >
                {isSubmitting ? 'Menghapus...' : 'Ya, Hapus Menu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
