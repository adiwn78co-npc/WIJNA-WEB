import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Plus,
  Check,
  AlertCircle,
  Upload,
  Image as ImageIcon,
  Eye,
  EyeOff,
  Trash2,
  Edit3,
  Monitor,
  Smartphone,
  Search,
  Lock,
  Crosshair,
  ExternalLink,
  Link2,
  X,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  ImpactProjectsCtaDestinationType,
  ImpactProjectsCtaTarget,
  ImpactProjectsSectionRecord,
  StrategicPillarRecord,
} from '../../types/cms';
import {
  HERO_FOCAL_PRESETS,
  parseFocalPosition,
  encodeCustomFocalPosition,
  getHeroFocalImageClasses,
  getHeroFocalPinClasses,
  formatFileSize,
} from '../../utils/heroFocal';
import {
  ImpactProjectsSectionView,
  resolveImpactProjectsCtaHref,
} from '../OurImpactTeaser';

type PreviewViewport = 'desktop' | 'mobile';

const CTA_DESTINATION_OPTIONS: Array<{
  value: ImpactProjectsCtaDestinationType;
  label: string;
  helper: string;
}> = [
  {
    value: 'projects_all',
    label: 'Semua Proyek & Inisiatif (All Ongoing Projects)',
    helper: 'Mengarah langsung ke daftar proyek aktif pada halaman Our Work (#/our-work?section=projects).',
  },
  {
    value: 'impact_page',
    label: 'Halaman Impact Utama (Impact Overview)',
    helper: 'Membuka ringkasan dampak, indikator kunci, dan capaian WIJNA (#/impact).',
  },
  {
    value: 'project_category',
    label: 'Kategori Proyek Tertentu (Project Category)',
    helper: 'Memfilter daftar proyek secara otomatis berdasarkan status kategori (Ongoing / Newly Launched).',
  },
  {
    value: 'project_detail',
    label: 'Proyek Spesifik (Specific Project Detail)',
    helper: 'Membuka halaman proyek dan menampilkan detail proyek yang dipilih.',
  },
  {
    value: 'internal_page',
    label: 'Halaman Internal Website Lainnya',
    helper: 'Menghubungkan tombol ke halaman internal WIJNA yang tersedia.',
  },
  {
    value: 'custom_url',
    label: 'Custom / External URL',
    helper: 'Masukkan tautan khusus internal (#/...) atau eksternal (https://...).',
  },
];

interface PillarFormDraft {
  display_number: string;
  title: string;
  description: string;
  image_url: string;
  mobile_image_url: string;
  image_alt: string;
  focal_position: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  is_active: boolean;
}

