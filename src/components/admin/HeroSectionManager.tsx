import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Upload,
  Check,
  AlertCircle,
  Eye,
  Monitor,
  Smartphone,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Lock,
  Crosshair,
  RotateCcw,
  ExternalLink,
  Image as ImageIcon,
  LogIn,
  FolderOpen,
  Search,
  X,
} from 'lucide-react';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleAuthProvider } from '../../lib/firebase';
import { useCms } from '../../context/CmsContext';
import { useLanguage } from '../../context/LanguageContext';
import { BilingualField } from './BilingualField';
import {
  HeroSectionRecord,
  HeroCtaButtonRecord,
  HeroCtaDestinationType,
} from '../../types/cms';
import {
  HERO_FOCAL_PRESETS,
  parseFocalPosition,
  encodeCustomFocalPosition,
  getHeroFocalImageClasses,
  getHeroFocalPinClasses,
  formatFileSize,
  getLockedSlideTheme,
  snapToFive,
} from '../../utils/heroFocal';
import { SymmetricalPattern } from '../SymmetricalPattern';
import { ImageProportionGuide } from './ImageProportionGuide';

function cloneHeroRecord(record: HeroSectionRecord): HeroSectionRecord {
  return {
    ...record,
    cta_buttons: (record.cta_buttons || []).map((btn) => ({ ...btn })),
  };
}

