import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Upload,
  FolderOpen,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Monitor,
  Smartphone,
  Check,
  RotateCcw,
  Save,
  Crosshair,
  ExternalLink,
  Link2,
  Ban,
  ArrowUpRight,
  Search,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useLanguage } from '../../context/LanguageContext';
import { BilingualField } from './BilingualField';
import {
  ImpactThematicBundle,
  ThematicAreaRecord,
  DisplayedSdgRecord,
  ThematicSdgRelationRecord,
  ThematicDestinationType,
  MediaItem,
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
  OFFICIAL_UN_SDGS,
  getOfficialSdgByNumber,
  getLockedThematicAreaTheme,
  getSdgGridColsClass,
} from '../../utils/sdgCatalog';
import { ImageProportionGuide } from './ImageProportionGuide';
import { SymmetricalPattern } from '../SymmetricalPattern';

function cloneBundle(bundle: ImpactThematicBundle): ImpactThematicBundle {
  return {
    section: { ...bundle.section },
    thematic_areas: (bundle.thematic_areas || [])
      .map((a) => ({ ...a }))
      .sort((a, b) => a.display_order - b.display_order)
      .map((a, idx) => ({
        ...a,
        display_order: idx + 1,
        area_number: String(idx + 1).padStart(2, '0'),
      })),
    sdgs: (bundle.sdgs || [])
      .map((s) => ({ ...s }))
      .sort((a, b) => a.display_order - b.display_order)
      .map((s, idx) => ({ ...s, display_order: idx + 1 })),
    sdg_relations: (bundle.sdg_relations || []).map((r) => ({ ...r })),
  };
}