export const ImpactProjectsManager: React.FC = () => {
  const {
    impactProjectsBundle,
    isImpactProjectsLoading,
    availablePages,
    media,
    uploadImpactProjectsImage,
    selectImpactProjectsMediaImage,
    saveImpactProjectsSection,
    createStrategicPillarRecord,
    updateStrategicPillarRecord,
    deleteStrategicPillarRecord,
  } = useCms();

  // Section editable state
  const [sectionDraft, setSectionDraft] = useState<ImpactProjectsSectionRecord>(
    impactProjectsBundle.section
  );
  const [mobileOptimizedBytes, setMobileOptimizedBytes] = useState<number>(0);

  // Ordered Strategic Pillars state
  const [orderedPillars, setOrderedPillars] = useState<StrategicPillarRecord[]>(
    impactProjectsBundle.strategic_pillars
  );

  // Strategic Pillar Editor state
  const [isPillarFormOpen, setIsPillarFormOpen] = useState<boolean>(false);
  const [editingPillarId, setEditingPillarId] = useState<string | null>(null);
  const [pillarDraft, setPillarDraft] = useState<PillarFormDraft>({
    display_number: '04',
    title: '',
    description: '',
    image_url: impactProjectsBundle.section.background_image_url,
    mobile_image_url: impactProjectsBundle.section.background_mobile_image_url,
    image_alt: '',
    focal_position: 'center-right',
    image_original_name: 'pillar-background.webp',
    image_size_original: 0,
    image_size_optimized: 0,
    image_width: 1376,
    image_height: 768,
    is_active: true,
  });
  const [pendingDeletePillarId, setPendingDeletePillarId] = useState<string | null>(null);
  const [isSavingPillar, setIsSavingPillar] = useState<boolean>(false);

  // Image upload & Media Library modal state ('section' vs 'pillar')
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [isUploadingPillarImage, setIsUploadingPillarImage] = useState<boolean>(false);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState<boolean>(false);
  const [mediaModalTarget, setMediaModalTarget] = useState<'section' | 'pillar'>('section');
  const [mediaSearch, setMediaSearch] = useState<string>('');
  const [imgThumbBroken, setImgThumbBroken] = useState<boolean>(false);
  const [pillarImgBroken, setPillarImgBroken] = useState<boolean>(false);

  // Live Preview & Publish state
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>('desktop');
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pillarFileInputRef = useRef<HTMLInputElement | null>(null);
  const focalBoxRef = useRef<HTMLDivElement | null>(null);
  const pillarFocalBoxRef = useRef<HTMLDivElement | null>(null);

  // Sync local state when server bundle refreshes
  useEffect(() => {
    setSectionDraft(impactProjectsBundle.section);
    setOrderedPillars(impactProjectsBundle.strategic_pillars);
  }, [impactProjectsBundle]);

  useEffect(() => {
    setImgThumbBroken(false);
  }, [sectionDraft.background_image_url]);

  useEffect(() => {
    setPillarImgBroken(false);
  }, [pillarDraft.image_url]);

  const parsedFocal = useMemo(
    () => parseFocalPosition(sectionDraft.background_focal_position),
    [sectionDraft.background_focal_position]
  );

  const parsedPillarFocal = useMemo(
    () => parseFocalPosition(pillarDraft.focal_position),
    [pillarDraft.focal_position]
  );

  const activePillarsCount = useMemo(
    () => orderedPillars.filter((p) => p.is_active).length,
    [orderedPillars]
  );

  const resolvedPreviewHref = useMemo(
    () => resolveImpactProjectsCtaHref(sectionDraft, availablePages),
    [sectionDraft, availablePages]
  );

  const filteredMedia = useMemo(() => {
    const q = mediaSearch.trim().toLowerCase();
    return media.filter((m) => {
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.altText || '').toLowerCase().includes(q) ||
        (m.category || '').toLowerCase().includes(q)
      );
    });
  }, [media, mediaSearch]);

  const compressionSavingsPct = useMemo(() => {
    const orig = Number(sectionDraft.image_size_original) || 0;
    const opt = Number(sectionDraft.image_size_optimized) || 0;
    if (orig > 0 && opt > 0 && opt < orig) {
      return Math.round(((orig - opt) / orig) * 100);
    }
    return null;
  }, [sectionDraft.image_size_original, sectionDraft.image_size_optimized]);

  const showBannerMessage = (type: 'success' | 'error', message: string) => {
    setBanner({ type, message });
  };

  // Upload new background image & optimize Desktop + Mobile WebP
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (
      !allowedTypes.includes(file.type.toLowerCase()) &&
      !['jpg', 'jpeg', 'png', 'webp'].includes(ext)
    ) {
      showBannerMessage(
        'error',
        'Format file tidak didukung. Gunakan gambar JPG, JPEG, PNG, atau WEBP.'
      );
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      showBannerMessage('error', 'Ukuran file melebihi batas maksimal 15 MB.');
      return;
    }

    setIsUploadingImage(true);
    setBanner(null);

    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.readAsDataURL(file);
      });

      const res = await uploadImpactProjectsImage(
        file.name,
        file.type || 'image/jpeg',
        dataBase64,
        sectionDraft.background_image_alt || sectionDraft.title
      );

      if (res.success && res.image) {
        const uploaded = res.image;
        setMobileOptimizedBytes(uploaded.mobile_size_optimized || 0);
        setSectionDraft((prev) => ({
          ...prev,
          background_image_url: uploaded.background_image_url,
          background_mobile_image_url: uploaded.background_mobile_image_url,
          image_original_name: uploaded.image_original_name,
          image_size_original: uploaded.image_size_original,
          image_size_optimized: uploaded.image_size_optimized,
          image_width: uploaded.image_width,
          image_height: uploaded.image_height,
        }));
        showBannerMessage(
          'success',
          `Gambar berhasil dioptimalkan ke WebP (Desktop ${formatFileSize(
            uploaded.image_size_optimized
          )} · Mobile ${formatFileSize(uploaded.mobile_size_optimized)}). Klik "Simpan & Publikasikan" untuk menerapkan ke website.`
        );
      } else {
        showBannerMessage(
          'error',
          res.error || 'Gagal mengunggah dan mengoptimalkan gambar background.'
        );
      }
    } catch (err: any) {
      showBannerMessage('error', err?.message || 'Gagal membaca atau mengunggah gambar.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Select & optimize image from Media Library (supports both Section Default and Per-Pillar Topic)
  const handleSelectFromMedia = async (mediaId: string) => {
    if (mediaModalTarget === 'pillar') {
      setIsUploadingPillarImage(true);
    } else {
      setIsUploadingImage(true);
    }
    setBanner(null);
    const res = await selectImpactProjectsMediaImage(mediaId);
    setIsUploadingImage(false);
    setIsUploadingPillarImage(false);

    if (res.success && res.image) {
      const selected = res.image;
      if (mediaModalTarget === 'pillar') {
        setPillarDraft((prev) => ({
          ...prev,
          image_url: selected.background_image_url,
          mobile_image_url: selected.background_mobile_image_url,
          image_alt: res.altText || prev.image_alt || prev.title,
          image_original_name: selected.image_original_name,
          image_size_original: selected.image_size_original,
          image_size_optimized: selected.image_size_optimized,
          image_width: selected.image_width,
          image_height: selected.image_height,
        }));
        setIsMediaModalOpen(false);
        showBannerMessage(
          'success',
          'Gambar topik Strategic Pillar berhasil dipilih dan dioptimalkan dari Media Library.'
        );
      } else {
        setMobileOptimizedBytes(selected.mobile_size_optimized || 0);
        setSectionDraft((prev) => ({
          ...prev,
          background_image_url: selected.background_image_url,
          background_mobile_image_url: selected.background_mobile_image_url,
          background_image_alt: res.altText || prev.background_image_alt,
          image_original_name: selected.image_original_name,
          image_size_original: selected.image_size_original,
          image_size_optimized: selected.image_size_optimized,
          image_width: selected.image_width,
          image_height: selected.image_height,
        }));
        setIsMediaModalOpen(false);
        showBannerMessage(
          'success',
          'Gambar dari Media Library berhasil dipilih dan dioptimalkan. Periksa Focal Point lalu klik "Simpan & Publikasikan".'
        );
      }
    } else {
      showBannerMessage('error', res.error || 'Gagal memilih gambar dari Media Library.');
    }
  };

  // Upload & optimize dedicated image for a Strategic Pillar topic
  const handlePillarFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (
      !allowedTypes.includes(file.type.toLowerCase()) &&
      !['jpg', 'jpeg', 'png', 'webp'].includes(ext)
    ) {
      showBannerMessage(
        'error',
        'Format file tidak didukung. Gunakan gambar JPG, JPEG, PNG, atau WEBP.'
      );
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      showBannerMessage('error', 'Ukuran file melebihi batas maksimal 15 MB.');
      return;
    }

    setIsUploadingPillarImage(true);
    setBanner(null);

    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.readAsDataURL(file);
      });

      const res = await uploadImpactProjectsImage(
        file.name,
        file.type || 'image/jpeg',
        dataBase64,
        pillarDraft.image_alt || pillarDraft.title || 'Strategic Pillar WIJNA'
      );

      if (res.success && res.image) {
        const uploaded = res.image;
        setPillarDraft((prev) => ({
          ...prev,
          image_url: uploaded.background_image_url,
          mobile_image_url: uploaded.background_mobile_image_url,
          image_alt: prev.image_alt || prev.title || uploaded.image_original_name,
          image_original_name: uploaded.image_original_name,
          image_size_original: uploaded.image_size_original,
          image_size_optimized: uploaded.image_size_optimized,
          image_width: uploaded.image_width,
          image_height: uploaded.image_height,
        }));
        showBannerMessage(
          'success',
          `Gambar topik Strategic Pillar dioptimalkan ke WebP (${formatFileSize(
            uploaded.image_size_optimized
          )}). Klik Simpan pada form Pillar untuk menerapkannya.`
        );
      } else {
        showBannerMessage('error', res.error || 'Gagal mengunggah gambar Strategic Pillar.');
      }
    } catch (err: any) {
      showBannerMessage('error', err?.message || 'Gagal membaca file gambar Strategic Pillar.');
    } finally {
      setIsUploadingPillarImage(false);
    }
  };

  // Click on focal preview canvas to set custom focal point (Section Default)
  const handleFocalCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!focalBoxRef.current) return;
    const rect = focalBoxRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;
    const encoded = encodeCustomFocalPosition(relX, relY);

    setSectionDraft((prev) => ({
      ...prev,
      background_focal_position: encoded,
    }));
  };

  // Click on focal preview canvas to set custom focal point (Strategic Pillar Topic)
  const handlePillarFocalCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pillarFocalBoxRef.current) return;
    const rect = pillarFocalBoxRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;
    const encoded = encodeCustomFocalPosition(relX, relY);

    setPillarDraft((prev) => ({
      ...prev,
      focal_position: encoded,
    }));
  };

  // Strategic Pillars Reorder (Move Up / Move Down)
  const handleMovePillar = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= orderedPillars.length) return;

    const copy = [...orderedPillars];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);

    const renumbered = copy.map((item, idx) => ({
      ...item,
      display_order: idx + 1,
    }));
    setOrderedPillars(renumbered);
  };

  // Open Add New Strategic Pillar form
  const handleOpenCreatePillar = () => {
    const nextNum = String(orderedPillars.length + 1).padStart(2, '0');
    setEditingPillarId(null);
    setPillarDraft({
      display_number: nextNum,
      title: '',
      description: '',
      image_url: sectionDraft.background_image_url || '/branding/pillars/pillar-local-action.webp',
      mobile_image_url:
        sectionDraft.background_mobile_image_url ||
        sectionDraft.background_image_url ||
        '/branding/pillars/pillar-local-action-mobile.webp',
      image_alt: '',
      focal_position: sectionDraft.background_focal_position || 'center-right',
      image_original_name: sectionDraft.image_original_name || 'pillar-background.webp',
      image_size_original: sectionDraft.image_size_original || 0,
      image_size_optimized: sectionDraft.image_size_optimized || 0,
      image_width: sectionDraft.image_width || 1376,
      image_height: sectionDraft.image_height || 768,
      is_active: true,
    });
    setIsPillarFormOpen(true);
  };

  // Open Edit Strategic Pillar form
  const handleOpenEditPillar = (pillar: StrategicPillarRecord) => {
    setEditingPillarId(pillar.id);
    setPillarDraft({
      display_number: pillar.display_number,
      title: pillar.title,
      description: pillar.description,
      image_url: pillar.image_url || sectionDraft.background_image_url,
      mobile_image_url:
        pillar.mobile_image_url || pillar.image_url || sectionDraft.background_mobile_image_url,
      image_alt: pillar.image_alt || pillar.title,
      focal_position: pillar.focal_position || 'center-right',
      image_original_name: pillar.image_original_name || 'pillar-background.webp',
      image_size_original: pillar.image_size_original || 0,
      image_size_optimized: pillar.image_size_optimized || 0,
      image_width: pillar.image_width || 1376,
      image_height: pillar.image_height || 768,
      is_active: pillar.is_active,
    });
    setIsPillarFormOpen(true);
  };

  // Save (Create or Update) Strategic Pillar
  const handleSavePillarForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNum = pillarDraft.display_number.trim();
    const cleanTitle = pillarDraft.title.trim();
    const cleanDesc = pillarDraft.description.trim();
    const cleanImg = pillarDraft.image_url.trim();
    const cleanAlt = (pillarDraft.image_alt || cleanTitle).trim();

    if (!cleanNum) {
      showBannerMessage('error', 'Display Number Strategic Pillar wajib diisi (contoh: 01).');
      return;
    }
    if (!cleanTitle) {
      showBannerMessage('error', 'Judul Strategic Pillar wajib diisi.');
      return;
    }
    if (!cleanDesc) {
      showBannerMessage('error', 'Deskripsi singkat Strategic Pillar wajib diisi.');
      return;
    }
    if (!cleanImg) {
      showBannerMessage('error', 'Gambar background topik Strategic Pillar wajib dipilih.');
      return;
    }
    if (!cleanAlt) {
      showBannerMessage('error', 'Alt Text gambar Strategic Pillar wajib diisi.');
      return;
    }

    setIsSavingPillar(true);
    setBanner(null);

    const payload: Partial<StrategicPillarRecord> = {
      display_number: cleanNum,
      title: cleanTitle,
      description: cleanDesc,
      image_url: cleanImg,
      mobile_image_url: pillarDraft.mobile_image_url || cleanImg,
      image_alt: cleanAlt,
      focal_position: pillarDraft.focal_position || 'center-right',
      image_original_name: pillarDraft.image_original_name || 'pillar-background.webp',
      image_size_original: pillarDraft.image_size_original || 0,
      image_size_optimized: pillarDraft.image_size_optimized || 0,
      image_width: pillarDraft.image_width || 1376,
      image_height: pillarDraft.image_height || 768,
      is_active: pillarDraft.is_active,
    };

    if (editingPillarId) {
      const existingOrder =
        orderedPillars.find((p) => p.id === editingPillarId)?.display_order ||
        orderedPillars.length;
      const res = await updateStrategicPillarRecord(editingPillarId, {
        ...payload,
        display_order: existingOrder,
      });
      setIsSavingPillar(false);

      if (res.success) {
        setIsPillarFormOpen(false);
        setEditingPillarId(null);
        showBannerMessage(
          'success',
          `Strategic Pillar "${cleanNum} — ${cleanTitle}" beserta gambar topiknya berhasil diperbarui.`
        );
      } else {
        showBannerMessage('error', res.error || 'Gagal memperbarui Strategic Pillar.');
      }
    } else {
      const res = await createStrategicPillarRecord({
        ...payload,
        display_order: orderedPillars.length + 1,
      });
      setIsSavingPillar(false);

      if (res.success) {
        setIsPillarFormOpen(false);
        showBannerMessage(
          'success',
          `Strategic Pillar baru "${cleanNum} — ${cleanTitle}" beserta gambar topiknya berhasil ditambahkan.`
        );
      } else {
        showBannerMessage('error', res.error || 'Gagal menambahkan Strategic Pillar.');
      }
    }
  };

  // Quick toggle Strategic Pillar Active / Inactive
  const handleTogglePillarActive = async (pillar: StrategicPillarRecord) => {
    setBanner(null);
    const res = await updateStrategicPillarRecord(pillar.id, {
      is_active: !pillar.is_active,
    });
    if (res.success) {
      showBannerMessage(
        'success',
        `Strategic Pillar "${pillar.title}" kini berstatus ${
          !pillar.is_active ? 'Active (Ditampilkan)' : 'Inactive (Disembunyikan)'
        }.`
      );
    } else {
      showBannerMessage('error', res.error || 'Gagal mengubah status Strategic Pillar.');
    }
  };

  // Confirm Delete Strategic Pillar
  const handleConfirmDeletePillar = async (id: string) => {
    setBanner(null);
    const res = await deleteStrategicPillarRecord(id);
    setPendingDeletePillarId(null);
    if (res.success) {
      showBannerMessage('success', 'Strategic Pillar berhasil dihapus.');
    } else {
      showBannerMessage('error', res.error || 'Gagal menghapus Strategic Pillar.');
    }
  };

  // Publish Section Content + Focal Point + CTA + Strategic Pillars Order
  const handlePublishSection = async () => {
    const cleanLabel = sectionDraft.section_label.trim();
    const cleanTitle = sectionDraft.title.trim();
    const cleanDesc = sectionDraft.description.trim();
    const cleanAlt = sectionDraft.background_image_alt.trim();
    const cleanCta = sectionDraft.cta_text.trim();

    if (!cleanLabel) {
      showBannerMessage('error', 'Section Label wajib diisi.');
      return;
    }
    if (!cleanTitle) {
      showBannerMessage('error', 'Main Title wajib diisi.');
      return;
    }
    if (!cleanDesc) {
      showBannerMessage('error', 'Description wajib diisi.');
      return;
    }
    if (!cleanAlt) {
      showBannerMessage('error', 'Alt Text gambar background wajib diisi untuk aksesibilitas.');
      return;
    }
    if (!cleanCta) {
      showBannerMessage('error', 'Teks tombol Call to Action (CTA) wajib diisi.');
      return;
    }
    if (
      sectionDraft.cta_destination_type === 'custom_url' &&
      !String(sectionDraft.cta_url || '').trim()
    ) {
      showBannerMessage('error', 'Custom URL wajib diisi ketika tujuan tombol adalah Custom URL.');
      return;
    }

    setIsPublishing(true);
    setBanner(null);

    const res = await saveImpactProjectsSection({
      section: {
        ...sectionDraft,
        section_label: cleanLabel,
        title: cleanTitle,
        description: cleanDesc,
        background_image_alt: cleanAlt,
        cta_text: cleanCta,
      },
      orderedPillarIds: orderedPillars.map((p) => p.id),
    });

    setIsPublishing(false);

    if (res.success) {
      showBannerMessage(
        'success',
        'Perubahan Impact & Ongoing Projects berhasil disimpan dan langsung dipublikasikan ke website utama.'
      );
    } else {
      showBannerMessage('error', res.error || 'Gagal menyimpan pengaturan section.');
    }
  };

  if (isImpactProjectsLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="h-20 rounded-xl border border-stone-200 bg-stone-50 animate-pulse" />
        <div className="h-96 rounded-xl border border-stone-200 bg-stone-50 animate-pulse" />
      </div>
    );
  }

  return (
    <div id="impact-projects-manager" className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* Header & Primary Publish Action */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
            <span className="font-bold text-[#165B68]">HOMEPAGE ACTION SECTION</span>
            <span aria-hidden="true">·</span>
            <span>Content Editable, Design Locked</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {activePillarsCount} dari {orderedPillars.length} Strategic Pillars Aktif
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#221F1F]">
            Impact &amp; Ongoing Projects Management
          </h1>
          <p className="text-sm text-stone-600 max-w-3xl">
            Kelola konten panel utama &ldquo;Our Work in Action&rdquo;, optimasi gambar latar belakang
            WebP (Desktop &amp; Mobile), titik fokus gambar, tujuan tombol proyek, serta urutan
            Strategic Pillars tanpa mengubah identitas desain WIJNA.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            id="btn-publish-impact-projects"
            onClick={handlePublishSection}
            disabled={isPublishing}
            className="px-5 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124853] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{isPublishing ? 'Menyimpan...' : 'Simpan & Publikasikan'}</span>
          </button>
        </div>
      </div>

      {/* Guided Workflow Strip */}
      <div className="p-4 rounded-xl border border-stone-200 bg-stone-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone-600 font-medium">
          <span className="font-bold text-[#221F1F]">Alur Pengelolaan:</span>
          <span>1. Edit Konten</span>
          <span aria-hidden="true">→</span>
          <span>2. Upload &amp; Auto Optimize WebP</span>
          <span aria-hidden="true">→</span>
          <span>3. Set Focal Point</span>
          <span aria-hidden="true">→</span>
          <span>4. Konfigurasi CTA Proyek</span>
          <span aria-hidden="true">→</span>
          <span>5. Kelola Strategic Pillars</span>
          <span aria-hidden="true">→</span>
          <span>6. Preview &amp; Publish</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-stone-600 shrink-0 whitespace-nowrap">
          <Lock className="w-3.5 h-3.5 text-[#165B68] shrink-0" />
          <span>Layout, Warna &amp; Pola Kawung Dikunci</span>
        </div>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          role="status"
          className={`p-4 rounded-xl border flex items-start justify-between gap-3 text-sm ${
            banner.type === 'success'
              ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
              : 'bg-red-50/70 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {banner.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
            )}
            <span>{banner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-stone-500 hover:text-[#221F1F] cursor-pointer"
            aria-label="Tutup pesan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* STEP 1: PENGATURAN KONTEN UTAMA & STATUS SECTION                      */}
      {/* ===================================================================== */}
      <section className="border border-stone-200 rounded-xl bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-200">
          <div>
            <h2 className="text-lg font-extrabold text-[#221F1F]">
              1. Pengaturan Konten Utama Panel
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Teks yang ditampilkan di dalam panel informasi utama di atas gambar latar belakang.
            </p>
          </div>

          {/* Section Active / Inactive Toggle */}
          <button
            type="button"
            id="toggle-impact-section-active"
            onClick={() =>
              setSectionDraft((prev) => ({ ...prev, is_active: !prev.is_active }))
            }
            className={`px-3.5 py-2 rounded-lg border text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              sectionDraft.is_active
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-stone-300 bg-stone-100 text-stone-700'
            }`}
          >
            {sectionDraft.is_active ? (
              <>
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span>Status Section: Aktif di Homepage</span>
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5 shrink-0" />
                <span>Status Section: Nonaktif (Disembunyikan)</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Section Label */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="impact-section-label" className="font-bold text-[#221F1F]">
                Section Label (Eyebrow)
              </label>
              <span className="text-stone-500 tabular-nums">
                {sectionDraft.section_label.length}/80
              </span>
            </div>
            <input
              id="impact-section-label"
              type="text"
              maxLength={80}
              value={sectionDraft.section_label}
              onChange={(e) =>
                setSectionDraft((prev) => ({ ...prev, section_label: e.target.value }))
              }
              placeholder="OUR WORK IN ACTION"
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
            />
            <p className="text-[11px] text-stone-500">
              Ditampilkan dengan warna aksen emas WIJNA di bagian atas panel.
            </p>
          </div>

          {/* Main Title */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="impact-section-title" className="font-bold text-[#221F1F]">
                Main Title (Judul Utama)
              </label>
              <span className="text-stone-500 tabular-nums">
                {sectionDraft.title.length}/180
              </span>
            </div>
            <input
              id="impact-section-title"
              type="text"
              maxLength={180}
              value={sectionDraft.title}
              onChange={(e) =>
                setSectionDraft((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="See the work. Explore the results."
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
            />
            <p className="text-[11px] text-stone-500">
              Judul ajakan utama untuk mengeksplorasi dampak dan proyek lapangan.
            </p>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="impact-section-description" className="font-bold text-[#221F1F]">
              Description (Deskripsi Singkat)
            </label>
            <span className="text-stone-500 tabular-nums">
              {sectionDraft.description.length}/600
            </span>
          </div>
          <textarea
            id="impact-section-description"
            rows={3}
            maxLength={600}
            value={sectionDraft.description}
            onChange={(e) =>
              setSectionDraft((prev) => ({ ...prev, description: e.target.value }))
            }
            placeholder="WIJNA works alongside communities and partners to strengthen locally led initiatives, project quality, learning, and long-term impact."
            className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] leading-relaxed focus:outline-none focus:border-[#165B68]"
          />
        </div>
      </section>

      {/* ===================================================================== */}
      {/* STEP 2: BACKGROUND IMAGE MANAGEMENT, AUTO WEBP & FOCAL POINT          */}
      {/* ===================================================================== */}
      <section className="border border-stone-200 rounded-xl bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-200">
          <div>
            <h2 className="text-lg font-extrabold text-[#221F1F]">
              2. Default / Fallback Section Background Image &amp; Focal Point
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Gambar latar default section (digunakan apabila tidak ada Strategic Pillar aktif atau sebagai gambar awal). Untuk mengatur gambar berbeda pada tiap topik Strategic Pillar, kelola pada <strong>Bagian 4</strong> di bawah.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingImage}
              className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124853] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>{isUploadingImage ? 'Mengoptimalkan...' : 'Unggah Gambar Default'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMediaModalTarget('section');
                setIsMediaModalOpen(true);
              }}
              disabled={isUploadingImage}
              className="px-4 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-[#221F1F] text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5 shrink-0" />
              <span>Pilih dari Media Library</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Focal Point Canvas (7 cols) */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#221F1F] inline-flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5 text-[#165B68]" />
                <span>Klik pada Gambar untuk Menentukan Focal Point</span>
              </span>
              <span className="text-stone-600 font-mono tabular-nums">
                {parsedFocal.label} ({parsedFocal.x}%, {parsedFocal.y}%)
              </span>
            </div>

            <div
              ref={focalBoxRef}
              onClick={handleFocalCanvasClick}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSectionDraft((prev) => ({ ...prev, background_focal_position: 'center' }));
                }
              }}
              aria-label="Kanvas pengaturan titik fokus gambar background"
              className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-stone-300 bg-gradient-to-br from-[#165B68] to-[#1B313B] cursor-crosshair select-none"
            >
              {!imgThumbBroken && (
                <img
                  src={sectionDraft.background_image_url}
                  alt={sectionDraft.background_image_alt || sectionDraft.title}
                  onError={() => setImgThumbBroken(true)}
                  className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                    sectionDraft.background_focal_position
                  )}`}
                  referrerPolicy="no-referrer"
                 loading="lazy" decoding="async" />
              )}

              {/* Subtle guide showing where left information panel sits on desktop */}
              <div
                className="absolute inset-y-4 left-4 w-[42%] rounded-lg border border-dashed border-white/50 bg-[#1B313B]/45 pointer-events-none flex items-end p-2.5"
                aria-hidden="true"
              >
                <span className="text-[10px] font-bold text-white/90 tracking-wide">
                  Area Panel Informasi Kiri (Desktop)
                </span>
              </div>

              {/* Focal Point Crosshair Pin (CSS classes, zero inline style) */}
              <div
                className={`${getHeroFocalPinClasses(
                  sectionDraft.background_focal_position
                )} w-7 h-7 rounded-full border-2 border-white bg-[#F8B416] shadow-md flex items-center justify-center`}
                aria-hidden="true"
              >
                <span className="w-2 h-2 rounded-full bg-[#221F1F]" />
              </div>
            </div>

            <p className="text-[11px] text-stone-500">
              Tips: Karena panel teks berada di sisi kiri layar pada tampilan desktop, letakkan titik
              fokus subjek utama di area <strong>Center Right</strong> atau klik langsung pada wajah/aktivitas
              komunitas di sisi kanan gambar agar tidak tertutup panel.
            </p>
          </div>

          {/* Preset Selector, Alt Text & Optimization Metrics (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* 9 Focal Point Presets */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-[#221F1F]">
                Preset Posisi Focal Point
              </span>
              <div className="grid grid-cols-3 gap-2">
                {HERO_FOCAL_PRESETS.map((preset) => {
                  const isSelected = parsedFocal.preset === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() =>
                        setSectionDraft((prev) => ({
                          ...prev,
                          background_focal_position: preset.value,
                        }))
                      }
                      className={`px-2.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
                        isSelected
                          ? 'border-[#165B68] bg-[#165B68] text-white'
                          : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              {parsedFocal.preset === 'custom' && (
                <p className="text-xs text-[#165B68] font-semibold tabular-nums">
                  Custom Position aktif: X {parsedFocal.x}% · Y {parsedFocal.y}%
                </p>
              )}
            </div>

            {/* Required Image Alt Text */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="impact-bg-alt" className="font-bold text-[#221F1F]">
                  Alt Text Gambar Background (Wajib)
                </label>
                <span className="text-stone-500 tabular-nums">
                  {sectionDraft.background_image_alt.length}/240
                </span>
              </div>
              <input
                id="impact-bg-alt"
                type="text"
                maxLength={240}
                value={sectionDraft.background_image_alt}
                onChange={(e) =>
                  setSectionDraft((prev) => ({
                    ...prev,
                    background_image_alt: e.target.value,
                  }))
                }
                placeholder="Deskripsikan aktivitas komunitas pada foto untuk pembaca layar..."
                className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-xs text-[#221F1F] focus:outline-none focus:border-[#165B68]"
              />
            </div>

            {/* Optimization & File Size Summary (Tabular Numerals, Flat Divider List) */}
            <div className="pt-4 border-t border-stone-200 space-y-2 text-xs">
              <div className="font-bold text-[#221F1F]">Informasi Optimasi Gambar</div>
              <dl className="divide-y divide-stone-100 text-stone-600 tabular-nums">
                <div className="py-1.5 flex items-center justify-between gap-2">
                  <dt>Nama File Sumber</dt>
                  <dd className="font-medium text-[#221F1F] truncate max-w-[200px]">
                    {sectionDraft.image_original_name || 'impact-background.webp'}
                  </dd>
                </div>
                <div className="py-1.5 flex items-center justify-between gap-2">
                  <dt>Ukuran File Asli</dt>
                  <dd className="font-mono text-[#221F1F]">
                    {formatFileSize(sectionDraft.image_size_original)}
                  </dd>
                </div>
                <div className="py-1.5 flex items-center justify-between gap-2">
                  <dt>Hasil WebP Desktop</dt>
                  <dd className="font-mono font-semibold text-emerald-700">
                    {formatFileSize(sectionDraft.image_size_optimized)}
                    {compressionSavingsPct !== null ? ` (-${compressionSavingsPct}%)` : ''}
                  </dd>
                </div>
                {mobileOptimizedBytes > 0 && (
                  <div className="py-1.5 flex items-center justify-between gap-2">
                    <dt>Hasil WebP Mobile</dt>
                    <dd className="font-mono font-semibold text-emerald-700">
                      {formatFileSize(mobileOptimizedBytes)}
                    </dd>
                  </div>
                )}
                <div className="py-1.5 flex items-center justify-between gap-2">
                  <dt>Resolusi Aktif</dt>
                  <dd className="font-mono text-[#221F1F]">
                    {sectionDraft.image_width || 1920} × {sectionDraft.image_height || 1200} px
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* STEP 3: CALL TO ACTION (CTA) & INTEGRASI DATA PROJECTS                */}
      {/* ===================================================================== */}
      <section className="border border-stone-200 rounded-xl bg-white p-6 sm:p-8 space-y-6">
        <div className="pb-5 border-b border-stone-200">
          <h2 className="text-lg font-extrabold text-[#221F1F]">
            3. Konfigurasi Tombol Call to Action &amp; Integrasi Projects
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Hubungkan tombol Marigold langsung ke daftar proyek aktif, kategori proyek, proyek
            spesifik, halaman Impact, atau tautan khusus.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* CTA Button Text */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="impact-cta-text" className="font-bold text-[#221F1F]">
                Button Text (Teks Tombol CTA)
              </label>
              <span className="text-stone-500 tabular-nums">
                {sectionDraft.cta_text.length}/100
              </span>
            </div>
            <input
              id="impact-cta-text"
              type="text"
              maxLength={100}
              value={sectionDraft.cta_text}
              onChange={(e) =>
                setSectionDraft((prev) => ({ ...prev, cta_text: e.target.value }))
              }
              placeholder="EXPLORE IMPACT & ONGOING PROJECTS"
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
            />
          </div>

          {/* Open Target (_self vs _blank) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#221F1F]">
              Cara Membuka Tujuan Tombol
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-stone-100 border border-stone-200">
              {(
                [
                  { value: '_self', label: 'Tab Sama (Same Tab)' },
                  { value: '_blank', label: 'Tab Baru (New Tab)' },
                ] as Array<{ value: ImpactProjectsCtaTarget; label: string }>
              ).map((opt) => {
                const active = sectionDraft.cta_target === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() =>
                      setSectionDraft((prev) => ({ ...prev, cta_target: opt.value }))
                    }
                    className={`px-3 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-[#221F1F] shadow-xs'
                        : 'text-stone-600 hover:text-[#221F1F]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Destination Type Selector */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-1.5">
            <label htmlFor="impact-cta-dest-type" className="block text-xs font-bold text-[#221F1F]">
              Tipe Tujuan Tombol (Button Destination)
            </label>
            <select
              id="impact-cta-dest-type"
              value={sectionDraft.cta_destination_type}
              onChange={(e) => {
                const nextType = e.target.value as ImpactProjectsCtaDestinationType;
                setSectionDraft((prev) => ({
                  ...prev,
                  cta_destination_type: nextType,
                  cta_project_category:
                    nextType === 'project_category'
                      ? prev.cta_project_category ||
                        impactProjectsBundle.project_categories[0] ||
                        'Ongoing'
                      : prev.cta_project_category,
                  cta_project_id:
                    nextType === 'project_detail'
                      ? prev.cta_project_id ||
                        impactProjectsBundle.projects_catalog[0]?.id ||
                        'proj-pela-peace'
                      : prev.cta_project_id,
                  cta_page_id:
                    nextType === 'internal_page'
                      ? prev.cta_page_id || availablePages[0]?.id || 'our-work'
                      : prev.cta_page_id,
                }));
              }}
              className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
            >
              {CTA_DESTINATION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-stone-500">
              {
                CTA_DESTINATION_OPTIONS.find(
                  (o) => o.value === sectionDraft.cta_destination_type
                )?.helper
              }
            </p>
          </div>

          {/* Conditional Target Picker based on Destination Type */}
          <div className="space-y-1.5">
            {sectionDraft.cta_destination_type === 'project_category' && (
              <>
                <label
                  htmlFor="impact-cta-project-category"
                  className="block text-xs font-bold text-[#221F1F]"
                >
                  Pilih Kategori Proyek WIJNA
                </label>
                <select
                  id="impact-cta-project-category"
                  value={
                    sectionDraft.cta_project_category ||
                    impactProjectsBundle.project_categories[0] ||
                    'Ongoing'
                  }
                  onChange={(e) =>
                    setSectionDraft((prev) => ({
                      ...prev,
                      cta_project_category: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                >
                  {impactProjectsBundle.project_categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </>
            )}

            {sectionDraft.cta_destination_type === 'project_detail' && (
              <>
                <label
                  htmlFor="impact-cta-project-id"
                  className="block text-xs font-bold text-[#221F1F]"
                >
                  Pilih Proyek Spesifik dari Katalog Proyek
                </label>
                <select
                  id="impact-cta-project-id"
                  value={
                    sectionDraft.cta_project_id ||
                    impactProjectsBundle.projects_catalog[0]?.id ||
                    ''
                  }
                  onChange={(e) =>
                    setSectionDraft((prev) => ({
                      ...prev,
                      cta_project_id: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                >
                  {impactProjectsBundle.projects_catalog.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.code} · {proj.title} ({proj.location})
                    </option>
                  ))}
                </select>
              </>
            )}

            {sectionDraft.cta_destination_type === 'internal_page' && (
              <>
                <label
                  htmlFor="impact-cta-page-id"
                  className="block text-xs font-bold text-[#221F1F]"
                >
                  Pilih Halaman Internal Website
                </label>
                <select
                  id="impact-cta-page-id"
                  value={sectionDraft.cta_page_id || availablePages[0]?.id || 'our-work'}
                  onChange={(e) =>
                    setSectionDraft((prev) => ({
                      ...prev,
                      cta_page_id: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                >
                  {availablePages.map((pg) => (
                    <option key={pg.id} value={pg.id}>
                      {pg.title} ({pg.path})
                    </option>
                  ))}
                </select>
              </>
            )}

            {sectionDraft.cta_destination_type === 'custom_url' && (
              <>
                <label
                  htmlFor="impact-cta-custom-url"
                  className="block text-xs font-bold text-[#221F1F]"
                >
                  Masukkan Custom / External URL
                </label>
                <input
                  id="impact-cta-custom-url"
                  type="text"
                  maxLength={500}
                  value={sectionDraft.cta_url || ''}
                  onChange={(e) =>
                    setSectionDraft((prev) => ({
                      ...prev,
                      cta_url: e.target.value,
                    }))
                  }
                  placeholder="https://contoh-mitra.org/laporan atau #/our-stories"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] font-mono focus:outline-none focus:border-[#165B68]"
                />
              </>
            )}

            {(sectionDraft.cta_destination_type === 'projects_all' ||
              sectionDraft.cta_destination_type === 'impact_page') && (
              <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50 space-y-1">
                <div className="text-xs font-bold text-[#221F1F] flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-[#165B68]" />
                  <span>Tujuan Otomatis Terhubung</span>
                </div>
                <p className="text-xs text-stone-600">
                  {sectionDraft.cta_destination_type === 'projects_all'
                    ? `Menampilkan seluruh ${impactProjectsBundle.projects_catalog.length} inisiatif lapangan pada halaman Our Work.`
                    : 'Membuka panel ringkasan Impact & Capaian Organisasi WIJNA.'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Resolved Destination URL Bar */}
        <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
          <div className="flex items-center gap-2">
            <span>Target URL Aktif:</span>
            <code className="font-mono text-[#165B68] font-semibold">{resolvedPreviewHref}</code>
            <span aria-hidden="true">·</span>
            <span>
              Dibuka di {sectionDraft.cta_target === '_blank' ? 'Tab Baru (_blank)' : 'Tab Sama (_self)'}
            </span>
          </div>

          <a
            href={resolvedPreviewHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#165B68] hover:underline font-bold inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>Uji Buka Tujuan</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* STEP 4: STRATEGIC PILLARS & CAROUSEL MANAGEMENT                       */}
      {/* ===================================================================== */}
      <section className="border border-stone-200 rounded-xl bg-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-200">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-[#221F1F]">
              4. Pengelolaan Strategic Pillars &amp; Gambar Latar per Topik
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 tabular-nums">
              <span>Total: {orderedPillars.length} Pillar</span>
              <span aria-hidden="true">·</span>
              <span>Ditampilkan Publik: {activePillarsCount} Pillar Aktif</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#165B68]">
                {activePillarsCount > 1
                  ? 'Gambar Background Berganti Otomatis Mengikuti Topik Pillar'
                  : activePillarsCount === 1
                    ? 'Menampilkan Gambar Topik 1 Pillar Aktif'
                    : '0 Pillar Aktif (Menggunakan Gambar Default Section)'}
              </span>
            </div>
          </div>

          <button
            type="button"
            id="btn-add-strategic-pillar"
            onClick={handleOpenCreatePillar}
            className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124853] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Tambah Strategic Pillar &amp; Gambar</span>
          </button>
        </div>

        {/* Inline Add / Edit Strategic Pillar Form (with Per-Topic WebP Image & Focal Point) */}
        {isPillarFormOpen && (
          <form
            onSubmit={handleSavePillarForm}
            className="p-5 rounded-xl border border-stone-300 bg-stone-50 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#221F1F]">
                {editingPillarId
                  ? 'Edit Strategic Pillar & Gambar Topik'
                  : 'Tambah Strategic Pillar Baru & Gambar Topik'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsPillarFormOpen(false);
                  setEditingPillarId(null);
                }}
                className="text-xs font-bold text-stone-500 hover:text-[#221F1F] cursor-pointer"
              >
                Tutup Form
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-3 space-y-1">
                <label htmlFor="pillar-display-num" className="block text-xs font-bold text-[#221F1F]">
                  Display Number
                </label>
                <input
                  id="pillar-display-num"
                  type="text"
                  maxLength={12}
                  value={pillarDraft.display_number}
                  onChange={(e) =>
                    setPillarDraft((prev) => ({ ...prev, display_number: e.target.value }))
                  }
                  placeholder="01"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm font-mono tabular-nums text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                />
              </div>

              <div className="sm:col-span-6 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="pillar-title" className="font-bold text-[#221F1F]">
                    Pillar Title (Topik)
                  </label>
                  <span className="text-stone-500 tabular-nums">
                    {pillarDraft.title.length}/120
                  </span>
                </div>
                <input
                  id="pillar-title"
                  type="text"
                  maxLength={120}
                  value={pillarDraft.title}
                  onChange={(e) =>
                    setPillarDraft((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="LOCAL ACTION"
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                />
              </div>

              <div className="sm:col-span-3 space-y-1">
                <span className="block text-xs font-bold text-[#221F1F]">Status Tampil</span>
                <button
                  type="button"
                  onClick={() =>
                    setPillarDraft((prev) => ({ ...prev, is_active: !prev.is_active }))
                  }
                  className={`w-full px-3 py-2 rounded-lg border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    pillarDraft.is_active
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-stone-300 bg-white text-stone-600'
                  }`}
                >
                  {pillarDraft.is_active ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Active</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Inactive</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="pillar-desc" className="font-bold text-[#221F1F]">
                  Short Description
                </label>
                <span className="text-stone-500 tabular-nums">
                  {pillarDraft.description.length}/320
                </span>
              </div>
              <textarea
                id="pillar-desc"
                rows={2}
                maxLength={320}
                value={pillarDraft.description}
                onChange={(e) =>
                  setPillarDraft((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Supporting locally led initiatives and community priorities."
                className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
              />
            </div>

            {/* Per-Topic Background Image Upload, Media Picker & Focal Point */}
            <div className="pt-4 border-t border-stone-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-extrabold text-[#221F1F] uppercase tracking-wide">
                    Background Image Khusus Topik Strategic Pillar Ini
                  </h4>
                  <p className="text-[11px] text-stone-500">
                    Ditampilkan penuh di latar belakang section saat topik ini sedang aktif pada carousel.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <input
                    ref={pillarFileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={handlePillarFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => pillarFileInputRef.current?.click()}
                    disabled={isUploadingPillarImage}
                    className="px-3.5 py-2 rounded-lg bg-[#165B68] hover:bg-[#124853] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isUploadingPillarImage ? 'Mengoptimalkan...' : 'Unggah Gambar Topik'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMediaModalTarget('pillar');
                      setIsMediaModalOpen(true);
                    }}
                    disabled={isUploadingPillarImage}
                    className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-[#221F1F] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                    <span>Pilih dari Media Library</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Pillar Focal Canvas */}
                <div className="lg:col-span-6 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#221F1F] inline-flex items-center gap-1.5">
                      <Crosshair className="w-3.5 h-3.5 text-[#165B68]" />
                      <span>Klik Gambar untuk Focal Point Topik</span>
                    </span>
                    <span className="text-stone-600 font-mono tabular-nums">
                      {parsedPillarFocal.label} ({parsedPillarFocal.x}%, {parsedPillarFocal.y}%)
                    </span>
                  </div>

                  <div
                    ref={pillarFocalBoxRef}
                    onClick={handlePillarFocalCanvasClick}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setPillarDraft((prev) => ({ ...prev, focal_position: 'center-right' }));
                      }
                    }}
                    aria-label="Kanvas pengaturan titik fokus gambar Strategic Pillar"
                    className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-stone-300 bg-gradient-to-br from-[#165B68] to-[#1B313B] cursor-crosshair select-none"
                  >
                    {!pillarImgBroken && pillarDraft.image_url && (
                      <img
                        src={pillarDraft.image_url}
                        alt={pillarDraft.image_alt || pillarDraft.title || 'Preview topik pillar'}
                        onError={() => setPillarImgBroken(true)}
                        className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                          pillarDraft.focal_position
                        )}`}
                        referrerPolicy="no-referrer"
                       loading="lazy" decoding="async" />
                    )}

                    <div
                      className="absolute inset-y-3 left-3 w-[42%] rounded-lg border border-dashed border-white/50 bg-[#1B313B]/45 pointer-events-none flex items-end p-2"
                      aria-hidden="true"
                    >
                      <span className="text-[10px] font-bold text-white/90">
                        Panel Kiri (Desktop)
                      </span>
                    </div>

                    <div
                      className={`${getHeroFocalPinClasses(
                        pillarDraft.focal_position
                      )} w-6 h-6 rounded-full border-2 border-white bg-[#F8B416] shadow-md flex items-center justify-center`}
                      aria-hidden="true"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#221F1F]" />
                    </div>
                  </div>
                </div>

                {/* Pillar Presets & Alt Text */}
                <div className="lg:col-span-6 space-y-3.5">
                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-[#221F1F]">
                      Preset Focal Point Topik
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {HERO_FOCAL_PRESETS.map((preset) => {
                        const isSelected = parsedPillarFocal.preset === preset.value;
                        return (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() =>
                              setPillarDraft((prev) => ({
                                ...prev,
                                focal_position: preset.value,
                              }))
                            }
                            className={`px-2 py-1.5 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap truncate ${
                              isSelected
                                ? 'border-[#165B68] bg-[#165B68] text-white'
                                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <label htmlFor="pillar-image-alt" className="font-bold text-[#221F1F]">
                        Alt Text Gambar Topik (Wajib)
                      </label>
                      <span className="text-stone-500 tabular-nums">
                        {pillarDraft.image_alt.length}/240
                      </span>
                    </div>
                    <input
                      id="pillar-image-alt"
                      type="text"
                      maxLength={240}
                      value={pillarDraft.image_alt}
                      onChange={(e) =>
                        setPillarDraft((prev) => ({ ...prev, image_alt: e.target.value }))
                      }
                      placeholder="Deskripsi aktivitas dokumentasi sesuai topik pillar..."
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                    />
                  </div>

                  <div className="text-[11px] text-stone-600 tabular-nums flex flex-wrap items-center gap-2">
                    <span>File: {pillarDraft.image_original_name || 'pillar-background.webp'}</span>
                    {pillarDraft.image_size_optimized > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono font-semibold text-emerald-700">
                          WebP {formatFileSize(pillarDraft.image_size_optimized)}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200">
              <button
                type="button"
                onClick={() => {
                  setIsPillarFormOpen(false);
                  setEditingPillarId(null);
                }}
                className="px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-stone-700 cursor-pointer whitespace-nowrap"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSavingPillar}
                className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124853] disabled:opacity-60 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                {isSavingPillar
                  ? 'Menyimpan...'
                  : editingPillarId
                    ? 'Simpan Perubahan Pillar & Gambar'
                    : 'Simpan Strategic Pillar & Gambar'}
              </button>
            </div>
          </form>
        )}

        {/* Strategic Pillars High-Density List with Per-Topic Thumbnails */}
        {orderedPillars.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-stone-300 text-center space-y-3">
            <p className="text-sm text-stone-600">
              Belum ada Strategic Pillar. Area carousel di bagian bawah panel akan disembunyikan
              sampai minimal 1 Strategic Pillar aktif ditambahkan.
            </p>
            <button
              type="button"
              onClick={handleOpenCreatePillar}
              className="px-4 py-2 rounded-lg bg-[#165B68] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Strategic Pillar Pertama</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-stone-200 border border-stone-200 rounded-xl overflow-hidden">
            {orderedPillars.map((pillar, idx) => {
              const isConfirmingDelete = pendingDeletePillarId === pillar.id;
              const rowFocal = parseFocalPosition(pillar.focal_position);
              return (
                <div
                  key={pillar.id}
                  className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    pillar.is_active ? 'bg-white hover:bg-stone-50/70' : 'bg-stone-50/80'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    {/* Order Controls */}
                    <div className="flex flex-col items-center gap-1 pt-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMovePillar(idx, 'up')}
                        disabled={idx === 0}
                        aria-label={`Pindahkan ${pillar.title} ke atas`}
                        className="p-1 rounded border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-35 text-stone-600 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMovePillar(idx, 'down')}
                        disabled={idx === orderedPillars.length - 1}
                        aria-label={`Pindahkan ${pillar.title} ke bawah`}
                        className="p-1 rounded border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-35 text-stone-600 cursor-pointer"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Per-Topic Thumbnail */}
                    <div className="w-24 sm:w-28 aspect-[16/10] rounded-lg overflow-hidden border border-stone-200 bg-gradient-to-br from-[#165B68] to-[#1B313B] shrink-0">
                      {pillar.image_url && (
                        <img
                          src={pillar.image_url}
                          alt={pillar.image_alt || pillar.title}
                          className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                            pillar.focal_position
                          )}`}
                          referrerPolicy="no-referrer"
                         loading="lazy" decoding="async" />
                      )}
                    </div>

                    {/* Pillar Content */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-extrabold text-[#165B68] tabular-nums">
                          #{idx + 1} · {pillar.display_number}
                        </span>
                        <span aria-hidden="true" className="text-stone-300">
                          ·
                        </span>
                        <span className="font-extrabold text-[#221F1F] uppercase tracking-wide">
                          {pillar.title}
                        </span>
                        <span aria-hidden="true" className="text-stone-300">
                          ·
                        </span>
                        <span
                          className={`font-semibold ${
                            pillar.is_active ? 'text-emerald-700' : 'text-stone-500'
                          }`}
                        >
                          {pillar.is_active ? 'Active (Publik)' : 'Inactive (Disembunyikan)'}
                        </span>
                        <span aria-hidden="true" className="text-stone-300">
                          ·
                        </span>
                        <span className="text-stone-500 tabular-nums">
                          Focal: {rowFocal.label}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => handleTogglePillarActive(pillar)}
                      className="px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      {pillar.is_active ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Nonaktifkan</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Aktifkan</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenEditPillar(pillar)}
                      className="px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-semibold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit &amp; Gambar</span>
                    </button>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleConfirmDeletePillar(pillar.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          Ya, Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeletePillarId(null)}
                          className="px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-700 cursor-pointer whitespace-nowrap"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPendingDeletePillarId(pillar.id)}
                        aria-label={`Hapus ${pillar.title}`}
                        className="p-1.5 rounded-lg border border-stone-200 hover:border-red-200 hover:bg-red-50 text-stone-500 hover:text-red-700 cursor-pointer"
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

      {/* ===================================================================== */}
      {/* STEP 5: LIVE PREVIEW (DESKTOP & MOBILE) & PUBLISH                     */}
      {/* ===================================================================== */}
      <section className="border border-stone-200 rounded-xl bg-white p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
          <div>
            <h2 className="text-lg font-extrabold text-[#221F1F]">
              5. Live Preview Sebelum Publikasi
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Pratinjau langsung tampilan Desktop dan Mobile sesuai identitas desain WIJNA yang
              terkunci. Anda juga dapat menguji tombol slider Strategic Pillars secara langsung.
            </p>
          </div>

          {/* Desktop / Mobile Viewport Toggle */}
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-stone-100 border border-stone-200 shrink-0">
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
              <span>Mobile View</span>
            </button>
          </div>
        </div>

        {!sectionDraft.is_active && (
          <div className="p-3.5 rounded-lg border border-amber-200 bg-amber-50/70 text-xs text-amber-900 flex items-center gap-2">
            <EyeOff className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              Section saat ini disetel <strong>Nonaktif</strong>. Pratinjau tetap ditampilkan di
              bawah ini untuk keperluan penyuntingan, namun section akan disembunyikan dari halaman
              publik setelah dipublikasikan.
            </span>
          </div>
        )}

        <div
          className={`rounded-xl border border-stone-300 overflow-hidden bg-stone-100 ${
            previewViewport === 'mobile' ? 'max-w-[390px] mx-auto' : 'w-full'
          }`}
        >
          <ImpactProjectsSectionView
            section={sectionDraft}
            pillars={orderedPillars}
            availablePages={availablePages}
            isPreview={true}
            previewViewport={previewViewport}
          />
        </div>

        {/* Bottom Publish Action Bar */}
        <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-xs text-stone-500">
            Seluruh perubahan teks, posisi focal point gambar, tujuan tombol proyek, dan urutan
            Strategic Pillars akan tersimpan ke database dan langsung tampil di website publik.
          </div>

          <button
            type="button"
            onClick={handlePublishSection}
            disabled={isPublishing}
            className="px-6 py-3 rounded-lg bg-[#165B68] hover:bg-[#124853] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>
              {isPublishing
                ? 'Menyimpan & Mempublikasikan...'
                : 'Simpan & Publikasikan ke Website Publik'}
            </span>
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* MEDIA LIBRARY PICKER MODAL                                            */}
      {/* ===================================================================== */}
      {isMediaModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setIsMediaModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl border border-stone-200 max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-extrabold text-[#221F1F]">
                  Pilih Background Image dari Media Library
                </h3>
                <p className="text-xs text-stone-500">
                  Gambar yang dipilih akan otomatis dioptimalkan ke format WebP Desktop &amp; Mobile.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMediaModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:text-[#221F1F] hover:bg-stone-100 cursor-pointer"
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
                  placeholder="Cari nama gambar, kategori, atau alt text..."
                  className="w-full pl-9 pr-4 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                />
              </div>
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filteredMedia.length === 0 ? (
                <div className="col-span-full py-10 text-center text-xs text-stone-500">
                  Tidak ada gambar yang cocok dengan pencarian Anda.
                </div>
              ) : (
                filteredMedia.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectFromMedia(item.id)}
                    className="group text-left rounded-lg border border-stone-200 hover:border-[#165B68] overflow-hidden bg-white transition-colors cursor-pointer flex flex-col"
                  >
                    <div className="aspect-[16/10] w-full bg-stone-100 overflow-hidden">
                      <img
                        src={item.url}
                        alt={item.altText || item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        referrerPolicy="no-referrer"
                       loading="lazy" decoding="async" />
                    </div>
                    <div className="p-2.5 space-y-0.5">
                      <div className="text-xs font-bold text-[#221F1F] truncate">{item.name}</div>
                      <div className="text-[11px] text-stone-500 tabular-nums">
                        {formatFileSize(item.sizeBytes)}
                      </div>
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
