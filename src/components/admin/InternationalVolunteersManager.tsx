import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Upload,
  Image as ImageIcon,
  Monitor,
  Smartphone,
  Check,
  AlertCircle,
  Pencil,
  Trash2,
  Eye,
  Archive,
  Crosshair,
  ArrowRight,
  Lock,
  Search,
  BookOpen,
  X,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  VolunteerRecord,
  VolunteerStatRecord,
  VolunteerSectionSettingsRecord,
  VolunteerStatus,
  VolunteerCtaDestinationType,
  InternationalVolunteersBundle,
} from '../../types/cms';
import {
  HERO_FOCAL_PRESETS,
  parseFocalPosition,
  encodeCustomFocalPosition,
  getHeroFocalImageClasses,
  getHeroFocalPinClasses,
  formatFileSize,
} from '../../utils/heroFocal';
import { InternationalVolunteersSectionView } from '../InternationalVolunteers';
import { VolunteerStoryPage } from '../VolunteerStoryPage';
import { useLanguage } from '../../context/LanguageContext';
import { ImageProportionGuide } from './ImageProportionGuide';
import { BilingualField } from './BilingualField';

type ManagerWorkspaceTab = 'profiles' | 'section' | 'preview';
type PreviewSurface = 'carousel' | 'story_page';
type StatusFilter = 'all' | VolunteerStatus;

function slugifyInput(raw: string): string {
  return (
    String(raw || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 140) || 'volunteer-story'
  );
}

interface VolunteerFormState {
  id: string | null;
  name: string;
  slug: string;
  slugTouched: boolean;
  country: string;
  service_year: string;
  role: string;
  placement_location: string;
  country_pair: string;
  countryPairTouched: boolean;
  quote: string;
  story_title: string;
  story_summary: string;
  full_story: string;
  story_link_text: string;
  storyLinkTouched: boolean;
  story_url: string;
  image_url: string;
  original_image_url: string;
  image_alt: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  focal_position: string;
  focal_position_x: number;
  focal_position_y: number;
  status: VolunteerStatus;
  show_on_homepage: boolean;
  display_order: number;
}

function createEmptyVolunteerForm(nextOrder: number): VolunteerFormState {
  return {
    id: null,
    name: '',
    slug: '',
    slugTouched: false,
    country: '',
    service_year: '2025 – 2026',
    role: '',
    placement_location: '',
    country_pair: 'Indonesia',
    countryPairTouched: false,
    quote: '',
    story_title: '',
    story_summary: '',
    full_story: '',
    story_link_text: 'Read Volunteer Story',
    storyLinkTouched: false,
    story_url: '',
    image_url: '/branding/volunteers/volunteer-laura-santos.webp',
    original_image_url: '/branding/volunteers/originals/volunteer-laura-santos.jpg',
    image_alt: '',
    image_original_name: 'volunteer-laura-santos.jpg',
    image_size_original: 0,
    image_size_optimized: 0,
    image_width: 1200,
    image_height: 900,
    focal_position: 'center',
    focal_position_x: 50,
    focal_position_y: 50,
    status: 'draft',
    show_on_homepage: true,
    display_order: nextOrder,
  };
}

function recordToFormState(v: VolunteerRecord): VolunteerFormState {
  const parsed = parseFocalPosition(v.focal_position);
  return {
    id: v.id,
    name: v.name,
    slug: v.slug,
    slugTouched: true,
    country: v.country,
    service_year: v.service_year,
    role: v.role,
    placement_location: v.placement_location,
    country_pair: v.country_pair,
    countryPairTouched: true,
    quote: v.quote,
    story_title: v.story_title,
    story_summary: v.story_summary,
    full_story: v.full_story,
    story_link_text: v.story_link_text,
    storyLinkTouched: true,
    story_url: v.story_url || '',
    image_url: v.image_url,
    original_image_url: v.original_image_url || v.image_url,
    image_alt: v.image_alt,
    image_original_name: v.image_original_name,
    image_size_original: v.image_size_original,
    image_size_optimized: v.image_size_optimized,
    image_width: v.image_width,
    image_height: v.image_height,
    focal_position: v.focal_position || 'center',
    focal_position_x: parsed.x,
    focal_position_y: parsed.y,
    status: v.status,
    show_on_homepage: v.show_on_homepage,
    display_order: v.display_order,
  };
}

