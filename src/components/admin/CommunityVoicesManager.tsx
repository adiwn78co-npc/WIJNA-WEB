import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Plus,
  Check,
  AlertCircle,
  Upload,
  Image as ImageIcon,
  ShieldCheck,
  ShieldAlert,
  Eye,
  EyeOff,
  Trash2,
  Edit3,
  Archive,
  Monitor,
  Smartphone,
  Search,
  Lock,
  MessageSquareHeart,
  Crosshair,
  X,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  CommunityVoiceRecord,
  CommunityVoiceStatus,
  CommunityConsentType,
  IdentityDisplayMode,
} from '../../types/cms';
import { ANONYMOUS_COMMUNITY_PHOTO_PRESETS } from '../../data/defaultContent';
import { computeSafeDisplayName, deriveInitialsFromName } from '../../lib/firebase';
import {
  HERO_FOCAL_PRESETS,
  parseFocalPosition,
  encodeCustomFocalPosition,
  getHeroFocalImageClasses,
  getHeroFocalPinClasses,
  formatFileSize,
} from '../../utils/heroFocal';
import {
  TESTIMONY_VECTOR_THEMES,
  mapVoiceRecordToSlideItem,
  splitVoicesHeadlineLines,
  renderVoicesDescriptionWithCfmHighlight,
} from '../CommunityTestimoniesCarousel';
import { SymmetricalPattern } from '../SymmetricalPattern';

type ManagerViewTab = 'section' | 'editor';
type StatusFilter = 'all' | CommunityVoiceStatus;
type PreviewViewport = 'desktop' | 'mobile';

const CONSENT_TYPE_OPTIONS: Array<{ value: CommunityConsentType; label: string }> = [
  { value: 'none', label: 'Belum Dipilih / Belum Diverifikasi' },
  { value: 'written', label: 'Persetujuan Tertulis (Written Consent)' },
  { value: 'documented_verbal', label: 'Persetujuan Lisan Terdokumentasi (Documented Verbal)' },
  { value: 'digital_form', label: 'Formulir Digital (Digital Consent Form)' },
  { value: 'community_agreement', label: 'Kesepakatan Musyawarah Komunitas' },
];

const IDENTITY_MODE_LABELS: Record<IdentityDisplayMode, string> = {
  real_name: 'Nama Asli',
  pseudonym: 'Nama Samaran',
  initials: 'Inisial Otomatis',
  hidden: 'Sembunyikan Nama',
};

const CONSENT_TYPE_SHORT: Record<CommunityConsentType, string> = {
  written: 'Tertulis',
  documented_verbal: 'Lisan Terdokumentasi',
  digital_form: 'Formulir Digital',
  community_agreement: 'Musyawarah Komunitas',
  none: 'Belum Ada Consent',
};

function createBlankVoiceDraft(): Omit<CommunityVoiceRecord, 'id' | 'created_at' | 'updated_at'> {
  return {
    quote: '',
    person_name: '',
    display_name: '',
    identity_display_mode: 'pseudonym',
    role_description: '',
    location: '',
    project_name: 'Community Feedback Mechanism (CFM)',
    image_url: '/branding/community-anon-landscape.svg',
    anonymous_image_url: '/branding/community-anon-landscape.svg',
    image_alt:
      'Ilustrasi lanskap perbukitan dan lahan pertanian komunitas Nusantara tanpa identitas wajah',
    image_original_name: 'community-anon-landscape.svg',
    image_size_original: 1537,
    image_size_optimized: 1537,
    image_width: 1600,
    image_height: 1067,
    focal_position: 'center',
    show_quote: true,
    show_name: true,
    show_role: true,
    show_location: true,
    show_project: true,
    consent_confirmed: false,
    consent_date: '',
    consent_type: 'none',
    publication_permission: '',
    allow_real_name: false,
    allow_photo_display: false,
    use_anonymous_photo: true,
    status: 'draft',
    display_order: 1,
  };
}

