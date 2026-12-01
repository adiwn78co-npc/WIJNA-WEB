import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  WebsiteIdentityRecord,
  MediaItem,
} from '../../types/cms';
import { DEFAULT_WEBSITE_IDENTITY } from '../../data/defaultContent';
import { useCms } from '../../context/CmsContext';
import {
  Upload,
  FolderOpen,
  Trash2,
  RotateCcw,
  Check,
  X,
  Search,
  Globe,
  Smartphone,
  Eye,
  Lock,
} from 'lucide-react';

interface WebsiteIdentitySectionProps {
  onNotify: (type: 'success' | 'error', message: string) => void;
  onStagedLogoChange?: (stagedLogoUrl: string | null) => void;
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
    reader.onerror = () => reject(new Error('Gagal membaca file dari perangkat.'));
    reader.readAsDataURL(file);
  });
}

function isFaviconCompatibleMedia(item: MediaItem): boolean {
  const lowerName = item.name.toLowerCase();
  const lowerMime = String(item.mimeType || '').toLowerCase();
  return (
    lowerName.endsWith('.svg') ||
    lowerName.endsWith('.png') ||
    lowerName.endsWith('.ico') ||
    lowerMime === 'image/svg+xml' ||
    lowerMime === 'image/png' ||
    lowerMime === 'image/x-icon' ||
    lowerMime === 'image/vnd.microsoft.icon'
  );
}