export const ImpactThematicManager: React.FC = () => {
  const {
    impactThematic,
    isImpactThematicLoading,
    availablePages,
    media,
    uploadThematicImage,
    selectThematicMediaImage,
    saveImpactThematic,
  } = useCms();
  const { getCmsIdField, patchCmsTranslations } = useLanguage();

  const [draft, setDraft] = useState<ImpactThematicBundle>(() => cloneBundle(impactThematic));
  const [idCopy, setIdCopy] = useState<{
    section_title: string;
    section_subtitle: string;
    areas: Record<string, { label: string; title: string; description: string }>;
  }>(() => ({
    section_title: getCmsIdField('thematic', 'section', 'section_title'),
    section_subtitle: getCmsIdField('thematic', 'section', 'section_subtitle'),
    areas: Object.fromEntries(
      (impactThematic.thematic_areas || []).map((a) => [
        a.id,
        {
          label: getCmsIdField('thematic', a.id, 'label'),
          title: getCmsIdField('thematic', a.id, 'title'),
          description: getCmsIdField('thematic', a.id, 'description'),
        },
      ])
    ),
  }));
  const [selectedAreaId, setSelectedAreaId] = useState<string>(
    () => impactThematic.thematic_areas[0]?.id || 'thematic-area-01'
  );
  const [isDirty, setIsDirty] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // Interactive Focal Point State
  const [isDraggingFocal, setIsDraggingFocal] = useState(false);
  const [showOverlayInFocalBox, setShowOverlayInFocalBox] = useState(false);
  const focalFrameRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Media Library Picker Modal State
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaCategoryFilter, setMediaCategoryFilter] = useState<string>('all');
  const [isSelectingMediaId, setIsSelectingMediaId] = useState<string | null>(null);

  // SDG Add Dropdown State
  const [sdgToAdd, setSdgToAdd] = useState<number>(1);

  // Full Section Preview Viewport State
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [brokenPreviewImages, setBrokenPreviewImages] = useState<Record<string, boolean>>({});

  // Sync from context when freshly loaded and no unsaved local edits exist
  useEffect(() => {
    if (!isDirty && impactThematic) {
      const cloned = cloneBundle(impactThematic);
      setDraft(cloned);
      setIdCopy({
        section_title: getCmsIdField('thematic', 'section', 'section_title'),
        section_subtitle: getCmsIdField('thematic', 'section', 'section_subtitle'),
        areas: Object.fromEntries(
          cloned.thematic_areas.map((a) => [
            a.id,
            {
              label: getCmsIdField('thematic', a.id, 'label'),
              title: getCmsIdField('thematic', a.id, 'title'),
              description: getCmsIdField('thematic', a.id, 'description'),
            },
          ])
        ),
      });
      if (!cloned.thematic_areas.some((a) => a.id === selectedAreaId)) {
        setSelectedAreaId(cloned.thematic_areas[0]?.id || 'thematic-area-01');
      }
    }
  }, [impactThematic, isDirty, selectedAreaId, getCmsIdField]);

  // Pick first available unadded SDG for the dropdown
  const unaddedSdgs = useMemo(() => {
    const existingNums = new Set(draft.sdgs.map((s) => s.sdg_number));
    return OFFICIAL_UN_SDGS.filter((def) => !existingNums.has(def.number));
  }, [draft.sdgs]);

  useEffect(() => {
    if (unaddedSdgs.length > 0 && !unaddedSdgs.some((s) => s.number === sdgToAdd)) {
      setSdgToAdd(unaddedSdgs[0].number);
    }
  }, [unaddedSdgs, sdgToAdd]);

  const selectedAreaIndex = useMemo(() => {
    const idx = draft.thematic_areas.findIndex((a) => a.id === selectedAreaId);
    return idx >= 0 ? idx : 0;
  }, [draft.thematic_areas, selectedAreaId]);

  const selectedArea: ThematicAreaRecord | undefined = draft.thematic_areas[selectedAreaIndex];
  const selectedLockedTheme = getLockedThematicAreaTheme(selectedAreaIndex);

  const corePages = useMemo(
    () => availablePages.filter((p) => p.group === 'Halaman Utama Website'),
    [availablePages]
  );
  const storyPages = useMemo(
    () => availablePages.filter((p) => p.group === 'Halaman Cerita & Artikel'),
    [availablePages]
  );

  // Filter photographic media items (exclude SVG/ICO icons for photo cards)
  const photoMediaItems = useMemo(() => {
    return (media || []).filter((m) => {
      const lowerUrl = String(m.url || '').toLowerCase();
      const lowerMime = String(m.mimeType || '').toLowerCase();
      if (
        lowerMime.includes('svg') ||
        lowerMime.includes('icon') ||
        lowerUrl.endsWith('.svg') ||
        lowerUrl.endsWith('.ico')
      ) {
        return false;
      }
      if (mediaCategoryFilter !== 'all' && m.category !== mediaCategoryFilter) {
        return false;
      }
      if (mediaSearch.trim()) {
        const q = mediaSearch.toLowerCase();
        return (
          m.name.toLowerCase().includes(q) ||
          (m.altText || '').toLowerCase().includes(q) ||
          (m.caption || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [media, mediaCategoryFilter, mediaSearch]);

  const markDirty = () => {
    setIsDirty(true);
    setFeedback(null);
  };

  // Section Heading Updaters
  const updateSectionField = <K extends keyof ImpactThematicBundle['section']>(
    key: K,
    value: ImpactThematicBundle['section'][K]
  ) => {
    markDirty();
    setDraft((prev) => ({
      ...prev,
      section: {
        ...prev.section,
        [key]: value,
      },
    }));
  };

  // Selected Thematic Area Updater
  const updateAreaField = <K extends keyof ThematicAreaRecord>(
    areaId: string,
    key: K,
    value: ThematicAreaRecord[K]
  ) => {
    markDirty();
    setDraft((prev) => ({
      ...prev,
      thematic_areas: prev.thematic_areas.map((a) =>
        a.id === areaId ? { ...a, [key]: value } : a
      ),
    }));
  };

  const handleDestinationTypeChange = (areaId: string, destType: ThematicDestinationType) => {
    markDirty();
    setDraft((prev) => ({
      ...prev,
      thematic_areas: prev.thematic_areas.map((a) => {
        if (a.id !== areaId) return a;
        return {
          ...a,
          destination_type: destType,
          page_id: destType === 'internal_page' ? a.page_id || 'our-work' : null,
          custom_url: destType === 'custom_url' ? a.custom_url || 'https://' : null,
          open_in_new_tab: destType === 'custom_url' ? a.open_in_new_tab : false,
        };
      }),
    }));
  };

  // Reorder Thematic Areas
  const moveThematicArea = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= draft.thematic_areas.length) return;
    markDirty();
    setDraft((prev) => {
      const next = [...prev.thematic_areas];
      const [moved] = next.splice(index, 1);
      next.splice(targetIdx, 0, moved);
      const renumbered = next.map((item, idx) => ({
        ...item,
        display_order: idx + 1,
        area_number: String(idx + 1).padStart(2, '0'),
      }));
      return { ...prev, thematic_areas: renumbered };
    });
  };

  // Upload & WebP Optimize Handler
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !selectedArea) return;

    const validMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validMimes.includes(file.type.toLowerCase())) {
      setFeedback({
        type: 'error',
        message: 'Format gambar tidak didukung. Gunakan file JPG/JPEG, PNG, atau WEBP.',
      });
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setFeedback({
        type: 'error',
        message: 'Ukuran file melebihi batas maksimal 15 MB.',
      });
      return;
    }

    setIsUploading(true);
    setFeedback(null);

    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
        reader.readAsDataURL(file);
      });

      const res = await uploadThematicImage(file.name, file.type, base64Data);
      if (res.success && res.image) {
        markDirty();
        const img = res.image;
        setBrokenPreviewImages((prev) => ({ ...prev, [selectedArea.id]: false }));
        setDraft((prev) => ({
          ...prev,
          thematic_areas: prev.thematic_areas.map((a) =>
            a.id === selectedArea.id
              ? {
                  ...a,
                  image_url: img.image_url,
                  image_original_name: img.image_original_name,
                  image_size_original: img.image_size_original,
                  image_size_optimized: img.image_size_optimized,
                  image_width: img.image_width,
                  image_height: img.image_height,
                  image_alt: a.image_alt || selectedArea.title,
                }
              : a
          ),
        }));
        setFeedback({
          type: 'success',
          message: `Gambar berhasil dioptimalkan ke WEBP (${formatFileSize(
            img.image_size_original
          )} → ${formatFileSize(img.image_size_optimized)}). Klik "Simpan & Publikasikan" untuk menerapkan ke website.`,
        });
      } else {
        setFeedback({
          type: 'error',
          message: res.error || 'Gagal mengoptimalkan gambar.',
        });
      }
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'Gagal membaca atau mengunggah gambar.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Select from Media Library Handler
  const handleSelectFromMediaLibrary = async (item: MediaItem) => {
    if (!selectedArea) return;
    setIsSelectingMediaId(item.id);
    setFeedback(null);
    try {
      const res = await selectThematicMediaImage(item.id);
      if (res.success && res.image) {
        const img = res.image;
        markDirty();
        setBrokenPreviewImages((prev) => ({ ...prev, [selectedArea.id]: false }));
        setDraft((prev) => ({
          ...prev,
          thematic_areas: prev.thematic_areas.map((a) =>
            a.id === selectedArea.id
              ? {
                  ...a,
                  image_url: img.image_url,
                  image_original_name: img.image_original_name,
                  image_size_original: img.image_size_original,
                  image_size_optimized: img.image_size_optimized,
                  image_width: img.image_width,
                  image_height: img.image_height,
                  image_alt: res.altText || a.image_alt || selectedArea.title,
                }
              : a
          ),
        }));
        setIsMediaModalOpen(false);
        setFeedback({
          type: 'success',
          message: `Gambar "${img.image_original_name}" dipilih dari Media Library dan siap dipublikasikan.`,
        });
      } else {
        setFeedback({
          type: 'error',
          message: res.error || 'Gagal memilih gambar dari Media Library.',
        });
      }
    } finally {
      setIsSelectingMediaId(null);
    }
  };

  // Interactive Focal Point Pointer Calculation
  const updateFocalFromPointer = (clientX: number, clientY: number) => {
    if (!focalFrameRef.current || !selectedArea) return;
    const rect = focalFrameRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const pctX = ((clientX - rect.left) / rect.width) * 100;
    const pctY = ((clientY - rect.top) / rect.height) * 100;
    const encoded = encodeCustomFocalPosition(pctX, pctY);
    updateAreaField(selectedArea.id, 'focal_position', encoded);
  };

  // SDG Strip Management Handlers
  const handleAddDisplayedSdg = () => {
    if (!sdgToAdd) return;
    if (draft.sdgs.some((s) => s.sdg_number === sdgToAdd)) return;
    markDirty();
    const newEntry: DisplayedSdgRecord = {
      id: `sdg-display-${String(sdgToAdd).padStart(2, '0')}`,
      sdg_number: sdgToAdd,
      display_order: draft.sdgs.length + 1,
      is_active: true,
    };
    setDraft((prev) => ({
      ...prev,
      sdgs: [...prev.sdgs, newEntry],
    }));
  };

  const handleRemoveDisplayedSdg = (sdgNumber: number) => {
    markDirty();
    setDraft((prev) => ({
      ...prev,
      sdgs: prev.sdgs
        .filter((s) => s.sdg_number !== sdgNumber)
        .map((s, idx) => ({ ...s, display_order: idx + 1 })),
      sdg_relations: prev.sdg_relations.filter((r) => r.sdg_number !== sdgNumber),
    }));
  };

  const handleToggleSdgActive = (sdgNumber: number) => {
    markDirty();
    setDraft((prev) => ({
      ...prev,
      sdgs: prev.sdgs.map((s) =>
        s.sdg_number === sdgNumber ? { ...s, is_active: !s.is_active } : s
      ),
    }));
  };

  const handleMoveDisplayedSdg = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= draft.sdgs.length) return;
    markDirty();
    setDraft((prev) => {
      const next = [...prev.sdgs];
      const [moved] = next.splice(index, 1);
      next.splice(targetIdx, 0, moved);
      return {
        ...prev,
        sdgs: next.map((s, idx) => ({ ...s, display_order: idx + 1 })),
      };
    });
  };

  // Toggle relation between a Thematic Area and an Official UN SDG
  const isAreaLinkedToSdg = (areaId: string, sdgNumber: number): boolean => {
    return draft.sdg_relations.some(
      (rel) => rel.thematic_area_id === areaId && rel.sdg_number === sdgNumber && rel.is_active
    );
  };

  const toggleAreaSdgRelation = (areaId: string, sdgNumber: number) => {
    markDirty();
    setDraft((prev) => {
      const existingIdx = prev.sdg_relations.findIndex(
        (r) => r.thematic_area_id === areaId && r.sdg_number === sdgNumber
      );
      let nextRelations: ThematicSdgRelationRecord[];
      if (existingIdx >= 0) {
        const current = prev.sdg_relations[existingIdx];
        if (current.is_active) {
          nextRelations = prev.sdg_relations.filter((_, i) => i !== existingIdx);
        } else {
          nextRelations = prev.sdg_relations.map((r, i) =>
            i === existingIdx ? { ...r, is_active: true } : r
          );
        }
      } else {
        nextRelations = [
          ...prev.sdg_relations,
          {
            id: `rel-${areaId}-sdg-${sdgNumber}`,
            thematic_area_id: areaId,
            sdg_number: sdgNumber,
            display_order: prev.sdg_relations.length + 1,
            is_active: true,
          },
        ];
      }

      // If Admin links an SDG that is not yet in displayed sdgs, automatically add it so it appears on the strip
      const alreadyDisplayed = prev.sdgs.some((s) => s.sdg_number === sdgNumber);
      const isNowLinked = nextRelations.some(
        (r) => r.thematic_area_id === areaId && r.sdg_number === sdgNumber && r.is_active
      );
      const nextSdgs =
        !alreadyDisplayed && isNowLinked
          ? [
              ...prev.sdgs,
              {
                id: `sdg-display-${String(sdgNumber).padStart(2, '0')}`,
                sdg_number: sdgNumber,
                display_order: prev.sdgs.length + 1,
                is_active: true,
              },
            ]
          : prev.sdgs;

      return {
        ...prev,
        sdgs: nextSdgs,
        sdg_relations: nextRelations.map((r, idx) => ({ ...r, display_order: idx + 1 })),
      };
    });
  };

  const handleResetChanges = () => {
    setDraft(cloneBundle(impactThematic));
    setIdCopy({
      section_title: getCmsIdField('thematic', 'section', 'section_title'),
      section_subtitle: getCmsIdField('thematic', 'section', 'section_subtitle'),
      areas: Object.fromEntries(
        (impactThematic.thematic_areas || []).map((a) => [
          a.id,
          {
            label: getCmsIdField('thematic', a.id, 'label'),
            title: getCmsIdField('thematic', a.id, 'title'),
            description: getCmsIdField('thematic', a.id, 'description'),
          },
        ])
      ),
    });
    setIsDirty(false);
    setFeedback(null);
  };

  const handleSaveAndPublish = async () => {
    setFeedback(null);

    if (!draft.section.section_title.trim()) {
      setFeedback({ type: 'error', message: 'Section Title wajib diisi.' });
      return;
    }

    for (const area of draft.thematic_areas) {
      if (area.is_active) {
        if (!area.label.trim() || !area.title.trim() || !area.description.trim()) {
          setSelectedAreaId(area.id);
          setFeedback({
            type: 'error',
            message: `Lengkapi Label, Judul, dan Deskripsi pada Area ${area.area_number}.`,
          });
          return;
        }
        if (!area.image_url.trim() || !area.image_alt.trim()) {
          setSelectedAreaId(area.id);
          setFeedback({
            type: 'error',
            message: `Pastikan Background Image dan Alt Text terisi pada Area ${area.area_number}.`,
          });
          return;
        }
        if (area.destination_type === 'internal_page' && !area.page_id) {
          setSelectedAreaId(area.id);
          setFeedback({
            type: 'error',
            message: `Pilih halaman internal tujuan untuk Area ${area.area_number}.`,
          });
          return;
        }
        if (area.destination_type === 'custom_url' && !area.custom_url?.trim()) {
          setSelectedAreaId(area.id);
          setFeedback({
            type: 'error',
            message: `Masukkan alamat Custom URL untuk Area ${area.area_number}, atau pilih Tanpa Link.`,
          });
          return;
        }
      }
    }

    setIsSaving(true);
    const res = await saveImpactThematic(draft);

    if (res.success && res.data) {
      await patchCmsTranslations([
        {
          section: 'thematic',
          recordId: 'section',
          en: {
            section_title: res.data.section.section_title,
            section_subtitle: res.data.section.section_subtitle,
          },
          id: {
            section_title: idCopy.section_title.trim(),
            section_subtitle: idCopy.section_subtitle.trim(),
          },
        },
        ...res.data.thematic_areas.map((a) => ({
          section: 'thematic',
          recordId: a.id,
          en: {
            label: a.label,
            title: a.title,
            description: a.description,
          },
          id: {
            label: (idCopy.areas[a.id]?.label || '').trim(),
            title: (idCopy.areas[a.id]?.title || '').trim(),
            description: (idCopy.areas[a.id]?.description || '').trim(),
          },
        })),
      ]);
      setIsSaving(false);
      setDraft(cloneBundle(res.data));
      setIsDirty(false);
      setFeedback({
        type: 'success',
        message:
          'Perubahan Impact & Thematic Areas (Bahasa Indonesia & English) berhasil disimpan ke database dan langsung diterapkan pada website publik.',
      });
    } else {
      setIsSaving(false);
      setFeedback({
        type: 'error',
        message: res.error || 'Gagal menyimpan perubahan Impact & Thematic Areas.',
      });
    }
  };

  if (isImpactThematicLoading && !draft.thematic_areas.length) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="h-8 w-80 bg-stone-100 rounded animate-pulse" />
        <div className="h-44 w-full bg-stone-100 rounded-xl animate-pulse" />
        <div className="h-96 w-full bg-stone-100 rounded-xl animate-pulse" />
      </div>
    );
  }

  const parsedFocal = parseFocalPosition(selectedArea?.focal_position);
  const activePreviewAreas = draft.thematic_areas
    .filter((a) => a.is_active)
    .sort((a, b) => a.display_order - b.display_order);
  const activePreviewSdgs = draft.sdgs
    .filter((s) => s.is_active)
    .sort((a, b) => a.display_order - b.display_order);

  return (
    <div id="impact-thematic-manager" className="max-w-6xl mx-auto space-y-10 pb-16">
      {/* Top Page Header & Action Controls */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 pb-6 border-b border-stone-200">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#221F1F]">
            Impact &amp; Thematic Areas Management
          </h1>
          <p className="text-sm text-stone-600 max-w-2xl leading-relaxed">
            Kelola konten section{' '}
            <strong className="font-semibold text-[#221F1F]">
              Working with Communities for Sustainable Change
            </strong>
            , tiga kartu Fokus Strategis, serta tampilan dan relasi kartu SDGs resmi PBB.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 pt-1 tabular-nums">
            <span>Prinsip: Content Editable, Design Locked</span>
            <span aria-hidden="true">·</span>
            <span>
              {activePreviewAreas.length} dari {draft.thematic_areas.length} Fokus Strategis Aktif
            </span>
            <span aria-hidden="true">·</span>
            <span>{activePreviewSdgs.length} Kartu SDG Aktif</span>
            {isDirty && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-amber-700">Perubahan belum disimpan</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetChanges}
            disabled={!isDirty || isSaving}
            className="px-4 py-2.5 rounded-lg border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-100 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Perubahan</span>
          </button>

          <button
            type="button"
            id="btn-save-impact-thematic"
            onClick={handleSaveAndPublish}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124B56] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Menyimpan...' : 'Simpan & Publikasikan'}</span>
          </button>
        </div>
      </div>

      {/* Status / Validation Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`px-4 py-3 rounded-lg border text-xs font-medium flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-current opacity-70 hover:opacity-100 cursor-pointer shrink-0"
            aria-label="Tutup pesan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 1. SECTION HEADING MANAGEMENT                                         */}
      {/* ===================================================================== */}
      <section aria-labelledby="heading-section-title" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 id="heading-section-title" className="text-base font-bold text-[#221F1F]">
              01. Section Heading
            </h2>
            <p className="text-xs text-stone-500">
              Ubah judul utama dan subjudul opsional. Ukuran huruf, warna, posisi, dan ornamen
              batik dikunci sesuai identitas WIJNA.
            </p>
          </div>

          <button
            type="button"
            onClick={() => updateSectionField('is_active', !draft.section.is_active)}
            className={`px-3.5 py-2 rounded-lg border text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              draft.section.is_active
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-stone-300 bg-stone-100 text-stone-600'
            }`}
          >
            {draft.section.is_active ? (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Section Aktif di Homepage</span>
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Section Nonaktif (Disembunyikan)</span>
              </>
            )}
          </button>
        </div>

        <div className="border border-stone-200 rounded-xl p-5 sm:p-6 bg-white space-y-4">
          <BilingualField
            label="Section Title"
            valueId={idCopy.section_title}
            valueEn={draft.section.section_title}
            onChangeId={(val) => {
              markDirty();
              setIdCopy((prev) => ({ ...prev, section_title: val }));
            }}
            onChangeEn={(val) => updateSectionField('section_title', val)}
            placeholderId="Bekerja Bersama Komunitas untuk Perubahan Berkelanjutan"
            placeholderEn="Working with Communities for Sustainable Change"
            requiredEn
          />

          <BilingualField
            label="Optional Subtitle"
            valueId={idCopy.section_subtitle}
            valueEn={draft.section.section_subtitle}
            onChangeId={(val) => {
              markDirty();
              setIdCopy((prev) => ({ ...prev, section_subtitle: val }));
            }}
            onChangeEn={(val) => updateSectionField('section_subtitle', val)}
            placeholderId="Kosongkan jika hanya menampilkan judul utama..."
            placeholderEn="Leave empty to display only the main heading..."
          />
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. THEMATIC AREAS / FOKUS STRATEGIS (3 CARDS)                         */}
      {/* ===================================================================== */}
      <section aria-labelledby="heading-thematic-areas" className="space-y-4">
        <div>
          <h2 id="heading-thematic-areas" className="text-base font-bold text-[#221F1F]">
            02. Thematic Areas / Fokus Strategis
          </h2>
          <p className="text-xs text-stone-500">
            Kelola urutan, label kategori, judul, deskripsi, foto latar teroptimasi WEBP, titik
            fokus gambar, dan tujuan halaman untuk setiap kartu Fokus Strategis.
          </p>
        </div>

        {/* Selector Strip for the 3 Strategic Focus Areas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {draft.thematic_areas.map((area, idx) => {
            const isSelected = area.id === selectedArea?.id;
            const lockedTheme = getLockedThematicAreaTheme(idx);
            const linkedSdgCount = draft.sdg_relations.filter(
              (r) => r.thematic_area_id === area.id && r.is_active
            ).length;

            return (
              <div
                key={area.id}
                onClick={() => setSelectedAreaId(area.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedAreaId(area.id);
                  }
                }}
                className={`p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'border-[#165B68] bg-stone-50'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-stone-600 tabular-nums">
                      <span
                        className={`w-3 h-3 rounded-sm shrink-0 ${lockedTheme.previewSwatchClass}`}
                        aria-hidden="true"
                      />
                      <span className="font-extrabold text-[#221F1F]">Area {area.area_number}</span>
                      <span aria-hidden="true">·</span>
                      <span className={area.is_active ? 'text-emerald-700 font-semibold' : 'text-stone-400'}>
                        {area.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>

                    <div
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => moveThematicArea(idx, -1)}
                        disabled={idx === 0}
                        title="Geser urutan ke kiri/atas"
                        className="p-1 rounded border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5 -rotate-90 md:rotate-0" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveThematicArea(idx, 1)}
                        disabled={idx === draft.thematic_areas.length - 1}
                        title="Geser urutan ke kanan/bawah"
                        className="p-1 rounded border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5 -rotate-90 md:rotate-0" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] font-bold tracking-wider uppercase text-stone-500 truncate">
                    {area.label || 'TANPA LABEL'}
                  </p>
                  <h3 className="text-sm font-bold text-[#221F1F] line-clamp-2 leading-snug">
                    {area.title || 'Tanpa Judul'}
                  </h3>
                </div>

                <div className="pt-2 border-t border-stone-200/80 flex items-center justify-between text-[11px] text-stone-500 tabular-nums">
                  <span>{lockedTheme.themeName} (Terkunci)</span>
                  <span>{linkedSdgCount} SDG terkait</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Area Detailed Editor */}
        {selectedArea && (
          <div className="border border-stone-200 rounded-xl p-5 sm:p-6 bg-white space-y-8">
            {/* Area Top Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-stone-200">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-4 h-4 rounded shrink-0 ${selectedLockedTheme.previewSwatchClass}`}
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-sm font-extrabold text-[#221F1F] tabular-nums">
                    Edit Area {selectedArea.area_number} — {selectedArea.title || 'Fokus Strategis'}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Warna kartu ({selectedLockedTheme.themeName}) dan ornamen Kawung dikunci sesuai
                    urutan slot.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  updateAreaField(selectedArea.id, 'is_active', !selectedArea.is_active)
                }
                className={`px-3.5 py-2 rounded-lg border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedArea.is_active
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    : 'border-stone-300 bg-stone-100 text-stone-600'
                }`}
              >
                {selectedArea.is_active ? (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Kartu Aktif</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Kartu Nonaktif</span>
                  </>
                )}
              </button>
            </div>

            {/* Two-Column Split: Left = Copy & Link & Related SDGs, Right = Image + WebP Stats + Focal Point */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Text Content, Link Destination & Related SDGs */}
              <div className="lg:col-span-6 space-y-4">
                <BilingualField
                  label="Label Kategori"
                  valueId={idCopy.areas[selectedArea.id]?.label || ''}
                  valueEn={selectedArea.label}
                  onChangeId={(val) => {
                    markDirty();
                    setIdCopy((prev) => ({
                      ...prev,
                      areas: {
                        ...prev.areas,
                        [selectedArea.id]: {
                          ...(prev.areas[selectedArea.id] || { label: '', title: '', description: '' }),
                          label: val,
                        },
                      },
                    }));
                  }}
                  onChangeEn={(val) => updateAreaField(selectedArea.id, 'label', val)}
                  placeholderId="Contoh: PERDAMAIAN & EKOLOGI"
                  placeholderEn="Example: PEACE & ECOLOGY"
                  requiredEn
                  compact
                />

                <BilingualField
                  label="Judul Fokus Strategis"
                  valueId={idCopy.areas[selectedArea.id]?.title || ''}
                  valueEn={selectedArea.title}
                  onChangeId={(val) => {
                    markDirty();
                    setIdCopy((prev) => ({
                      ...prev,
                      areas: {
                        ...prev.areas,
                        [selectedArea.id]: {
                          ...(prev.areas[selectedArea.id] || { label: '', title: '', description: '' }),
                          title: val,
                        },
                      },
                    }));
                  }}
                  onChangeEn={(val) => updateAreaField(selectedArea.id, 'title', val)}
                  placeholderId="Contoh: Iklim, Perdamaian & Keamanan"
                  placeholderEn="Example: Climate, Peace & Security"
                  requiredEn
                  compact
                />

                <BilingualField
                  label="Deskripsi Singkat"
                  valueId={idCopy.areas[selectedArea.id]?.description || ''}
                  valueEn={selectedArea.description}
                  onChangeId={(val) => {
                    markDirty();
                    setIdCopy((prev) => ({
                      ...prev,
                      areas: {
                        ...prev.areas,
                        [selectedArea.id]: {
                          ...(prev.areas[selectedArea.id] || { label: '', title: '', description: '' }),
                          description: val,
                        },
                      },
                    }));
                  }}
                  onChangeEn={(val) => updateAreaField(selectedArea.id, 'description', val)}
                  placeholderId="Ringkasan program dalam Bahasa Indonesia..."
                  placeholderEn="Program summary in English..."
                  multiline
                  rows={3}
                  requiredEn
                  compact
                />

                {/* Destination / Link Settings */}
                <div className="pt-3 border-t border-stone-200 space-y-3">
                  <label className="block text-xs font-bold text-[#221F1F]">
                    Tujuan Halaman / Link Kartu (Card Destination)
                  </label>

                  <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => handleDestinationTypeChange(selectedArea.id, 'internal_page')}
                      className={`flex-1 px-3 py-2 rounded-md text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        selectedArea.destination_type === 'internal_page'
                          ? 'bg-white text-[#221F1F] shadow-xs'
                          : 'text-stone-600 hover:text-[#221F1F]'
                      }`}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Halaman Internal</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDestinationTypeChange(selectedArea.id, 'custom_url')}
                      className={`flex-1 px-3 py-2 rounded-md text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        selectedArea.destination_type === 'custom_url'
                          ? 'bg-white text-[#221F1F] shadow-xs'
                          : 'text-stone-600 hover:text-[#221F1F]'
                      }`}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Custom URL</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDestinationTypeChange(selectedArea.id, 'none')}
                      className={`flex-1 px-3 py-2 rounded-md text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        selectedArea.destination_type === 'none'
                          ? 'bg-white text-[#221F1F] shadow-xs'
                          : 'text-stone-600 hover:text-[#221F1F]'
                      }`}
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Tanpa Link</span>
                    </button>
                  </div>

                  {selectedArea.destination_type === 'internal_page' && (
                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                        Pilih Halaman Website Tujuan
                      </label>
                      <select
                        value={selectedArea.page_id || 'our-work'}
                        onChange={(e) =>
                          updateAreaField(selectedArea.id, 'page_id', e.target.value)
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] bg-white focus:outline-none focus:border-[#165B68]"
                      >
                        <optgroup label="Halaman Utama Website">
                          {corePages.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title} ({p.route})
                            </option>
                          ))}
                        </optgroup>
                        {storyPages.length > 0 && (
                          <optgroup label="Cerita & Publikasi">
                            {storyPages.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.title}
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                    </div>
                  )}

                  {selectedArea.destination_type === 'custom_url' && (
                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                          Masukkan Alamat URL Tujuan
                        </label>
                        <input
                          type="url"
                          value={selectedArea.custom_url || ''}
                          onChange={(e) =>
                            updateAreaField(selectedArea.id, 'custom_url', e.target.value)
                          }
                          placeholder="https://wijna.or.id/programs/climate-peace"
                          className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                        />
                      </div>

                      <div className="flex items-center gap-4 text-xs text-stone-700">
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={!selectedArea.open_in_new_tab}
                            onChange={() =>
                              updateAreaField(selectedArea.id, 'open_in_new_tab', false)
                            }
                            className="accent-[#165B68]"
                          />
                          <span>Buka di halaman yang sama</span>
                        </label>
                        <label className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={selectedArea.open_in_new_tab}
                            onChange={() =>
                              updateAreaField(selectedArea.id, 'open_in_new_tab', true)
                            }
                            className="accent-[#165B68]"
                          />
                          <span>Buka di tab baru</span>
                        </label>
                      </div>
                    </div>
                  )}

                  {selectedArea.destination_type === 'none' && (
                    <p className="text-xs text-stone-500">
                      Kartu ini tetap tampil utuh pada website publik tanpa aksi klik dan tanpa ikon
                      panah sudut.
                    </p>
                  )}
                </div>

                {/* SDGs Linked to this Strategic Focus */}
                <div className="pt-3 border-t border-stone-200 space-y-2.5">
                  <div>
                    <label className="block text-xs font-bold text-[#221F1F]">
                      Relasi SDGs pada Area {selectedArea.area_number}
                    </label>
                    <p className="text-[11px] text-stone-500">
                      Pilih satu atau beberapa SDG resmi PBB yang didukung oleh fokus strategis ini.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {OFFICIAL_UN_SDGS.map((sdgDef) => {
                      const linked = isAreaLinkedToSdg(selectedArea.id, sdgDef.number);
                      return (
                        <button
                          key={sdgDef.number}
                          type="button"
                          onClick={() => toggleAreaSdgRelation(selectedArea.id, sdgDef.number)}
                          className={`px-2.5 py-2 rounded-lg border text-left text-xs flex items-center gap-2 transition-colors cursor-pointer ${
                            linked
                              ? 'border-[#165B68] bg-stone-50 text-[#221F1F] font-bold'
                              : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded text-[10px] font-black text-white flex items-center justify-center shrink-0 tabular-nums ${sdgDef.bgClass}`}
                          >
                            {sdgDef.number}
                          </span>
                          <span className="truncate flex-1">{sdgDef.officialTitle}</span>
                          {linked && <Check className="w-3.5 h-3.5 text-[#165B68] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Column: Background Image Upload, Media Library, Alt Text & Focal Point */}
              <div className="lg:col-span-6 space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-[#221F1F]">
                      Background Image &amp; Optimasi WebP <span className="text-red-600">*</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="px-3 py-1.5 rounded-lg bg-[#165B68] hover:bg-[#124B56] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isUploading ? 'Mengoptimalkan...' : 'Unggah Gambar'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsMediaModalOpen(true)}
                        className="px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        <span>Media Library</span>
                      </button>
                    </div>
                  </div>

                  {/* Unboxed Tabular Optimization Metadata */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500 tabular-nums">
                    <span className="font-medium text-stone-700 truncate max-w-[200px]">
                      {selectedArea.image_original_name || 'Foto dokumentasi aktif'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Asli: {formatFileSize(selectedArea.image_size_original)} → Optimasi WEBP:{' '}
                      <strong className="text-emerald-700 font-semibold">
                        {formatFileSize(selectedArea.image_size_optimized)}
                      </strong>
                    </span>
                    {selectedArea.image_width > 0 && selectedArea.image_height > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {selectedArea.image_width} × {selectedArea.image_height} px
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Alt Text */}
                <div>
                  <label className="block text-xs font-bold text-[#221F1F] mb-1.5">
                    Alt Text Gambar (Aksesibilitas &amp; SEO) <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={240}
                    value={selectedArea.image_alt}
                    onChange={(e) => updateAreaField(selectedArea.id, 'image_alt', e.target.value)}
                    placeholder="Deskripsikan subjek foto secara singkat dan jelas..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-sm text-[#221F1F] focus:outline-none focus:border-[#165B68]"
                  />
                </div>

                {/* Interactive Focal Point Selector */}
                <div className="space-y-3 pt-2 border-t border-stone-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Crosshair className="w-4 h-4 text-[#165B68]" />
                      <span className="text-xs font-bold text-[#221F1F]">
                        Image Focal Point (Titik Fokus Gambar)
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs text-stone-500 font-mono tabular-nums">
                        {parsedFocal.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowOverlayInFocalBox((prev) => !prev)}
                        className="px-2.5 py-1 rounded border border-stone-200 hover:bg-stone-100 text-[11px] font-semibold text-stone-700 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {showOverlayInFocalBox ? 'Lihat Foto Asli' : 'Lihat Overlay Kartu'}
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-stone-500">
                    Klik atau geser langsung pada area gambar di bawah agar wajah subjek atau objek
                    utama tidak terpotong di dalam kartu.
                  </p>

                  {/* Interactive Card-Ratio Visual Proportion & Focal Point Guide */}
                  <ImageProportionGuide
                    src={!brokenPreviewImages[selectedArea.id] ? selectedArea.image_url : ''}
                    alt={selectedArea.image_alt || selectedArea.title}
                    aspectClass="aspect-[4/3]"
                    focalPosition={selectedArea.focal_position}
                    onFocalChange={(next) => updateAreaField(selectedArea.id, 'focal_position', next)}
                    imageClassName={showOverlayInFocalBox ? 'grayscale contrast-110' : ''}
                    overlayNode={
                      showOverlayInFocalBox ? (
                        <div
                          className={`absolute inset-0 pointer-events-none ${selectedLockedTheme.overlayClass}`}
                        />
                      ) : undefined
                    }
                    allowDeviceSwitch
                    onImageError={() =>
                      setBrokenPreviewImages((prev) => ({ ...prev, [selectedArea.id]: true }))
                    }
                  />

                  {/* 9 Quick Focal Presets */}
                  <div className="grid grid-cols-3 gap-1.5">
                    {HERO_FOCAL_PRESETS.map((preset) => {
                      const isActive = parsedFocal.preset === preset.value;
                      return (
                        <button
                          key={preset.value}
                          type="button"
                          onClick={() =>
                            updateAreaField(selectedArea.id, 'focal_position', preset.value)
                          }
                          className={`px-2.5 py-1.5 rounded-md border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                            isActive
                              ? 'bg-[#165B68] border-[#165B68] text-white'
                              : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ===================================================================== */}
      {/* 3. OFFICIAL UN SDGs DISPLAY & STRATEGIC RELATIONS                     */}
      {/* ===================================================================== */}
      <section aria-labelledby="heading-sdgs-management" className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
          <div>
            <h2 id="heading-sdgs-management" className="text-base font-bold text-[#221F1F]">
              03. Pengelolaan Kartu SDGs &amp; Relasi Fokus Strategis
            </h2>
            <p className="text-xs text-stone-500">
              Pilih, urutkan, aktifkan/nonaktifkan, atau hapus SDG dari daftar resmi 17 UN SDGs.
              Warna resmi, nomor, judul bahasa Inggris, dan ikon PBB dikunci otomatis.
            </p>
          </div>

          {/* Add Official UN SDG Control */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Pilih SDG resmi PBB untuk ditambahkan"
              value={sdgToAdd}
              onChange={(e) => setSdgToAdd(Number(e.target.value))}
              disabled={unaddedSdgs.length === 0}
              className="px-3 py-2 rounded-lg border border-stone-300 text-xs font-semibold text-[#221F1F] bg-white focus:outline-none focus:border-[#165B68] disabled:opacity-50"
            >
              {unaddedSdgs.length === 0 ? (
                <option value={0}>Seluruh 17 SDG sudah ditambahkan</option>
              ) : (
                unaddedSdgs.map((def) => (
                  <option key={def.number} value={def.number}>
                    SDG {def.number} — {def.officialTitle}
                  </option>
                ))
              )}
            </select>

            <button
              type="button"
              onClick={handleAddDisplayedSdg}
              disabled={unaddedSdgs.length === 0}
              className="px-3.5 py-2 rounded-lg bg-[#165B68] hover:bg-[#124B56] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah SDG</span>
            </button>
          </div>
        </div>

        {/* Displayed SDGs Table / List */}
        <div className="border border-stone-200 rounded-xl overflow-hidden bg-white">
          {draft.sdgs.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-[#221F1F]">
                Belum ada kartu SDG yang ditampilkan
              </p>
              <p className="text-xs text-stone-500">
                Pilih salah satu dari 17 SDG resmi PBB pada menu di atas lalu klik Tambah SDG.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-200">
              {draft.sdgs.map((sdgItem, idx) => {
                const def = getOfficialSdgByNumber(sdgItem.sdg_number);
                return (
                  <div
                    key={sdgItem.id}
                    className={`px-4 sm:px-5 py-3.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 transition-colors ${
                      sdgItem.is_active ? 'bg-white hover:bg-stone-50/70' : 'bg-stone-50 opacity-70'
                    }`}
                  >
                    {/* Left: Order Index + Official Locked UN Swatch & Title */}
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="text-xs font-mono text-stone-400 w-6 tabular-nums shrink-0">
                        #{idx + 1}
                      </span>

                      <div
                        className={`w-11 h-11 rounded-lg ${def.bgClass} text-white flex flex-col items-center justify-center shrink-0 select-none`}
                      >
                        <span className="text-sm font-black leading-none tabular-nums">
                          {def.number}
                        </span>
                        <span className="text-[8px] font-bold uppercase tracking-wider">SDG</span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#221F1F] truncate">
                            SDG {def.number}: {def.officialTitle}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500">
                          Standar Resmi PBB (Warna &amp; Ikon Terkunci)
                        </p>
                      </div>
                    </div>

                    {/* Middle: Quick Relation Toggles to Area 01, 02, 03 */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-stone-500 mr-1">Terkait:</span>
                      {draft.thematic_areas.map((area) => {
                        const linked = isAreaLinkedToSdg(area.id, sdgItem.sdg_number);
                        return (
                          <button
                            key={area.id}
                            type="button"
                            onClick={() => toggleAreaSdgRelation(area.id, sdgItem.sdg_number)}
                            className={`px-2.5 py-1 rounded border text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                              linked
                                ? 'border-[#165B68] bg-[#165B68] text-white'
                                : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
                            }`}
                          >
                            Area {area.area_number}
                          </button>
                        );
                      })}
                    </div>

                    {/* Right: Reorder, Active Toggle & Remove */}
                    <div className="flex items-center gap-1.5 shrink-0 self-end lg:self-auto">
                      <button
                        type="button"
                        onClick={() => handleMoveDisplayedSdg(idx, -1)}
                        disabled={idx === 0}
                        title="Geser ke kiri/atas"
                        className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveDisplayedSdg(idx, 1)}
                        disabled={idx === draft.sdgs.length - 1}
                        title="Geser ke kanan/bawah"
                        className="p-1.5 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleSdgActive(sdgItem.sdg_number)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap ${
                          sdgItem.is_active
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                            : 'border-stone-300 bg-stone-100 text-stone-600'
                        }`}
                      >
                        {sdgItem.is_active ? 'Aktif' : 'Nonaktif'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveDisplayedSdg(sdgItem.sdg_number)}
                        title="Hapus SDG dari strip tampilan"
                        className="p-1.5 rounded-lg border border-stone-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. FULL SECTION LIVE PREVIEW (DESKTOP & MOBILE)                       */}
      {/* ===================================================================== */}
      <section aria-labelledby="heading-section-preview" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 id="heading-section-preview" className="text-base font-bold text-[#221F1F]">
              04. Live Preview Section Utuh (Sebelum Publikasi)
            </h2>
            <p className="text-xs text-stone-500">
              Pratinjau langsung tampilan Section Title, kartu Fokus Strategis aktif beserta titik
              fokus gambar, dan deretan kartu SDG resmi PBB.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg self-start sm:self-auto">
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
              <span>Desktop</span>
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
              <span>Mobile</span>
            </button>
          </div>
        </div>

        <div className="border border-stone-200 rounded-xl bg-stone-100 p-4 sm:p-6 overflow-x-auto">
          {!draft.section.is_active ? (
            <div className="bg-white rounded-lg border border-stone-200 p-10 text-center space-y-2">
              <p className="text-sm font-bold text-[#221F1F]">
                Section saat ini berstatus Nonaktif
              </p>
              <p className="text-xs text-stone-500">
                Seluruh section &ldquo;{draft.section.section_title}&rdquo; akan disembunyikan pada
                website publik hingga diaktifkan kembali.
              </p>
            </div>
          ) : (
            <div
              className={`mx-auto bg-white rounded-lg overflow-hidden border border-stone-200 relative pt-6 sm:pt-8 ${
                previewViewport === 'mobile' ? 'max-w-[390px]' : 'w-full'
              }`}
            >
              {/* Locked Decorative Symmetrical Patterns */}
              <div
                className="absolute top-0 right-0 w-[42%] h-[45%] pointer-events-none opacity-15"
                aria-hidden="true"
              >
                <SymmetricalPattern variant={1} color="#177E8E" />
              </div>
              <div
                className="absolute top-0 left-0 w-[35%] h-[40%] pointer-events-none opacity-14"
                aria-hidden="true"
              >
                <SymmetricalPattern variant={4} color="#8C7A5B" />
              </div>

              <div className="relative z-10 flex flex-col">
                {/* Headline + Optional Subtitle */}
                <div className="max-w-[820px] mx-auto text-center px-5 mb-5">
                  <h3
                    className={`font-sans font-bold tracking-[-0.025em] text-[#1A242B] text-balance ${
                      previewViewport === 'mobile'
                        ? 'text-2xl leading-[1.12]'
                        : 'text-3xl md:text-5xl leading-[1.08]'
                    }`}
                  >
                    {draft.section.section_title || 'Working with Communities for Sustainable Change'}
                  </h3>
                  {draft.section.section_subtitle.trim() && (
                    <p className="mt-2.5 max-w-xl mx-auto font-sans text-xs sm:text-sm text-[#4A5560] leading-relaxed">
                      {draft.section.section_subtitle}
                    </p>
                  )}
                </div>

                {/* Active Thematic Areas Strip */}
                {activePreviewAreas.length > 0 && (
                  <div
                    className={`w-full grid gap-0 divide-white/15 ${
                      previewViewport === 'mobile' || activePreviewAreas.length === 1
                        ? 'grid-cols-1 divide-y'
                        : activePreviewAreas.length === 2
                          ? 'grid-cols-2 divide-x'
                          : 'grid-cols-3 divide-x'
                    }`}
                  >
                    {activePreviewAreas.map((area, idx) => {
                      const locked = getLockedThematicAreaTheme(idx);
                      const hasLink =
                        (area.destination_type === 'internal_page' && Boolean(area.page_id)) ||
                        (area.destination_type === 'custom_url' &&
                          Boolean(area.custom_url?.trim()));

                      return (
                        <div
                          key={area.id}
                          className="group relative overflow-hidden px-6 py-6 flex flex-col justify-between min-h-[200px]"
                        >
                          {area.image_url && !brokenPreviewImages[area.id] && (
                            <img
                              src={area.image_url}
                              alt={area.image_alt || area.title}
                              onError={() =>
                                setBrokenPreviewImages((prev) => ({ ...prev, [area.id]: true }))
                              }
                              className={`absolute inset-0 w-full h-full ${getHeroFocalImageClasses(
                                area.focal_position
                              )} grayscale contrast-110 pointer-events-none`}
                              referrerPolicy="no-referrer"
                             loading="lazy" decoding="async" />
                          )}
                          <div className={`absolute inset-0 ${locked.overlayClass}`} />
                          <div
                            className="absolute bottom-0 right-0 w-[68%] h-[68%] pointer-events-none opacity-15"
                            aria-hidden="true"
                          >
                            <SymmetricalPattern variant={locked.patternVariant} color="#FFFFFF" />
                          </div>

                          <div className="relative z-10 flex flex-col h-full justify-between gap-4">
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-white/15">
                                <div className="flex items-center gap-2">
                                  <span className="font-sans text-[11px] font-extrabold tracking-widest text-white/90 px-1.5 py-0.5 rounded bg-black/20 tabular-nums">
                                    {area.area_number}
                                  </span>
                                  <span className="text-[10px] font-bold tracking-[0.15em] uppercase text-white/75">
                                    {area.label}
                                  </span>
                                </div>
                                {hasLink && <ArrowUpRight className="w-4 h-4 text-white/70 shrink-0" />}
                              </div>
                              <h4 className="font-sans text-base font-bold text-white leading-snug">
                                {area.title}
                              </h4>
                            </div>

                            <p className="font-sans text-xs text-white/90 leading-relaxed">
                              {area.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Active Official UN SDGs Strip */}
                {activePreviewSdgs.length > 0 && (
                  <div
                    className={`w-full grid ${
                      previewViewport === 'mobile'
                        ? 'grid-cols-5'
                        : getSdgGridColsClass(activePreviewSdgs.length)
                    } gap-0 divide-x divide-white/15`}
                  >
                    {activePreviewSdgs.map((s) => {
                      const def = getOfficialSdgByNumber(s.sdg_number);
                      return (
                        <div
                          key={s.id}
                          className={`${def.bgClass} ${
                            previewViewport === 'mobile' ? 'h-[92px] p-2' : 'h-[140px] p-3.5'
                          } flex flex-col justify-between text-white select-none overflow-hidden`}
                        >
                          <div className="flex items-start gap-1.5">
                            <span
                              className={`font-sans font-black leading-none tracking-tighter shrink-0 tabular-nums ${
                                previewViewport === 'mobile' ? 'text-base' : 'text-2xl'
                              }`}
                            >
                              {def.number}
                            </span>
                            <span
                              className={`font-sans font-extrabold uppercase leading-[1.06] tracking-tight pt-0.5 ${
                                previewViewport === 'mobile' ? 'text-[5.5px]' : 'text-[9.5px]'
                              }`}
                            >
                              {def.lines.map((line, lIdx) => (
                                <React.Fragment key={lIdx}>
                                  {lIdx > 0 && <br />}
                                  {line}
                                </React.Fragment>
                              ))}
                            </span>
                          </div>
                          <div className="flex-1 flex items-center justify-center pt-0.5">
                            {def.renderIcon()}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Save Action Bar */}
      <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-4">
        <span className="text-xs text-stone-500">
          Pastikan pratinjau di atas sudah sesuai sebelum mempublikasikan perubahan ke website
          publik.
        </span>
        <button
          type="button"
          onClick={handleSaveAndPublish}
          disabled={isSaving}
          className="px-5 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124B56] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{isSaving ? 'Menyimpan...' : 'Simpan & Publikasikan'}</span>
        </button>
      </div>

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
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#221F1F]">
                  Pilih Gambar dari Media Library
                </h3>
                <p className="text-xs text-stone-500">
                  Pilih foto dokumentasi untuk Area {selectedArea?.area_number}. Gambar yang dipilih
                  otomatis dioptimalkan ke format WEBP.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMediaModalOpen(false)}
                className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 cursor-pointer"
                aria-label="Tutup Media Library"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-3 border-b border-stone-200 flex flex-col sm:flex-row gap-3 bg-stone-50">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={mediaSearch}
                  onChange={(e) => setMediaSearch(e.target.value)}
                  placeholder="Cari nama file atau deskripsi foto..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-300 text-xs bg-white focus:outline-none focus:border-[#165B68]"
                />
              </div>

              <select
                value={mediaCategoryFilter}
                onChange={(e) => setMediaCategoryFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-stone-300 text-xs bg-white text-[#221F1F] focus:outline-none focus:border-[#165B68]"
              >
                <option value="all">Semua Kategori Foto</option>
                <option value="Program Documentation">Program Documentation</option>
                <option value="Community Photography">Community Photography</option>
                <option value="Homepage Banners">Homepage Banners</option>
                <option value="Stories & Testimonials">Stories &amp; Testimonials</option>
                <option value="Volunteer Photography">Volunteer Photography</option>
              </select>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {photoMediaItems.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#221F1F]">
                    Tidak ada foto yang cocok dengan pencarian
                  </p>
                  <p className="text-xs text-stone-500">
                    Ubah kata kunci filter atau unggah gambar baru langsung dari komputer Anda.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {photoMediaItems.map((item) => {
                    const isCurrent =
                      selectedArea?.image_url &&
                      item.url.split('?')[0] === selectedArea.image_url.split('?')[0];
                    const isBusy = isSelectingMediaId === item.id;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={Boolean(isSelectingMediaId)}
                        onClick={() => handleSelectFromMediaLibrary(item)}
                        className={`group text-left rounded-lg border overflow-hidden transition-colors cursor-pointer flex flex-col ${
                          isCurrent
                            ? 'border-[#165B68] ring-2 ring-[#165B68]/20'
                            : 'border-stone-200 hover:border-[#165B68]'
                        }`}
                      >
                        <div className="aspect-4/3 w-full bg-stone-100 overflow-hidden relative">
                          <img
                            src={item.url}
                            alt={item.altText || item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                           decoding="async" />
                          {isBusy && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-[11px] font-bold text-white">
                              Memproses...
                            </div>
                          )}
                        </div>
                        <div className="p-2.5 space-y-0.5">
                          <p className="text-xs font-bold text-[#221F1F] truncate">{item.name}</p>
                          <p className="text-[11px] text-stone-500 tabular-nums">
                            {formatFileSize(item.sizeBytes)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
