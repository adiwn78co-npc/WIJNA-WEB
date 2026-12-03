import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Wrench,
  Save,
  RotateCcw,
  Upload,
  FolderOpen,
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  Image as ImageIcon,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { MaintenanceModeConfig, MediaItem } from '../../types/cms';
import { SupportedLanguage } from '../../types/i18n';
import { BilingualField } from './BilingualField';
import { MaintenancePage } from '../MaintenancePage';
import { formatFileSize } from '../../utils/heroFocal';

const RETRY_AFTER_OPTIONS: Array<{ seconds: number; label: string }> = [
  { seconds: 1800, label: '30 menit (1800 detik)' },
  { seconds: 3600, label: '1 jam (3600 detik — Rekomendasi)' },
  { seconds: 7200, label: '2 jam (7200 detik)' },
  { seconds: 21600, label: '6 jam (21600 detik)' },
  { seconds: 86400, label: '24 jam (86400 detik)' },
];

export const MaintenanceModeManager: React.FC = () => {
  const {
    maintenanceConfig,
    isMaintenanceLoading,
    media,
    fetchMedia,
    saveMaintenanceConfig,
    uploadMaintenanceIllustration,
  } = useCms();

  const [draft, setDraft] = useState<MaintenanceModeConfig>(() => ({ ...maintenanceConfig }));
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // Live Preview controls
  const [previewLang, setPreviewLang] = useState<SupportedLanguage>('en');
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isFullscreenPreview, setIsFullscreenPreview] = useState(false);

  // Media Library modal
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [mediaSearch, setMediaSearch] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isDirty) {
      setDraft({ ...maintenanceConfig });
    }
  }, [maintenanceConfig, isDirty]);

  const updateField = <K extends keyof MaintenanceModeConfig>(
    key: K,
    value: MaintenanceModeConfig[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
    setFeedback(null);
  };

  const photoMediaItems = useMemo(() => {
    const q = mediaSearch.trim().toLowerCase();
    return (media || []).filter((item: MediaItem) => {
      const lowerMime = String(item.mimeType || '').toLowerCase();
      const lowerUrl = String(item.url || '').toLowerCase();
      if (lowerMime.includes('pdf') || lowerUrl.endsWith('.pdf')) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.altText || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q)
      );
    });
  }, [media, mediaSearch]);

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setFeedback(null);
    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = String(reader.result || '');
      const res = await uploadMaintenanceIllustration(file.name, file.type, base64);
      setIsUploading(false);

      if (res.success && res.image) {
        setDraft((prev) => ({
          ...prev,
          illustration_style: 'custom_image',
          illustration_url: res.image!.image_url,
          illustration_alt:
            prev.illustration_alt || 'WIJNA website maintenance illustration',
        }));
        setIsDirty(true);
        setFeedback({
          type: 'success',
          message: `Ilustrasi berhasil diunggah & dioptimalkan ke WebP (${formatFileSize(
            res.image.image_size_original
          )} → ${formatFileSize(res.image.image_size_optimized)}). Klik Simpan Pengaturan untuk menerapkan.`,
        });
      } else {
        setFeedback({
          type: 'error',
          message: res.error || 'Gagal mengunggah gambar ilustrasi maintenance.',
        });
      }
    };
    reader.onerror = () => {
      setIsUploading(false);
      setFeedback({ type: 'error', message: 'Gagal membaca file gambar dari perangkat.' });
    };
    reader.readAsDataURL(file);
  };

  const handleOpenMediaPicker = () => {
    fetchMedia();
    setIsMediaModalOpen(true);
  };

  const handlePickMedia = (item: MediaItem) => {
    setDraft((prev) => ({
      ...prev,
      illustration_style: 'custom_image',
      illustration_url: item.url,
      illustration_alt: item.altText || prev.illustration_alt || item.name,
    }));
    setIsDirty(true);
    setIsMediaModalOpen(false);
    setFeedback(null);
  };

  const handleResetDraft = () => {
    setDraft({ ...maintenanceConfig });
    setIsDirty(false);
    setFeedback(null);
  };

  const handleSave = async () => {
    setFeedback(null);
    if (!draft.title_en.trim() || !draft.title_id.trim()) {
      setFeedback({
        type: 'error',
        message: 'Judul utama (Bahasa Indonesia & English) wajib diisi.',
      });
      return;
    }
    if (!draft.description_en.trim() || !draft.description_id.trim()) {
      setFeedback({
        type: 'error',
        message: 'Deskripsi halaman maintenance (Bahasa Indonesia & English) wajib diisi.',
      });
      return;
    }

    setIsSaving(true);
    const res = await saveMaintenanceConfig(draft);
    setIsSaving(false);

    if (res.success && res.config) {
      setDraft({ ...res.config });
      setIsDirty(false);
      setFeedback({
        type: 'success',
        message: res.config.enabled
          ? 'Maintenance Mode AKTIF dan disimpan ke database. Pengunjung publik kini melihat halaman maintenance dengan status HTTP 503 Service Unavailable.'
          : 'Pengaturan Website Maintenance berhasil disimpan (Website publik saat ini AKTIF / Normal).',
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Gagal menyimpan pengaturan Website Maintenance.',
      });
    }
  };

  if (isMaintenanceLoading) {
    return (
      <div className="space-y-6 max-w-6xl">
        <div className="h-8 w-72 bg-stone-100 animate-pulse rounded" />
        <div className="h-36 w-full bg-stone-100 animate-pulse rounded-xl" />
        <div className="h-72 w-full bg-stone-100 animate-pulse rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl space-y-8 pb-16">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1A242B]">
            Website Maintenance Mode
          </h1>
          <p className="text-sm text-stone-600 mt-1 max-w-2xl">
            Kelola halaman pemeliharaan website WIJNA dalam Bahasa Indonesia &amp; English. Saat
            diaktifkan, pengunjung publik melihat halaman maintenance dengan status HTTP 503 Service
            Unavailable sementara administrator tetap dapat login dan mengelola website secara normal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsFullscreenPreview(true)}
            className="px-4 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-[#1A242B] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Pratinjau Layar Penuh</span>
          </button>

          {isDirty && (
            <button
              type="button"
              onClick={handleResetDraft}
              className="px-4 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-stone-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Batalkan</span>
            </button>
          )}

          <button
            type="button"
            id="btn-save-maintenance-config"
            onClick={handleSave}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`p-4 rounded-xl border text-xs font-semibold flex items-start justify-between gap-4 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="opacity-70 hover:opacity-100 cursor-pointer shrink-0"
            aria-label="Tutup notifikasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. MASTER SWITCH: ENABLE / DISABLE MAINTENANCE MODE */}
      <section
        className={`rounded-xl border p-6 transition-colors ${
          draft.enabled
            ? 'border-amber-300 bg-amber-50/55'
            : 'border-stone-200 bg-stone-50/60'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <Wrench
                className={`w-4 h-4 ${draft.enabled ? 'text-amber-700' : 'text-[#165B68]'}`}
              />
              <h2 className="text-base font-extrabold text-[#1A242B]">
                Status Maintenance Mode:{' '}
                <span className={draft.enabled ? 'text-amber-800' : 'text-emerald-700'}>
                  {draft.enabled ? 'Aktif (HTTP 503)' : 'Nonaktif (Website Publik Live)'}
                </span>
              </h2>
            </div>
            <p className="text-xs text-stone-600 max-w-2xl leading-relaxed">
              {draft.enabled
                ? 'Saat disimpan dalam kondisi Aktif, semua pengunjung publik diarahkan ke halaman Website Maintenance dengan status HTTP 503 Service Unavailable dan tag noindex. Login Admin (#/admin) tetap terbuka sepenuhnya.'
                : 'Website publik berjalan normal untuk semua pengunjung. Anda dapat menyunting konten dan melihat Pratinjau terlebih dahulu sebelum mengaktifkan Maintenance Mode.'}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={draft.enabled}
            onClick={() => updateField('enabled', !draft.enabled)}
            className={`relative inline-flex h-8 w-16 shrink-0 items-center rounded-full border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#165B68] ${
              draft.enabled
                ? 'bg-amber-600 border-amber-700'
                : 'bg-stone-300 border-stone-300'
            }`}
          >
            <span className="sr-only">Aktifkan atau nonaktifkan Maintenance Mode</span>
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-xs transition-transform ${
                draft.enabled ? 'translate-x-8' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-stone-200/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-stone-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#165B68]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Akses Admin (#/admin) selalu aktif &amp; tidak terblokir</span>
          </span>
          <span>Status HTTP Publik: 503 Service Unavailable</span>
          <span>SEO Header: Retry-After + noindex, nofollow</span>
        </div>
      </section>

      {/* 2. BILINGUAL CONTENT CONFIGURATION */}
      <section className="rounded-xl border border-stone-200 bg-white p-6 sm:p-7 space-y-5">
        <div>
          <h2 className="text-base font-extrabold text-[#1A242B]">
            Konten Halaman Maintenance (Bahasa Indonesia &amp; English)
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Isi kedua versi bahasa secara berdampingan. Pengunjung dapat mengganti bahasa langsung di
            halaman maintenance.
          </p>
        </div>

        <BilingualField
          label="Judul Utama (Main Title)"
          requiredEn
          valueId={draft.title_id}
          valueEn={draft.title_en}
          onChangeId={(val) => updateField('title_id', val)}
          onChangeEn={(val) => updateField('title_en', val)}
          placeholderId="Kami Sedang Meningkatkan Website Kami"
          placeholderEn="We’re Currently Improving Our Website"
        />

        <BilingualField
          label="Deskripsi Utama (Description)"
          requiredEn
          multiline
          rows={5}
          valueId={draft.description_id}
          valueEn={draft.description_en}
          onChangeId={(val) => updateField('description_id', val)}
          onChangeEn={(val) => updateField('description_en', val)}
          placeholderId="Tulis penjelasan ramah dalam Bahasa Indonesia. Pisahkan paragraf dengan Enter dua kali..."
          placeholderEn="Write friendly maintenance notice in English. Separate paragraphs with a blank line..."
          helperText="Pisahkan paragraf dengan Enter dua kali"
        />

        <BilingualField
          label="Informasi Tambahan (Additional Information)"
          multiline
          rows={3}
          valueId={draft.additional_info_id}
          valueEn={draft.additional_info_en}
          onChangeId={(val) => updateField('additional_info_id', val)}
          onChangeEn={(val) => updateField('additional_info_en', val)}
          placeholderId="Terima kasih atas dukungan berkelanjutan Anda bagi WIJNA..."
          placeholderEn="Thank you for your continued support of WIJNA..."
        />

        {/* Estimated Completion & Retry-After */}
        <div className="pt-4 border-t border-stone-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={draft.show_estimated_completion}
                onChange={(e) => updateField('show_estimated_completion', e.target.checked)}
                className="w-4 h-4 accent-[#165B68] rounded cursor-pointer"
              />
              <span className="text-xs font-extrabold text-[#1A242B] inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#165B68]" />
                <span>Tampilkan Estimasi Waktu Selesai di Halaman Maintenance</span>
              </span>
            </label>
          </div>

          {draft.show_estimated_completion && (
            <BilingualField
              label="Teks Estimasi Waktu Selesai"
              compact
              valueId={draft.estimated_completion_id}
              valueEn={draft.estimated_completion_en}
              onChangeId={(val) => updateField('estimated_completion_id', val)}
              onChangeEn={(val) => updateField('estimated_completion_en', val)}
              placeholderId="Contoh: Hari ini pukul 18.00 WIB"
              placeholderEn="Example: Today at 18:00 WIB (UTC+7)"
            />
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                Teks Footer Institusi (Shared)
              </label>
              <input
                type="text"
                maxLength={200}
                value={draft.footer_text}
                onChange={(e) => updateField('footer_text', e.target.value)}
                placeholder="Wahana Wijnamurni Indonesia (WIJNA)"
                className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                Header HTTP 503 Retry-After (Untuk Mesin Pencari / SEO)
              </label>
              <select
                value={draft.retry_after_seconds}
                onChange={(e) => updateField('retry_after_seconds', Number(e.target.value) || 3600)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
              >
                {RETRY_AFTER_OPTIONS.map((opt) => (
                  <option key={opt.seconds} value={opt.seconds}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MAINTENANCE ILLUSTRATION SETTINGS */}
      <section className="rounded-xl border border-stone-200 bg-white p-6 sm:p-7 space-y-5">
        <div>
          <h2 className="text-base font-extrabold text-[#1A242B]">
            Ilustrasi Halaman Maintenance
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Gunakan ilustrasi vektor minimalis bawaan WIJNA (dengan animasi halus) atau unggah gambar
            ilustrasi kustom (JPG, PNG, WEBP — otomatis dioptimalkan ke WebP).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => updateField('illustration_style', 'default_svg')}
            className={`p-4 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
              draft.illustration_style === 'default_svg'
                ? 'border-[#165B68] bg-teal-50/40'
                : 'border-stone-200 bg-white hover:bg-stone-50'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#1A242B]">
              <Sparkles className="w-4 h-4 text-[#165B68]" />
              <span>Ilustrasi Minimalis Bawaan WIJNA (SVG)</span>
            </div>
            <p className="text-[11px] text-stone-500">
              Vektor bersih dengan palet warna WIJNA &amp; animasi kalibrasi halus yang ringan.
            </p>
          </button>

          <button
            type="button"
            onClick={() => updateField('illustration_style', 'custom_image')}
            className={`p-4 rounded-xl border text-left transition-colors cursor-pointer space-y-1 ${
              draft.illustration_style === 'custom_image'
                ? 'border-[#165B68] bg-teal-50/40'
                : 'border-stone-200 bg-white hover:bg-stone-50'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#1A242B]">
              <ImageIcon className="w-4 h-4 text-[#165B68]" />
              <span>Ilustrasi / Gambar Kustom</span>
            </div>
            <p className="text-[11px] text-stone-500">
              Unggah gambar ilustrasi baru atau pilih dari Media Library WIJNA.
            </p>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleUploadFile}
          className="hidden"
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{isUploading ? 'Mengunggah & Mengoptimalkan...' : 'Unggah Ilustrasi Baru'}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenMediaPicker}
            disabled={isUploading}
            className="px-4 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-[#1A242B] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Pilih dari Media Library</span>
          </button>

          {draft.illustration_url && draft.illustration_style === 'custom_image' && (
            <button
              type="button"
              onClick={() => {
                updateField('illustration_style', 'default_svg');
              }}
              className="px-3 py-2 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-semibold text-stone-600 cursor-pointer whitespace-nowrap"
            >
              Kembali ke Ilustrasi Bawaan
            </button>
          )}
        </div>

        {draft.illustration_style === 'custom_image' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start pt-2">
            <div className="md:col-span-5">
              {draft.illustration_url ? (
                <div className="p-3 rounded-lg border border-stone-200 bg-stone-50">
                  <img
                    src={draft.illustration_url}
                    alt={draft.illustration_alt || 'Maintenance illustration preview'}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-44 object-contain rounded"
                  />
                </div>
              ) : (
                <div className="p-6 rounded-lg border border-dashed border-stone-300 bg-stone-50 text-center text-xs text-stone-500">
                  Belum ada gambar kustom dipilih. Jika disimpan tanpa gambar, halaman otomatis
                  menggunakan ilustrasi SVG bawaan WIJNA.
                </div>
              )}
            </div>

            <div className="md:col-span-7 space-y-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Alt Text Ilustrasi (Aksesibilitas)
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={draft.illustration_alt}
                  onChange={(e) => updateField('illustration_alt', e.target.value)}
                  placeholder="WIJNA website maintenance and improvement illustration"
                  className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                />
              </div>
              {draft.illustration_url && (
                <p className="text-[11px] font-mono text-stone-500 truncate">
                  Path aktif: {draft.illustration_url}
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 4. LIVE INTERACTIVE PREVIEW BEFORE PUBLISHING */}
      <section className="rounded-xl border border-stone-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 bg-stone-50/70 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-[#1A242B]">
              Pratinjau Halaman Maintenance (Sebelum Dipublikasikan)
            </h2>
            <p className="text-[11px] text-stone-500">
              Uji tampilan di Desktop, Tablet, dan Mobile dalam Bahasa Indonesia maupun English.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Preview Language Switcher */}
            <div className="inline-flex p-0.5 rounded-lg border border-stone-200 bg-white">
              <button
                type="button"
                onClick={() => setPreviewLang('en')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer ${
                  previewLang === 'en'
                    ? 'bg-[#165B68] text-white'
                    : 'text-stone-600 hover:text-[#1A242B]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setPreviewLang('id')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-extrabold transition-colors cursor-pointer ${
                  previewLang === 'id'
                    ? 'bg-[#165B68] text-white'
                    : 'text-stone-600 hover:text-[#1A242B]'
                }`}
              >
                Bahasa Indonesia
              </button>
            </div>

            {/* Viewport Switcher */}
            <div className="inline-flex p-0.5 rounded-lg border border-stone-200 bg-white">
              <button
                type="button"
                onClick={() => setPreviewViewport('desktop')}
                title="Desktop preview"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  previewViewport === 'desktop'
                    ? 'bg-[#165B68] text-white'
                    : 'text-stone-600 hover:text-[#1A242B]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewViewport('tablet')}
                title="Tablet preview"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  previewViewport === 'tablet'
                    ? 'bg-[#165B68] text-white'
                    : 'text-stone-600 hover:text-[#1A242B]'
                }`}
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewViewport('mobile')}
                title="Mobile preview"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  previewViewport === 'mobile'
                    ? 'bg-[#165B68] text-white'
                    : 'text-stone-600 hover:text-[#1A242B]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-8 bg-stone-100/80 flex justify-center">
          <div
            className={`w-full border border-stone-200 rounded-xl overflow-hidden bg-[#FBF9F5] shadow-xs transition-all ${
              previewViewport === 'mobile'
                ? 'max-w-[390px]'
                : previewViewport === 'tablet'
                  ? 'max-w-[768px]'
                  : 'max-w-full'
            }`}
          >
            <MaintenancePage
              config={draft}
              previewMode
              previewLanguage={previewLang}
              previewViewport={previewViewport}
            />
          </div>
        </div>
      </section>

      {/* Fullscreen Live Preview Modal */}
      {isFullscreenPreview && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen Maintenance Page Preview"
        >
          <div className="bg-[#1A242B] text-white px-5 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-xs font-extrabold tracking-wide">
                Pratinjau Halaman Maintenance
              </span>
              <div className="inline-flex p-0.5 rounded bg-white/10">
                <button
                  type="button"
                  onClick={() => setPreviewLang('en')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                    previewLang === 'en' ? 'bg-[#F8B416] text-[#1A242B]' : 'text-white/80'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLang('id')}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                    previewLang === 'id' ? 'bg-[#F8B416] text-[#1A242B]' : 'text-white/80'
                  }`}
                >
                  ID
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsFullscreenPreview(false)}
              className="px-3 py-1.5 rounded bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Tutup Pratinjau</span>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto bg-[#FBF9F5]">
            <MaintenancePage config={draft} previewMode previewLanguage={previewLang} />
          </div>
        </div>
      )}

      {/* Media Library Picker Modal */}
      {isMediaModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Pilih ilustrasi dari Media Library"
        >
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-3xl max-h-[82vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between gap-3">
              <h3 className="text-sm font-extrabold text-[#1A242B]">
                Pilih Ilustrasi dari Media Library
              </h3>
              <button
                type="button"
                onClick={() => setIsMediaModalOpen(false)}
                className="p-1 text-stone-500 hover:text-[#1A242B] cursor-pointer"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 border-b border-stone-200">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={mediaSearch}
                  onChange={(e) => setMediaSearch(e.target.value)}
                  placeholder="Cari gambar berdasarkan nama atau kategori..."
                  className="w-full pl-9 pr-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                />
              </div>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-3">
              {photoMediaItems.length > 0 ? (
                photoMediaItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePickMedia(item)}
                    className="group border border-stone-200 hover:border-[#165B68] rounded-lg overflow-hidden text-left bg-white transition-colors cursor-pointer"
                  >
                    <div className="aspect-[16/10] bg-stone-100 overflow-hidden">
                      <img
                        src={item.url}
                        alt={item.altText || item.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="p-2">
                      <p className="text-[11px] font-bold text-[#1A242B] truncate">{item.name}</p>
                      <p className="text-[10px] text-stone-500 truncate">
                        {item.category || 'Media'}
                      </p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="col-span-full py-10 text-center text-xs text-stone-500">
                  Tidak ada gambar yang cocok di Media Library.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