export const WebsiteIdentitySection: React.FC<WebsiteIdentitySectionProps> = ({
  onNotify,
  onStagedLogoChange,
}) => {
  const {
    content,
    media,
    navigationMenus,
    websiteIdentity,
    isIdentityLoading,
    uploadWebsiteLogo,
    uploadWebsiteFavicon,
    selectIdentityFromMedia,
    saveWebsiteIdentity,
  } = useCms();

  // Draft state mirrors websiteIdentity until Admin stages changes via Upload / Media Library / Delete
  const [draft, setDraft] = useState<WebsiteIdentityRecord>(websiteIdentity);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [previewComparisonMode, setPreviewComparisonMode] = useState<'after' | 'before'>('after');

  // Upload & saving states
  const [isOptimizingLogo, setIsOptimizingLogo] = useState(false);
  const [isOptimizingFavicon, setIsOptimizingFavicon] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isDraggingLogo, setIsDraggingLogo] = useState(false);
  const [isDraggingFavicon, setIsDraggingFavicon] = useState(false);

  // Media Library Picker modal state
  const [mediaPickerTarget, setMediaPickerTarget] = useState<'logo' | 'favicon' | null>(null);
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaCategoryFilter, setMediaCategoryFilter] = useState<string>('all');
  const [selectingMediaId, setSelectingMediaId] = useState<string | null>(null);

  // Custom confirmation modal for deleting active logo
  const [confirmClearLogo, setConfirmClearLogo] = useState(false);

  // Resilient image error states
  const [draftLogoError, setDraftLogoError] = useState(false);
  const [liveLogoError, setLiveLogoError] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  // Sync draft when server identity loads (only if Admin has no staged edits)
  useEffect(() => {
    if (!hasUnsavedChanges) {
      setDraft(websiteIdentity);
    }
  }, [websiteIdentity, hasUnsavedChanges]);

  useEffect(() => {
    setDraftLogoError(false);
  }, [draft.logo_url]);

  useEffect(() => {
    setLiveLogoError(false);
  }, [websiteIdentity.logo_url]);

  // Notify parent NavigationBarManager so its top preview can also reflect staged logo if desired
  useEffect(() => {
    if (onStagedLogoChange) {
      onStagedLogoChange(hasUnsavedChanges ? draft.logo_url : null);
    }
  }, [draft.logo_url, hasUnsavedChanges, onStagedLogoChange]);

  // Top-level active menus for realistic Navigation Bar logo simulation
  const sampleMainMenus = useMemo(() => {
    return (navigationMenus || [])
      .filter((m) => m.parent_id === null && m.is_active)
      .sort((a, b) => a.menu_order - b.menu_order)
      .slice(0, 5);
  }, [navigationMenus]);

  // Filtered Media Library items for modal picker
  const filteredMediaItems = useMemo(() => {
    const q = mediaSearch.trim().toLowerCase();
    const list = (media || []).filter((item) => {
      if (mediaPickerTarget === 'favicon' && !isFaviconCompatibleMedia(item)) {
        return false;
      }
      if (mediaCategoryFilter !== 'all' && item.category !== mediaCategoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.altText || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q)
      );
    });

    // Prioritize 'Organization Branding' items at top
    return [...list].sort((a, b) => {
      const aBrand = a.category === 'Organization Branding' ? 0 : 1;
      const bBrand = b.category === 'Organization Branding' ? 0 : 1;
      return aBrand - bBrand;
    });
  }, [media, mediaPickerTarget, mediaCategoryFilter, mediaSearch]);

  // Handle Logo file upload
  const processLogoFile = async (file: File) => {
    const lowerName = file.name.toLowerCase();
    const validExt = ['.svg', '.png', '.webp', '.jpg', '.jpeg'].some((ext) =>
      lowerName.endsWith(ext)
    );
    const validMime = [
      'image/svg+xml',
      'image/png',
      'image/webp',
      'image/jpeg',
      'image/jpg',
    ].includes(file.type);

    if (!validExt && !validMime) {
      onNotify(
        'error',
        'Format logo tidak didukung. Gunakan format SVG (diprioritaskan), PNG, WEBP, atau JPG/JPEG.'
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      onNotify('error', 'Ukuran file logo melebihi batas maksimal 10 MB.');
      return;
    }

    setIsOptimizingLogo(true);
    try {
      const base64 = await fileToBase64(file);
      const res = await uploadWebsiteLogo(file.name, file.type, base64);
      if (res.success && res.logo) {
        setDraft((prev) => ({
          ...prev,
          logo_url: res.logo!.logo_url,
          logo_original_name: res.logo!.logo_original_name,
          logo_file_size: res.logo!.logo_file_size,
          logo_original_size: res.logo!.logo_original_size,
          logo_width: res.logo!.logo_width,
          logo_height: res.logo!.logo_height,
          logo_mime_type: res.logo!.logo_mime_type,
        }));
        setHasUnsavedChanges(true);
        setPreviewComparisonMode('after');
        onNotify(
          'success',
          `Logo "${res.logo.logo_original_name}" berhasil dioptimalkan (${formatBytes(
            res.logo.logo_original_size
          )} → ${formatBytes(
            res.logo.logo_file_size
          )}). Tinjau pratinjau sebelum menyimpan.`
        );
      } else {
        onNotify('error', res.error || 'Gagal mengoptimalkan logo website.');
      }
    } catch (err: any) {
      onNotify('error', err.message || 'Gagal membaca file logo.');
    } finally {
      setIsOptimizingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

  // Handle Favicon file upload
  const processFaviconFile = async (file: File) => {
    const lowerName = file.name.toLowerCase();
    const validExt = ['.png', '.ico', '.svg'].some((ext) => lowerName.endsWith(ext));
    const validMime = [
      'image/png',
      'image/x-icon',
      'image/vnd.microsoft.icon',
      'image/svg+xml',
    ].includes(file.type);

    if (!validExt && !validMime) {
      onNotify(
        'error',
        'Format Website Icon tidak didukung. Gunakan format PNG, ICO, atau SVG.'
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      onNotify('error', 'Ukuran file Website Icon melebihi batas maksimal 5 MB.');
      return;
    }

    setIsOptimizingFavicon(true);
    try {
      const base64 = await fileToBase64(file);
      const res = await uploadWebsiteFavicon(file.name, file.type, base64);
      if (res.success && res.favicon) {
        setDraft((prev) => ({
          ...prev,
          favicon_url: res.favicon!.favicon_url,
          favicon_16_url: res.favicon!.favicon_16_url,
          favicon_32_url: res.favicon!.favicon_32_url,
          apple_touch_icon_url: res.favicon!.apple_touch_icon_url,
          shortcut_icon_192_url: res.favicon!.shortcut_icon_192_url,
          favicon_original_name: res.favicon!.favicon_original_name,
          favicon_file_size: res.favicon!.favicon_file_size,
          favicon_original_size: res.favicon!.favicon_original_size,
          favicon_mime_type: res.favicon!.favicon_mime_type,
        }));
        setHasUnsavedChanges(true);
        setPreviewComparisonMode('after');
        onNotify(
          'success',
          `Website Icon "${res.favicon.favicon_original_name}" siap dalam ukuran 16×16, 32×32, 180×180, dan 192×192. Tinjau pratinjau sebelum menyimpan.`
        );
      } else {
        onNotify('error', res.error || 'Gagal mengoptimalkan Website Icon.');
      }
    } catch (err: any) {
      onNotify('error', err.message || 'Gagal membaca file Website Icon.');
    } finally {
      setIsOptimizingFavicon(false);
      if (faviconInputRef.current) faviconInputRef.current.value = '';
    }
  };

  // Select asset from Media Library
  const handleSelectMediaItem = async (item: MediaItem) => {
    if (!mediaPickerTarget) return;
    setSelectingMediaId(item.id);
    const target = mediaPickerTarget;

    const res = await selectIdentityFromMedia(item.id, target);
    setSelectingMediaId(null);

    if (!res.success) {
      onNotify('error', res.error || 'Gagal mengoptimalkan aset dari Media Library.');
      return;
    }

    if (target === 'logo' && res.logo) {
      setDraft((prev) => ({
        ...prev,
        logo_url: res.logo!.logo_url,
        logo_original_name: res.logo!.logo_original_name,
        logo_file_size: res.logo!.logo_file_size,
        logo_original_size: res.logo!.logo_original_size,
        logo_width: res.logo!.logo_width,
        logo_height: res.logo!.logo_height,
        logo_mime_type: res.logo!.logo_mime_type,
      }));
      setHasUnsavedChanges(true);
      setPreviewComparisonMode('after');
      setMediaPickerTarget(null);
      onNotify(
        'success',
        `Logo "${res.logo.logo_original_name}" dipilih dari Media Library dan siap dipratinjau.`
      );
    } else if (target === 'favicon' && res.favicon) {
      setDraft((prev) => ({
        ...prev,
        favicon_url: res.favicon!.favicon_url,
        favicon_16_url: res.favicon!.favicon_16_url,
        favicon_32_url: res.favicon!.favicon_32_url,
        apple_touch_icon_url: res.favicon!.apple_touch_icon_url,
        shortcut_icon_192_url: res.favicon!.shortcut_icon_192_url,
        favicon_original_name: res.favicon!.favicon_original_name,
        favicon_file_size: res.favicon!.favicon_file_size,
        favicon_original_size: res.favicon!.favicon_original_size,
        favicon_mime_type: res.favicon!.favicon_mime_type,
      }));
      setHasUnsavedChanges(true);
      setPreviewComparisonMode('after');
      setMediaPickerTarget(null);
      onNotify(
        'success',
        `Website Icon "${res.favicon.favicon_original_name}" dipilih dari Media Library dan siap dipratinjau.`
      );
    }
  };

  // Stage removal of custom image logo (reverts to clean default WIJNA mark or official SVG)
  const handleStageRemoveLogo = () => {
    setDraft((prev) => ({
      ...prev,
      logo_url: '',
      logo_original_name: '',
      logo_file_size: 0,
      logo_original_size: 0,
      logo_width: 0,
      logo_height: 0,
      logo_mime_type: '',
    }));
    setHasUnsavedChanges(true);
    setPreviewComparisonMode('after');
    setConfirmClearLogo(false);
    onNotify(
      'success',
      'Penghapusan file logo disiapkan pada pratinjau. Klik "Simpan & Publikasikan Identitas" untuk menerapkan ke website publik.'
    );
  };

  // Stage restore official SVG logo
  const handleRestoreOfficialSvgLogo = () => {
    setDraft((prev) => ({
      ...prev,
      logo_url: DEFAULT_WEBSITE_IDENTITY.logo_url,
      logo_original_name: DEFAULT_WEBSITE_IDENTITY.logo_original_name,
      logo_file_size: DEFAULT_WEBSITE_IDENTITY.logo_file_size,
      logo_original_size: DEFAULT_WEBSITE_IDENTITY.logo_original_size,
      logo_width: DEFAULT_WEBSITE_IDENTITY.logo_width,
      logo_height: DEFAULT_WEBSITE_IDENTITY.logo_height,
      logo_mime_type: DEFAULT_WEBSITE_IDENTITY.logo_mime_type,
    }));
    setHasUnsavedChanges(true);
    setPreviewComparisonMode('after');
  };

  // Stage restore official SVG Favicon
  const handleRestoreOfficialFavicon = () => {
    setDraft((prev) => ({
      ...prev,
      favicon_url: DEFAULT_WEBSITE_IDENTITY.favicon_url,
      favicon_16_url: DEFAULT_WEBSITE_IDENTITY.favicon_16_url,
      favicon_32_url: DEFAULT_WEBSITE_IDENTITY.favicon_32_url,
      apple_touch_icon_url: DEFAULT_WEBSITE_IDENTITY.apple_touch_icon_url,
      shortcut_icon_192_url: DEFAULT_WEBSITE_IDENTITY.shortcut_icon_192_url,
      favicon_original_name: DEFAULT_WEBSITE_IDENTITY.favicon_original_name,
      favicon_file_size: DEFAULT_WEBSITE_IDENTITY.favicon_file_size,
      favicon_original_size: DEFAULT_WEBSITE_IDENTITY.favicon_original_size,
      favicon_mime_type: DEFAULT_WEBSITE_IDENTITY.favicon_mime_type,
    }));
    setHasUnsavedChanges(true);
    setPreviewComparisonMode('after');
  };

  // Cancel staged changes
  const handleDiscardChanges = () => {
    setDraft(websiteIdentity);
    setHasUnsavedChanges(false);
    setPreviewComparisonMode('after');
  };

  // Save & Publish Global Website Identity
  const handlePublishIdentity = async () => {
    setIsPublishing(true);
    const res = await saveWebsiteIdentity(draft);
    setIsPublishing(false);

    if (res.success && res.identity) {
      setDraft(res.identity);
      setHasUnsavedChanges(false);
      setPreviewComparisonMode('after');
      onNotify(
        'success',
        'Website Identity berhasil disimpan ke database dan langsung diterapkan pada Navigation Bar serta tab browser publik.'
      );
    } else {
      onNotify('error', res.error || 'Gagal mempublikasikan Website Identity.');
    }
  };

  const inspectedRecord = previewComparisonMode === 'before' ? websiteIdentity : draft;
  const inspectedLogoFailed = previewComparisonMode === 'before' ? liveLogoError : draftLogoError;

  const logoSavingsPercent =
    draft.logo_original_size > 0 && draft.logo_original_size > draft.logo_file_size
      ? Math.round(
          ((draft.logo_original_size - draft.logo_file_size) / draft.logo_original_size) * 100
        )
      : 0;

  return (
    <section
      aria-labelledby="website-identity-heading"
      className="border border-stone-200 rounded-xl bg-white overflow-hidden"
    >
      {/* Section Header */}
      <div className="p-5 sm:p-6 border-b border-stone-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3
              id="website-identity-heading"
              className="text-base sm:text-lg font-extrabold tracking-tight text-[#221F1F]"
            >
              Website Identity
            </h3>
            <span className="text-xs text-stone-400" aria-hidden="true">
              ·
            </span>
            <span className="text-xs text-stone-500 inline-flex items-center gap-1">
              <Lock className="w-3 h-3 text-stone-400" />
              <span>File Editable, Design &amp; Layout Locked</span>
            </span>
          </div>
          <p className="mt-1 text-xs text-stone-600 max-w-3xl leading-relaxed">
            Kelola <strong>Logo Utama Website</strong> pada Navigation Bar dan{' '}
            <strong>Website Icon / Favicon</strong> pada tab browser, bookmark, serta shortcut
            perangkat. Warna Navigation Bar, ukuran kontainer logo, dan tata letak dikunci otomatis
            untuk menjaga konsistensi desain WIJNA.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-stone-500 tabular-nums">
            <span>Konfigurasi Tunggal Aktif (Global)</span>
            <span aria-hidden="true">·</span>
            <span>
              Status:{' '}
              <strong className={hasUnsavedChanges ? 'text-amber-700' : 'text-[#165B68]'}>
                {hasUnsavedChanges
                  ? 'Perubahan Belum Dipublikasikan (Pratinjau Siap)'
                  : 'Tersinkronisasi di Website Publik'}
              </strong>
            </span>
          </div>
        </div>

        {/* Save / Publish Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {hasUnsavedChanges && (
            <button
              type="button"
              disabled={isPublishing}
              onClick={handleDiscardChanges}
              className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Batalkan Perubahan</span>
            </button>
          )}

          <button
            type="button"
            id="btn-publish-website-identity"
            disabled={!hasUnsavedChanges || isPublishing || isOptimizingLogo || isOptimizingFavicon}
            onClick={handlePublishIdentity}
            className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124954] disabled:bg-stone-200 disabled:text-stone-500 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5" />
            <span>
              {isPublishing ? 'Mempublikasikan...' : 'Simpan & Publikasikan Identitas'}
            </span>
          </button>
        </div>
      </div>

      {/* Hidden File Inputs */}
      <input
        ref={logoInputRef}
        type="file"
        accept=".svg,.png,.webp,.jpg,.jpeg,image/svg+xml,image/png,image/webp,image/jpeg"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) processLogoFile(f);
        }}
      />
      <input
        ref={faviconInputRef}
        type="file"
        accept=".png,.ico,.svg,image/png,image/x-icon,image/vnd.microsoft.icon,image/svg+xml"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) processFaviconFile(f);
        }}
      />

      {isIdentityLoading ? (
        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 animate-pulse">
          <div className="h-52 bg-stone-100 rounded-lg" />
          <div className="h-52 bg-stone-100 rounded-lg" />
        </div>
      ) : (
        <>
          {/* Two-Column Management Workspace: 01. Website Logo | 02. Website Icon / Favicon */}
          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-stone-200">
            {/* COLUMN 1: WEBSITE LOGO */}
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-[#221F1F]">01. Website Logo</h4>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Digunakan otomatis pada Navigation Bar website publik. Prioritaskan format{' '}
                    <strong className="text-[#221F1F]">SVG</strong> agar tajam &amp; ringan di semua
                    layar.
                  </p>
                </div>
                <span className="text-[11px] text-stone-500 whitespace-nowrap shrink-0">
                  SVG · PNG · WEBP · JPG
                </span>
              </div>

              {/* Dropzone & Transparency Checkerboard Preview */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingLogo(true);
                }}
                onDragLeave={() => setIsDraggingLogo(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingLogo(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) processLogoFile(f);
                }}
                className={`rounded-lg border transition-colors p-4 ${
                  isDraggingLogo
                    ? 'border-[#27A5BD] bg-cyan-50/40'
                    : 'border-stone-200 bg-[radial-gradient(#d6d3d1_1px,transparent_1px)] [background-size:12px_12px]'
                }`}
              >
                <div className="h-24 flex items-center justify-center bg-white/85 rounded-md border border-stone-200/80 px-4">
                  {isOptimizingLogo ? (
                    <span className="text-xs font-medium text-[#165B68]">
                      Mengoptimalkan &amp; mengompresi file logo...
                    </span>
                  ) : draft.logo_url && !draftLogoError ? (
                    <img
                      src={draft.logo_url}
                      alt="Pratinjau Website Logo WIJNA"
                      referrerPolicy="no-referrer"
                      onError={() => setDraftLogoError(true)}
                      className="h-10 max-w-[220px] w-auto object-contain select-none"
                     loading="lazy" decoding="async" />
                  ) : (
                    <div className="flex items-center gap-2.5 select-none">
                      <span className="w-8 h-8 rounded-full bg-[#27A5BD] flex items-center justify-center text-white font-bold text-sm">
                        {content?.headerConfig?.logoMark || 'W'}
                      </span>
                      <span className="font-sans text-2xl font-extrabold tracking-tight text-[#221F1F]">
                        {content?.headerConfig?.logoText || 'WIJNA'}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Optimization & File Metadata (Tabular Numerals, Unboxed) */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-600 tabular-nums">
                {draft.logo_url ? (
                  <>
                    <span className="font-semibold text-[#221F1F] truncate max-w-[200px]">
                      {draft.logo_original_name || 'wijna-logo.svg'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {(draft.logo_mime_type || 'image/svg+xml')
                        .replace('image/', '')
                        .replace('+xml', '')
                        .toUpperCase()}
                    </span>
                    {draft.logo_width > 0 && draft.logo_height > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {draft.logo_width} × {draft.logo_height} px
                        </span>
                      </>
                    )}
                    {draft.logo_file_size > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {draft.logo_original_size > draft.logo_file_size
                            ? `${formatBytes(draft.logo_original_size)} → ${formatBytes(
                                draft.logo_file_size
                              )} (-${logoSavingsPercent}%)`
                            : `${formatBytes(draft.logo_file_size)} (Teroptimasi)`}
                        </span>
                      </>
                    )}
                  </>
                ) : (
                  <span className="text-stone-500">
                    Tidak ada file logo kustom — menampilkan identitas teks standar WIJNA.
                  </span>
                )}
              </div>

              {/* Logo Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={isOptimizingLogo}
                  onClick={() => logoInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-lg bg-[#221F1F] hover:bg-stone-800 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{draft.logo_url ? 'Ganti Logo' : 'Unggah Logo'}</span>
                </button>

                <button
                  type="button"
                  disabled={isOptimizingLogo}
                  onClick={() => {
                    setMediaSearch('');
                    setMediaCategoryFilter('all');
                    setMediaPickerTarget('logo');
                  }}
                  className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-stone-600" />
                  <span>Pilih dari Media Library</span>
                </button>

                {draft.logo_url ? (
                  <button
                    type="button"
                    disabled={isOptimizingLogo}
                    onClick={() => setConfirmClearLogo(true)}
                    className="px-3 py-2 rounded-lg border border-stone-200 bg-white hover:bg-red-50 hover:border-red-200 text-xs font-semibold text-stone-600 hover:text-red-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Logo</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleRestoreOfficialSvgLogo}
                    className="px-3 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-[#165B68] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Gunakan SVG Resmi WIJNA</span>
                  </button>
                )}
              </div>
            </div>

            {/* COLUMN 2: WEBSITE ICON / FAVICON */}
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-[#221F1F]">
                    02. Website Icon / Favicon
                  </h4>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Otomatis menghasilkan ukuran multi-perangkat untuk tab browser, bookmark, dan
                    shortcut layar utama.
                  </p>
                </div>
                <span className="text-[11px] text-stone-500 whitespace-nowrap shrink-0">
                  PNG · ICO · SVG
                </span>
              </div>

              {/* Multi-Device Icon Variants Preview Box */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingFavicon(true);
                }}
                onDragLeave={() => setIsDraggingFavicon(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingFavicon(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f) processFaviconFile(f);
                }}
                className={`rounded-lg border transition-colors p-4 ${
                  isDraggingFavicon
                    ? 'border-[#27A5BD] bg-cyan-50/40'
                    : 'border-stone-200 bg-[radial-gradient(#d6d3d1_1px,transparent_1px)] [background-size:12px_12px]'
                }`}
              >
                <div className="h-24 bg-white/85 rounded-md border border-stone-200/80 px-4 flex items-center justify-around gap-4">
                  {isOptimizingFavicon ? (
                    <span className="text-xs font-medium text-[#165B68]">
                      Menghasilkan varian icon 16×16, 32×32, 180×180 &amp; 192×192...
                    </span>
                  ) : (
                    <>
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="w-7 h-7 rounded border border-stone-200 bg-white flex items-center justify-center">
                          <img
                            src={draft.favicon_16_url || draft.favicon_url}
                            alt="Favicon 16x16"
                            referrerPolicy="no-referrer"
                            className="w-4 h-4 object-contain"
                           loading="lazy" decoding="async" />
                        </div>
                        <span className="text-[11px] text-stone-500 tabular-nums">
                          16×16 Tab
                        </span>
                      </div>

                      <div className="flex flex-col items-center gap-1.5">
                        <div className="w-9 h-9 rounded border border-stone-200 bg-white flex items-center justify-center">
                          <img
                            src={draft.favicon_32_url || draft.favicon_url}
                            alt="Favicon 32x32"
                            referrerPolicy="no-referrer"
                            className="w-6 h-6 object-contain"
                           loading="lazy" decoding="async" />
                        </div>
                        <span className="text-[11px] text-stone-500 tabular-nums">
                          32×32 Bookmark
                        </span>
                      </div>

                      <div className="flex flex-col items-center gap-1.5">
                        <div className="w-11 h-11 rounded-xl border border-stone-200 bg-stone-50 flex items-center justify-center p-1.5">
                          <img
                            src={draft.apple_touch_icon_url || draft.favicon_url}
                            alt="Apple Touch & Device Shortcut Icon"
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 object-contain rounded-md"
                           loading="lazy" decoding="async" />
                        </div>
                        <span className="text-[11px] text-stone-500 tabular-nums">
                          180 / 192 Shortcut
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Favicon Metadata */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-600 tabular-nums">
                <span className="font-semibold text-[#221F1F] truncate max-w-[200px]">
                  {draft.favicon_original_name || 'wijna-favicon.svg'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {(draft.favicon_mime_type || 'image/svg+xml')
                    .replace('image/', '')
                    .replace('vnd.microsoft.icon', 'ico')
                    .replace('x-icon', 'ico')
                    .replace('+xml', '')
                    .toUpperCase()}
                </span>
                {draft.favicon_file_size > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      {draft.favicon_original_size > draft.favicon_file_size
                        ? `${formatBytes(draft.favicon_original_size)} → ${formatBytes(
                            draft.favicon_file_size
                          )}`
                        : `${formatBytes(draft.favicon_file_size)}`}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>16px · 32px · 180px · 192px</span>
              </div>

              {/* Favicon Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={isOptimizingFavicon}
                  onClick={() => faviconInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-lg bg-[#221F1F] hover:bg-stone-800 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Ganti Website Icon</span>
                </button>

                <button
                  type="button"
                  disabled={isOptimizingFavicon}
                  onClick={() => {
                    setMediaSearch('');
                    setMediaCategoryFilter('all');
                    setMediaPickerTarget('favicon');
                  }}
                  className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-stone-600" />
                  <span>Pilih dari Media Library</span>
                </button>

                {draft.favicon_url !== DEFAULT_WEBSITE_IDENTITY.favicon_url && (
                  <button
                    type="button"
                    disabled={isOptimizingFavicon}
                    onClick={handleRestoreOfficialFavicon}
                    className="px-3 py-2 rounded-lg border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-600 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Standar</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* 03. LIVE BEFORE & AFTER PREVIEW (NAVIGATION BAR + BROWSER TAB) */}
          <div className="border-t border-stone-200 bg-stone-50/60 p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#165B68] shrink-0" />
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-[#221F1F]">
                    03. Pratinjau Sebelum &amp; Sesudah Disimpan (Navigation Bar &amp; Browser Tab)
                  </h4>
                  <p className="text-[11px] text-stone-500">
                    Memastikan proporsi logo tetap proporsional (<code>object-contain</code>) tanpa
                    mengubah tinggi Navigation Bar dan kejernihan icon pada tab browser.
                  </p>
                </div>
              </div>

              {/* Segmented Toggle: Sesudah (Pratinjau) vs Sebelum (Aktif di Publik) */}
              <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setPreviewComparisonMode('after')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    previewComparisonMode === 'after'
                      ? 'bg-white text-[#221F1F] shadow-xs'
                      : 'text-stone-600 hover:text-[#221F1F]'
                  }`}
                >
                  {hasUnsavedChanges ? 'Sesudah (Pratinjau Baru)' : 'Tampilan Aktif Saat Ini'}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewComparisonMode('before')}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    previewComparisonMode === 'before'
                      ? 'bg-white text-[#221F1F] shadow-xs'
                      : 'text-stone-600 hover:text-[#221F1F]'
                  }`}
                >
                  Sebelum (Tersimpan di Publik)
                </button>
              </div>
            </div>

            {/* Simulated Browser Window (Browser Tab Favicon + Locked Public Navigation Bar) */}
            <div className="rounded-xl border border-stone-300 bg-white overflow-hidden">
              {/* Simulated Browser Tab Strip */}
              <div className="bg-stone-200/80 border-b border-stone-300 px-3 pt-2 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="hidden sm:flex items-center gap-1.5 px-1.5 pb-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-stone-400/70" />
                    <span className="w-2.5 h-2.5 rounded-full bg-stone-400/70" />
                    <span className="w-2.5 h-2.5 rounded-full bg-stone-400/70" />
                  </div>

                  {/* Active Browser Tab */}
                  <div className="bg-white rounded-t-lg border-t border-x border-stone-300 px-3.5 py-2 flex items-center gap-2 max-w-xs">
                    <img
                      src={inspectedRecord.favicon_16_url || inspectedRecord.favicon_url}
                      alt="Browser Tab Favicon Preview"
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 object-contain shrink-0"
                     loading="lazy" decoding="async" />
                    <span className="text-xs font-medium text-[#221F1F] truncate">
                      {inspectedRecord.site_name || 'WIJNA — Wahana Wijnamurti Indonesia'}
                    </span>
                  </div>
                </div>

                <div className="pb-2 flex items-center gap-2 text-[11px] text-stone-600 whitespace-nowrap shrink-0">
                  <Globe className="w-3.5 h-3.5 text-stone-500" />
                  <span>wijna.or.id</span>
                  <span aria-hidden="true">·</span>
                  <Smartphone className="w-3.5 h-3.5 text-stone-500" />
                  <span>Bookmark &amp; Shortcut Siap</span>
                </div>
              </div>

              {/* Simulated Public Navigation Bar (Locked Height h-18, White Surface, Marigold CTA) */}
              <div className="h-18 px-5 sm:px-8 bg-white flex items-center justify-between gap-6">
                {/* Zone 1: Locked Logo Container */}
                <div className="flex items-center gap-2.5 shrink-0">
                  {inspectedRecord.logo_url && !inspectedLogoFailed ? (
                    <img
                      src={inspectedRecord.logo_url}
                      alt="Pratinjau Logo pada Navigation Bar"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        previewComparisonMode === 'before'
                          ? setLiveLogoError(true)
                          : setDraftLogoError(true)
                      }
                      className="h-8 sm:h-9 max-w-[168px] sm:max-w-[200px] w-auto object-contain select-none"
                     loading="lazy" decoding="async" />
                  ) : (
                    <>
                      <span className="w-8 h-8 rounded-full bg-[#27A5BD] flex items-center justify-center text-white font-bold text-sm">
                        {content?.headerConfig?.logoMark || 'W'}
                      </span>
                      <span className="font-sans text-2xl font-extrabold tracking-tight text-[#221F1F]">
                        {content?.headerConfig?.logoText || 'WIJNA'}
                      </span>
                    </>
                  )}
                </div>

                {/* Zone 2: Sample Active Navigation Links */}
                <div className="hidden md:flex items-center gap-4 text-xs font-bold text-[#221F1F]">
                  {sampleMainMenus.map((m, i) => (
                    <span
                      key={m.id}
                      className={`whitespace-nowrap ${i === 0 ? 'text-[#27A5BD]' : 'text-[#221F1F]'}`}
                    >
                      {m.title}
                    </span>
                  ))}
                </div>

                {/* Zone 3: Locked WIJNA Primary CTA */}
                <span className="px-4 py-2 rounded-full bg-[#F8B416] text-[#221F1F] text-xs font-bold whitespace-nowrap shrink-0">
                  Give Peace a Chance
                </span>
              </div>
            </div>

            {/* Side-by-Side Summary Row When Unsaved Changes Exist */}
            {hasUnsavedChanges && (
              <div className="pt-2 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-600">
                <div className="flex flex-wrap items-center gap-2 tabular-nums">
                  <span>
                    Sebelum:{' '}
                    <strong className="text-[#221F1F]">
                      {websiteIdentity.logo_original_name || 'Teks Standar WIJNA'}
                    </strong>{' '}
                    &amp;{' '}
                    <strong className="text-[#221F1F]">
                      {websiteIdentity.favicon_original_name}
                    </strong>
                  </span>
                  <span aria-hidden="true">→</span>
                  <span>
                    Sesudah:{' '}
                    <strong className="text-[#165B68]">
                      {draft.logo_original_name || 'Teks Standar WIJNA'}
                    </strong>{' '}
                    &amp; <strong className="text-[#165B68]">{draft.favicon_original_name}</strong>
                  </span>
                </div>
                <span className="text-[11px] text-stone-500">
                  Klik &ldquo;Simpan &amp; Publikasikan Identitas&rdquo; untuk menerapkan ke publik.
                </span>
              </div>
            )}
          </div>
        </>
      )}

      {/* MEDIA LIBRARY PICKER MODAL (For Both Website Logo & Website Icon) */}
      {mediaPickerTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="identity-media-picker-title"
        >
          <div className="w-full max-w-3xl max-h-[85vh] rounded-xl bg-white border border-stone-200 shadow-xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
              <div>
                <h3
                  id="identity-media-picker-title"
                  className="text-base font-bold text-[#221F1F]"
                >
                  {mediaPickerTarget === 'logo'
                    ? 'Pilih Website Logo dari Media Library'
                    : 'Pilih Website Icon / Favicon dari Media Library'}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {mediaPickerTarget === 'logo'
                    ? 'Setiap aset yang dipilih akan dioptimalkan otomatis untuk performa web (prioritaskan SVG).'
                    : 'Menampilkan aset berformat SVG, PNG, dan ICO yang kompatibel untuk Website Icon multi-ukuran.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMediaPickerTarget(null)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-[#221F1F] cursor-pointer"
                aria-label="Tutup Media Library"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search & Category Filter */}
            <div className="px-6 py-3 border-b border-stone-200 bg-stone-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={mediaSearch}
                  onChange={(e) => setMediaSearch(e.target.value)}
                  placeholder="Cari nama file atau deskripsi aset..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] outline-none focus:border-[#27A5BD]"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-stone-200/70 rounded-lg self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setMediaCategoryFilter('all')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                    mediaCategoryFilter === 'all'
                      ? 'bg-white text-[#221F1F] shadow-xs'
                      : 'text-stone-600 hover:text-[#221F1F]'
                  }`}
                >
                  Semua Aset
                </button>
                <button
                  type="button"
                  onClick={() => setMediaCategoryFilter('Organization Branding')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                    mediaCategoryFilter === 'Organization Branding'
                      ? 'bg-white text-[#221F1F] shadow-xs'
                      : 'text-stone-600 hover:text-[#221F1F]'
                  }`}
                >
                  Branding Resmi
                </button>
              </div>
            </div>

            {/* Media Grid */}
            <div className="p-6 overflow-y-auto flex-1">
              {filteredMediaItems.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm font-semibold text-[#221F1F]">
                    Tidak ada aset yang sesuai di Media Library
                  </p>
                  <p className="text-xs text-stone-500 mt-1">
                    Silakan unggah file baru langsung dari perangkat Anda atau ubah filter pencarian.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {filteredMediaItems.map((item) => {
                    const isBusy = selectingMediaId === item.id;
                    const isSvg =
                      item.name.toLowerCase().endsWith('.svg') ||
                      item.mimeType === 'image/svg+xml';

                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={Boolean(selectingMediaId)}
                        onClick={() => handleSelectMediaItem(item)}
                        className="group text-left rounded-lg border border-stone-200 hover:border-[#165B68] bg-white p-3 transition-colors cursor-pointer disabled:opacity-50 flex flex-col justify-between gap-2.5"
                      >
                        <div className="h-24 w-full rounded bg-[radial-gradient(#d6d3d1_1px,transparent_1px)] [background-size:10px_10px] border border-stone-100 flex items-center justify-center p-3 overflow-hidden">
                          <img
                            src={item.url}
                            alt={item.altText || item.name}
                            referrerPolicy="no-referrer"
                            className="max-h-16 max-w-full w-auto object-contain group-hover:scale-105 transition-transform duration-150"
                           loading="lazy" decoding="async" />
                        </div>

                        <div>
                          <p className="text-xs font-bold text-[#221F1F] truncate">{item.name}</p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-stone-500 tabular-nums">
                            <span>{isSvg ? 'SVG Vektor' : (item.mimeType || '').replace('image/', '').toUpperCase()}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatBytes(item.sizeBytes)}</span>
                            {item.width && item.height ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {item.width}×{item.height}
                                </span>
                              </>
                            ) : null}
                          </div>
                          {isBusy && (
                            <p className="mt-1 text-[11px] font-semibold text-[#165B68]">
                              Mengoptimalkan aset...
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-stone-200 bg-stone-50 flex items-center justify-between gap-3">
              <span className="text-xs text-stone-500 tabular-nums">
                {filteredMediaItems.length} aset tersedia
              </span>
              <button
                type="button"
                onClick={() => setMediaPickerTarget(null)}
                className="px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM REMOVE LOGO MODAL (No window.confirm) */}
      {confirmClearLogo && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-xl bg-white border border-stone-200 shadow-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-[#221F1F]">Hapus File Logo Saat Ini?</h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Menghapus file logo akan mengembalikan area Brand pada Navigation Bar ke tampilan teks
              standar WIJNA tanpa merusak tata letak header. Anda tetap dapat meninjau hasilnya pada
              pratinjau sebelum mempublikasikan.
            </p>
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmClearLogo(false)}
                className="px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleStageRemoveLogo}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
              >
                Ya, Hapus Logo
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