export const InternationalVolunteersManager: React.FC = () => {
  const {
    volunteersBundle,
    isVolunteersLoading,
    availablePages,
    media,
    uploadVolunteerImage,
    selectVolunteerMediaImage,
    saveVolunteersSection,
    createVolunteerRecord,
    updateVolunteerRecord,
    deleteVolunteerRecord,
  } = useCms();

  const { getCmsIdField, patchCmsTranslations } = useLanguage();

  const [workspaceTab, setWorkspaceTab] = useState<ManagerWorkspaceTab>('profiles');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [previewSurface, setPreviewSurface] = useState<PreviewSurface>('carousel');
  const [previewVolunteerId, setPreviewVolunteerId] = useState<string>('');

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Section & Stats draft state
  const [sectionDraft, setSectionDraft] = useState<VolunteerSectionSettingsRecord>(
    volunteersBundle.settings
  );
  const [sectionIdDraft, setSectionIdDraft] = useState(() => ({
    section_eyebrow: getCmsIdField('volunteers', 'settings', 'section_eyebrow'),
    section_title: getCmsIdField('volunteers', 'settings', 'section_title'),
    section_description: getCmsIdField('volunteers', 'settings', 'section_description'),
    cta_primary_text: getCmsIdField('volunteers', 'settings', 'cta_primary_text'),
    cta_secondary_text: getCmsIdField('volunteers', 'settings', 'cta_secondary_text'),
  }));
  const [statsDraft, setStatsDraft] = useState<VolunteerStatRecord[]>(volunteersBundle.stats);
  const [statsIdMap, setStatsIdMap] = useState<Record<string, { suffix: string; label: string }>>(
    () => {
      const m: Record<string, { suffix: string; label: string }> = {};
      for (const st of volunteersBundle.stats) {
        m[st.id] = {
          suffix: getCmsIdField('volunteers', st.id, 'suffix'),
          label: getCmsIdField('volunteers', st.id, 'label'),
        };
      }
      return m;
    }
  );
  const [isSavingSection, setIsSavingSection] = useState(false);

  // Volunteer Editor state
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [volForm, setVolForm] = useState<VolunteerFormState>(() =>
    createEmptyVolunteerForm((volunteersBundle.volunteers?.length || 0) + 1)
  );
  const [volIdForm, setVolIdForm] = useState({
    country: '',
    role: '',
    placement_location: '',
    quote: '',
    story_title: '',
    story_summary: '',
    full_story: '',
    story_link_text: '',
  });
  const [isSavingVolunteer, setIsSavingVolunteer] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const focalCanvasRef = useRef<HTMLDivElement | null>(null);
  const isDraggingFocalRef = useRef<boolean>(false);

  useEffect(() => {
    setSectionDraft(volunteersBundle.settings);
    setStatsDraft(volunteersBundle.stats);
    setSectionIdDraft({
      section_eyebrow: getCmsIdField('volunteers', 'settings', 'section_eyebrow'),
      section_title: getCmsIdField('volunteers', 'settings', 'section_title'),
      section_description: getCmsIdField('volunteers', 'settings', 'section_description'),
      cta_primary_text: getCmsIdField('volunteers', 'settings', 'cta_primary_text'),
      cta_secondary_text: getCmsIdField('volunteers', 'settings', 'cta_secondary_text'),
    });
    const m: Record<string, { suffix: string; label: string }> = {};
    for (const st of volunteersBundle.stats) {
      m[st.id] = {
        suffix: getCmsIdField('volunteers', st.id, 'suffix'),
        label: getCmsIdField('volunteers', st.id, 'label'),
      };
    }
    setStatsIdMap(m);
  }, [volunteersBundle.settings, volunteersBundle.stats, getCmsIdField]);

  const showBanner = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    window.setTimeout(() => {
      setFeedback((curr) => (curr?.message === message ? null : curr));
    }, 5000);
  };

  const sortedVolunteers = useMemo(() => {
    return [...(volunteersBundle.volunteers || [])].sort(
      (a, b) => a.display_order - b.display_order
    );
  }, [volunteersBundle.volunteers]);

  const activeHomepageVolunteers = useMemo(() => {
    return sortedVolunteers.filter((v) => v.status === 'published' && v.show_on_homepage);
  }, [sortedVolunteers]);

  const filteredVolunteers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sortedVolunteers.filter((v) => {
      if (statusFilter !== 'all' && v.status !== statusFilter) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.country.toLowerCase().includes(q) ||
        v.role.toLowerCase().includes(q) ||
        v.placement_location.toLowerCase().includes(q)
      );
    });
  }, [sortedVolunteers, statusFilter, searchQuery]);

  // Real-time preview bundle combining current sectionDraft + statsDraft + live/editing volunteer
  const livePreviewBundle: InternationalVolunteersBundle = useMemo(() => {
    let previewVolunteers = [...sortedVolunteers];
    if (isEditorOpen && volForm.name.trim()) {
      const simulatedRecord: VolunteerRecord = {
        id: volForm.id || 'preview-new-volunteer',
        name: volForm.name.trim(),
        slug: volForm.slug || slugifyInput(volForm.name),
        country: volForm.country.trim() || 'International',
        service_year: volForm.service_year.trim(),
        role: volForm.role.trim(),
        placement_location: volForm.placement_location.trim(),
        country_pair:
          volForm.country_pair.trim() || `${volForm.country.trim() || 'Global'} ↔ Indonesia`,
        quote: volForm.quote.trim() || 'Walking alongside Indonesian communities.',
        story_title: volForm.story_title.trim(),
        story_summary: volForm.story_summary.trim(),
        full_story: volForm.full_story.trim(),
        story_link_text: volForm.story_link_text.trim() || 'Read Story',
        story_url: volForm.story_url.trim() || null,
        image_url: volForm.image_url,
        original_image_url: volForm.original_image_url,
        image_alt: volForm.image_alt || volForm.name,
        image_original_name: volForm.image_original_name,
        image_size_original: volForm.image_size_original,
        image_size_optimized: volForm.image_size_optimized,
        image_width: volForm.image_width,
        image_height: volForm.image_height,
        focal_position: volForm.focal_position,
        focal_position_x: volForm.focal_position_x,
        focal_position_y: volForm.focal_position_y,
        status: volForm.status,
        show_on_homepage: volForm.show_on_homepage,
        display_order: volForm.display_order,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      if (volForm.id) {
        previewVolunteers = previewVolunteers.map((item) =>
          item.id === volForm.id ? simulatedRecord : item
        );
      } else {
        previewVolunteers = [simulatedRecord, ...previewVolunteers];
      }
    }

    return {
      settings: sectionDraft,
      stats: statsDraft,
      volunteers: previewVolunteers,
    };
  }, [sortedVolunteers, isEditorOpen, volForm, sectionDraft, statsDraft]);

  const activePreviewVolunteer: VolunteerRecord | undefined = useMemo(() => {
    const pool = livePreviewBundle.volunteers;
    if (isEditorOpen && volForm.name.trim()) {
      const editingId = volForm.id || 'preview-new-volunteer';
      const matchEditing = pool.find((v) => v.id === editingId);
      if (matchEditing && (!previewVolunteerId || previewVolunteerId === editingId)) {
        return matchEditing;
      }
    }
    if (previewVolunteerId) {
      const explicit = pool.find((v) => v.id === previewVolunteerId);
      if (explicit) return explicit;
    }
    return pool.find((v) => v.status === 'published') || pool[0];
  }, [livePreviewBundle.volunteers, isEditorOpen, volForm.id, volForm.name, previewVolunteerId]);

  // Open Editor for New Volunteer
  const handleStartAddVolunteer = () => {
    setVolForm(createEmptyVolunteerForm(sortedVolunteers.length + 1));
    setVolIdForm({
      country: '',
      role: '',
      placement_location: '',
      quote: '',
      story_title: '',
      story_summary: '',
      full_story: '',
      story_link_text: '',
    });
    setIsEditorOpen(true);
    setWorkspaceTab('profiles');
  };

  // Open Editor for Existing Volunteer
  const handleStartEditVolunteer = (vol: VolunteerRecord) => {
    setVolForm(recordToFormState(vol));
    setVolIdForm({
      country: getCmsIdField('volunteers', vol.id, 'country'),
      role: getCmsIdField('volunteers', vol.id, 'role'),
      placement_location: getCmsIdField('volunteers', vol.id, 'placement_location'),
      quote: getCmsIdField('volunteers', vol.id, 'quote'),
      story_title: getCmsIdField('volunteers', vol.id, 'story_title'),
      story_summary: getCmsIdField('volunteers', vol.id, 'story_summary'),
      full_story: getCmsIdField('volunteers', vol.id, 'full_story'),
      story_link_text: getCmsIdField('volunteers', vol.id, 'story_link_text'),
    });
    setIsEditorOpen(true);
    setWorkspaceTab('profiles');
  };

  // Reorder Volunteer Up/Down
  const handleMoveVolunteer = async (indexInSorted: number, direction: -1 | 1) => {
    const targetIdx = indexInSorted + direction;
    if (targetIdx < 0 || targetIdx >= sortedVolunteers.length) return;

    const reordered = [...sortedVolunteers];
    const [moved] = reordered.splice(indexInSorted, 1);
    reordered.splice(targetIdx, 0, moved);

    setBusyRowId(moved.id);
    const res = await saveVolunteersSection({
      orderedVolunteerIds: reordered.map((v) => v.id),
    });
    setBusyRowId(null);

    if (res.success) {
      showBanner('success', `Urutan carousel "${moved.name}" berhasil diperbarui.`);
    } else {
      showBanner('error', res.error || 'Gagal memperbarui urutan volunteer.');
    }
  };

  // Quick Toggle Show on Homepage
  const handleToggleShowOnHomepage = async (vol: VolunteerRecord) => {
    setBusyRowId(vol.id);
    const res = await updateVolunteerRecord(vol.id, {
      show_on_homepage: !vol.show_on_homepage,
    });
    setBusyRowId(null);

    if (res.success) {
      showBanner(
        'success',
        !vol.show_on_homepage
          ? `"${vol.name}" ditampilkan pada carousel Homepage.`
          : `"${vol.name}" disembunyikan dari carousel Homepage.`
      );
    } else {
      showBanner('error', res.error || 'Gagal memperbarui tampilan Homepage.');
    }
  };

  // Quick Change Status (Draft / Published / Archived)
  const handleQuickStatusChange = async (vol: VolunteerRecord, nextStatus: VolunteerStatus) => {
    setBusyRowId(vol.id);
    const res = await updateVolunteerRecord(vol.id, { status: nextStatus });
    setBusyRowId(null);

    if (res.success) {
      showBanner(
        'success',
        `Status profil "${vol.name}" diubah menjadi ${nextStatus.toUpperCase()}.`
      );
    } else {
      showBanner('error', res.error || 'Gagal memperbarui status volunteer.');
    }
  };

  // Delete Volunteer (with inline confirmation)
  const handleConfirmDeleteVolunteer = async (vol: VolunteerRecord) => {
    setBusyRowId(vol.id);
    const res = await deleteVolunteerRecord(vol.id);
    setBusyRowId(null);
    setConfirmDeleteId(null);

    if (res.success) {
      if (isEditorOpen && volForm.id === vol.id) {
        setIsEditorOpen(false);
      }
      showBanner('success', `Profil volunteer "${vol.name}" telah dihapus.`);
    } else {
      showBanner('error', res.error || 'Gagal menghapus profil volunteer.');
    }
  };

  // Handle Photo File Upload (JPG, PNG, WEBP -> Auto WebP + Original Archived)
  const handleFileUploadChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      showBanner('error', 'Format foto harus berupa JPG, PNG, atau WEBP.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      showBanner('error', 'Ukuran file foto maksimal adalah 15 MB.');
      return;
    }

    setIsUploadingPhoto(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.readAsDataURL(file);
      });

      const defaultAlt =
        volForm.image_alt.trim() ||
        (volForm.name.trim()
          ? `${volForm.name.trim()} walking alongside local communities in ${
              volForm.placement_location.trim() || 'Indonesia'
            }`
          : file.name.replace(/\.[^.]+$/, ''));

      const res = await uploadVolunteerImage(file.name, file.type, dataBase64, defaultAlt);
      if (res.success && res.image) {
        const img = res.image;
        setVolForm((prev) => ({
          ...prev,
          image_url: img.image_url,
          original_image_url: img.original_image_url,
          image_original_name: img.image_original_name,
          image_size_original: img.image_size_original,
          image_size_optimized: img.image_size_optimized,
          image_width: img.image_width,
          image_height: img.image_height,
          image_alt: prev.image_alt.trim() || defaultAlt,
        }));
        showBanner(
          'success',
          `Foto berhasil dikonversi otomatis ke WebP (${formatFileSize(
            img.image_size_original
          )} → ${formatFileSize(img.image_size_optimized)}).`
        );
      } else {
        showBanner('error', res.error || 'Gagal mengunggah dan mengoptimasi foto.');
      }
    } catch (err: any) {
      showBanner('error', err.message || 'Gagal memproses file foto.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  // Select Photo from Media Library
  const handlePickFromMediaLibrary = async (mediaId: string) => {
    setIsUploadingPhoto(true);
    const res = await selectVolunteerMediaImage(mediaId);
    setIsUploadingPhoto(false);
    setIsMediaModalOpen(false);

    if (res.success && res.image) {
      const img = res.image;
      setVolForm((prev) => ({
        ...prev,
        image_url: img.image_url,
        original_image_url: img.original_image_url,
        image_original_name: img.image_original_name,
        image_size_original: img.image_size_original,
        image_size_optimized: img.image_size_optimized,
        image_width: img.image_width,
        image_height: img.image_height,
        image_alt: prev.image_alt.trim() || res.altText || prev.name || 'International Volunteer',
      }));
      showBanner('success', 'Foto dari Media Library berhasil dipilih.');
    } else {
      showBanner('error', res.error || 'Gagal memilih foto dari Media Library.');
    }
  };

  // Interactive Focal Point Pointer Handler
  const updateFocalFromPointer = (clientX: number, clientY: number) => {
    const rect = focalCanvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const rawY = ((clientY - rect.top) / rect.height) * 100;
    const encoded = encodeCustomFocalPosition(rawX, rawY);
    const parsed = parseFocalPosition(encoded);
    setVolForm((prev) => ({
      ...prev,
      focal_position: encoded,
      focal_position_x: parsed.x,
      focal_position_y: parsed.y,
    }));
  };

  // Save Volunteer Form (with explicit target status override if clicked "Save as Draft" or "Publish")
  const handleSaveVolunteerForm = async (overrideStatus?: VolunteerStatus) => {
    const finalStatus = overrideStatus || volForm.status;

    if (!volForm.name.trim()) {
      showBanner('error', 'Nama lengkap volunteer wajib diisi.');
      return;
    }
    if (!volForm.country.trim()) {
      showBanner('error', 'Negara asal volunteer wajib diisi.');
      return;
    }
    if (!volForm.quote.trim()) {
      showBanner('error', 'Kutipan singkat (quote) volunteer wajib diisi.');
      return;
    }
    if (!volForm.image_url.trim()) {
      showBanner('error', 'Foto volunteer wajib dipilih atau diunggah.');
      return;
    }

    const firstName = volForm.name.trim().split(/\s+/)[0] || 'Volunteer';
    const payload: Partial<VolunteerRecord> = {
      name: volForm.name.trim(),
      slug: volForm.slug.trim() || slugifyInput(volForm.name),
      country: volForm.country.trim(),
      service_year: volForm.service_year.trim() || '2025 – 2026',
      role: volForm.role.trim() || 'International Volunteer',
      placement_location: volForm.placement_location.trim() || 'Indonesia',
      country_pair: volForm.country_pair.trim() || `${volForm.country.trim()} ↔ Indonesia`,
      quote: volForm.quote.trim(),
      story_title:
        volForm.story_title.trim() ||
        `${volForm.name.trim()}: Walking Together in ${
          volForm.placement_location.trim() || 'Indonesia'
        }`,
      story_summary: volForm.story_summary.trim() || volForm.quote.trim(),
      full_story:
        volForm.full_story.trim() || volForm.story_summary.trim() || volForm.quote.trim(),
      story_link_text: volForm.story_link_text.trim() || `Read ${firstName}'s Story`,
      story_url: volForm.story_url.trim() ? volForm.story_url.trim() : null,
      image_url: volForm.image_url.trim(),
      original_image_url: volForm.original_image_url.trim() || volForm.image_url.trim(),
      image_alt:
        volForm.image_alt.trim() ||
        `${volForm.name.trim()} (${volForm.country.trim()}) in ${
          volForm.placement_location.trim() || 'Indonesia'
        }`,
      image_original_name: volForm.image_original_name || 'volunteer.webp',
      image_size_original: volForm.image_size_original,
      image_size_optimized: volForm.image_size_optimized,
      image_width: volForm.image_width,
      image_height: volForm.image_height,
      focal_position: volForm.focal_position,
      focal_position_x: volForm.focal_position_x,
      focal_position_y: volForm.focal_position_y,
      status: finalStatus,
      show_on_homepage: volForm.show_on_homepage,
      display_order: volForm.display_order,
    };

    setIsSavingVolunteer(true);
    const res = volForm.id
      ? await updateVolunteerRecord(volForm.id, payload)
      : await createVolunteerRecord(payload);

    if (res.success) {
      const savedId = volForm.id || res.volunteer?.id;
      if (savedId) {
        await patchCmsTranslations([
          {
            section: 'volunteers',
            recordId: savedId,
            en: {
              country: payload.country || '',
              role: payload.role || '',
              placement_location: payload.placement_location || '',
              quote: payload.quote || '',
              story_title: payload.story_title || '',
              story_summary: payload.story_summary || '',
              full_story: payload.full_story || '',
              story_link_text: payload.story_link_text || '',
            },
            id: {
              country: volIdForm.country.trim(),
              role: volIdForm.role.trim(),
              placement_location: volIdForm.placement_location.trim(),
              quote: volIdForm.quote.trim(),
              story_title: volIdForm.story_title.trim(),
              story_summary: volIdForm.story_summary.trim(),
              full_story: volIdForm.full_story.trim(),
              story_link_text: volIdForm.story_link_text.trim(),
            },
          },
        ]);
      }
      setIsSavingVolunteer(false);
      setIsEditorOpen(false);
      showBanner(
        'success',
        volForm.id
          ? `Profil "${payload.name}" (EN & ID) berhasil disimpan (${finalStatus.toUpperCase()}).`
          : `Profil volunteer baru "${payload.name}" (EN & ID) berhasil ditambahkan (${finalStatus.toUpperCase()}).`
      );
    } else {
      setIsSavingVolunteer(false);
      showBanner('error', res.error || 'Gagal menyimpan profil volunteer.');
    }
  };

  // Statistics List Handlers
  const handleAddStat = () => {
    if (statsDraft.length >= 9) {
      showBanner('error', 'Maksimal 9 item statistik dapat ditambahkan.');
      return;
    }
    const nowISO = new Date().toISOString();
    const newStat: VolunteerStatRecord = {
      id: `vstat-${Date.now().toString(36)}`,
      value: '12',
      suffix: '+',
      label: 'HOST COMMUNITIES',
      display_order: statsDraft.length + 1,
      is_active: true,
      created_at: nowISO,
      updated_at: nowISO,
    };
    setStatsDraft((prev) => [...prev, newStat]);
    setStatsIdMap((prev) => ({
      ...prev,
      [newStat.id]: { suffix: '+', label: 'KOMUNITAS TUAN RUMAH' },
    }));
  };

  const handleUpdateStatField = (
    id: string,
    field: keyof VolunteerStatRecord,
    value: string | boolean | number
  ) => {
    setStatsDraft((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleMoveStat = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= statsDraft.length) return;
    const copy = [...statsDraft];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    setStatsDraft(copy.map((s, i) => ({ ...s, display_order: i + 1 })));
  };

  const handleRemoveStat = (id: string) => {
    setStatsDraft((prev) =>
      prev.filter((s) => s.id !== id).map((s, i) => ({ ...s, display_order: i + 1 }))
    );
  };

  // Save Section Settings + Statistics + CTA
  const handleSaveSectionAndStats = async () => {
    if (!sectionDraft.section_title.trim()) {
      showBanner('error', 'Judul utama section wajib diisi.');
      return;
    }
    if (!sectionDraft.section_description.trim()) {
      showBanner('error', 'Deskripsi section wajib diisi.');
      return;
    }
    if (
      sectionDraft.cta_primary_is_active &&
      sectionDraft.cta_primary_destination_type === 'custom_url' &&
      !String(sectionDraft.cta_primary_url || '').trim()
    ) {
      showBanner('error', 'Masukkan Custom URL tujuan untuk Tombol CTA 1.');
      return;
    }
    if (
      sectionDraft.cta_secondary_is_active &&
      sectionDraft.cta_secondary_destination_type === 'custom_url' &&
      !String(sectionDraft.cta_secondary_url || '').trim()
    ) {
      showBanner('error', 'Masukkan Custom URL tujuan untuk Tombol CTA 2.');
      return;
    }

    setIsSavingSection(true);
    const res = await saveVolunteersSection({
      settings: sectionDraft,
      stats: statsDraft,
    });

    if (res.success) {
      await patchCmsTranslations([
        {
          section: 'volunteers',
          recordId: 'settings',
          en: {
            section_eyebrow: sectionDraft.section_eyebrow,
            section_title: sectionDraft.section_title,
            section_description: sectionDraft.section_description,
            cta_primary_text: sectionDraft.cta_primary_text,
            cta_secondary_text: sectionDraft.cta_secondary_text,
          },
          id: {
            section_eyebrow: sectionIdDraft.section_eyebrow,
            section_title: sectionIdDraft.section_title,
            section_description: sectionIdDraft.section_description,
            cta_primary_text: sectionIdDraft.cta_primary_text,
            cta_secondary_text: sectionIdDraft.cta_secondary_text,
          },
        },
        ...statsDraft.map((st) => ({
          section: 'volunteers',
          recordId: st.id,
          en: {
            suffix: st.suffix,
            label: st.label,
          },
          id: {
            suffix: statsIdMap[st.id]?.suffix ?? '',
            label: statsIdMap[st.id]?.label ?? '',
          },
        })),
      ]);
      setIsSavingSection(false);
      showBanner(
        'success',
        'Konten section, statistik program, dan tombol CTA (EN & ID) berhasil dipublikasikan.'
      );
    } else {
      setIsSavingSection(false);
      showBanner('error', res.error || 'Gagal menyimpan pengaturan section.');
    }
  };

  const savingsPercent =
    volForm.image_size_original > 0 &&
    volForm.image_size_optimized > 0 &&
    volForm.image_size_original > volForm.image_size_optimized
      ? Math.round(
          ((volForm.image_size_original - volForm.image_size_optimized) /
            volForm.image_size_original) *
            100
        )
      : null;

  const parsedCurrentFocal = parseFocalPosition(volForm.focal_position);

  return (
    <div id="international-volunteers-manager" className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* Header & Design-Lock Principle Summary */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-stone-200">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
            <span>Website Content</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#165B68]">International Volunteers</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-stone-600">
              <Lock className="w-3 h-3" />
              <span>Content Editable, Design Locked</span>
            </span>
          </div>
          <h1 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#221F1F] tracking-tight">
            International Volunteers Section Management
          </h1>
          <p className="text-sm text-stone-600 max-w-2xl leading-relaxed">
            Kelola profil international volunteers, urutan carousel otomatis, titik fokus foto
            (WebP teroptimasi), metrik dampak program, dan tujuan tombol CTA tanpa mengubah
            identitas visual WIJNA.
          </p>
        </div>

        {/* Summary Metrics (Tabular Numerals, Unboxed) */}
        <div className="flex flex-wrap items-center gap-6 text-xs text-stone-600 shrink-0">
          <div>
            <div className="font-sans text-xl font-extrabold text-[#165B68] tabular-nums">
              {activeHomepageVolunteers.length}
            </div>
            <div>Aktif di Carousel</div>
          </div>
          <div className="h-8 w-px bg-stone-200" aria-hidden="true" />
          <div>
            <div className="font-sans text-xl font-extrabold text-[#221F1F] tabular-nums">
              {sortedVolunteers.length}
            </div>
            <div>Total Profil</div>
          </div>
          <div className="h-8 w-px bg-stone-200" aria-hidden="true" />
          <div>
            <div className="font-sans text-xl font-extrabold text-[#3C5D24] tabular-nums">
              {statsDraft.filter((s) => s.is_active).length}
            </div>
            <div>Statistik Aktif</div>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`px-4 py-3 rounded-lg border text-xs font-semibold flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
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
            className="text-current opacity-70 hover:opacity-100 cursor-pointer"
            aria-label="Tutup pesan"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Workspace Segmented Controls + Primary Action */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
          <button
            type="button"
            id="vol-tab-profiles"
            onClick={() => setWorkspaceTab('profiles')}
            className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              workspaceTab === 'profiles'
                ? 'bg-white text-[#221F1F] shadow-xs'
                : 'text-stone-600 hover:text-[#221F1F]'
            }`}
          >
            Profil Volunteer &amp; Carousel ({sortedVolunteers.length})
          </button>
          <button
            type="button"
            id="vol-tab-section"
            onClick={() => setWorkspaceTab('section')}
            className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              workspaceTab === 'section'
                ? 'bg-white text-[#221F1F] shadow-xs'
                : 'text-stone-600 hover:text-[#221F1F]'
            }`}
          >
            Konten Section, Statistik &amp; CTA
          </button>
          <button
            type="button"
            id="vol-tab-preview"
            onClick={() => setWorkspaceTab('preview')}
            className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1.5 ${
              workspaceTab === 'preview'
                ? 'bg-white text-[#221F1F] shadow-xs'
                : 'text-stone-600 hover:text-[#221F1F]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Live Preview</span>
          </button>
        </div>

        <button
          type="button"
          id="btn-add-volunteer"
          onClick={handleStartAddVolunteer}
          className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124A55] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Volunteer Baru</span>
        </button>
      </div>

      {/* ================================================================ */}
      {/* TAB 1: VOLUNTEER PROFILES & AUTOMATIC CAROUSEL MANAGEMENT        */}
      {/* ================================================================ */}
      {workspaceTab === 'profiles' && (
        <div className="space-y-8">
          {/* Volunteer Profile Editor Panel (Add / Edit) */}
          {isEditorOpen && (
            <div
              id="volunteer-profile-editor"
              className="border border-stone-300 rounded-xl bg-stone-50/60 p-6 sm:p-8 space-y-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-200">
                <div>
                  <div className="text-xs font-semibold text-[#165B68]">
                    {volForm.id ? 'Edit Profil & Cerita Volunteer' : 'Tambah Profil & Cerita Volunteer Baru'} · Jenis Cerita Tersendiri
                  </div>
                  <h2 className="font-sans text-xl font-extrabold text-[#221F1F]">
                    {volForm.name.trim() || 'Profil International Volunteer'}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewVolunteerId(volForm.id || 'preview-new-volunteer');
                      setPreviewSurface('story_page');
                      setWorkspaceTab('preview');
                    }}
                    className="px-3 py-1.5 rounded-lg border border-[#165B68]/30 bg-white hover:bg-stone-100 text-xs font-bold text-[#165B68] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Pratinjau Halaman Cerita</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditorOpen(false)}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 bg-white hover:bg-stone-100 text-xs font-bold text-stone-700 cursor-pointer whitespace-nowrap"
                  >
                    Tutup Editor
                  </button>
                </div>
              </div>

              {/* 1. Basic Information */}
              <div className="space-y-4">
                <h3 className="font-sans text-sm font-extrabold text-[#221F1F]">
                  01. Informasi Dasar Volunteer
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      value={volForm.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        const first = val.trim().split(/\s+/)[0] || 'Volunteer';
                        setVolForm((prev) => ({
                          ...prev,
                          name: val,
                          slug: prev.slugTouched ? prev.slug : slugifyInput(val),
                          story_link_text: prev.storyLinkTouched
                            ? prev.story_link_text
                            : `Read ${first}'s Story`,
                        }));
                      }}
                      placeholder="Contoh: Laura Mendes"
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Tahun / Periode Pelayanan
                    </label>
                    <input
                      type="text"
                      value={volForm.service_year}
                      onChange={(e) =>
                        setVolForm((prev) => ({ ...prev, service_year: e.target.value }))
                      }
                      placeholder="Contoh: 2025 – 2026"
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F] tabular-nums focus:outline-none focus:border-[#165B68]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Relasi Negara (Kartu Bawah)
                    </label>
                    <input
                      type="text"
                      value={volForm.country_pair}
                      onChange={(e) =>
                        setVolForm((prev) => ({
                          ...prev,
                          country_pair: e.target.value,
                          countryPairTouched: true,
                        }))
                      }
                      placeholder="Contoh: Brazil ↔ Indonesia"
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                    />
                  </div>
                </div>

                <BilingualField
                  label="Negara Asal (Origin Country)"
                  requiredEn
                  compact
                  valueId={volIdForm.country}
                  valueEn={volForm.country}
                  onChangeId={(val) => setVolIdForm((prev) => ({ ...prev, country: val }))}
                  onChangeEn={(val) =>
                    setVolForm((prev) => ({
                      ...prev,
                      country: val,
                      country_pair: prev.countryPairTouched
                        ? prev.country_pair
                        : val.trim()
                          ? `${val.trim()} ↔ Indonesia`
                          : 'Indonesia',
                    }))
                  }
                  placeholderId="Contoh: Brasil"
                  placeholderEn="Example: Brazil"
                />

                <BilingualField
                  label="Peran / Bidang Pelayanan (Role)"
                  compact
                  valueId={volIdForm.role}
                  valueEn={volForm.role}
                  onChangeId={(val) => setVolIdForm((prev) => ({ ...prev, role: val }))}
                  onChangeEn={(val) => setVolForm((prev) => ({ ...prev, role: val }))}
                  placeholderId="Contoh: Pendidik Komunitas"
                  placeholderEn="Example: Community Educator"
                />

                <BilingualField
                  label="Lokasi Penempatan (Placement Location)"
                  compact
                  valueId={volIdForm.placement_location}
                  valueEn={volForm.placement_location}
                  onChangeId={(val) =>
                    setVolIdForm((prev) => ({ ...prev, placement_location: val }))
                  }
                  onChangeEn={(val) =>
                    setVolForm((prev) => ({ ...prev, placement_location: val }))
                  }
                  placeholderId="Contoh: Yogyakarta"
                  placeholderEn="Example: Yogyakarta"
                />

                <BilingualField
                  label="Teks Link pada Kartu Volunteer (Story Link Text)"
                  compact
                  valueId={volIdForm.story_link_text}
                  valueEn={volForm.story_link_text}
                  onChangeId={(val) =>
                    setVolIdForm((prev) => ({ ...prev, story_link_text: val }))
                  }
                  onChangeEn={(val) =>
                    setVolForm((prev) => ({
                      ...prev,
                      story_link_text: val,
                      storyLinkTouched: true,
                    }))
                  }
                  placeholderId="Contoh: Baca Kisah Laura"
                  placeholderEn="Example: Read Laura's Story"
                />

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Slug Halaman Cerita Khusus Volunteer (`#/volunteers/{volForm.slug || 'slug'}`)
                  </label>
                  <input
                    type="text"
                    value={volForm.slug}
                    onChange={(e) =>
                      setVolForm((prev) => ({
                        ...prev,
                        slug: slugifyInput(e.target.value),
                        slugTouched: true,
                      }))
                    }
                    placeholder="laura-mendes-yogyakarta"
                    className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs font-mono text-stone-700 focus:outline-none focus:border-[#165B68]"
                  />
                </div>
              </div>

              {/* 2. Story & Quote Information */}
              <div className="space-y-4 pt-6 border-t border-stone-200">
                <div>
                  <h3 className="font-sans text-sm font-extrabold text-[#221F1F]">
                    02. Kutipan &amp; Cerita Refleksi Volunteer (Jenis Cerita Tersendiri)
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Cerita volunteer ditampilkan pada halaman baca khusus volunteer (
                    <span className="font-mono text-[#165B68]">#/volunteers/{volForm.slug || 'slug'}</span>
                    ) dengan dossier asal negara, periode pelayanan, dan navigasi antar-volunteer —
                    terpisah dari berita atau cerita lapangan komunitas umum.
                  </p>
                </div>

                <BilingualField
                  label="Kutipan Singkat pada Kartu Carousel & Pull-Quote (Quote)"
                  requiredEn
                  multiline
                  rows={2}
                  valueId={volIdForm.quote}
                  valueEn={volForm.quote}
                  onChangeId={(val) => setVolIdForm((prev) => ({ ...prev, quote: val }))}
                  onChangeEn={(val) => setVolForm((prev) => ({ ...prev, quote: val }))}
                  placeholderId="Contoh: Berjalan bersama para ibu dan pemuda di Yogyakarta mengajarkan saya..."
                  placeholderEn="Example: Walking alongside mothers and youth in Yogyakarta taught me..."
                />

                <BilingualField
                  label="Judul Halaman Cerita Volunteer (Story Title)"
                  valueId={volIdForm.story_title}
                  valueEn={volForm.story_title}
                  onChangeId={(val) => setVolIdForm((prev) => ({ ...prev, story_title: val }))}
                  onChangeEn={(val) => setVolForm((prev) => ({ ...prev, story_title: val }))}
                  placeholderId="Judul artikel refleksi lengkap volunteer (Bahasa Indonesia)"
                  placeholderEn="Full volunteer reflection story title (English)"
                />

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Link Tujuan Kustom (Opsional — kosongkan untuk halaman cerita khusus volunteer)
                  </label>
                  <input
                    type="text"
                    value={volForm.story_url}
                    onChange={(e) =>
                      setVolForm((prev) => ({ ...prev, story_url: e.target.value }))
                    }
                    placeholder="Kosongkan untuk #/volunteers/{slug} atau isi URL eksternal https://..."
                    className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs text-stone-700 focus:outline-none focus:border-[#165B68]"
                  />
                </div>

                <BilingualField
                  label="Ringkasan Cerita (Lead Paragraph)"
                  multiline
                  rows={2}
                  valueId={volIdForm.story_summary}
                  valueEn={volForm.story_summary}
                  onChangeId={(val) => setVolIdForm((prev) => ({ ...prev, story_summary: val }))}
                  onChangeEn={(val) => setVolForm((prev) => ({ ...prev, story_summary: val }))}
                  placeholderId="Ringkasan pengalaman pelayanan dan pembelajaran lintas budaya..."
                  placeholderEn="Summary of service experience and cross-cultural learning..."
                />

                <BilingualField
                  label="Isi Cerita Lengkap (Pisahkan paragraf dengan baris kosong)"
                  multiline
                  rows={5}
                  valueId={volIdForm.full_story}
                  valueEn={volForm.full_story}
                  onChangeId={(val) => setVolIdForm((prev) => ({ ...prev, full_story: val }))}
                  onChangeEn={(val) => setVolForm((prev) => ({ ...prev, full_story: val }))}
                  placeholderId="Tuliskan cerita lengkap perjalanan volunteer dalam Bahasa Indonesia..."
                  placeholderEn="Write the full volunteer journey story in English..."
                />
              </div>

              {/* 3. Photo Upload (Auto WebP) & Focal Point + 3-Frame Preview */}
              <div className="space-y-5 pt-6 border-t border-stone-200">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-sans text-sm font-extrabold text-[#221F1F]">
                      03. Foto Volunteer, Optimasi WebP &amp; Titik Fokus (Focal Point)
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Unggah JPG, PNG, atau WEBP — sistem otomatis mengarsipkan file asli dan
                      mengonversi ke WebP ringan.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileUploadChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isUploadingPhoto}
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-2 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingPhoto ? 'Mengoptimasi...' : 'Unggah Foto Baru'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsMediaModalOpen(true)}
                      className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Pilih dari Media Library</span>
                    </button>
                  </div>
                </div>

                {/* Metadata & Compression Telemetry */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left: Interactive Focal Point Selector */}
                  <div className="lg:col-span-6 space-y-3">
                    <div className="flex items-center justify-between text-xs text-stone-600">
                      <span className="font-bold text-[#221F1F] inline-flex items-center gap-1.5">
                        <Crosshair className="w-3.5 h-3.5 text-[#165B68]" />
                        <span>Klik / Geser Titik Fokus Wajah pada Foto</span>
                      </span>
                      <span className="font-mono tabular-nums text-stone-500">
                        {parsedCurrentFocal.label}
                      </span>
                    </div>

                    <ImageProportionGuide
                      src={volForm.image_url}
                      alt={volForm.image_alt || volForm.name || 'Volunteer preview'}
                      aspectClass="aspect-[4/3]"
                      focalPosition={volForm.focal_position}
                      onFocalChange={(next) => {
                        const parsed = parseFocalPosition(next);
                        setVolForm((prev) => ({
                          ...prev,
                          focal_position: next,
                          focal_position_x: parsed.x,
                          focal_position_y: parsed.y,
                        }));
                      }}
                      allowDeviceSwitch
                    />

                    {/* 3x3 Preset Grid */}
                    <div>
                      <div className="text-[11px] font-bold text-stone-500 mb-1.5">
                        Preset Posisi Cepat (Grid 3×3):
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {HERO_FOCAL_PRESETS.map((preset) => {
                          const isSelected = volForm.focal_position === preset.value;
                          return (
                            <button
                              key={preset.value}
                              type="button"
                              onClick={() =>
                                setVolForm((prev) => ({
                                  ...prev,
                                  focal_position: preset.value,
                                  focal_position_x: preset.x,
                                  focal_position_y: preset.y,
                                }))
                              }
                              className={`px-2.5 py-1.5 rounded text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                isSelected
                                  ? 'bg-[#165B68] text-white'
                                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right: 3-Frame Crop Preview + Alt Text + WebP File Telemetry */}
                  <div className="lg:col-span-6 space-y-4">
                    <div className="text-xs font-bold text-[#221F1F]">
                      Pratinjau Pemotongan Gambar Otomatis:
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {/* 1. Main Volunteer Card */}
                      <div className="space-y-1.5">
                        <div className="w-full h-32 bg-stone-200 overflow-hidden border border-stone-300">
                          <img
                            src={volForm.image_url}
                            alt="Main card crop preview"
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                              volForm.focal_position
                            )}`}
                           loading="lazy" decoding="async" />
                        </div>
                        <div className="text-[11px] font-semibold text-stone-600">
                          Main Volunteer Card
                        </div>
                      </div>

                      {/* 2. Next Volunteer Preview */}
                      <div className="space-y-1.5">
                        <div className="relative w-full h-32 bg-stone-200 overflow-hidden border border-stone-300">
                          <img
                            src={volForm.image_url}
                            alt="Next volunteer card preview"
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                              volForm.focal_position
                            )}`}
                           loading="lazy" decoding="async" />
                          <div className="absolute inset-0 bg-black/20" />
                          <div className="absolute top-1/2 left-2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#F8B416] text-[#221F1F] flex items-center justify-center">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </div>
                        </div>
                        <div className="text-[11px] font-semibold text-stone-600">
                          Next Volunteer Preview
                        </div>
                      </div>

                      {/* 3. Mobile View */}
                      <div className="space-y-1.5">
                        <div className="w-full h-32 bg-stone-200 overflow-hidden border border-stone-300 max-w-[116px]">
                          <img
                            src={volForm.image_url}
                            alt="Mobile card crop preview"
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                              volForm.focal_position
                            )}`}
                           loading="lazy" decoding="async" />
                        </div>
                        <div className="text-[11px] font-semibold text-stone-600">
                          Mobile View
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1.5">
                        Alt Text Aksesibilitas Gambar *
                      </label>
                      <input
                        type="text"
                        value={volForm.image_alt}
                        onChange={(e) =>
                          setVolForm((prev) => ({ ...prev, image_alt: e.target.value }))
                        }
                        placeholder="Deskripsi foto untuk pembaca layar (screen reader)"
                        className="w-full px-3.5 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                      />
                    </div>

                    {/* File Optimization Summary */}
                    <div className="p-3.5 rounded-lg bg-white border border-stone-200 text-xs text-stone-600 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-semibold text-[#221F1F]">Format Publikasi:</span>
                        <span className="font-mono text-[#165B68] font-bold">WebP</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          Dimensi: {volForm.image_width || 1200}×{volForm.image_height || 900} px
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                        <span>Ukuran Asli: {formatFileSize(volForm.image_size_original)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#3C5D24]">
                          Ukuran WebP: {formatFileSize(volForm.image_size_optimized)}
                        </span>
                        {savingsPercent !== null && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-700 font-semibold">
                              Hemat {savingsPercent}%
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Status, Homepage Visibility & Save Controls */}
              <div className="pt-6 border-t border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-5">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-stone-700">Status:</label>
                    <select
                      value={volForm.status}
                      onChange={(e) =>
                        setVolForm((prev) => ({
                          ...prev,
                          status: e.target.value as VolunteerStatus,
                        }))
                      }
                      className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-bold text-[#221F1F]"
                    >
                      <option value="draft">Draft (Belum Tampil Publik)</option>
                      <option value="published">Published (Tayang Publik)</option>
                      <option value="archived">Archived (Diarsipkan)</option>
                    </select>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[#221F1F] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={volForm.show_on_homepage}
                      onChange={(e) =>
                        setVolForm((prev) => ({
                          ...prev,
                          show_on_homepage: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 accent-[#165B68]"
                    />
                    <span>Tampilkan di Carousel Homepage</span>
                  </label>

                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-stone-700">Urutan:</label>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, sortedVolunteers.length + 1)}
                      value={volForm.display_order}
                      onChange={(e) =>
                        setVolForm((prev) => ({
                          ...prev,
                          display_order: Math.max(1, Number(e.target.value) || 1),
                        }))
                      }
                      className="w-16 px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-bold text-[#221F1F] tabular-nums"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isSavingVolunteer}
                    onClick={() => handleSaveVolunteerForm('draft')}
                    className="px-4 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-[#221F1F] cursor-pointer whitespace-nowrap"
                  >
                    Simpan sebagai Draft
                  </button>
                  {volForm.id && volForm.status !== 'archived' && (
                    <button
                      type="button"
                      disabled={isSavingVolunteer}
                      onClick={() => handleSaveVolunteerForm('archived')}
                      className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-stone-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>Arsipkan</span>
                    </button>
                  )}
                  <button
                    type="button"
                    id="btn-publish-volunteer"
                    disabled={isSavingVolunteer}
                    onClick={() => handleSaveVolunteerForm('published')}
                    className="px-5 py-2 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-60 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    {isSavingVolunteer ? 'Menyimpan...' : 'Simpan & Publikasikan'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Automatic Carousel Sequence Strip */}
          <div className="p-4 rounded-lg border border-stone-200 bg-stone-50 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#221F1F]">
                Urutan Otomatis Carousel Homepage (Published + Show on Homepage):
              </span>
              <span className="text-stone-500">
                Kartu kanan (&ldquo;Next · Negara&rdquo;) otomatis menampilkan volunteer urutan
                berikutnya.
              </span>
            </div>
            {activeHomepageVolunteers.length > 0 ? (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-700">
                {activeHomepageVolunteers.map((v, idx) => (
                  <React.Fragment key={v.id}>
                    {idx > 0 && (
                      <span className="text-stone-400" aria-hidden="true">
                        →
                      </span>
                    )}
                    <span className="tabular-nums">
                      <strong className="text-[#165B68]">0{idx + 1}.</strong> {v.name} ({v.country})
                    </span>
                  </React.Fragment>
                ))}
              </div>
            ) : (
              <p className="text-xs text-amber-800">
                Belum ada volunteer berstatus Published yang diaktifkan pada Homepage.
              </p>
            )}
          </div>

          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
              {(['all', 'published', 'draft', 'archived'] as StatusFilter[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-white text-[#221F1F] shadow-xs'
                      : 'text-stone-600 hover:text-[#221F1F]'
                  }`}
                >
                  {st === 'all'
                    ? 'Semua'
                    : st === 'published'
                      ? 'Published'
                      : st === 'draft'
                        ? 'Draft'
                        : 'Archived'}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama, negara, lokasi..."
                className="w-full pl-8 pr-3 py-2 rounded-lg border border-stone-200 bg-white text-xs text-[#221F1F] focus:outline-none focus:border-[#165B68]"
              />
            </div>
          </div>

          {/* Volunteer Profiles List Table */}
          {isVolunteersLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-16 rounded-lg border border-stone-200 bg-stone-50 animate-pulse"
                />
              ))}
            </div>
          ) : filteredVolunteers.length === 0 ? (
            <div className="p-10 text-center border border-stone-200 rounded-lg bg-stone-50 space-y-3">
              <p className="text-sm font-semibold text-stone-700">
                Tidak ada profil volunteer yang sesuai dengan filter saat ini.
              </p>
              <button
                type="button"
                onClick={handleStartAddVolunteer}
                className="px-4 py-2 rounded-lg bg-[#165B68] text-white text-xs font-bold cursor-pointer"
              >
                Tambah Profil Volunteer Pertama
              </button>
            </div>
          ) : (
            <div className="border border-stone-200 rounded-lg divide-y divide-stone-200 bg-white">
              {filteredVolunteers.map((vol) => {
                const indexInAll = sortedVolunteers.findIndex((item) => item.id === vol.id);
                const isBusy = busyRowId === vol.id;
                const isConfirmingDelete = confirmDeleteId === vol.id;

                return (
                  <div
                    key={vol.id}
                    className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-stone-50/70 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-4 min-w-0">
                      {/* Order Controls */}
                      <div className="flex flex-col items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={indexInAll <= 0 || isBusy}
                          onClick={() => handleMoveVolunteer(indexInAll, -1)}
                          aria-label={`Naikkan urutan ${vol.name}`}
                          className="p-1 rounded text-stone-500 hover:text-[#221F1F] hover:bg-stone-200/60 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-mono font-bold text-stone-500 tabular-nums">
                          {String(vol.display_order).padStart(2, '0')}
                        </span>
                        <button
                          type="button"
                          disabled={indexInAll >= sortedVolunteers.length - 1 || isBusy}
                          onClick={() => handleMoveVolunteer(indexInAll, 1)}
                          aria-label={`Turunkan urutan ${vol.name}`}
                          className="p-1 rounded text-stone-500 hover:text-[#221F1F] hover:bg-stone-200/60 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Thumbnail */}
                      <div className="w-20 h-14 bg-stone-200 overflow-hidden border border-stone-200 shrink-0">
                        <img
                          src={vol.image_url}
                          alt={vol.image_alt || vol.name}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                            vol.focal_position
                          )}`}
                         loading="lazy" decoding="async" />
                      </div>

                      {/* Clean Unboxed Metadata */}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                          <span className="font-sans text-sm font-extrabold text-[#221F1F]">
                            {vol.name}
                          </span>
                          <span className="text-stone-400" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-semibold text-[#165B68]">{vol.country}</span>
                          <span className="text-stone-400" aria-hidden="true">
                            ·
                          </span>
                          <span
                            className={`font-bold uppercase tracking-wider ${
                              vol.status === 'published'
                                ? 'text-emerald-700'
                                : vol.status === 'draft'
                                  ? 'text-amber-700'
                                  : 'text-stone-500'
                            }`}
                          >
                            {vol.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-stone-500">
                          <span>{vol.role}</span>
                          <span aria-hidden="true">·</span>
                          <span>{vol.placement_location}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{vol.service_year}</span>
                          <span aria-hidden="true">·</span>
                          <span>{vol.country_pair}</span>
                        </div>

                        <p className="text-xs italic text-stone-600 line-clamp-1">
                          &ldquo;{vol.quote}&rdquo;
                        </p>
                        <div className="text-[11px] font-mono text-stone-400">
                          #/volunteers/{vol.slug}
                        </div>
                      </div>
                    </div>

                    {/* Row Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0 pl-10 lg:pl-0">
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 mr-2 cursor-pointer whitespace-nowrap">
                        <input
                          type="checkbox"
                          disabled={isBusy}
                          checked={vol.show_on_homepage}
                          onChange={() => handleToggleShowOnHomepage(vol)}
                          className="w-3.5 h-3.5 accent-[#165B68]"
                        />
                        <span>Homepage</span>
                      </label>

                      <button
                        type="button"
                        onClick={() => {
                          setPreviewVolunteerId(vol.id);
                          setPreviewSurface('story_page');
                          setWorkspaceTab('preview');
                        }}
                        className="px-2.5 py-1.5 rounded border border-stone-200 bg-white hover:bg-stone-100 text-[#165B68] text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <BookOpen className="w-3 h-3" />
                        <span>Cerita</span>
                      </button>

                      {vol.status !== 'published' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQuickStatusChange(vol, 'published')}
                          className="px-2.5 py-1.5 rounded border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          Publish
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQuickStatusChange(vol, 'draft')}
                          className="px-2.5 py-1.5 rounded border border-stone-200 bg-white hover:bg-stone-100 text-stone-700 text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          Set Draft
                        </button>
                      )}

                      {vol.status !== 'archived' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQuickStatusChange(vol, 'archived')}
                          className="px-2.5 py-1.5 rounded border border-stone-200 bg-white hover:bg-stone-100 text-stone-600 text-xs font-bold cursor-pointer whitespace-nowrap"
                        >
                          Arsip
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleStartEditVolunteer(vol)}
                        className="px-3 py-1.5 rounded border border-stone-200 bg-white hover:bg-stone-100 text-[#221F1F] text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                      </button>

                      {!isConfirmingDelete ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(vol.id)}
                          aria-label={`Hapus ${vol.name}`}
                          className="p-1.5 rounded border border-stone-200 text-stone-500 hover:text-red-700 hover:border-red-200 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleConfirmDeleteVolunteer(vol)}
                            className="px-2.5 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            Konfirmasi Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 rounded border border-stone-200 bg-white text-stone-600 text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            Batal
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 2: SECTION CONTENT, PROGRAM STATISTICS & CTA BUTTONS          */}
      {/* ================================================================ */}
      {workspaceTab === 'section' && (
        <div className="space-y-10">
          {/* A. Section Heading & Description */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-sans text-base font-extrabold text-[#221F1F]">
                  01. Konten Utama Section
                </h2>
                <p className="text-xs text-stone-500">
                  Tipografi, warna teks, dan pattern dekoratif pada kolom kanan dikunci mengikuti
                  identitas WIJNA.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#221F1F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={sectionDraft.is_active}
                  onChange={(e) =>
                    setSectionDraft((prev) => ({ ...prev, is_active: e.target.checked }))
                  }
                  className="w-4 h-4 accent-[#165B68]"
                />
                <span>Tampilkan Section di Halaman Utama</span>
              </label>
            </div>

            <BilingualField
              label="Label / Eyebrow Section"
              compact
              valueId={sectionIdDraft.section_eyebrow}
              valueEn={sectionDraft.section_eyebrow}
              onChangeId={(val) =>
                setSectionIdDraft((prev) => ({ ...prev, section_eyebrow: val }))
              }
              onChangeEn={(val) =>
                setSectionDraft((prev) => ({ ...prev, section_eyebrow: val }))
              }
              placeholderId="Contoh: Solidaritas Lintas Budaya"
              placeholderEn="Example: Cross-Cultural Solidarity"
            />

            <BilingualField
              label="Judul Section (Section Title)"
              requiredEn
              valueId={sectionIdDraft.section_title}
              valueEn={sectionDraft.section_title}
              onChangeId={(val) =>
                setSectionIdDraft((prev) => ({ ...prev, section_title: val }))
              }
              onChangeEn={(val) =>
                setSectionDraft((prev) => ({ ...prev, section_title: val }))
              }
              placeholderId="Contoh: Relawan internasional berjalan bersama."
              placeholderEn="Example: International volunteers walking together."
            />

            <BilingualField
              label="Deskripsi Section (Section Description)"
              requiredEn
              multiline
              rows={3}
              valueId={sectionIdDraft.section_description}
              valueEn={sectionDraft.section_description}
              onChangeId={(val) =>
                setSectionIdDraft((prev) => ({ ...prev, section_description: val }))
              }
              onChangeEn={(val) =>
                setSectionDraft((prev) => ({ ...prev, section_description: val }))
              }
              placeholderId="Relawan internasional berjalan berdampingan dengan komunitas di Indonesia..."
              placeholderEn="International volunteers walk alongside Indonesian communities..."
            />
          </section>

          {/* B. Program Statistics Management */}
          <section className="space-y-4 pt-8 border-t border-stone-200">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-sans text-base font-extrabold text-[#221F1F]">
                  02. Statistik Program (Program Statistics)
                </h2>
                <p className="text-xs text-stone-500">
                  Kelola angka, suffix (mis. `+` atau `YRS`), label (Bahasa Indonesia &amp; English),
                  urutan, dan status aktif metrik.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddStat}
                className="px-3.5 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Statistik</span>
              </button>
            </div>

            <div className="border border-stone-200 rounded-lg divide-y divide-stone-200 bg-white">
              {statsDraft.map((st, idx) => (
                <div key={st.id} className="p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveStat(idx, -1)}
                          className="p-1 rounded text-stone-500 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                          aria-label="Naikkan statistik"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === statsDraft.length - 1}
                          onClick={() => handleMoveStat(idx, 1)}
                          className="p-1 rounded text-stone-500 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                          aria-label="Turunkan statistik"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <label className="text-xs font-bold text-stone-700">Angka:</label>
                      <input
                        type="text"
                        value={st.value}
                        onChange={(e) => handleUpdateStatField(st.id, 'value', e.target.value)}
                        placeholder="180"
                        className="w-24 px-3 py-1.5 rounded border border-stone-300 text-xs font-bold tabular-nums text-[#221F1F]"
                      />
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={st.is_active}
                          onChange={(e) =>
                            handleUpdateStatField(st.id, 'is_active', e.target.checked)
                          }
                          className="w-3.5 h-3.5 accent-[#165B68]"
                        />
                        <span>Aktif</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleRemoveStat(st.id)}
                        className="p-1.5 rounded text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label={`Hapus statistik ${st.label}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
                    <div className="lg:col-span-5">
                      <BilingualField
                        label="Suffix (+ / THN / YRS)"
                        compact
                        valueId={statsIdMap[st.id]?.suffix ?? ''}
                        valueEn={st.suffix}
                        onChangeId={(val) =>
                          setStatsIdMap((prev) => ({
                            ...prev,
                            [st.id]: { label: prev[st.id]?.label ?? '', suffix: val },
                          }))
                        }
                        onChangeEn={(val) => handleUpdateStatField(st.id, 'suffix', val)}
                        placeholderId="+ / THN"
                        placeholderEn="+ / YRS"
                      />
                    </div>
                    <div className="lg:col-span-7">
                      <BilingualField
                        label="Label Statistik"
                        compact
                        valueId={statsIdMap[st.id]?.label ?? ''}
                        valueEn={st.label}
                        onChangeId={(val) =>
                          setStatsIdMap((prev) => ({
                            ...prev,
                            [st.id]: { suffix: prev[st.id]?.suffix ?? '', label: val },
                          }))
                        }
                        onChangeEn={(val) => handleUpdateStatField(st.id, 'label', val)}
                        placeholderId="RELAWAN"
                        placeholderEn="VOLUNTEERS"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* C. Call to Action Buttons (Button 1 & Button 2) */}
          <section className="space-y-6 pt-8 border-t border-stone-200">
            <div>
              <h2 className="font-sans text-base font-extrabold text-[#221F1F]">
                03. Pengaturan Tombol Call to Action (Button 1 &amp; Button 2)
              </h2>
              <p className="text-xs text-stone-500">
                Bentuk dan warna tombol dikunci sesuai sistem desain WIJNA. Admin mengatur teks,
                status aktif, dan tujuan halaman.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Button 1 */}
              <div className="p-5 rounded-lg border border-stone-200 bg-stone-50/60 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#221F1F]">
                    Button 1 — Outline Pill (Default: Meet our volunteers)
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sectionDraft.cta_primary_is_active}
                      onChange={(e) =>
                        setSectionDraft((prev) => ({
                          ...prev,
                          cta_primary_is_active: e.target.checked,
                        }))
                      }
                      className="w-3.5 h-3.5 accent-[#165B68]"
                    />
                    <span>Aktif</span>
                  </label>
                </div>

                <BilingualField
                  label="Teks Tombol 1"
                  compact
                  valueId={sectionIdDraft.cta_primary_text}
                  valueEn={sectionDraft.cta_primary_text}
                  onChangeId={(val) =>
                    setSectionIdDraft((prev) => ({ ...prev, cta_primary_text: val }))
                  }
                  onChangeEn={(val) =>
                    setSectionDraft((prev) => ({ ...prev, cta_primary_text: val }))
                  }
                  placeholderId="Temui relawan kami"
                  placeholderEn="Meet our volunteers"
                />

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Tipe Tujuan Tombol 1
                  </label>
                  <select
                    value={sectionDraft.cta_primary_destination_type}
                    onChange={(e) =>
                      setSectionDraft((prev) => ({
                        ...prev,
                        cta_primary_destination_type: e.target
                          .value as VolunteerCtaDestinationType,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-[#221F1F]"
                  >
                    <option value="volunteer_listing">
                      Direktori Cerita Volunteer (#/volunteers)
                    </option>
                    <option value="internal_page">Halaman Internal Website</option>
                    <option value="application_page">
                      Halaman Informasi Pendaftaran Volunteer (#/global-service-learning)
                    </option>
                    <option value="form">Formulir Pendaftaran / Kemitraan</option>
                    <option value="custom_url">Custom URL Eksternal</option>
                  </select>
                </div>

                {sectionDraft.cta_primary_destination_type === 'internal_page' && (
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Pilih Halaman Internal
                    </label>
                    <select
                      value={sectionDraft.cta_primary_page_id || 'volunteers'}
                      onChange={(e) =>
                        setSectionDraft((prev) => ({
                          ...prev,
                          cta_primary_page_id: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                    >
                      {availablePages.map((pg) => (
                        <option key={pg.id} value={pg.id}>
                          {pg.group} — {pg.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {sectionDraft.cta_primary_destination_type === 'custom_url' && (
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Custom URL Tujuan *
                    </label>
                    <input
                      type="url"
                      value={sectionDraft.cta_primary_url || ''}
                      onChange={(e) =>
                        setSectionDraft((prev) => ({ ...prev, cta_primary_url: e.target.value }))
                      }
                      placeholder="https://example.org/volunteers"
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                    />
                  </div>
                )}

                <label className="inline-flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sectionDraft.cta_primary_open_in_new_tab}
                    onChange={(e) =>
                      setSectionDraft((prev) => ({
                        ...prev,
                        cta_primary_open_in_new_tab: e.target.checked,
                      }))
                    }
                    className="w-3.5 h-3.5 accent-[#165B68]"
                  />
                  <span>Buka link pada tab baru (New Tab)</span>
                </label>
              </div>

              {/* Button 2 */}
              <div className="p-5 rounded-lg border border-stone-200 bg-stone-50/60 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#221F1F]">
                    Button 2 — Solid Charcoal Pill (Default: Become an International Volunteer)
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sectionDraft.cta_secondary_is_active}
                      onChange={(e) =>
                        setSectionDraft((prev) => ({
                          ...prev,
                          cta_secondary_is_active: e.target.checked,
                        }))
                      }
                      className="w-3.5 h-3.5 accent-[#165B68]"
                    />
                    <span>Aktif</span>
                  </label>
                </div>

                <BilingualField
                  label="Teks Tombol 2"
                  compact
                  valueId={sectionIdDraft.cta_secondary_text}
                  valueEn={sectionDraft.cta_secondary_text}
                  onChangeId={(val) =>
                    setSectionIdDraft((prev) => ({ ...prev, cta_secondary_text: val }))
                  }
                  onChangeEn={(val) =>
                    setSectionDraft((prev) => ({ ...prev, cta_secondary_text: val }))
                  }
                  placeholderId="Menjadi Relawan Internasional"
                  placeholderEn="Become an International Volunteer"
                />

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Tipe Tujuan Tombol 2
                  </label>
                  <select
                    value={sectionDraft.cta_secondary_destination_type}
                    onChange={(e) =>
                      setSectionDraft((prev) => ({
                        ...prev,
                        cta_secondary_destination_type: e.target
                          .value as VolunteerCtaDestinationType,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-[#221F1F]"
                  >
                    <option value="application_page">
                      Halaman Informasi Pendaftaran Volunteer (#/global-service-learning)
                    </option>
                    <option value="form">Formulir Pendaftaran / Kemitraan</option>
                    <option value="volunteer_listing">
                      Direktori Cerita Volunteer (#/volunteers)
                    </option>
                    <option value="internal_page">Halaman Internal Website</option>
                    <option value="custom_url">Custom URL Eksternal</option>
                  </select>
                </div>

                {sectionDraft.cta_secondary_destination_type === 'internal_page' && (
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Pilih Halaman Internal
                    </label>
                    <select
                      value={sectionDraft.cta_secondary_page_id || 'global-service-learning'}
                      onChange={(e) =>
                        setSectionDraft((prev) => ({
                          ...prev,
                          cta_secondary_page_id: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                    >
                      {availablePages.map((pg) => (
                        <option key={pg.id} value={pg.id}>
                          {pg.group} — {pg.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {sectionDraft.cta_secondary_destination_type === 'custom_url' && (
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Custom URL Tujuan *
                    </label>
                    <input
                      type="url"
                      value={sectionDraft.cta_secondary_url || ''}
                      onChange={(e) =>
                        setSectionDraft((prev) => ({ ...prev, cta_secondary_url: e.target.value }))
                      }
                      placeholder="https://forms.example.org/wijna-volunteer"
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-xs text-[#221F1F]"
                    />
                  </div>
                )}

                <label className="inline-flex items-center gap-2 text-xs text-stone-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sectionDraft.cta_secondary_open_in_new_tab}
                    onChange={(e) =>
                      setSectionDraft((prev) => ({
                        ...prev,
                        cta_secondary_open_in_new_tab: e.target.checked,
                      }))
                    }
                    className="w-3.5 h-3.5 accent-[#165B68]"
                  />
                  <span>Buka link pada tab baru (New Tab)</span>
                </label>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setWorkspaceTab('preview')}
                className="px-4 py-2.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-100 text-xs font-bold text-[#221F1F] cursor-pointer whitespace-nowrap"
              >
                Pratinjau Sebelum Simpan
              </button>
              <button
                type="button"
                id="btn-save-volunteers-section"
                disabled={isSavingSection}
                onClick={handleSaveSectionAndStats}
                className="px-5 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-60 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                {isSavingSection ? 'Menyimpan...' : 'Simpan & Publikasikan Pengaturan Section'}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB 3: LIVE DESKTOP & MOBILE PREVIEW                             */}
      {/* ================================================================ */}
      {workspaceTab === 'preview' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-lg border border-stone-200 bg-stone-50">
            <div className="flex flex-wrap items-center gap-3">
              {/* Surface Switcher: Homepage Carousel vs Dedicated Volunteer Story Page */}
              <div className="inline-flex items-center gap-1 p-1 bg-white rounded-lg border border-stone-200">
                <button
                  type="button"
                  onClick={() => setPreviewSurface('carousel')}
                  className={`px-3 py-1.5 rounded text-xs font-bold cursor-pointer whitespace-nowrap ${
                    previewSurface === 'carousel'
                      ? 'bg-[#165B68] text-white'
                      : 'text-stone-600 hover:text-[#221F1F]'
                  }`}
                >
                  Carousel Section (Homepage)
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewSurface('story_page')}
                  className={`px-3 py-1.5 rounded text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    previewSurface === 'story_page'
                      ? 'bg-[#165B68] text-white'
                      : 'text-stone-600 hover:text-[#221F1F]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Halaman Cerita Volunteer</span>
                </button>
              </div>

              {previewSurface === 'story_page' && livePreviewBundle.volunteers.length > 0 && (
                <select
                  value={activePreviewVolunteer?.id || ''}
                  onChange={(e) => setPreviewVolunteerId(e.target.value)}
                  aria-label="Pilih volunteer untuk pratinjau cerita"
                  className="px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-bold text-[#221F1F]"
                >
                  {livePreviewBundle.volunteers.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.country}) — #/volunteers/{v.slug}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-white rounded-lg border border-stone-200">
              <button
                type="button"
                onClick={() => setPreviewViewport('desktop')}
                className={`px-3 py-1.5 rounded text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  previewViewport === 'desktop'
                    ? 'bg-[#165B68] text-white'
                    : 'text-stone-600 hover:text-[#221F1F]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewViewport('mobile')}
                className={`px-3 py-1.5 rounded text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  previewViewport === 'mobile'
                    ? 'bg-[#165B68] text-white'
                    : 'text-stone-600 hover:text-[#221F1F]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile (390px)</span>
              </button>
            </div>
          </div>

          <div
            className={`mx-auto border border-stone-300 rounded-xl overflow-hidden bg-[#F9F8F4] ${
              previewViewport === 'mobile' ? 'max-w-[390px]' : 'w-full'
            }`}
          >
            {previewSurface === 'carousel' ? (
              <InternationalVolunteersSectionView
                bundle={livePreviewBundle}
                availablePages={availablePages}
                isPreview={true}
                previewViewport={previewViewport}
              />
            ) : (
              <VolunteerStoryPage
                previewVolunteer={activePreviewVolunteer}
                previewStats={statsDraft}
                isPreview={true}
                previewViewport={previewViewport}
              />
            )}
          </div>
        </div>
      )}

      {/* Media Library Picker Modal */}
      {isMediaModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pilih Foto Volunteer dari Media Library"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-xl border border-stone-200 max-w-3xl w-full max-h-[82vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="font-sans text-base font-extrabold text-[#221F1F]">
                Pilih Foto dari Media Library
              </h3>
              <button
                type="button"
                onClick={() => setIsMediaModalOpen(false)}
                className="p-1.5 rounded hover:bg-stone-100 text-stone-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {media.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePickFromMediaLibrary(item.id)}
                  className="text-left border border-stone-200 hover:border-[#165B68] rounded-lg overflow-hidden bg-stone-50 group cursor-pointer"
                >
                  <div className="aspect-[4/3] bg-stone-200 overflow-hidden">
                    <img
                      src={item.url}
                      alt={item.altText || item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                     loading="lazy" decoding="async" />
                  </div>
                  <div className="p-2">
                    <div className="text-xs font-semibold text-[#221F1F] truncate">{item.name}</div>
                    <div className="text-[11px] text-stone-500 tabular-nums">
                      {formatFileSize(item.sizeBytes)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