export const CommunityVoicesManager: React.FC = () => {
  const {
    communityVoicesBundle,
    isCommunityVoicesLoading,
    media,
    uploadCommunityVoiceImage,
    selectCommunityVoiceMediaImage,
    createCommunityVoiceRecord,
    updateCommunityVoiceRecord,
    deleteCommunityVoiceRecord,
    saveCommunityVoicesSection,
  } = useCms();

  const [activeTab, setActiveTab] = useState<ManagerViewTab>('section');

  // Section Settings state
  const [sectionLabel, setSectionLabel] = useState<string>(
    communityVoicesBundle.section.section_label
  );
  const [sectionTitle, setSectionTitle] = useState<string>(
    communityVoicesBundle.section.section_title
  );
  const [sectionDescription, setSectionDescription] = useState<string>(
    communityVoicesBundle.section.section_description
  );
  const [sectionActive, setSectionActive] = useState<boolean>(
    communityVoicesBundle.section.is_active
  );
  const [orderedVoices, setOrderedVoices] = useState<CommunityVoiceRecord[]>(
    communityVoicesBundle.voices
  );

  // Search, filter & preview state on Section Tab
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>('desktop');
  const [previewSlideIdx, setPreviewSlideIdx] = useState<number>(0);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<
    Omit<CommunityVoiceRecord, 'id' | 'created_at' | 'updated_at'>
  >(() => createBlankVoiceDraft());
  const [editorPreviewViewport, setEditorPreviewViewport] =
    useState<PreviewViewport>('desktop');
  const [isMediaModalOpen, setIsMediaModalOpen] = useState<boolean>(false);
  const [mediaSearch, setMediaSearch] = useState<string>('');
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Feedback banner
  const [banner, setBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const focalContainerRef = useRef<HTMLDivElement | null>(null);

  // Sync local section state whenever bundle updates from server
  useEffect(() => {
    setSectionLabel(communityVoicesBundle.section.section_label);
    setSectionTitle(communityVoicesBundle.section.section_title);
    setSectionDescription(communityVoicesBundle.section.section_description);
    setSectionActive(communityVoicesBundle.section.is_active);
    const sorted = [...communityVoicesBundle.voices].sort(
      (a, b) => (a.display_order || 0) - (b.display_order || 0)
    );
    setOrderedVoices(sorted);
  }, [communityVoicesBundle]);

  // Metrics
  const counts = useMemo(() => {
    const all = orderedVoices.length;
    const published = orderedVoices.filter(
      (v) => v.status === 'published' && v.consent_confirmed
    ).length;
    const draft = orderedVoices.filter((v) => v.status === 'draft').length;
    const archived = orderedVoices.filter((v) => v.status === 'archived').length;
    const unconsented = orderedVoices.filter((v) => !v.consent_confirmed).length;
    return { all, published, draft, archived, unconsented };
  }, [orderedVoices]);

  // Live slider preview items (published & consented in current local order)
  const livePreviewSlides = useMemo(() => {
    return orderedVoices
      .filter((v) => v.status === 'published' && v.consent_confirmed)
      .map(mapVoiceRecordToSlideItem);
  }, [orderedVoices]);

  const safePreviewIndex =
    livePreviewSlides.length > 0 ? previewSlideIdx % livePreviewSlides.length : 0;

  // Filtered voices for Management List
  const filteredVoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orderedVoices.filter((v) => {
      if (statusFilter !== 'all' && v.status !== statusFilter) return false;
      if (!q) return true;
      return (
        v.quote.toLowerCase().includes(q) ||
        v.display_name.toLowerCase().includes(q) ||
        v.person_name.toLowerCase().includes(q) ||
        v.location.toLowerCase().includes(q) ||
        v.project_name.toLowerCase().includes(q) ||
        v.role_description.toLowerCase().includes(q)
      );
    });
  }, [orderedVoices, statusFilter, searchQuery]);

  // Computed safe public identity for Editor
  const computedSafeIdentity = useMemo(() => {
    return computeSafeDisplayName(formState);
  }, [formState]);

  const isEditorConsentComplete = useMemo(() => {
    return (
      Boolean(formState.consent_confirmed) &&
      formState.consent_date.trim().length > 0 &&
      formState.consent_type !== 'none'
    );
  }, [formState.consent_confirmed, formState.consent_date, formState.consent_type]);

  // Editor single-slide preview object
  const editorPreviewSlide = useMemo(() => {
    const tempRecord: CommunityVoiceRecord = {
      ...formState,
      id: editingId || 'preview-voice',
      display_name: computedSafeIdentity.displayName,
      identity_display_mode: computedSafeIdentity.mode,
      created_at: '',
      updated_at: '',
    };
    return mapVoiceRecordToSlideItem(tempRecord);
  }, [formState, editingId, computedSafeIdentity]);

  // Photo assets from Media Library
  const selectableMediaItems = useMemo(() => {
    const q = mediaSearch.trim().toLowerCase();
    return media.filter((m) => {
      const lowerMime = (m.mimeType || '').toLowerCase();
      const lowerUrl = (m.url || '').toLowerCase();
      const isPhoto =
        lowerMime.includes('jpeg') ||
        lowerMime.includes('jpg') ||
        lowerMime.includes('png') ||
        lowerMime.includes('webp') ||
        lowerUrl.endsWith('.jpg') ||
        lowerUrl.endsWith('.jpeg') ||
        lowerUrl.endsWith('.png') ||
        lowerUrl.endsWith('.webp');
      if (!isPhoto) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.altText || '').toLowerCase().includes(q) ||
        (m.category || '').toLowerCase().includes(q)
      );
    });
  }, [media, mediaSearch]);

  // Open Editor for Create
  const handleStartCreate = () => {
    setBanner(null);
    setEditingId(null);
    setFormState({
      ...createBlankVoiceDraft(),
      display_order: orderedVoices.length + 1,
    });
    setActiveTab('editor');
  };

  // Open Editor for Edit
  const handleStartEdit = (voice: CommunityVoiceRecord) => {
    setBanner(null);
    setEditingId(voice.id);
    setFormState({
      quote: voice.quote,
      person_name: voice.person_name,
      display_name: voice.display_name,
      identity_display_mode: voice.identity_display_mode,
      role_description: voice.role_description,
      location: voice.location,
      project_name: voice.project_name,
      image_url: voice.image_url,
      anonymous_image_url:
        voice.anonymous_image_url || '/branding/community-anon-landscape.svg',
      image_alt: voice.image_alt,
      image_original_name: voice.image_original_name,
      image_size_original: voice.image_size_original,
      image_size_optimized: voice.image_size_optimized,
      image_width: voice.image_width,
      image_height: voice.image_height,
      focal_position: voice.focal_position || 'center',
      show_quote: voice.show_quote !== false,
      show_name: voice.show_name !== false,
      show_role: voice.show_role !== false,
      show_location: voice.show_location !== false,
      show_project: voice.show_project !== false,
      consent_confirmed: Boolean(voice.consent_confirmed),
      consent_date: voice.consent_date || '',
      consent_type: voice.consent_type || 'none',
      publication_permission: voice.publication_permission || '',
      allow_real_name: Boolean(voice.allow_real_name),
      allow_photo_display: Boolean(voice.allow_photo_display),
      use_anonymous_photo:
        !voice.allow_photo_display || Boolean(voice.use_anonymous_photo),
      status: voice.status,
      display_order: voice.display_order,
    });
    setActiveTab('editor');
  };

  // Reorder up/down in Section Tab
  const handleMoveOrder = (voiceId: string, direction: -1 | 1) => {
    const idx = orderedVoices.findIndex((v) => v.id === voiceId);
    if (idx === -1) return;
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= orderedVoices.length) return;

    const copy = [...orderedVoices];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    const reindexed = copy.map((item, i) => ({
      ...item,
      display_order: i + 1,
    }));
    setOrderedVoices(reindexed);
  };

  // Save Section Heading + Display Order
  const handleSaveSectionSettings = async () => {
    setBanner(null);
    if (!sectionLabel.trim() || !sectionTitle.trim() || !sectionDescription.trim()) {
      setBanner({
        type: 'error',
        message: 'Section Label, Section Title, dan Section Description wajib diisi.',
      });
      return;
    }

    setIsSubmitting(true);
    const result = await saveCommunityVoicesSection({
      section: {
        section_label: sectionLabel.trim(),
        section_title: sectionTitle.trim(),
        section_description: sectionDescription.trim(),
        is_active: sectionActive,
      },
      orderedVoiceIds: orderedVoices.map((v) => v.id),
    });
    setIsSubmitting(false);

    if (result.success) {
      setBanner({
        type: 'success',
        message:
          'Pengaturan section Community Feedback & urutan tampilan slider berhasil disimpan dan dipublikasikan ke website.',
      });
    } else {
      setBanner({
        type: 'error',
        message: result.error || 'Gagal menyimpan pengaturan section.',
      });
    }
  };

  // Quick status change (Draft / Archive) from list
  const handleQuickStatusChange = async (
    voice: CommunityVoiceRecord,
    nextStatus: CommunityVoiceStatus
  ) => {
    setBanner(null);
    if (
      nextStatus === 'published' &&
      (!voice.consent_confirmed || !voice.consent_date || voice.consent_type === 'none')
    ) {
      setBanner({
        type: 'error',
        message:
          'Suara ini belum memiliki verifikasi Consent lengkap. Buka "Edit" untuk melengkapi persetujuan publikasi terlebih dahulu.',
      });
      return;
    }

    setIsSubmitting(true);
    const res = await updateCommunityVoiceRecord(voice.id, { status: nextStatus });
    setIsSubmitting(false);

    if (res.success) {
      setBanner({
        type: 'success',
        message: `Status "${voice.display_name || 'Suara Komunitas'}" diperbarui menjadi ${
          nextStatus === 'published'
            ? 'Published'
            : nextStatus === 'archived'
              ? 'Archived'
              : 'Draft'
        }.`,
      });
    } else {
      setBanner({
        type: 'error',
        message: res.error || 'Gagal memperbarui status publikasi.',
      });
    }
  };

  // Confirm two-step delete
  const handleConfirmDelete = async (voiceId: string) => {
    setBanner(null);
    setIsSubmitting(true);
    const res = await deleteCommunityVoiceRecord(voiceId);
    setIsSubmitting(false);
    setPendingDeleteId(null);

    if (res.success) {
      setBanner({
        type: 'success',
        message: 'Data Community Voice berhasil dihapus secara permanen.',
      });
    } else {
      setBanner({
        type: 'error',
        message: res.error || 'Gagal menghapus data Community Voice.',
      });
    }
  };

  // Upload & WebP optimize image file
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setBanner({
        type: 'error',
        message: 'Format file tidak didukung. Unggah foto berformat JPG, JPEG, PNG, atau WEBP.',
      });
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setBanner({
        type: 'error',
        message: 'Ukuran foto melebihi 15 MB. Silakan pilih foto berukuran lebih kecil.',
      });
      return;
    }

    setBanner(null);
    setIsUploadingImage(true);

    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.readAsDataURL(file);
      });

      const uploadRes = await uploadCommunityVoiceImage(file.name, file.type, base64Data);
      if (uploadRes.success && uploadRes.image) {
        const img = uploadRes.image;
        setFormState((prev) => ({
          ...prev,
          image_url: img.image_url,
          image_original_name: img.image_original_name,
          image_size_original: img.image_size_original,
          image_size_optimized: img.image_size_optimized,
          image_width: img.image_width,
          image_height: img.image_height,
          allow_photo_display: true,
          use_anonymous_photo: false,
          image_alt:
            prev.image_alt &&
            !prev.image_alt.includes('tanpa identitas wajah')
              ? prev.image_alt
              : `Dokumentasi kegiatan komunitas ${prev.location || 'mitra WIJNA'}`,
        }));
        setBanner({
          type: 'success',
          message: `Gambar berhasil dioptimalkan ke WebP (${formatFileSize(
            img.image_size_original
          )} → ${formatFileSize(img.image_size_optimized)}).`,
        });
      } else {
        setBanner({
          type: 'error',
          message: uploadRes.error || 'Gagal mengoptimalkan foto.',
        });
      }
    } catch (err: any) {
      setBanner({
        type: 'error',
        message: err.message || 'Kesalahan saat membaca file foto.',
      });
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Pick from Media Library
  const handleSelectFromMediaLibrary = async (mediaId: string) => {
    setBanner(null);
    setIsUploadingImage(true);
    const res = await selectCommunityVoiceMediaImage(mediaId);
    setIsUploadingImage(false);

    if (res.success && res.image) {
      const img = res.image;
      setFormState((prev) => ({
        ...prev,
        image_url: img.image_url,
        image_original_name: img.image_original_name,
        image_size_original: img.image_size_original,
        image_size_optimized: img.image_size_optimized,
        image_width: img.image_width,
        image_height: img.image_height,
        allow_photo_display: true,
        use_anonymous_photo: false,
        image_alt: res.altText || prev.image_alt || 'Dokumentasi kegiatan komunitas WIJNA',
      }));
      setIsMediaModalOpen(false);
      setBanner({
        type: 'success',
        message: `Gambar dipilih dari Media Library dan dioptimalkan ke WebP (${formatFileSize(
          img.image_size_optimized
        )}).`,
      });
    } else {
      setBanner({
        type: 'error',
        message: res.error || 'Gagal memuat foto dari Media Library.',
      });
    }
  };

  // Interactive Focal Point click handler
  const handleFocalCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!focalContainerRef.current) return;
    const rect = focalContainerRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;
    const encoded = encodeCustomFocalPosition(relX, relY);
    setFormState((prev) => ({ ...prev, focal_position: encoded }));
  };

  // Save Voice (Draft, Archived, or Published with Consent Gate)
  const handleSaveVoice = async (targetStatus: CommunityVoiceStatus) => {
    setBanner(null);

    if (!formState.quote.trim()) {
      setBanner({
        type: 'error',
        message: 'Kutipan / feedback komunitas (Quote) wajib diisi.',
      });
      return;
    }

    if (!formState.person_name.trim()) {
      setBanner({
        type: 'error',
        message:
          'Nama internal pemberi feedback wajib dicatat untuk arsip safeguarding (gunakan pengaturan Nama Samaran, Inisial, atau Sembunyikan Nama untuk privasi publik).',
      });
      return;
    }

    if (!formState.image_alt.trim()) {
      setBanner({
        type: 'error',
        message: 'Alt text gambar wajib diisi untuk standar aksesibilitas.',
      });
      return;
    }

    if (targetStatus === 'published' && !isEditorConsentComplete) {
      setBanner({
        type: 'error',
        message:
          'Publikasi terkunci oleh Safeguarding Gate: Centang konfirmasi persetujuan (Consent), pilih Tanggal Persetujuan, dan pilih Jenis Persetujuan sebelum mempublikasikan.',
      });
      return;
    }

    if (
      targetStatus === 'published' &&
      formState.identity_display_mode === 'real_name' &&
      !formState.allow_real_name
    ) {
      setBanner({
        type: 'error',
        message:
          'Nama asli tidak dapat dipublikasikan karena izin penampilan nama asli belum disetujui. Pilih Nama Samaran, Inisial, atau Sembunyikan Nama.',
      });
      return;
    }

    const payload: Partial<CommunityVoiceRecord> = {
      ...formState,
      quote: formState.quote.trim(),
      person_name: formState.person_name.trim(),
      display_name: computedSafeIdentity.displayName,
      identity_display_mode: computedSafeIdentity.mode,
      image_alt: formState.image_alt.trim(),
      status: targetStatus,
    };

    setIsSubmitting(true);
    const res = editingId
      ? await updateCommunityVoiceRecord(editingId, payload)
      : await createCommunityVoiceRecord(payload);
    setIsSubmitting(false);

    if (res.success && res.voice) {
      setEditingId(res.voice.id);
      setBanner({
        type: 'success',
        message:
          targetStatus === 'published'
            ? `Community Voice "${res.voice.display_name || 'Komunitas Anonim'}" telah terverifikasi Consent dan berhasil dipublikasikan ke slider utama.`
            : targetStatus === 'archived'
              ? 'Community Voice berhasil disimpan ke Arsip.'
              : 'Community Voice berhasil disimpan sebagai Draft.',
      });
      setActiveTab('section');
    } else {
      setBanner({
        type: 'error',
        message: res.error || 'Gagal menyimpan data Community Voice.',
      });
    }
  };

  const parsedEditorFocal = parseFocalPosition(formState.focal_position);
  const editorEffectiveImageUrl =
    !formState.allow_photo_display || formState.use_anonymous_photo
      ? formState.anonymous_image_url || '/branding/community-anon-landscape.svg'
      : formState.image_url || '/branding/community-anon-landscape.svg';

  const previewSectionLines = splitVoicesHeadlineLines(sectionTitle);
  const previewSectionDescNode = renderVoicesDescriptionWithCfmHighlight(sectionDescription);

  const savingsPct =
    formState.image_size_original > 0 &&
    formState.image_size_optimized > 0 &&
    formState.image_size_optimized < formState.image_size_original
      ? Math.round(
          ((formState.image_size_original - formState.image_size_optimized) /
            formState.image_size_original) *
            100
        )
      : 0;

  return (
    <div id="community-voices-manager" className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* ===================================================================== */}
      {/* MODULE HEADER & SAFEGUARDING SUMMARY                                  */}
      {/* ===================================================================== */}
      <div className="border-b border-stone-200 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <p className="text-xs font-semibold text-stone-500">
            Community Feedback Mechanism (CFM) · Content Editable, Design Locked
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#221F1F] mt-1">
            Community Feedback &amp; Beneficiary Voices Management
          </h1>
          <p className="text-sm text-stone-600 mt-1.5 max-w-3xl leading-relaxed">
            Kelola kutipan umpan balik komunitas, perlindungan identitas penerima manfaat, verifikasi
            persetujuan publikasi (Informed Consent), optimasi foto WebP, dan titik fokus gambar
            tanpa mengubah tata letak atau identitas visual WIJNA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
            <button
              type="button"
              id="tab-voices-section"
              onClick={() => {
                setBanner(null);
                setActiveTab('section');
              }}
              className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'section'
                  ? 'bg-white text-[#221F1F] shadow-xs'
                  : 'text-stone-600 hover:text-[#221F1F]'
              }`}
            >
              Pengaturan Section &amp; Slider
            </button>
            <button
              type="button"
              id="tab-voices-editor"
              onClick={() => {
                setBanner(null);
                setActiveTab('editor');
              }}
              className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'editor'
                  ? 'bg-white text-[#221F1F] shadow-xs'
                  : 'text-stone-600 hover:text-[#221F1F]'
              }`}
            >
              {editingId ? 'Edit Suara Komunitas' : 'Tambah Suara Baru'}
            </button>
          </div>

          <button
            type="button"
            id="btn-create-new-voice"
            onClick={handleStartCreate}
            className="px-4 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124A55] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Suara Komunitas</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* METRICS STRIP (TABULAR NUMERALS, SINGLE-ELEVATION)                    */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border border-stone-200 rounded-xl p-4 bg-stone-50/70">
        <div>
          <div className="text-xs font-medium text-stone-500">Total Suara Tercatat</div>
          <div className="text-xl font-extrabold text-[#221F1F] tabular-nums mt-0.5">
            {counts.all}
          </div>
        </div>
        <div className="sm:border-l sm:border-stone-200 sm:pl-4">
          <div className="text-xs font-medium text-stone-500">
            Tayang di Slider (Consent Terverifikasi)
          </div>
          <div className="text-xl font-extrabold text-emerald-700 tabular-nums mt-0.5">
            {counts.published}
          </div>
        </div>
        <div className="sm:border-l sm:border-stone-200 sm:pl-4">
          <div className="text-xs font-medium text-stone-500">Draft / Menunggu Consent</div>
          <div className="text-xl font-extrabold text-amber-700 tabular-nums mt-0.5">
            {counts.draft}
          </div>
        </div>
        <div className="sm:border-l sm:border-stone-200 sm:pl-4">
          <div className="text-xs font-medium text-stone-500">Diarsipkan</div>
          <div className="text-xl font-extrabold text-stone-700 tabular-nums mt-0.5">
            {counts.archived}
          </div>
        </div>
      </div>

      {/* FEEDBACK BANNER */}
      {banner && (
        <div
          role="status"
          className={`px-4 py-3 rounded-lg border text-xs font-medium flex items-start justify-between gap-3 ${
            banner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="flex items-start gap-2">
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
            className="text-stone-500 hover:text-stone-800 cursor-pointer shrink-0"
            aria-label="Tutup pesan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 1: SECTION CONFIGURATION, LIVE SLIDER PREVIEW & VOICE LIST        */}
      {/* ===================================================================== */}
      {activeTab === 'section' && (
        <div className="space-y-10">
          {/* 1A. SECTION HEADING & VISIBILITY SETTINGS */}
          <section className="border border-stone-200 rounded-xl p-6 bg-white space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
              <div>
                <h2 className="text-base font-extrabold text-[#221F1F]">
                  01. Pengaturan Heading Section &amp; Status Aktif
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Warna blok kiri, tipografi, motif Kawung, serta struktur slider tetap dikunci
                  sesuai desain WIJNA.
                </p>
              </div>

              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none shrink-0">
                <input
                  type="checkbox"
                  checked={sectionActive}
                  onChange={(e) => setSectionActive(e.target.checked)}
                  className="w-4 h-4 accent-[#165B68] rounded cursor-pointer"
                />
                <span className="text-xs font-bold text-[#221F1F]">
                  {sectionActive
                    ? 'Section Aktif di Halaman Utama'
                    : 'Section Dinonaktifkan (Disembunyikan)'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="cf-section-label"
                  className="block text-xs font-bold text-[#221F1F] mb-1.5"
                >
                  Section Label (Eyebrow)
                </label>
                <input
                  id="cf-section-label"
                  type="text"
                  maxLength={80}
                  value={sectionLabel}
                  onChange={(e) => setSectionLabel(e.target.value)}
                  placeholder="COMMUNITY FEEDBACK & BENEFICIARY VOICES"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                />
                <p className="text-[11px] text-stone-500 mt-1 tabular-nums">
                  {sectionLabel.length}/80 karakter
                </p>
              </div>

              <div>
                <label
                  htmlFor="cf-section-title"
                  className="block text-xs font-bold text-[#221F1F] mb-1.5"
                >
                  Section Title (Gunakan Enter untuk 2 baris judul)
                </label>
                <textarea
                  id="cf-section-title"
                  rows={2}
                  maxLength={180}
                  value={sectionTitle}
                  onChange={(e) => setSectionTitle(e.target.value)}
                  placeholder={'The Voices\nThat Shape Our Work'}
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm font-semibold text-[#221F1F] focus:outline-none focus:border-[#165B68] resize-none"
                />
                <p className="text-[11px] text-stone-500 mt-1 tabular-nums">
                  {sectionTitle.length}/180 karakter · Contoh 2 baris: Baris 1 &quot;The Voices&quot;,
                  Baris 2 &quot;That Shape Our Work&quot;
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="cf-section-desc"
                className="block text-xs font-bold text-[#221F1F] mb-1.5"
              >
                Section Description
              </label>
              <textarea
                id="cf-section-desc"
                rows={3}
                maxLength={600}
                value={sectionDescription}
                onChange={(e) => setSectionDescription(e.target.value)}
                placeholder="Through our Community Feedback Mechanism (CFM), we listen to community voices and use their feedback to make our work more responsive and accountable."
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
              />
              <p className="text-[11px] text-stone-500 mt-1 tabular-nums">
                {sectionDescription.length}/600 karakter · Frasa &quot;Community Feedback Mechanism
                (CFM)&quot; otomatis ditampilkan tebal sesuai identitas section.
              </p>
            </div>

            <div className="pt-2 flex items-center justify-between gap-4 border-t border-stone-100">
              <span className="text-xs text-stone-500 inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-stone-400" />
                <span>Layout 43% panel kiri / 57% foto kanan &amp; palet warna WIJNA terkunci</span>
              </span>

              <button
                type="button"
                id="btn-save-voices-section"
                disabled={isSubmitting}
                onClick={handleSaveSectionSettings}
                className="px-5 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? 'Menyimpan...'
                    : 'Simpan & Publikasikan Pengaturan Section'}
                </span>
              </button>
            </div>
          </section>

          {/* 1B. LIVE INTERACTIVE SLIDER PREVIEW */}
          <section className="border border-stone-200 rounded-xl p-6 bg-white space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-[#221F1F]">
                  02. Live Preview Slider Publik (Hanya Menampilkan Suara Published &amp; Consent
                  Terverifikasi)
                </h2>
                <p className="text-xs text-stone-500 mt-0.5 tabular-nums">
                  Menampilkan {livePreviewSlides.length} slide aktif yang telah lolos verifikasi
                  persetujuan publikasi.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200 self-start">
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
                  <span>Desktop Split</span>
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
                  <span>Mobile Stack</span>
                </button>
              </div>
            </div>

            {!sectionActive ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-center">
                <p className="text-sm font-bold text-amber-900">
                  Section saat ini berstatus Nonaktif (Disembunyikan dari Halaman Utama).
                </p>
                <p className="text-xs text-amber-800 mt-1">
                  Aktifkan kembali checkbox &quot;Section Aktif di Halaman Utama&quot; di atas untuk
                  menampilkannya kepada pengunjung publik.
                </p>
              </div>
            ) : livePreviewSlides.length === 0 ? (
              <div className="rounded-lg border border-stone-200 bg-stone-50 p-8 text-center">
                <p className="text-sm font-bold text-[#221F1F]">
                  Belum ada Community Voice berstatus Published dengan Consent Terverifikasi.
                </p>
                <p className="text-xs text-stone-600 mt-1">
                  Tambahkan atau edit suara komunitas, konfirmasi persetujuan publikasi, lalu klik
                  Publikasikan.
                </p>
              </div>
            ) : (
              (() => {
                const activeSlide = livePreviewSlides[safePreviewIndex];
                const theme =
                  TESTIMONY_VECTOR_THEMES[safePreviewIndex % TESTIMONY_VECTOR_THEMES.length];
                const focalCls = getHeroFocalImageClasses(activeSlide.focalPosition);
                const roleLoc = [activeSlide.role, activeSlide.location]
                  .filter(Boolean)
                  .join(' · ');

                if (previewViewport === 'mobile') {
                  return (
                    <div className="max-w-sm mx-auto rounded-xl overflow-hidden border border-stone-200 shadow-xs text-white">
                      <div
                        className={`relative w-full h-[310px] ${theme.panelBg} px-6 py-5 flex flex-col justify-between overflow-hidden`}
                      >
                        <div
                          className="absolute bottom-0 right-0 w-[75%] h-[55%] pointer-events-none opacity-15"
                          aria-hidden="true"
                        >
                          <SymmetricalPattern variant={theme.patternVariant} color="#FFFFFF" />
                        </div>

                        <div className="relative z-10">
                          <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.15em] uppercase text-[#FDE047] mb-1">
                            <MessageSquareHeart className="w-3 h-3 shrink-0" />
                            <span>{sectionLabel}</span>
                          </div>
                          <h3
                            className={`font-sans text-xl font-extrabold leading-[1.06] tracking-tight ${theme.headlineColor}`}
                          >
                            {previewSectionLines.map((ln, idx) => (
                              <span key={idx} className="block">
                                {ln}
                              </span>
                            ))}
                          </h3>
                          <p className="text-white/95 text-[11px] leading-snug mt-1 line-clamp-3">
                            {previewSectionDescNode}
                          </p>
                        </div>

                        <div className="relative z-10 h-[82px] flex items-center overflow-hidden">
                          {activeSlide.quote && (
                            <p className="text-white text-xs leading-relaxed line-clamp-4">
                              “{activeSlide.quote}”
                            </p>
                          )}
                        </div>

                        <div className="relative z-10 pt-2 border-t border-white/20 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            {activeSlide.name && (
                              <div className="font-sans text-xs font-extrabold text-[#FDE047] truncate">
                                {activeSlide.name}
                              </div>
                            )}
                            {roleLoc && (
                              <div className="text-[11px] text-white/90 truncate">{roleLoc}</div>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {livePreviewSlides.map((d, dIdx) => (
                              <button
                                key={d.id}
                                type="button"
                                onClick={() => setPreviewSlideIdx(dIdx)}
                                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                  dIdx === safePreviewIndex
                                    ? 'w-4 bg-[#FDE047]'
                                    : 'w-1.5 bg-white/40'
                                }`}
                                aria-label={`Preview slide ${dIdx + 1}`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="relative w-full h-[210px] bg-stone-900 overflow-hidden">
                        <img
                          src={activeSlide.activityImageUrl}
                          alt={activeSlide.activityCaption}
                          className={`w-full h-full ${focalCls}`}
                          referrerPolicy="no-referrer"
                         loading="lazy" decoding="async" />
                        {livePreviewSlides.length > 1 && (
                          <div className="absolute bottom-3 right-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewSlideIdx(
                                  (prev) =>
                                    (prev - 1 + livePreviewSlides.length) %
                                    livePreviewSlides.length
                                )
                              }
                              className="w-9 h-9 rounded-full bg-[#F8B416] text-[#221F1F] flex items-center justify-center shadow-md cursor-pointer"
                              aria-label="Slide sebelumnya"
                            >
                              <ArrowLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewSlideIdx(
                                  (prev) => (prev + 1) % livePreviewSlides.length
                                )
                              }
                              className="w-9 h-9 rounded-full bg-[#F8B416] text-[#221F1F] flex items-center justify-center shadow-md cursor-pointer"
                              aria-label="Slide berikutnya"
                            >
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="relative w-full h-[460px] rounded-xl overflow-hidden border border-stone-200 text-white select-none">
                    <div className="absolute inset-0 flex flex-row">
                      <div
                        className={`w-[43%] h-full ${theme.panelBg} relative shrink-0 overflow-hidden`}
                      >
                        <div
                          className="absolute top-0 left-0 w-[65%] h-[34%] pointer-events-none opacity-12"
                          aria-hidden="true"
                        >
                          <SymmetricalPattern variant={theme.patternVariant} color="#FFFFFF" />
                        </div>
                        <div
                          className="absolute bottom-0 right-0 w-[82%] h-[42%] pointer-events-none opacity-15"
                          aria-hidden="true"
                        >
                          <SymmetricalPattern variant={theme.patternVariant} color="#FFFFFF" />
                        </div>
                      </div>

                      <div className="w-[57%] h-full relative overflow-hidden bg-stone-900">
                        <img
                          src={activeSlide.activityImageUrl}
                          alt={activeSlide.activityCaption}
                          className={`w-full h-full ${focalCls}`}
                          referrerPolicy="no-referrer"
                         loading="lazy" decoding="async" />
                        <div className="absolute inset-0 pointer-events-none testimony-photo-scrim" />

                        {livePreviewSlides.length > 1 && (
                          <div className="absolute bottom-5 right-6 z-20 flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewSlideIdx(
                                  (prev) =>
                                    (prev - 1 + livePreviewSlides.length) %
                                    livePreviewSlides.length
                                )
                              }
                              aria-label="Slide sebelumnya"
                              className="w-10 h-10 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] flex items-center justify-center shadow-md cursor-pointer"
                            >
                              <ArrowLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewSlideIdx(
                                  (prev) => (prev + 1) % livePreviewSlides.length
                                )
                              }
                              aria-label="Slide berikutnya"
                              className="w-10 h-10 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] flex items-center justify-center shadow-md cursor-pointer"
                            >
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="relative z-10 w-full h-full px-8 py-7 flex flex-col justify-between pointer-events-none">
                      <div>
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#FDE047] mb-1.5">
                          <MessageSquareHeart className="w-3.5 h-3.5" />
                          <span>{sectionLabel}</span>
                        </div>
                        <h3
                          className={`font-sans text-3xl xl:text-4xl font-extrabold leading-[1.04] tracking-tight ${theme.headlineColor} hero-headline-shadow`}
                        >
                          {previewSectionLines.map((ln, idx) => (
                            <span key={idx} className="block">
                              {ln}
                            </span>
                          ))}
                        </h3>
                        <p className="text-xs xl:text-sm text-white/95 mt-2 max-w-[39%] pr-4 leading-relaxed">
                          {previewSectionDescNode}
                        </p>
                      </div>

                      <div className="w-full max-w-[39%] pr-4 h-[110px] flex items-center overflow-hidden">
                        {activeSlide.quote && (
                          <p className="text-white text-xs xl:text-sm leading-relaxed line-clamp-4">
                            “{activeSlide.quote}”
                          </p>
                        )}
                      </div>

                      <div className="w-full max-w-[39%] pr-4 pointer-events-auto">
                        <div className="pt-2.5 border-t border-white/20 flex items-end justify-between gap-3">
                          <div className="min-w-0">
                            {activeSlide.name && (
                              <div className="font-sans text-sm xl:text-base font-extrabold text-[#FDE047] truncate">
                                {activeSlide.name}
                              </div>
                            )}
                            {roleLoc && (
                              <div className="text-xs text-white/95 truncate">{roleLoc}</div>
                            )}
                            {activeSlide.feedbackSource && (
                              <div className="text-[10px] font-bold uppercase tracking-wider text-white/75 mt-0.5 truncate">
                                {activeSlide.feedbackSource}
                              </div>
                            )}
                          </div>
                          <span
                            className="font-serif text-4xl leading-none text-[#FDE047] select-none shrink-0 translate-y-1"
                            aria-hidden="true"
                          >
                            ”
                          </span>
                        </div>

                        {livePreviewSlides.length > 1 && (
                          <div className="mt-2.5 flex items-center gap-1.5">
                            {livePreviewSlides.map((d, dIdx) => (
                              <button
                                key={d.id}
                                type="button"
                                onClick={() => setPreviewSlideIdx(dIdx)}
                                className={`h-2 rounded-full transition-all cursor-pointer ${
                                  dIdx === safePreviewIndex
                                    ? 'w-5 bg-[#FDE047]'
                                    : 'w-2 bg-white/40 hover:bg-white/70'
                                }`}
                                aria-label={`Slide ${dIdx + 1}`}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()
            )}
          </section>

          {/* 1C. COMMUNITY VOICES MASTER LIST & ORDER MANAGEMENT */}
          <section className="border border-stone-200 rounded-xl p-6 bg-white space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-stone-100">
              <div>
                <h2 className="text-base font-extrabold text-[#221F1F]">
                  03. Daftar Community Voices &amp; Urutan Tampilan Slider
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Atur urutan slide dengan tombol panah atas/bawah, lalu klik Simpan Pengaturan
                  Section untuk menyimpan urutan baru.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama, lokasi, kutipan..."
                    className="pl-8 pr-3 py-1.5 rounded-lg border border-stone-300 text-xs text-[#221F1F] focus:outline-none focus:border-[#165B68] w-52"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
                  {(
                    [
                      { key: 'all', label: `Semua (${counts.all})` },
                      { key: 'published', label: `Published (${counts.published})` },
                      { key: 'draft', label: `Draft (${counts.draft})` },
                      { key: 'archived', label: `Arsip (${counts.archived})` },
                    ] as Array<{ key: StatusFilter; label: string }>
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                        statusFilter === tab.key
                          ? 'bg-white text-[#221F1F] shadow-xs'
                          : 'text-stone-600 hover:text-[#221F1F]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {isCommunityVoicesLoading ? (
              <div className="space-y-3 py-4">
                <div className="h-16 rounded-lg bg-stone-100 animate-pulse" />
                <div className="h-16 rounded-lg bg-stone-100 animate-pulse" />
                <div className="h-16 rounded-lg bg-stone-100 animate-pulse" />
              </div>
            ) : filteredVoices.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm font-semibold text-stone-700">
                  Tidak ada data Community Voice yang sesuai dengan pencarian atau filter.
                </p>
                <button
                  type="button"
                  onClick={handleStartCreate}
                  className="px-4 py-2 rounded-lg bg-[#165B68] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Suara Komunitas Pertama</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-stone-200 border border-stone-200 rounded-lg overflow-hidden">
                {filteredVoices.map((voice) => {
                  const fullIdx = orderedVoices.findIndex((item) => item.id === voice.id);
                  const useAnon = !voice.allow_photo_display || voice.use_anonymous_photo;
                  const thumbUrl = useAnon
                    ? voice.anonymous_image_url || '/branding/community-anon-landscape.svg'
                    : voice.image_url;

                  return (
                    <div
                      key={voice.id}
                      className="p-4 bg-white hover:bg-stone-50/70 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        {/* Order Controls */}
                        <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                          <button
                            type="button"
                            disabled={fullIdx <= 0}
                            onClick={() => handleMoveOrder(voice.id, -1)}
                            aria-label="Geser urutan ke atas"
                            className="p-1 rounded border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-mono font-bold text-stone-600 tabular-nums">
                            {String(fullIdx + 1).padStart(2, '0')}
                          </span>
                          <button
                            type="button"
                            disabled={fullIdx === -1 || fullIdx >= orderedVoices.length - 1}
                            onClick={() => handleMoveOrder(voice.id, 1)}
                            aria-label="Geser urutan ke bawah"
                            className="p-1 rounded border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Safe Thumbnail */}
                        <div className="w-20 h-14 rounded-lg overflow-hidden bg-stone-200 shrink-0 border border-stone-200">
                          <img
                            src={thumbUrl}
                            alt={voice.image_alt}
                            className={`w-full h-full ${getHeroFocalImageClasses(
                              voice.focal_position
                            )}`}
                            referrerPolicy="no-referrer"
                           loading="lazy" decoding="async" />
                        </div>

                        {/* Unboxed Metadata & Quote Excerpt */}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                            <span className="font-extrabold text-[#221F1F]">
                              {voice.show_name && voice.identity_display_mode !== 'hidden'
                                ? voice.display_name || 'Tanpa Nama Publik'
                                : 'Identitas Disembunyikan di Publik'}
                            </span>
                            <span className="text-stone-300" aria-hidden="true">
                              ·
                            </span>
                            <span
                              className={`font-semibold ${
                                voice.status === 'published'
                                  ? 'text-emerald-700'
                                  : voice.status === 'archived'
                                    ? 'text-stone-500'
                                    : 'text-amber-700'
                              }`}
                            >
                              {voice.status === 'published'
                                ? 'Published'
                                : voice.status === 'archived'
                                  ? 'Archived'
                                  : 'Draft'}
                            </span>
                            <span className="text-stone-300" aria-hidden="true">
                              ·
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 font-medium ${
                                voice.consent_confirmed ? 'text-emerald-700' : 'text-red-700'
                              }`}
                            >
                              {voice.consent_confirmed ? (
                                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span>
                                {voice.consent_confirmed
                                  ? `Consent ${CONSENT_TYPE_SHORT[voice.consent_type]} (${voice.consent_date})`
                                  : 'Consent Belum Dikonfirmasi — Terkunci dari Publikasi'}
                              </span>
                            </span>
                          </div>

                          <p className="text-xs text-stone-700 line-clamp-2 leading-relaxed">
                            “{voice.quote}”
                          </p>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-stone-500">
                            <span>Mode Nama: {IDENTITY_MODE_LABELS[voice.identity_display_mode]}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              Foto: {useAnon ? 'Visual Anonim Tanpa Wajah' : 'Foto Dokumentasi Asli'}
                            </span>
                            {voice.location && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{voice.location}</span>
                              </>
                            )}
                            {voice.project_name && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{voice.project_name}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Row Actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0 self-end lg:self-center">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(voice)}
                          className="px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        {voice.status === 'published' ? (
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => handleQuickStatusChange(voice, 'draft')}
                            className="px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Sembunyikan ke Draft</span>
                          </button>
                        ) : voice.consent_confirmed ? (
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => handleQuickStatusChange(voice, 'published')}
                            className="px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Publikasikan</span>
                          </button>
                        ) : null}

                        {voice.status !== 'archived' && (
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => handleQuickStatusChange(voice, 'archived')}
                            className="px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-medium text-stone-600 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            <span>Arsipkan</span>
                          </button>
                        )}

                        {pendingDeleteId === voice.id ? (
                          <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2 py-1">
                            <span className="text-[11px] font-bold text-red-800">Hapus?</span>
                            <button
                              type="button"
                              disabled={isSubmitting}
                              onClick={() => handleConfirmDelete(voice.id)}
                              className="px-2 py-0.5 rounded bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                            >
                              Ya
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(null)}
                              className="px-2 py-0.5 rounded bg-white border border-stone-300 text-stone-700 text-[11px] font-semibold cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(voice.id)}
                            aria-label="Hapus suara komunitas"
                            className="p-1.5 rounded-lg border border-stone-200 hover:border-red-300 hover:bg-red-50 text-stone-500 hover:text-red-700 cursor-pointer"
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
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: GUIDED CREATE / EDIT COMMUNITY VOICE WORKFLOW                  */}
      {/* ===================================================================== */}
      {activeTab === 'editor' && (
        <div className="space-y-8">
          {/* Guided Workflow Steps Header */}
          <div className="border border-stone-200 rounded-xl p-4 bg-stone-50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-600">
              <span className="font-bold text-[#221F1F]">01. Konten &amp; Visibilitas Field</span>
              <span aria-hidden="true">→</span>
              <span className="font-bold text-[#221F1F]">02. Perlindungan Identitas</span>
              <span aria-hidden="true">→</span>
              <span className="font-bold text-[#221F1F]">03. Upload &amp; Optimasi WebP</span>
              <span aria-hidden="true">→</span>
              <span className="font-bold text-[#221F1F]">04. Image Focal Point</span>
              <span aria-hidden="true">→</span>
              <span className="font-bold text-[#221F1F]">05. Verifikasi Consent &amp; Publish</span>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('section')}
              className="text-xs font-bold text-[#165B68] hover:underline cursor-pointer whitespace-nowrap"
            >
              ← Kembali ke Daftar &amp; Section
            </button>
          </div>

          {/* STEP 1: QUOTE, METADATA & PER-FIELD VISIBILITY TOGGLES */}
          <section className="border border-stone-200 rounded-xl p-6 bg-white space-y-5">
            <div>
              <h2 className="text-base font-extrabold text-[#221F1F]">
                01. Konten Suara Komunitas &amp; Pengaturan Informasi yang Ditampilkan
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Tentukan isi kutipan serta pilih elemen informasi mana saja yang ditampilkan pada
                kartu slider publik.
              </p>
            </div>

            {/* Quote + show_quote */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="voice-quote-input"
                  className="text-xs font-bold text-[#221F1F]"
                >
                  Kutipan / Feedback Komunitas (Quote) *
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formState.show_quote}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, show_quote: e.target.checked }))
                    }
                    className="w-3.5 h-3.5 accent-[#165B68] cursor-pointer"
                  />
                  <span>Tampilkan Kutipan di Slider</span>
                </label>
              </div>
              <textarea
                id="voice-quote-input"
                rows={4}
                maxLength={1200}
                value={formState.quote}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, quote: e.target.value }))
                }
                placeholder="Tuliskan pengalaman, masukan, atau umpan balik nyata dari warga komunitas..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
              />
              <p className="text-[11px] text-stone-500 tabular-nums">
                {formState.quote.length}/1200 karakter
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Role + show_role */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="voice-role-input"
                    className="text-xs font-bold text-[#221F1F]"
                  >
                    Peran / Hubungan dengan Komunitas
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formState.show_role}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, show_role: e.target.checked }))
                      }
                      className="w-3.5 h-3.5 accent-[#165B68] cursor-pointer"
                    />
                    <span>Tampilkan Peran</span>
                  </label>
                </div>
                <input
                  id="voice-role-input"
                  type="text"
                  maxLength={180}
                  value={formState.role_description}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, role_description: e.target.value }))
                  }
                  placeholder="Contoh: Penerima Manfaat · Kelompok Tenun"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                />
              </div>

              {/* Location + show_location */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="voice-location-input"
                    className="text-xs font-bold text-[#221F1F]"
                  >
                    Lokasi Komunitas
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formState.show_location}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, show_location: e.target.checked }))
                      }
                      className="w-3.5 h-3.5 accent-[#165B68] cursor-pointer"
                    />
                    <span>Tampilkan Lokasi</span>
                  </label>
                </div>
                <input
                  id="voice-location-input"
                  type="text"
                  maxLength={140}
                  value={formState.location}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, location: e.target.value }))
                  }
                  placeholder="Contoh: Ambon, Maluku"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                />
              </div>

              {/* Associated Project + show_project */}
              <div className="space-y-1.5 md:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="voice-project-input"
                    className="text-xs font-bold text-[#221F1F]"
                  >
                    Nama Program / Saluran Umpan Balik Terkait
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formState.show_project}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, show_project: e.target.checked }))
                      }
                      className="w-3.5 h-3.5 accent-[#165B68] cursor-pointer"
                    />
                    <span>Tampilkan Program / Saluran</span>
                  </label>
                </div>
                <input
                  id="voice-project-input"
                  type="text"
                  maxLength={180}
                  value={formState.project_name}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, project_name: e.target.value }))
                  }
                  placeholder="Contoh: Community Feedback Forum / Posko Umpan Balik Warga"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                />
              </div>
            </div>
          </section>

          {/* STEP 2: IDENTITY PROTECTION & NAME PRIVACY */}
          <section className="border border-stone-200 rounded-xl p-6 bg-white space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
              <div>
                <h2 className="text-base font-extrabold text-[#221F1F]">
                  02. Perlindungan Identitas &amp; Privasi Nama Pemberi Feedback
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Nama asli disimpan terpisah pada koleksi rahasia khusus Admin. Pengunjung publik
                  hanya melihat identitas yang telah disetujui.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#221F1F] cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={formState.show_name}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, show_name: e.target.checked }))
                  }
                  className="w-4 h-4 accent-[#165B68] cursor-pointer"
                />
                <span>Tampilkan Baris Nama di Slider</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="voice-person-name"
                  className="block text-xs font-bold text-[#221F1F] mb-1.5"
                >
                  Nama Asli Pemberi Feedback (Arsip Safeguarding Internal) *
                </label>
                <input
                  id="voice-person-name"
                  type="text"
                  maxLength={160}
                  value={formState.person_name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFormState((prev) => ({
                      ...prev,
                      person_name: val,
                      display_name:
                        prev.identity_display_mode === 'initials'
                          ? deriveInitialsFromName(val)
                          : prev.identity_display_mode === 'real_name' && prev.allow_real_name
                            ? val
                            : prev.display_name,
                    }));
                  }}
                  placeholder="Contoh: Mama Yohana Latupeirissa"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                />
                <p className="text-[11px] text-stone-500 mt-1">
                  Terenkripsi aksesnya di koleksi safeguarding Admin — tidak pernah bocor ke publik
                  bila disamarkan.
                </p>
              </div>

              <div className="flex flex-col justify-center">
                <label className="inline-flex items-start gap-2.5 cursor-pointer p-3.5 rounded-lg border border-stone-200 bg-stone-50">
                  <input
                    type="checkbox"
                    checked={formState.allow_real_name}
                    onChange={(e) => {
                      const allowed = e.target.checked;
                      setFormState((prev) => {
                        const nextMode: IdentityDisplayMode =
                          !allowed && prev.identity_display_mode === 'real_name'
                            ? 'pseudonym'
                            : prev.identity_display_mode;
                        return {
                          ...prev,
                          allow_real_name: allowed,
                          identity_display_mode: nextMode,
                        };
                      });
                    }}
                    className="w-4 h-4 accent-[#165B68] mt-0.5 cursor-pointer"
                  />
                  <span className="text-xs text-[#221F1F] leading-relaxed">
                    <strong className="font-bold block">
                      Pemberi feedback mengizinkan penampilan Nama Asli
                    </strong>
                    Jika tidak dicentang, opsi &quot;Nama Asli&quot; dikunci otomatis untuk mencegah
                    eksposur identitas.
                  </span>
                </label>
              </div>
            </div>

            <div className="space-y-3">
              <div className="text-xs font-bold text-[#221F1F]">
                Pilih Mode Penampilan Identitas Publik
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(
                  [
                    {
                      mode: 'real_name',
                      title: 'Nama Asli',
                      desc: 'Hanya jika ada izin nama asli',
                      disabled: !formState.allow_real_name,
                    },
                    {
                      mode: 'pseudonym',
                      title: 'Nama Samaran',
                      desc: 'Pseudonim aman di publik',
                      disabled: false,
                    },
                    {
                      mode: 'initials',
                      title: 'Inisial Otomatis',
                      desc: 'Contoh: Ibu M. K.',
                      disabled: false,
                    },
                    {
                      mode: 'hidden',
                      title: 'Sembunyikan Nama',
                      desc: 'Tanpa nama di publik',
                      disabled: false,
                    },
                  ] as Array<{
                    mode: IdentityDisplayMode;
                    title: string;
                    desc: string;
                    disabled: boolean;
                  }>
                ).map((opt) => {
                  const isSelected = computedSafeIdentity.mode === opt.mode;
                  return (
                    <button
                      key={opt.mode}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => {
                        setFormState((prev) => ({
                          ...prev,
                          identity_display_mode: opt.mode,
                          display_name:
                            opt.mode === 'initials'
                              ? deriveInitialsFromName(prev.person_name)
                              : opt.mode === 'real_name'
                                ? prev.person_name
                                : opt.mode === 'hidden'
                                  ? ''
                                  : prev.display_name ||
                                    `${deriveInitialsFromName(prev.person_name)} (Nama Samaran)`,
                        }));
                      }}
                      className={`p-3 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        isSelected
                          ? 'border-[#165B68] bg-[#165B68]/5'
                          : 'border-stone-200 hover:border-stone-300 bg-white'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#221F1F]">{opt.title}</div>
                      <div className="text-[11px] text-stone-500 mt-0.5">{opt.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {computedSafeIdentity.mode !== 'hidden' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-end">
                <div>
                  <label
                    htmlFor="voice-display-name"
                    className="block text-xs font-bold text-[#221F1F] mb-1.5"
                  >
                    {computedSafeIdentity.mode === 'pseudonym'
                      ? 'Nama Samaran yang Ditampilkan ke Publik'
                      : computedSafeIdentity.mode === 'initials'
                        ? 'Inisial yang Ditampilkan ke Publik'
                        : 'Nama Publik'}
                  </label>
                  <input
                    id="voice-display-name"
                    type="text"
                    maxLength={160}
                    value={formState.display_name}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, display_name: e.target.value }))
                    }
                    placeholder={
                      computedSafeIdentity.mode === 'pseudonym'
                        ? 'Contoh: Ibu M. (Nama Samaran)'
                        : 'Contoh: Mama Y. L.'
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                  />
                </div>

                <div className="p-3 rounded-lg border border-stone-200 bg-stone-50 text-xs">
                  <span className="text-stone-500 block">Pratinjau Nama Aman di Website Publik:</span>
                  <strong className="text-sm font-extrabold text-[#165B68] mt-0.5 block">
                    {formState.show_name
                      ? computedSafeIdentity.displayName || '(Kosong)'
                      : '(Disembunyikan oleh toggle visibilitas)'}
                  </strong>
                </div>
              </div>
            )}
          </section>

          {/* STEP 3: PHOTO UPLOAD, WEBP OPTIMIZATION & ANONYMOUS VISUAL PROTECTION */}
          <section className="border border-stone-200 rounded-xl p-6 bg-white space-y-5">
            <div>
              <h2 className="text-base font-extrabold text-[#221F1F]">
                03. Foto Utama, Optimasi WebP &amp; Opsi Visual Komunitas Anonim
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Setiap foto dokumentasi yang diunggah dikompresi otomatis ke format WebP ringan. Jika
                penerima manfaat memilih menjaga privasi wajah, gunakan visual komunitas anonim.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="inline-flex items-start gap-2.5 p-3.5 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.allow_photo_display}
                  onChange={(e) => {
                    const allow = e.target.checked;
                    setFormState((prev) => ({
                      ...prev,
                      allow_photo_display: allow,
                      use_anonymous_photo: !allow ? true : prev.use_anonymous_photo,
                    }));
                  }}
                  className="w-4 h-4 accent-[#165B68] mt-0.5 cursor-pointer"
                />
                <span className="text-xs text-[#221F1F] leading-relaxed">
                  <strong className="font-bold block">
                    Izin Menampilkan Foto Dokumentasi Asli
                  </strong>
                  Centang hanya jika subjek dalam foto telah menyetujui penampilan foto di website
                  publik.
                </span>
              </label>

              <label className="inline-flex items-start gap-2.5 p-3.5 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.use_anonymous_photo || !formState.allow_photo_display}
                  disabled={!formState.allow_photo_display}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      use_anonymous_photo: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 accent-[#165B68] mt-0.5 cursor-pointer"
                />
                <span className="text-xs text-[#221F1F] leading-relaxed">
                  <strong className="font-bold block">
                    Gunakan Visual Komunitas Anonim (Tanpa Identitas Wajah)
                  </strong>
                  Aktif otomatis bila izin foto asli tidak dicentang, atau pilih manual demi
                  keamanan komunitas.
                </span>
              </label>
            </div>

            {/* Anonymous Visual Selector */}
            {(!formState.allow_photo_display || formState.use_anonymous_photo) && (
              <div className="space-y-2.5 pt-1">
                <div className="text-xs font-bold text-[#221F1F]">
                  Pilih Ilustrasi Komunitas Anonim (Tanpa Wajah)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {ANONYMOUS_COMMUNITY_PHOTO_PRESETS.map((preset) => {
                    const isSelected = formState.anonymous_image_url === preset.url;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({
                            ...prev,
                            anonymous_image_url: preset.url,
                            image_alt: preset.alt,
                          }))
                        }
                        className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#165B68] bg-[#165B68]/5'
                            : 'border-stone-200 hover:border-stone-300 bg-white'
                        }`}
                      >
                        <div className="w-full h-24 rounded overflow-hidden bg-stone-800 mb-2">
                          <img
                            src={preset.url}
                            alt={preset.alt}
                            className="w-full h-full object-cover"
                           loading="lazy" decoding="async" />
                        </div>
                        <div className="text-xs font-bold text-[#221F1F] leading-snug">
                          {preset.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Upload / Media Library Controls */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={isUploadingImage}
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {isUploadingImage ? 'Mengoptimalkan ke WebP...' : 'Unggah & Optimalkan Foto (WebP)'}
                </span>
              </button>

              <button
                type="button"
                disabled={isUploadingImage}
                onClick={() => setIsMediaModalOpen(true)}
                className="px-4 py-2.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Pilih dari Media Library</span>
              </button>

              <div className="text-xs text-stone-500 tabular-nums">
                Format: JPG, JPEG, PNG, WEBP · Otomatis dikompresi ke WebP (maks. 1600×1100 px)
              </div>
            </div>

            {/* File Compression Diagnostics */}
            <div className="p-3.5 rounded-lg border border-stone-200 bg-stone-50 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600 tabular-nums">
              <span className="font-semibold text-[#221F1F]">
                File: {formState.image_original_name || 'community-voice.webp'}
              </span>
              <span aria-hidden="true">·</span>
              <span>Ukuran Asli: {formatFileSize(formState.image_size_original)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-bold text-emerald-700">
                WebP Teroptimasi: {formatFileSize(formState.image_size_optimized)}
                {savingsPct > 0 ? ` (-${savingsPct}%)` : ''}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Dimensi: {formState.image_width || 1600}×{formState.image_height || 1067} px
              </span>
            </div>

            <div>
              <label
                htmlFor="voice-image-alt"
                className="block text-xs font-bold text-[#221F1F] mb-1.5"
              >
                Alt Text Gambar (Wajib untuk Aksesibilitas) *
              </label>
              <input
                id="voice-image-alt"
                type="text"
                maxLength={240}
                value={formState.image_alt}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, image_alt: e.target.value }))
                }
                placeholder="Deskripsikan konteks kegiatan komunitas pada gambar tanpa membocorkan data rahasia..."
                className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
              />
            </div>
          </section>

          {/* STEP 4: IMAGE FOCAL POINT */}
          <section className="border border-stone-200 rounded-xl p-6 bg-white space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#221F1F]">
                  04. Pengaturan Titik Fokus Gambar (Image Focal Point)
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Klik langsung pada area foto di bawah atau pilih salah satu dari 9 titik preset
                  agar wajah atau subjek utama tidak terpotong pada rasio panel kanan 57%.
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-[#165B68] tabular-nums">
                Aktif: {parsedEditorFocal.label} ({parsedEditorFocal.x}%, {parsedEditorFocal.y}%)
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Interactive 57%-ratio Focal Point Canvas */}
              <div className="lg:col-span-7 space-y-2">
                <div
                  ref={focalContainerRef}
                  onClick={handleFocalCanvasClick}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setFormState((prev) => ({ ...prev, focal_position: 'center' }));
                    }
                  }}
                  aria-label="Klik pada gambar untuk menentukan titik fokus"
                  className="relative w-full aspect-[16/10] rounded-xl overflow-hidden border border-stone-300 bg-stone-900 cursor-crosshair select-none"
                >
                  <img
                    src={editorEffectiveImageUrl}
                    alt={formState.image_alt}
                    className={`w-full h-full ${getHeroFocalImageClasses(
                      formState.focal_position
                    )} pointer-events-none`}
                    referrerPolicy="no-referrer"
                   loading="lazy" decoding="async" />
                  <div className="absolute inset-0 pointer-events-none testimony-photo-scrim" />
                  <div
                    className={`${getHeroFocalPinClasses(
                      formState.focal_position
                    )} w-7 h-7 rounded-full bg-[#FDE047] border-2 border-[#221F1F] shadow-md flex items-center justify-center pointer-events-none`}
                  >
                    <Crosshair className="w-3.5 h-3.5 text-[#221F1F]" />
                  </div>
                </div>
                <p className="text-[11px] text-stone-500">
                   Menggunakan <code className="font-mono">object-fit: cover</code> dan{' '}
                  <code className="font-mono">object-position</code> sesuai rasio panel kanan
                  Community Voices.
                </p>
              </div>

              {/* 9 Presets + Custom Coordinate Readout */}
              <div className="lg:col-span-5 space-y-3">
                <div className="text-xs font-bold text-[#221F1F]">Preset Titik Fokus (9 Titik)</div>
                <div className="grid grid-cols-3 gap-2">
                  {HERO_FOCAL_PRESETS.map((preset) => {
                    const isActivePreset = parsedEditorFocal.preset === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() =>
                          setFormState((prev) => ({ ...prev, focal_position: preset.value }))
                        }
                        className={`px-2.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isActivePreset
                            ? 'bg-[#165B68] text-white border-[#165B68]'
                            : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="p-3 rounded-lg border border-stone-200 bg-stone-50 space-y-2">
                  <div className="text-xs font-bold text-[#221F1F]">
                    Custom Position (Klik langsung pada kanvas foto)
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                    <div>
                      <span className="text-stone-500 block">Horizontal (X%)</span>
                      <span className="font-mono font-bold text-[#221F1F]">
                        {parsedEditorFocal.x}%
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-500 block">Vertikal (Y%)</span>
                      <span className="font-mono font-bold text-[#221F1F]">
                        {parsedEditorFocal.y}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* STEP 5: CONSENT & SAFEGUARDING GATE + SINGLE SLIDE PREVIEW + PUBLISH */}
          <section className="border border-stone-200 rounded-xl p-6 bg-white space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
              <div>
                <h2 className="text-base font-extrabold text-[#221F1F]">
                  05. Verifikasi Persetujuan Publikasi (Consent &amp; Etika Safeguarding)
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Konten yang belum memiliki konfirmasi persetujuan publikasi tidak dapat
                  dipublikasikan ke website publik.
                </p>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                  isEditorConsentComplete ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {isEditorConsentComplete ? (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Siap Dipublikasikan (Consent Lengkap)</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4" />
                    <span>Publikasi Terkunci (Lengkapi Consent)</span>
                  </>
                )}
              </span>
            </div>

            <label className="flex items-start gap-3 p-4 rounded-lg border border-stone-200 bg-stone-50 cursor-pointer">
              <input
                type="checkbox"
                id="voice-consent-checkbox"
                checked={formState.consent_confirmed}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setFormState((prev) => ({
                    ...prev,
                    consent_confirmed: checked,
                    consent_date:
                      checked && !prev.consent_date
                        ? new Date().toISOString().slice(0, 10)
                        : prev.consent_date,
                  }));
                }}
                className="w-4 h-4 accent-[#165B68] mt-0.5 cursor-pointer"
              />
              <span className="text-xs text-[#221F1F] leading-relaxed">
                <strong className="font-bold block text-sm">
                  Pemberi feedback telah memberikan persetujuan publikasi (Informed Consent)
                </strong>
                Saya mengonfirmasi bahwa kutipan, atribusi identitas, serta visual yang dipilih telah
                memperoleh izin tanpa paksaan sesuai protokol perlindungan komunitas WIJNA.
              </span>
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="voice-consent-date"
                  className="block text-xs font-bold text-[#221F1F] mb-1.5"
                >
                  Tanggal Persetujuan *
                </label>
                <input
                  id="voice-consent-date"
                  type="date"
                  value={formState.consent_date}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, consent_date: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F] tabular-nums focus:outline-none focus:border-[#165B68]"
                />
              </div>

              <div>
                <label
                  htmlFor="voice-consent-type"
                  className="block text-xs font-bold text-[#221F1F] mb-1.5"
                >
                  Jenis Persetujuan *
                </label>
                <select
                  id="voice-consent-type"
                  value={formState.consent_type}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      consent_type: e.target.value as CommunityConsentType,
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F] bg-white focus:outline-none focus:border-[#165B68]"
                >
                  {CONSENT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="voice-consent-notes"
                  className="block text-xs font-bold text-[#221F1F] mb-1.5"
                >
                  Nomor Dokumen / Catatan Izin Publikasi (Internal Rahasia Admin)
                </label>
                <input
                  id="voice-consent-notes"
                  type="text"
                  maxLength={500}
                  value={formState.publication_permission}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      publication_permission: e.target.value,
                    }))
                  }
                  placeholder="Contoh: Formulir Persetujuan Tertulis CFM-MLK-2026-014 (Disimpan di arsip lapangan)"
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                />
              </div>
            </div>

            {/* LIVE PREVIEW OF THIS SINGLE VOICE */}
            <div className="pt-4 border-t border-stone-200 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs font-bold text-[#221F1F]">
                  Pratinjau Tampilan Slide Ini sebelum Dipublikasikan
                </div>
                <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
                  <button
                    type="button"
                    onClick={() => setEditorPreviewViewport('desktop')}
                    className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                      editorPreviewViewport === 'desktop'
                        ? 'bg-white text-[#221F1F] shadow-xs'
                        : 'text-stone-600'
                    }`}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditorPreviewViewport('mobile')}
                    className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                      editorPreviewViewport === 'mobile'
                        ? 'bg-white text-[#221F1F] shadow-xs'
                        : 'text-stone-600'
                    }`}
                  >
                    Mobile
                  </button>
                </div>
              </div>

              {(() => {
                const theme =
                  TESTIMONY_VECTOR_THEMES[
                    Math.max(0, (formState.display_order || 1) - 1) %
                      TESTIMONY_VECTOR_THEMES.length
                  ];
                const focalCls = getHeroFocalImageClasses(editorPreviewSlide.focalPosition);
                const roleLoc = [editorPreviewSlide.role, editorPreviewSlide.location]
                  .filter(Boolean)
                  .join(' · ');

                if (editorPreviewViewport === 'mobile') {
                  return (
                    <div className="max-w-sm mx-auto rounded-xl overflow-hidden border border-stone-200 text-white">
                      <div
                        className={`relative w-full h-[270px] ${theme.panelBg} px-6 py-5 flex flex-col justify-between overflow-hidden`}
                      >
                        <div className="relative z-10">
                          <div className="text-[10px] font-extrabold tracking-[0.15em] uppercase text-[#FDE047]">
                            {sectionLabel}
                          </div>
                          <div className="text-lg font-extrabold text-[#FDE047] leading-tight mt-0.5">
                            {previewSectionLines.join(' ')}
                          </div>
                        </div>
                        <div className="relative z-10">
                          {editorPreviewSlide.quote ? (
                            <p className="text-xs text-white leading-relaxed line-clamp-4">
                              “{editorPreviewSlide.quote}”
                            </p>
                          ) : (
                            <p className="text-xs text-white/60 italic">
                              (Kutipan disembunyikan atau belum diisi)
                            </p>
                          )}
                        </div>
                        <div className="relative z-10 pt-2 border-t border-white/20">
                          {editorPreviewSlide.name && (
                            <div className="text-xs font-extrabold text-[#FDE047]">
                              {editorPreviewSlide.name}
                            </div>
                          )}
                          {roleLoc && <div className="text-[11px] text-white/90">{roleLoc}</div>}
                        </div>
                      </div>
                      <div className="w-full h-[180px] bg-stone-900 overflow-hidden">
                        <img
                          src={editorPreviewSlide.activityImageUrl}
                          alt={editorPreviewSlide.activityCaption}
                          className={`w-full h-full ${focalCls}`}
                          referrerPolicy="no-referrer"
                         loading="lazy" decoding="async" />
                      </div>
                    </div>
                  );
                }

                return (
                  <div className="relative w-full h-[360px] rounded-xl overflow-hidden border border-stone-200 text-white">
                    <div className="absolute inset-0 flex flex-row">
                      <div
                        className={`w-[43%] h-full ${theme.panelBg} relative shrink-0 overflow-hidden`}
                      >
                        <div
                          className="absolute bottom-0 right-0 w-[82%] h-[45%] pointer-events-none opacity-15"
                          aria-hidden="true"
                        >
                          <SymmetricalPattern variant={theme.patternVariant} color="#FFFFFF" />
                        </div>
                      </div>
                      <div className="w-[57%] h-full relative overflow-hidden bg-stone-900">
                        <img
                          src={editorPreviewSlide.activityImageUrl}
                          alt={editorPreviewSlide.activityCaption}
                          className={`w-full h-full ${focalCls}`}
                          referrerPolicy="no-referrer"
                         loading="lazy" decoding="async" />
                        <div className="absolute inset-0 pointer-events-none testimony-photo-scrim" />
                      </div>
                    </div>

                    <div className="relative z-10 w-full h-full px-8 py-6 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] font-extrabold tracking-[0.16em] uppercase text-[#FDE047]">
                          {sectionLabel}
                        </div>
                        <div className="text-2xl font-extrabold text-[#FDE047] leading-tight mt-0.5 hero-headline-shadow">
                          {previewSectionLines.map((ln, idx) => (
                            <span key={idx} className="block">
                              {ln}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="max-w-[39%] pr-4">
                        {editorPreviewSlide.quote ? (
                          <p className="text-xs xl:text-sm text-white leading-relaxed line-clamp-4">
                            “{editorPreviewSlide.quote}”
                          </p>
                        ) : (
                          <p className="text-xs text-white/65 italic">
                            (Kutipan belum diisi atau disembunyikan)
                          </p>
                        )}
                      </div>

                      <div className="max-w-[39%] pr-4 pt-2.5 border-t border-white/20">
                        {editorPreviewSlide.name && (
                          <div className="text-sm font-extrabold text-[#FDE047]">
                            {editorPreviewSlide.name}
                          </div>
                        )}
                        {roleLoc && <div className="text-xs text-white/95">{roleLoc}</div>}
                        {editorPreviewSlide.feedbackSource && (
                          <div className="text-[10px] font-bold uppercase tracking-wider text-white/75 mt-0.5">
                            {editorPreviewSlide.feedbackSource}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* ACTION BAR: DRAFT / ARCHIVE / PUBLISH */}
            <div className="pt-4 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('section')}
                className="px-4 py-2.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-stone-700 cursor-pointer whitespace-nowrap"
              >
                Batal
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  id="btn-save-voice-draft"
                  disabled={isSubmitting}
                  onClick={() => handleSaveVoice('draft')}
                  className="px-4 py-2.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 disabled:opacity-50 text-xs font-bold text-[#221F1F] cursor-pointer whitespace-nowrap"
                >
                  Simpan sebagai Draft
                </button>

                <button
                  type="button"
                  id="btn-save-voice-archive"
                  disabled={isSubmitting}
                  onClick={() => handleSaveVoice('archived')}
                  className="px-4 py-2.5 rounded-lg border border-stone-200 bg-stone-100 hover:bg-stone-200 disabled:opacity-50 text-xs font-bold text-stone-700 cursor-pointer whitespace-nowrap"
                >
                  Simpan ke Arsip
                </button>

                <button
                  type="button"
                  id="btn-publish-voice"
                  disabled={isSubmitting || !isEditorConsentComplete}
                  onClick={() => handleSaveVoice('published')}
                  title={
                    !isEditorConsentComplete
                      ? 'Konfirmasi Consent, Tanggal, dan Jenis Persetujuan terlebih dahulu untuk mempublikasikan'
                      : 'Publikasikan ke slider utama website'
                  }
                  className="px-5 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {isSubmitting ? 'Menyimpan...' : 'Publikasikan ke Website'}
                  </span>
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MEDIA LIBRARY PICKER MODAL                                            */}
      {/* ===================================================================== */}
      {isMediaModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pilih Foto dari Media Library"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl border border-stone-200 max-w-3xl w-full max-h-[82vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-extrabold text-[#221F1F]">
                  Pilih Foto Dokumentasi dari Media Library
                </h3>
                <p className="text-xs text-stone-500">
                  Foto yang dipilih otomatis dioptimalkan ke format WebP untuk performa halaman
                  utama.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMediaModalOpen(false)}
                className="p-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-stone-600 cursor-pointer"
                aria-label="Tutup Media Library"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 py-3 border-b border-stone-100 bg-stone-50">
              <input
                type="text"
                value={mediaSearch}
                onChange={(e) => setMediaSearch(e.target.value)}
                placeholder="Cari nama aset atau kategori foto..."
                className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-xs text-[#221F1F] bg-white focus:outline-none focus:border-[#165B68]"
              />
            </div>

            <div className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-4">
              {selectableMediaItems.length === 0 ? (
                <div className="col-span-full py-10 text-center text-xs text-stone-500">
                  Tidak ada foto yang ditemukan di Media Library.
                </div>
              ) : (
                selectableMediaItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isUploadingImage}
                    onClick={() => handleSelectFromMediaLibrary(item.id)}
                    className="group border border-stone-200 hover:border-[#165B68] rounded-lg overflow-hidden text-left bg-white transition-colors cursor-pointer"
                  >
                    <div className="w-full h-28 bg-stone-200 overflow-hidden">
                      <img
                        src={item.url}
                        alt={item.altText || item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        referrerPolicy="no-referrer"
                       loading="lazy" decoding="async" />
                    </div>
                    <div className="p-2.5">
                      <div className="text-xs font-bold text-[#221F1F] truncate">{item.name}</div>
                      <div className="text-[11px] text-stone-500 tabular-nums mt-0.5">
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