export const HeroSectionManager: React.FC = () => {
  const {
    heroSections,
    availablePages,
    isHeroLoading,
    media,
    uploadHeroImage,
    selectHeroMediaImage,
    createHeroSection,
    updateHeroSection,
    deleteHeroSection,
    reorderHeroSections,
  } = useCms();
  const { getCmsIdField, patchCmsTranslations } = useLanguage();

  const [selectedHeroId, setSelectedHeroId] = useState<string>('');
  const [draft, setDraft] = useState<HeroSectionRecord | null>(null);
  const [idCopy, setIdCopy] = useState<{
    title: string;
    description: string;
    ctas: Record<string, string>;
  }>({ title: '', description: '', ctas: {} });
  const [idDirty, setIdDirty] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');

  const [isUploading, setIsUploading] = useState(false);
  const [isSelectingMedia, setIsSelectingMedia] = useState(false);
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [mediaPickerSearch, setMediaPickerSearch] = useState('');
  const [confirmResetImage, setConfirmResetImage] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isCreatingSlide, setIsCreatingSlide] = useState(false);
  const [isDraggingFocal, setIsDraggingFocal] = useState(false);
  const [isDragOverUpload, setIsDragOverUpload] = useState(false);

  const [deleteConfirmHero, setDeleteConfirmHero] = useState<HeroSectionRecord | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );
  const [firebaseEmail, setFirebaseEmail] = useState<string | null>(
    auth.currentUser?.email || null
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const focalBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => {
      setFirebaseEmail(u?.email || null);
    });
    return () => unsub();
  }, []);

  const loadIdCopyForHero = (hero: HeroSectionRecord) => {
    const ctas: Record<string, string> = {};
    (hero.cta_buttons || []).forEach((btn, idx) => {
      ctas[btn.id] = getCmsIdField('hero', hero.id, `cta_${idx}`);
    });
    setIdCopy({
      title: getCmsIdField('hero', hero.id, 'title'),
      description: getCmsIdField('hero', hero.id, 'description'),
      ctas,
    });
    setIdDirty(false);
  };

  // Select first hero slide by default or keep current valid selection
  useEffect(() => {
    if (!heroSections || heroSections.length === 0) return;
    const found = heroSections.find((h) => h.id === selectedHeroId);
    if (!found) {
      const first = heroSections[0];
      setSelectedHeroId(first.id);
      setDraft(cloneHeroRecord(first));
      loadIdCopyForHero(first);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroSections, selectedHeroId]);

  // Refresh Indonesian defaults when bilingual bundle finishes loading
  useEffect(() => {
    if (!idDirty && draft) {
      loadIdCopyForHero(draft);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getCmsIdField]);

  const savedHero = useMemo(
    () => heroSections.find((h) => h.id === selectedHeroId) || null,
    [heroSections, selectedHeroId]
  );

  const selectedSlideIndex = useMemo(() => {
    const idx = heroSections.findIndex((h) => h.id === selectedHeroId);
    return idx >= 0 ? idx : 0;
  }, [heroSections, selectedHeroId]);

  const hasUnsavedChanges = useMemo(() => {
    if (idDirty) return true;
    if (!draft || !savedHero) return false;
    return JSON.stringify(draft) !== JSON.stringify(savedHero);
  }, [draft, savedHero, idDirty]);

  const groupedPages = useMemo(() => {
    const core = availablePages.filter((p) => p.group === 'Halaman Utama Website');
    const stories = availablePages.filter((p) => p.group === 'Halaman Cerita & Artikel');
    return { core, stories };
  }, [availablePages]);

  const filteredHeroMedia = useMemo(() => {
    const q = mediaPickerSearch.trim().toLowerCase();
    return (media || []).filter((m) => {
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.altText || '').toLowerCase().includes(q) ||
        (m.category || '').toLowerCase().includes(q)
      );
    });
  }, [media, mediaPickerSearch]);

  const handleSelectHeroMedia = async (mediaId: string) => {
    setIsSelectingMedia(true);
    const res = await selectHeroMediaImage(mediaId);
    setIsSelectingMedia(false);
    if (res.success && res.image) {
      setDraft((prev) =>
        prev
          ? {
              ...prev,
              image_url: res.image!.image_url,
              image_original_name: res.image!.image_original_name,
              image_size_original: res.image!.image_size_original,
              image_size_optimized: res.image!.image_size_optimized,
              image_width: res.image!.image_width,
              image_height: res.image!.image_height,
            }
          : prev
      );
      setIsMediaPickerOpen(false);
      showNotice(
        'success',
        `Gambar "${res.image.image_original_name}" diterapkan dari Media Library & dioptimalkan ke WebP. Klik Simpan & Publikasikan untuk menerapkan.`
      );
    } else {
      showNotice('error', res.error || 'Gagal memilih gambar dari Media Library.');
    }
  };

  const showNotice = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
  };

  const handleSelectSlide = (hero: HeroSectionRecord) => {
    setSelectedHeroId(hero.id);
    setDraft(cloneHeroRecord(hero));
    loadIdCopyForHero(hero);
    setFeedback(null);
  };

  const handleResetDraft = () => {
    if (!savedHero) return;
    setDraft(cloneHeroRecord(savedHero));
    loadIdCopyForHero(savedHero);
    showNotice('success', 'Perubahan belum disimpan berhasil dikembalikan ke versi aktif terakhir.');
  };

  const handleGoogleCloudConnect = async () => {
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      if (cred.user?.email) {
        const idToken = await cred.user.getIdToken();
        setFirebaseEmail(cred.user.email);
        const loginRes = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            idToken,
            displayName: cred.user.displayName,
          }),
        });
        if (!loginRes.ok) {
          const errData = await loginRes.json().catch(() => ({}));
          showNotice('error', errData.error || 'Akun Google tidak memiliki akses admin.');
          return;
        }
        showNotice('success', `Terhubung sebagai ${cred.user.email} untuk sinkronisasi cloud.`);
      }
    } catch (err: any) {
      showNotice('error', err?.message || 'Gagal menghubungkan akun Google.');
    }
  };

  // Create a new Hero Slide
  const handleAddSlide = async () => {
    setIsCreatingSlide(true);
    setFeedback(null);
    const nextNum = heroSections.length + 1;
    const res = await createHeroSection({
      title: `Judul Slide Hero Baru ${nextNum}`,
      description:
        'Tuliskan deskripsi singkat mengenai inisiatif perdamaian, ketangguhan komunitas, dan kemitraan WIJNA di sini.',
      image_url: heroSections[0]?.image_url || '',
      image_alt: `Dokumentasi kegiatan komunitas WIJNA slide ${nextNum}`,
      image_focal_position: 'center',
      is_active: false,
    });
    setIsCreatingSlide(false);

    if (res.success && res.item) {
      setSelectedHeroId(res.item.id);
      setDraft(cloneHeroRecord(res.item));
      loadIdCopyForHero(res.item);
      showNotice(
        'success',
        'Slide Hero baru ditambahkan dalam status Nonaktif. Silakan sesuaikan konten, periksa preview, lalu publikasikan.'
      );
    } else {
      showNotice('error', res.error || 'Gagal menambahkan slide Hero baru.');
    }
  };

  // Reorder Hero Slides
  const handleMoveSlide = async (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= heroSections.length) return;

    const nextList = [...heroSections];
    const [moved] = nextList.splice(index, 1);
    nextList.splice(targetIdx, 0, moved);

    const res = await reorderHeroSections(nextList.map((i) => i.id));
    if (res.success) {
      showNotice('success', 'Urutan slide Hero berhasil diperbarui.');
    } else {
      showNotice('error', res.error || 'Gagal memperbarui urutan slide.');
    }
  };

  // Confirm delete Hero Slide
  const handleConfirmDeleteSlide = async () => {
    if (!deleteConfirmHero) return;
    const target = deleteConfirmHero;
    setDeleteConfirmHero(null);

    const res = await deleteHeroSection(target.id);
    if (res.success) {
      showNotice('success', `Slide "${target.title}" berhasil dihapus.`);
    } else {
      showNotice('error', res.error || 'Gagal menghapus slide Hero.');
    }
  };

  // Process & optimize uploaded Hero image
  const processImageFile = async (file: File) => {
    if (!draft) return;
    setFeedback(null);

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const ext = file.name.toLowerCase().split('.').pop() || '';
    if (!allowedTypes.includes(file.type.toLowerCase()) && !['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
      showNotice('error', 'Format file tidak didukung. Gunakan gambar JPG/JPEG, PNG, atau WEBP.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      showNotice('error', 'Ukuran file melebihi batas maksimal 15 MB.');
      return;
    }

    setIsUploading(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.readAsDataURL(file);
      });

      const res = await uploadHeroImage(file.name, file.type || 'image/jpeg', dataBase64);
      if (res.success && res.image) {
        const img = res.image;
        setDraft((prev) =>
          prev
            ? {
                ...prev,
                image_url: img.image_url,
                image_original_name: img.image_original_name,
                image_size_original: img.image_size_original,
                image_size_optimized: img.image_size_optimized,
                image_width: img.image_width,
                image_height: img.image_height,
                image_alt:
                  prev.image_alt && prev.image_alt.trim().length > 0
                    ? prev.image_alt
                    : file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' '),
              }
            : null
        );
        const savedPct =
          img.image_size_original > 0 && img.image_size_optimized < img.image_size_original
            ? Math.round(
                ((img.image_size_original - img.image_size_optimized) / img.image_size_original) *
                  100
              )
            : 0;
        showNotice(
          'success',
          `Gambar berhasil dioptimalkan ke WEBP (${formatFileSize(img.image_size_original)} → ${formatFileSize(img.image_size_optimized)}${savedPct > 0 ? `, lebih ringan ${savedPct}%` : ''}). Klik "Simpan & Publikasikan Hero" untuk menerapkan ke website publik.`
        );
      } else {
        showNotice('error', res.error || 'Gagal mengoptimalkan gambar.');
      }
    } catch (err: any) {
      showNotice('error', err?.message || 'Terjadi kesalahan saat memproses gambar.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleDropFile = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOverUpload(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  // Interactive Focal Point Pointer Handler
  const updateFocalFromPointer = (clientX: number, clientY: number) => {
    if (!focalBoxRef.current || !draft) return;
    const rect = focalBoxRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const rawY = ((clientY - rect.top) / rect.height) * 100;
    const encoded = encodeCustomFocalPosition(rawX, rawY);

    setDraft((prev) => (prev ? { ...prev, image_focal_position: encoded } : null));
  };

  // CTA Button Management
  const handleAddCtaButton = () => {
    if (!draft) return;
    if (draft.cta_buttons.length >= 3) {
      showNotice('error', 'Maksimal 3 tombol CTA pada setiap Hero Section agar tampilan tetap proporsional.');
      return;
    }
    const newBtn: HeroCtaButtonRecord = {
      id: `${draft.id}-cta-${Date.now().toString(36)}`,
      hero_id: draft.id,
      button_text: draft.cta_buttons.length === 0 ? 'Partner With Us' : 'Learn More',
      destination_type: 'internal_page',
      page_id: draft.cta_buttons.length === 0 ? 'give-peace-a-chance' : 'our-work',
      custom_url: null,
      open_in_new_tab: false,
      display_order: draft.cta_buttons.length + 1,
      is_active: true,
    };
    setDraft({
      ...draft,
      cta_buttons: [...draft.cta_buttons, newBtn],
    });
  };

  const handleUpdateCtaButton = (ctaId: string, patch: Partial<HeroCtaButtonRecord>) => {
    if (!draft) return;
    setDraft({
      ...draft,
      cta_buttons: draft.cta_buttons.map((btn) =>
        btn.id === ctaId ? { ...btn, ...patch } : btn
      ),
    });
  };

  const handleMoveCtaButton = (idx: number, direction: 'up' | 'down') => {
    if (!draft) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= draft.cta_buttons.length) return;

    const nextBtns = [...draft.cta_buttons];
    const [moved] = nextBtns.splice(idx, 1);
    nextBtns.splice(targetIdx, 0, moved);

    setDraft({
      ...draft,
      cta_buttons: nextBtns.map((b, i) => ({ ...b, display_order: i + 1 })),
    });
  };

  const handleRemoveCtaButton = (ctaId: string) => {
    if (!draft) return;
    const remaining = draft.cta_buttons
      .filter((b) => b.id !== ctaId)
      .map((b, i) => ({ ...b, display_order: i + 1 }));
    setDraft({
      ...draft,
      cta_buttons: remaining,
    });
  };

  // Save & Publish Hero Section to Database + Public Website
  const handleSaveAndPublish = async () => {
    if (!draft) return;
    setFeedback(null);

    if (!draft.title.trim()) {
      showNotice('error', 'Judul Hero wajib diisi sebelum dipublikasikan.');
      return;
    }
    if (!draft.description.trim()) {
      showNotice('error', 'Deskripsi Hero wajib diisi sebelum dipublikasikan.');
      return;
    }
    if (!draft.image_alt.trim()) {
      showNotice('error', 'Alt text gambar wajib diisi untuk aksesibilitas.');
      return;
    }

    for (const btn of draft.cta_buttons) {
      if (btn.is_active) {
        if (!btn.button_text.trim()) {
          showNotice('error', 'Teks tombol CTA yang aktif tidak boleh kosong.');
          return;
        }
        if (btn.destination_type === 'internal_page' && !btn.page_id) {
          showNotice('error', `Pilih halaman internal tujuan untuk tombol "${btn.button_text}".`);
          return;
        }
        if (btn.destination_type === 'custom_url' && (!btn.custom_url || !btn.custom_url.trim())) {
          showNotice('error', `Masukkan URL tujuan untuk tombol "${btn.button_text}".`);
          return;
        }
      }
    }

    setIsPublishing(true);
    const res = await updateHeroSection(draft.id, draft);

    if (res.success && res.item) {
      const enFields: Record<string, string> = {
        title: res.item.title,
        description: res.item.description,
      };
      const idFields: Record<string, string> = {
        title: idCopy.title.trim(),
        description: idCopy.description.trim(),
      };
      (res.item.cta_buttons || []).forEach((btn, idx) => {
        enFields[`cta_${idx}`] = btn.button_text;
        idFields[`cta_${idx}`] = (idCopy.ctas[btn.id] || '').trim();
      });

      await patchCmsTranslations([
        {
          section: 'hero',
          recordId: res.item.id,
          en: enFields,
          id: idFields,
        },
      ]);

      setIsPublishing(false);
      setDraft(cloneHeroRecord(res.item));
      setIdDirty(false);
      showNotice(
        'success',
        `Konten Hero "${res.item.title}" (Bahasa Indonesia & English) berhasil disimpan ke database dan dipublikasikan ke website utama.`
      );
    } else {
      setIsPublishing(false);
      showNotice('error', res.error || 'Gagal menyimpan perubahan Hero Section.');
    }
  };

  if (isHeroLoading && !draft) {
    return (
      <div className="space-y-6 max-w-6xl">
        <div className="h-8 w-72 bg-stone-100 rounded animate-pulse" />
        <div className="h-28 w-full bg-stone-100 rounded-xl animate-pulse" />
        <div className="h-96 w-full bg-stone-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!draft) {
    return null;
  }

  const parsedFocal = parseFocalPosition(draft.image_focal_position);
  const focalImgClasses = getHeroFocalImageClasses(draft.image_focal_position);
  const focalPinClasses = getHeroFocalPinClasses(draft.image_focal_position);
  const lockedTheme = getLockedSlideTheme(selectedSlideIndex);

  const compressionRatio =
    draft.image_size_original > 0 &&
    draft.image_size_optimized > 0 &&
    draft.image_size_optimized < draft.image_size_original
      ? Math.round(
          ((draft.image_size_original - draft.image_size_optimized) / draft.image_size_original) *
            100
        )
      : 0;

  const activePreviewCtas = draft.cta_buttons
    .filter((b) => b.is_active && b.button_text.trim().length > 0)
    .sort((a, b) => a.display_order - b.display_order);

  return (
    <div id="hero-section-manager" className="max-w-6xl space-y-8 pb-16">
      {/* Page Title & Primary Publish Bar */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#221F1F]">
            Hero Section Management
          </h1>
          <p className="text-sm text-stone-600 mt-1 max-w-2xl">
            Kelola judul, deskripsi, optimasi gambar WEBP, focal point responsif, dan tujuan tombol CTA tanpa mengubah identitas desain WIJNA.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 mt-2.5">
            <span className="inline-flex items-center gap-1 font-semibold text-[#165B68]">
              <Lock className="w-3.5 h-3.5" />
              <span>Content Editable · Design Locked</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {heroSections.filter((h) => h.is_active).length} dari {heroSections.length} slide aktif di publik
            </span>
            <span aria-hidden="true">·</span>
            {firebaseEmail ? (
              <span>Cloud Sync: {firebaseEmail}</span>
            ) : (
              <button
                type="button"
                onClick={handleGoogleCloudConnect}
                className="text-[#165B68] hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <LogIn className="w-3 h-3" />
                <span>Hubungkan Akun Google Cloud</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {hasUnsavedChanges && (
            <button
              type="button"
              onClick={handleResetDraft}
              className="px-4 py-2.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-stone-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Perubahan</span>
            </button>
          )}

          <button
            type="button"
            id="btn-publish-hero"
            onClick={handleSaveAndPublish}
            disabled={isPublishing || isUploading}
            className={`px-5 py-2.5 rounded-lg text-xs font-bold text-white inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              isPublishing || isUploading
                ? 'bg-stone-400 cursor-not-allowed'
                : 'bg-[#165B68] hover:bg-[#114852]'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>
              {isPublishing
                ? 'Menyimpan & Mempublikasikan...'
                : hasUnsavedChanges
                  ? 'Simpan & Publikasikan Hero *'
                  : 'Simpan & Publikasikan Hero'}
            </span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`px-4 py-3 rounded-lg border flex items-start justify-between gap-3 text-xs font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedback.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-stone-500 hover:text-stone-800 font-bold cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* 1. Daftar Slide Hero Carousel */}
      <section aria-labelledby="slides-list-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="slides-list-heading" className="text-sm font-bold text-[#221F1F]">
              Daftar Slide Hero Utama
            </h2>
            <p className="text-xs text-stone-500">
              Pilih slide untuk mengedit konten dan melihat preview, atau atur urutan tampilannya.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAddSlide}
            disabled={isCreatingSlide}
            className="px-3.5 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isCreatingSlide ? 'Menambahkan...' : 'Tambah Slide Hero'}</span>
          </button>
        </div>

        <div className="border border-stone-200 rounded-xl divide-y divide-stone-200 bg-white overflow-hidden">
          {heroSections.map((hero, idx) => {
            const isSelected = hero.id === selectedHeroId;
            const slideNum = String(idx + 1).padStart(2, '0');
            return (
              <div
                key={hero.id}
                className={`px-4 py-3 flex items-center justify-between gap-4 transition-colors ${
                  isSelected ? 'bg-stone-50' : 'hover:bg-stone-50/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectSlide(hero)}
                  className="flex items-center gap-3.5 text-left min-w-0 flex-1 cursor-pointer"
                >
                  <span className="font-mono text-xs font-bold text-stone-400 tabular-nums shrink-0">
                    {slideNum}
                  </span>
                  <div className="w-14 h-9 rounded overflow-hidden bg-stone-200 shrink-0 border border-stone-200">
                    <img
                      src={hero.image_url}
                      alt={hero.image_alt || hero.title}
                      className={`w-full h-full ${getHeroFocalImageClasses(hero.image_focal_position)}`}
                      referrerPolicy="no-referrer"
                     loading="lazy" decoding="async" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-[#221F1F] truncate">
                      {hero.title}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-stone-500 mt-0.5">
                      <span className={hero.is_active ? 'text-emerald-700 font-semibold' : 'text-stone-400'}>
                        {hero.is_active ? 'Aktif di Website' : 'Nonaktif (Disembunyikan)'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Fokus: {parseFocalPosition(hero.image_focal_position).label}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {hero.cta_buttons.filter((b) => b.is_active).length} Tombol CTA Aktif
                      </span>
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMoveSlide(idx, 'up')}
                    disabled={idx === 0}
                    title="Pindahkan ke atas"
                    aria-label="Pindahkan slide ke atas"
                    className="p-2 rounded-lg text-stone-500 hover:text-[#221F1F] hover:bg-stone-200/60 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveSlide(idx, 'down')}
                    disabled={idx === heroSections.length - 1}
                    title="Pindahkan ke bawah"
                    aria-label="Pindahkan slide ke bawah"
                    className="p-2 rounded-lg text-stone-500 hover:text-[#221F1F] hover:bg-stone-200/60 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  {heroSections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmHero(hero)}
                      title="Hapus slide Hero"
                      aria-label="Hapus slide Hero"
                      className="p-2 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Live Preview Hero Section (Edit -> Preview -> Publish) */}
      <section aria-labelledby="hero-preview-heading" className="space-y-3 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#165B68]" />
              <h2 id="hero-preview-heading" className="text-sm font-bold text-[#221F1F]">
                Live Preview Hero Section
              </h2>
              {hasUnsavedChanges && (
                <span className="text-xs font-semibold text-amber-700">
                  · Menampilkan Draf Belum Dipublikasikan
                </span>
              )}
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Tema warna ({lockedTheme.themeLabel}), tipografi, dan motif Kawung dikunci otomatis sesuai desain resmi WIJNA.
            </p>
          </div>

          {/* Viewport Switcher (Interactive Segmented Buttons) */}
          <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setPreviewViewport('desktop')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                previewViewport === 'desktop'
                  ? 'bg-white text-[#221F1F] shadow-xs'
                  : 'text-stone-600 hover:text-[#221F1F]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewViewport('mobile')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                previewViewport === 'mobile'
                  ? 'bg-white text-[#221F1F] shadow-xs'
                  : 'text-stone-600 hover:text-[#221F1F]'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>

        {/* Faithful WIJNA Hero Preview Frame */}
        {previewViewport === 'desktop' ? (
          <div
            id="hero-live-preview-desktop"
            className={`relative w-full h-[430px] rounded-xl overflow-hidden border border-stone-200 ${lockedTheme.panelBg} select-none`}
          >
            {!draft.is_active && (
              <div className="absolute top-3 right-3 z-30 bg-stone-900/85 text-white text-xs font-semibold px-3 py-1.5 rounded-md">
                Status Nonaktif — Tidak ditampilkan di website publik
              </div>
            )}

            <div className="absolute inset-0 flex flex-row">
              <div className={`w-[37%] h-full ${lockedTheme.panelBg} relative shrink-0 overflow-hidden`}>
                <div
                  className="absolute bottom-0 right-0 w-[82%] h-[42%] pointer-events-none opacity-15"
                  aria-hidden="true"
                >
                  <SymmetricalPattern variant={lockedTheme.patternVariant} color="#FFFFFF" />
                </div>
              </div>

              <div className="w-[63%] h-full relative overflow-hidden bg-stone-900">
                {draft.image_url ? (
                  <img
                    src={draft.image_url}
                    alt={draft.image_alt || draft.title}
                    className={`w-full h-full ${focalImgClasses}`}
                    referrerPolicy="no-referrer"
                   loading="lazy" decoding="async" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/60">
                    <ImageIcon className="w-10 h-10" />
                  </div>
                )}
                <div className="absolute inset-0 pointer-events-none bg-linear-to-r from-black/35 via-black/15 to-transparent" />
              </div>
            </div>

            <div className="relative z-20 w-full h-full px-10 py-8 flex flex-col justify-center">
              <div className="w-full max-w-[660px] pr-6 mb-5 pointer-events-none">
                <h3
                  className={`font-sans text-3xl sm:text-4xl font-bold leading-[1.08] tracking-[-0.025em] ${lockedTheme.headlineColor} hero-headline-shadow text-balance`}
                >
                  {draft.title || 'Judul Hero'}
                </h3>
              </div>

              <div className="w-full max-w-[35%] mb-6 pr-4">
                <p className="text-white/95 text-xs sm:text-sm font-normal leading-[1.55] line-clamp-4">
                  {draft.description || 'Deskripsi Hero akan tampil di sini.'}
                </p>
              </div>

              {activePreviewCtas.length > 0 && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {activePreviewCtas.map((btn, idx) => {
                    const cleanText = btn.button_text.replace(/\s*→$/, '').trim();
                    return idx === 0 ? (
                      <span
                        key={btn.id}
                        className={`px-5 py-2.5 rounded-full bg-white ${lockedTheme.btnText} font-bold text-xs tracking-tight inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs`}
                      >
                        <span>{cleanText}</span>
                        {btn.destination_type === 'custom_url' && btn.open_in_new_tab && (
                          <ExternalLink className="w-3 h-3" />
                        )}
                      </span>
                    ) : (
                      <span
                        key={btn.id}
                        className="px-4 py-2.5 rounded-full border border-white/40 bg-white/5 text-white font-semibold text-xs tracking-tight inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <span>{cleanText}</span>
                        {btn.destination_type === 'custom_url' && btn.open_in_new_tab ? (
                          <ExternalLink className="w-3 h-3" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5 -rotate-90" />
                        )}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex justify-center bg-stone-50 border border-stone-200 rounded-xl py-6 px-4">
            <div
              id="hero-live-preview-mobile"
              className={`w-[360px] h-[520px] rounded-xl overflow-hidden border border-stone-300 flex flex-col ${lockedTheme.panelBg} select-none shadow-xs`}
            >
              <div className={`relative w-full ${lockedTheme.panelBg} px-5 pt-7 pb-5 shrink-0 overflow-hidden`}>
                <div
                  className="absolute bottom-0 right-0 w-[78%] h-[55%] pointer-events-none opacity-15"
                  aria-hidden="true"
                >
                  <SymmetricalPattern variant={lockedTheme.patternVariant} color="#FFFFFF" />
                </div>
                <div className="relative z-10">
                  <h3
                    className={`font-sans text-xl font-bold leading-[1.12] tracking-[-0.02em] ${lockedTheme.headlineColor} mb-2.5 text-balance`}
                  >
                    {draft.title || 'Judul Hero'}
                  </h3>
                  <p className="text-white/95 text-xs font-normal leading-[1.5] mb-4 line-clamp-4">
                    {draft.description || 'Deskripsi Hero'}
                  </p>
                  {activePreviewCtas.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {activePreviewCtas.map((btn, idx) => {
                        const cleanText = btn.button_text.replace(/\s*→$/, '').trim();
                        return idx === 0 ? (
                          <span
                            key={btn.id}
                            className={`px-4 py-2 rounded-full bg-white ${lockedTheme.btnText} font-bold text-[11px] whitespace-nowrap`}
                          >
                            {cleanText}
                          </span>
                        ) : (
                          <span
                            key={btn.id}
                            className="px-3.5 py-2 rounded-full border border-white/40 bg-white/5 text-white font-semibold text-[11px] inline-flex items-center gap-1 whitespace-nowrap"
                          >
                            <span>{cleanText}</span>
                            <ArrowDown className="w-3 h-3 -rotate-90" />
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="relative w-full flex-1 min-h-0 overflow-hidden bg-stone-900">
                {draft.image_url && (
                  <img
                    src={draft.image_url}
                    alt={draft.image_alt || draft.title}
                    className={`w-full h-full ${focalImgClasses}`}
                    referrerPolicy="no-referrer"
                   loading="lazy" decoding="async" />
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3. Two-Column Editor: Left = Text & CTA Buttons, Right = Image Optimization & Focal Point */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-2 border-t border-stone-200">
        {/* LEFT COLUMN: Konten Teks & Tombol CTA */}
        <div className="lg:col-span-7 space-y-8">
          {/* Konten Utama Hero */}
          <section aria-labelledby="hero-text-heading" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="hero-text-heading" className="text-base font-bold text-[#221F1F]">
                1. Konten Teks & Status Hero
              </h2>
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={draft.is_active}
                  onChange={(e) => setDraft({ ...draft, is_active: e.target.checked })}
                  className="w-4 h-4 accent-[#165B68] rounded cursor-pointer"
                />
                <span className="text-xs font-bold text-[#221F1F]">
                  {draft.is_active ? 'Status: Aktif' : 'Status: Nonaktif'}
                </span>
              </label>
            </div>

            <div className="space-y-4">
              <BilingualField
                label="Judul Hero (Headline)"
                valueId={idCopy.title}
                valueEn={draft.title}
                onChangeId={(val) => {
                  setIdCopy((prev) => ({ ...prev, title: val }));
                  setIdDirty(true);
                }}
                onChangeEn={(val) => setDraft({ ...draft, title: val })}
                placeholderId="Contoh: Melangkah Bersama untuk Perdamaian dan Ketangguhan"
                placeholderEn="Example: Walking Together for Peace and Resilience"
                requiredEn
                helperText={`EN ${draft.title.length}/180`}
              />

              <BilingualField
                label="Deskripsi Hero (Supporting Copy)"
                valueId={idCopy.description}
                valueEn={draft.description}
                onChangeId={(val) => {
                  setIdCopy((prev) => ({ ...prev, description: val }));
                  setIdDirty(true);
                }}
                onChangeEn={(val) => setDraft({ ...draft, description: val })}
                placeholderId="Tuliskan deskripsi pendukung Hero Section dalam Bahasa Indonesia..."
                placeholderEn="Enter supporting Hero Section description in English..."
                multiline
                rows={4}
                requiredEn
                helperText={`EN ${draft.description.length}/600`}
              />
            </div>
          </section>

          {/* Pengaturan Tombol CTA */}
          <section
            aria-labelledby="hero-cta-heading"
            className="space-y-4 pt-6 border-t border-stone-200"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 id="hero-cta-heading" className="text-base font-bold text-[#221F1F]">
                  2. Pengaturan Tombol CTA (Call to Action)
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Atur teks tombol, status aktif, serta halaman tujuan tanpa mengubah desain tombol WIJNA.
                </p>
              </div>

              {draft.cta_buttons.length < 3 && (
                <button
                  type="button"
                  onClick={handleAddCtaButton}
                  className="px-3 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Tombol</span>
                </button>
              )}
            </div>

            {draft.cta_buttons.length === 0 ? (
              <div className="p-6 border border-dashed border-stone-300 rounded-xl text-center space-y-2">
                <p className="text-xs text-stone-500">
                  Belum ada tombol CTA pada slide ini.
                </p>
                <button
                  type="button"
                  onClick={handleAddCtaButton}
                  className="px-3.5 py-2 rounded-lg bg-[#165B68] text-white text-xs font-bold cursor-pointer"
                >
                  Tambah Tombol CTA Pertama
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {draft.cta_buttons.map((btn, idx) => (
                  <div
                    key={btn.id}
                    className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-stone-200/80">
                      <div className="flex items-center gap-2 text-xs text-stone-600">
                        <span className="font-bold text-[#221F1F]">
                          Tombol {idx + 1} ({idx === 0 ? 'Gaya Utama Putih' : 'Gaya Sekunder Garis Tepi'})
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 cursor-pointer mr-1">
                          <input
                            type="checkbox"
                            checked={btn.is_active}
                            onChange={(e) =>
                              handleUpdateCtaButton(btn.id, { is_active: e.target.checked })
                            }
                            className="w-3.5 h-3.5 accent-[#165B68] cursor-pointer"
                          />
                          <span>{btn.is_active ? 'Aktif' : 'Nonaktif'}</span>
                        </label>

                        <button
                          type="button"
                          onClick={() => handleMoveCtaButton(idx, 'up')}
                          disabled={idx === 0}
                          aria-label="Geser tombol ke atas"
                          className="p-1 rounded text-stone-500 hover:bg-stone-200 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveCtaButton(idx, 'down')}
                          disabled={idx === draft.cta_buttons.length - 1}
                          aria-label="Geser tombol ke bawah"
                          className="p-1 rounded text-stone-500 hover:bg-stone-200 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveCtaButton(btn.id)}
                          aria-label="Hapus tombol CTA"
                          className="p-1 rounded text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <BilingualField
                      label="Teks Tombol CTA"
                      valueId={idCopy.ctas[btn.id] || ''}
                      valueEn={btn.button_text}
                      onChangeId={(val) => {
                        setIdCopy((prev) => ({
                          ...prev,
                          ctas: { ...prev.ctas, [btn.id]: val },
                        }));
                        setIdDirty(true);
                      }}
                      onChangeEn={(val) =>
                        handleUpdateCtaButton(btn.id, { button_text: val })
                      }
                      placeholderId="Contoh: Jelajahi Karya Kami"
                      placeholderEn="Example: Explore Our Work"
                      compact
                    />

                    <div className="grid grid-cols-1 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          Tipe Tujuan (Button Destination)
                        </label>
                        <select
                          value={btn.destination_type}
                          onChange={(e) => {
                            const nextType = e.target.value as HeroCtaDestinationType;
                            handleUpdateCtaButton(btn.id, {
                              destination_type: nextType,
                              page_id:
                                nextType === 'internal_page' ? btn.page_id || 'our-work' : null,
                              custom_url:
                                nextType === 'custom_url' ? btn.custom_url || 'https://' : null,
                            });
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white focus:border-[#165B68] focus:outline-none text-xs font-semibold text-[#221F1F]"
                        >
                          <option value="internal_page">Halaman Internal Website</option>
                          <option value="custom_url">Custom Link / URL Manual</option>
                        </select>
                      </div>
                    </div>

                    {btn.destination_type === 'internal_page' ? (
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1">
                          Pilih Halaman Internal Tujuan
                        </label>
                        <select
                          value={btn.page_id || 'our-work'}
                          onChange={(e) =>
                            handleUpdateCtaButton(btn.id, { page_id: e.target.value })
                          }
                          className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white focus:border-[#165B68] focus:outline-none text-xs text-[#221F1F]"
                        >
                          <optgroup label="Halaman Utama Website">
                            {groupedPages.core.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.title} ({p.path})
                              </option>
                            ))}
                          </optgroup>
                          {groupedPages.stories.length > 0 && (
                            <optgroup label="Halaman Cerita & Artikel">
                              {groupedPages.stories.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.title}
                                </option>
                              ))}
                            </optgroup>
                          )}
                        </select>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-stone-700 mb-1">
                            Alamat URL Tujuan
                          </label>
                          <input
                            type="text"
                            maxLength={500}
                            value={btn.custom_url || ''}
                            onChange={(e) =>
                              handleUpdateCtaButton(btn.id, { custom_url: e.target.value })
                            }
                            placeholder="https://wijna.or.id/programs"
                            className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white focus:border-[#165B68] focus:outline-none text-xs text-[#221F1F]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-stone-700 mb-1">
                            Cara Membuka Link
                          </label>
                          <select
                            value={btn.open_in_new_tab ? 'new_tab' : 'same_tab'}
                            onChange={(e) =>
                              handleUpdateCtaButton(btn.id, {
                                open_in_new_tab: e.target.value === 'new_tab',
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white focus:border-[#165B68] focus:outline-none text-xs text-[#221F1F]"
                          >
                            <option value="same_tab">Halaman yang sama</option>
                            <option value="new_tab">Tab baru (_blank)</option>
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Upload & Optimasi Gambar WebP + Focal Point */}
        <div className="lg:col-span-5 space-y-8">
          {/* Upload & Optimasi Gambar */}
          <section aria-labelledby="hero-image-heading" className="space-y-4">
            <div>
              <h2 id="hero-image-heading" className="text-base font-bold text-[#221F1F]">
                3. Upload & Optimasi Gambar Web
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Mendukung JPG/JPEG, PNG, dan WEBP (maks. 15 MB). Gambar otomatis dikompresi ke format WEBP ringan untuk kecepatan website.
              </p>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOverUpload(true);
              }}
              onDragLeave={() => setIsDragOverUpload(false)}
              onDrop={handleDropFile}
              className={`p-5 rounded-xl border-2 border-dashed text-center transition-colors ${
                isDragOverUpload
                  ? 'border-[#165B68] bg-teal-50/40'
                  : 'border-stone-300 bg-stone-50/60 hover:border-stone-400'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleFileInputChange}
                className="hidden"
              />
              <Upload className="w-6 h-6 text-[#165B68] mx-auto mb-2" />
              <p className="text-xs font-bold text-[#221F1F]">
                {isUploading
                  ? 'Memvalidasi & Mengoptimalkan Gambar ke WEBP...'
                  : 'Seret gambar ke sini atau pilih file dari perangkat'}
              </p>
              <p className="text-[11px] text-stone-500 mt-1 mb-3">
                Format: JPG, JPEG, PNG, WEBP · Otomatis dikonversi ke WEBP teroptimasi
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#114852] disabled:bg-stone-400 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {isUploading ? 'Memproses Optimasi...' : 'Pilih & Optimalkan Gambar'}
                </button>
                <button
                  type="button"
                  disabled={isUploading || isSelectingMedia}
                  onClick={() => {
                    setMediaPickerSearch('');
                    setIsMediaPickerOpen(true);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[#165B68]" />
                  <span>Pilih dari Media ({media?.length || 0})</span>
                </button>
              </div>
              {savedHero && draft.image_url !== savedHero.image_url && !confirmResetImage && (
                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={() => setConfirmResetImage(true)}
                    className="text-[11px] font-semibold text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Kembalikan ke gambar tersimpan sebelumnya</span>
                  </button>
                </div>
              )}
              {confirmResetImage && savedHero && (
                <div className="mt-3 p-2.5 rounded-lg border border-rose-200 bg-rose-50 text-xs text-rose-900 flex flex-wrap items-center justify-between gap-2 text-left">
                  <span>Kembalikan gambar slide ini ke versi tersimpan sebelumnya?</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                image_url: savedHero.image_url,
                                image_original_name: savedHero.image_original_name,
                                image_size_original: savedHero.image_size_original,
                                image_size_optimized: savedHero.image_size_optimized,
                                image_width: savedHero.image_width,
                                image_height: savedHero.image_height,
                                image_focal_position: savedHero.image_focal_position,
                              }
                            : prev
                        );
                        setConfirmResetImage(false);
                      }}
                      className="px-2.5 py-1 rounded bg-rose-600 text-white font-bold cursor-pointer"
                    >
                      Ya, Kembalikan
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetImage(false)}
                      className="px-2.5 py-1 rounded bg-white border border-stone-300 text-stone-700 font-bold cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Informasi Hasil Optimasi Gambar */}
            <div className="p-4 rounded-xl border border-stone-200 bg-white space-y-2.5">
              <div className="text-xs font-bold text-[#221F1F]">
                Informasi File & Optimasi Web
              </div>
              <dl className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
                <dt className="text-stone-500">File Sumber</dt>
                <dd className="text-[#221F1F] font-medium truncate text-right" title={draft.image_original_name}>
                  {draft.image_original_name || '—'}
                </dd>

                <dt className="text-stone-500">Ukuran File Asli</dt>
                <dd className="text-[#221F1F] font-mono tabular-nums text-right">
                  {formatFileSize(draft.image_size_original)}
                </dd>

                <dt className="text-stone-500">Ukuran Setelah Optimasi</dt>
                <dd className="text-emerald-700 font-mono font-bold tabular-nums text-right">
                  {formatFileSize(draft.image_size_optimized)}
                  {compressionRatio > 0 ? ` (-${compressionRatio}%)` : ''}
                </dd>

                <dt className="text-stone-500">Dimensi Gambar</dt>
                <dd className="text-[#221F1F] font-mono tabular-nums text-right">
                  {draft.image_width > 0 && draft.image_height > 0
                    ? `${draft.image_width} × ${draft.image_height} px`
                    : '—'}
                </dd>
              </dl>
            </div>

            {/* Alt Text Gambar */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="hero-alt-input" className="text-xs font-bold text-stone-700">
                  Alt Text Gambar (Aksesibilitas & SEO)
                </label>
                <span className="text-xs text-stone-400 tabular-nums">
                  {draft.image_alt.length}/240
                </span>
              </div>
              <input
                id="hero-alt-input"
                type="text"
                maxLength={240}
                value={draft.image_alt}
                onChange={(e) => setDraft({ ...draft, image_alt: e.target.value })}
                placeholder="Deskripsikan isi foto secara jelas bagi pembaca layar..."
                className="w-full px-3.5 py-2 rounded-lg border border-stone-300 focus:border-[#165B68] focus:outline-none text-xs text-[#221F1F]"
              />
            </div>
          </section>

          {/* Pengaturan Tampilan Gambar & Focal Point */}
          <section
            aria-labelledby="hero-focal-heading"
            className="space-y-4 pt-6 border-t border-stone-200"
          >
            <div>
              <div className="flex items-center justify-between">
                <h2 id="hero-focal-heading" className="text-base font-bold text-[#221F1F]">
                  4. Image Position / Focal Point
                </h2>
                <span className="text-xs font-mono font-semibold text-[#165B68] tabular-nums">
                  {parsedFocal.label}
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                Klik atau geser titik fokus pada gambar di bawah untuk menentukan objek utama yang tetap terlihat saat dipotong pada desktop maupun mobile.
              </p>
            </div>

            {/* Interactive Focal Point Canvas */}
            <ImageProportionGuide
              src={draft.image_url}
              alt={draft.image_alt || 'Hero slide focal selector'}
              aspectClass="aspect-[16/10]"
              ratioLabel="Hero 16:10"
              focalPosition={draft.image_focal_position}
              onFocalChange={(next) => setDraft({ ...draft, image_focal_position: next })}
              allowDeviceSwitch
            />

            {/* 9 Preset Focal Point Buttons + Custom Position */}
            <div className="grid grid-cols-3 gap-1.5">
              {HERO_FOCAL_PRESETS.map((preset) => {
                const isSelected = parsedFocal.preset === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() =>
                      setDraft({ ...draft, image_focal_position: preset.value })
                    }
                    className={`px-2.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#165B68] border-[#165B68] text-white'
                        : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Custom Coordinate Fine-Tuning Controls */}
            <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-700">
                  Custom Position (Geser Presisi)
                </span>
                <span className="text-xs font-mono text-stone-600 tabular-nums">
                  X: {parsedFocal.x}% · Y: {parsedFocal.y}%
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Horizontal (Kiri ↔ Kanan)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={snapToFive(parsedFocal.x)}
                    onChange={(e) => {
                      const nextX = Number(e.target.value);
                      setDraft({
                        ...draft,
                        image_focal_position: encodeCustomFocalPosition(nextX, parsedFocal.y),
                      });
                    }}
                    className="w-full accent-[#165B68] cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                    Vertikal (Atas ↕ Bawah)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={snapToFive(parsedFocal.y)}
                    onChange={(e) => {
                      const nextY = Number(e.target.value);
                      setDraft({
                        ...draft,
                        image_focal_position: encodeCustomFocalPosition(parsedFocal.x, nextY),
                      });
                    }}
                    className="w-full accent-[#165B68] cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Delete Slide Confirmation Modal */}
      {deleteConfirmHero && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl border border-stone-200 max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-[#221F1F]">
              Hapus Slide Hero?
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus slide{' '}
              <strong className="text-[#221F1F]">"{deleteConfirmHero.title}"</strong> dari Hero Section? Tindakan ini akan langsung memperbarui website publik.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmHero(null)}
                className="px-4 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-stone-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteSlide}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-xs font-bold text-white cursor-pointer"
              >
                Ya, Hapus Slide
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Media Library Picker Modal for Hero Slider */}
      {isMediaPickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setIsMediaPickerOpen(false)}
        >
          <div
            className="bg-white rounded-xl border border-stone-200 max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#221F1F]">
                  Pilih Gambar Hero dari Media Library
                </h3>
                <p className="text-xs text-stone-500">
                  Pilih gambar yang sebelumnya diunggah untuk langsung dioptimalkan dan dipratinjau pada Hero Slider.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMediaPickerOpen(false)}
                className="p-2 rounded-lg text-stone-500 hover:bg-stone-100 cursor-pointer"
                aria-label="Tutup modal media"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-stone-100 bg-stone-50">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={mediaPickerSearch}
                  onChange={(e) => setMediaPickerSearch(e.target.value)}
                  placeholder="Cari nama file, kategori, atau alt text..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-200 bg-white text-xs text-[#221F1F]"
                />
              </div>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredHeroMedia.length === 0 ? (
                <div className="col-span-full py-10 text-center text-xs text-stone-500">
                  Belum ada gambar yang cocok di Media Library.
                </div>
              ) : (
                filteredHeroMedia.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isSelectingMedia}
                    onClick={() => handleSelectHeroMedia(item.id)}
                    className="group text-left rounded-xl border border-stone-200 hover:border-[#165B68] bg-white overflow-hidden transition-all cursor-pointer disabled:opacity-60"
                  >
                    <div className="aspect-[16/10] bg-stone-100 overflow-hidden relative">
                      <img
                        src={item.url}
                        alt={item.altText || item.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="p-2.5">
                      <p className="text-xs font-bold text-[#221F1F] truncate">{item.name}</p>
                      <p className="text-[10px] text-stone-500 truncate mt-0.5">
                        {item.category} · {formatFileSize(item.sizeBytes)}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
