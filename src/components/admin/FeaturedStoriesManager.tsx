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
  Search,
  X,
  BookOpen,
  Edit3,
  Star,
  ArrowRight,
  FileText,
  Archive,
  RefreshCw,
  Images,
  ImagePlus,
  Highlighter,
  Quote,
} from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import {
  FeaturedStoriesBundle,
  FeaturedStoryItemRecord,
  FeaturedStoriesSectionConfig,
  StoryRecord,
  StoryGallerySlide,
  StoryInlineImage,
  StoryPullQuote,
  StoryStatus,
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
import { SymmetricalPattern } from '../SymmetricalPattern';
import { StoryInlineFigure } from '../StoryInlineFigure';
import { StoryPullQuoteCard } from '../StoryPullQuoteCard';
import {
  computeHighlightToggle,
  countHighlights,
  getParagraphIndexAtCursor,
  renderHighlightedText,
  stripHighlightMarkers,
} from '../../utils/storyTextFormat';
import { ImageProportionGuide } from './ImageProportionGuide';
import { useLanguage } from '../../context/LanguageContext';
import { BilingualField } from './BilingualField';

type ManagerTab = 'section-featured' | 'story-management';
type StoryPreviewMode = 'card' | 'article';

interface StoryFormState {
  id: string | null;
  title: string;
  slug: string;
  slugManuallyEdited: boolean;
  category: string;
  theme: string;
  location: string;
  publication_date: string;
  short_summary: string;
  full_content: string;
  author: string;
  author_role: string;
  story_type: string;
  featured_image_url: string;
  featured_image_caption: string;
  featured_image_credit: string;
  image_alt: string;
  image_original_name: string;
  image_size_original: number;
  image_size_optimized: number;
  image_width: number;
  image_height: number;
  focal_position: string;
  gallery_images: StoryGallerySlide[];
  inline_images: StoryInlineImage[];
  pull_quotes: StoryPullQuote[];
  status: StoryStatus;
  markAsFeatured: boolean;
}

const MONTH_NAMES_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function formatDatePreview(isoDate: string): string {
  const match = String(isoDate || '')
    .trim()
    .match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    const mIdx = parseInt(match[2], 10) - 1;
    if (mIdx >= 0 && mIdx < 12) {
      return `${MONTH_NAMES_EN[mIdx]} ${match[1]}`;
    }
  }
  return 'August 2026';
}

function formatDatePreviewId(isoDate: string): string {
  const match = String(isoDate || '')
    .trim()
    .match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (match) {
    const mIdx = parseInt(match[2], 10) - 1;
    if (mIdx >= 0 && mIdx < 12) {
      return `${MONTH_NAMES_ID[mIdx]} ${match[1]}`;
    }
  }
  return 'Agustus 2026';
}

function slugifyClient(raw: string): string {
  return (
    String(raw || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 160) || 'field-story'
  );
}

function cloneSectionConfig(sec: FeaturedStoriesSectionConfig): FeaturedStoriesSectionConfig {
  return { ...sec };
}

function cloneFeaturedList(list: FeaturedStoryItemRecord[]): FeaturedStoryItemRecord[] {
  return (list || [])
    .map((item) => ({ ...item }))
    .sort((a, b) => a.display_order - b.display_order)
    .map((item, idx) => ({ ...item, display_order: idx + 1 }));
}

function createEmptyStoryForm(): StoryFormState {
  const todayISO = new Date().toISOString().slice(0, 10);
  return {
    id: null,
    title: '',
    slug: '',
    slugManuallyEdited: false,
    category: 'Peacebuilding',
    theme: 'Interfaith Youth & Community Peace',
    location: '',
    publication_date: todayISO,
    short_summary: '',
    full_content: '',
    author: 'WIJNA Editorial Desk',
    author_role: 'Field Facilitator',
    story_type: 'Field Story',
    featured_image_url: '',
    featured_image_caption: '',
    featured_image_credit: 'Photo: WIJNA Field Archive',
    image_alt: '',
    image_original_name: '',
    image_size_original: 0,
    image_size_optimized: 0,
    image_width: 0,
    image_height: 0,
    focal_position: 'center',
    gallery_images: [],
    inline_images: [],
    pull_quotes: [],
    status: 'published',
    markAsFeatured: true,
  };
}

function storyToFormState(story: StoryRecord, isCurrentlyFeatured: boolean): StoryFormState {
  return {
    id: story.id,
    title: story.title,
    slug: story.slug,
    slugManuallyEdited: true,
    category: story.category,
    theme: story.theme || '',
    location: story.location,
    publication_date: story.publication_date || '2026-08-26',
    short_summary: story.short_summary,
    full_content: story.full_content,
    author: story.author || 'WIJNA Editorial Desk',
    author_role: story.author_role || 'Field Facilitator',
    story_type: story.story_type || 'Field Story',
    featured_image_url: story.featured_image_url,
    featured_image_caption: story.featured_image_caption || '',
    featured_image_credit: story.featured_image_credit || 'Photo: WIJNA Field Archive',
    image_alt: story.image_alt,
    image_original_name: story.image_original_name || '',
    image_size_original: story.image_size_original || 0,
    image_size_optimized: story.image_size_optimized || 0,
    image_width: story.image_width || 1600,
    image_height: story.image_height || 1067,
    focal_position: story.focal_position || 'center',
    gallery_images: Array.isArray(story.gallery_images)
      ? story.gallery_images.map((g) => ({ ...g }))
      : [],
    inline_images: Array.isArray(story.inline_images)
      ? story.inline_images.map((img) => ({ ...img }))
      : [],
    pull_quotes: Array.isArray(story.pull_quotes)
      ? [...story.pull_quotes]
          .sort((a, b) => (Number(a.display_order) || 0) - (Number(b.display_order) || 0))
          .map((q, idx) => ({ ...q, display_order: idx + 1 }))
      : [],
    status: story.status,
    markAsFeatured: isCurrentlyFeatured,
  };
}

const SUGGESTED_CATEGORIES = [
  'Peacebuilding',
  'Climate Action',
  "Women's Empowerment",
  'Disaster Preparedness',
  'Food Sovereignty',
  'Youth Leadership',
];

const SUGGESTED_STORY_TYPES = [
  'Field Story',
  'Impact Story',
  'Community Dispatch',
  'Project Story',
  'Learning Note',
];

export const FeaturedStoriesManager: React.FC = () => {
  const {
    featuredStoriesBundle,
    isFeaturedStoriesLoading,
    availablePages,
    media,
    uploadStoryImage,
    selectStoryMediaImage,
    createStoryRecord,
    updateStoryRecord,
    deleteStoryRecord,
    saveFeaturedStoriesSection,
  } = useCms();

  const { getCmsIdField, patchCmsTranslations } = useLanguage();

  const [activeTab, setActiveTab] = useState<ManagerTab>('section-featured');

  // Draft state for Tab 1 (Section Settings + Curated Featured List)
  const [sectionDraft, setSectionDraft] = useState<FeaturedStoriesSectionConfig>(() =>
    cloneSectionConfig(featuredStoriesBundle.section)
  );
  const [sectionIdDraft, setSectionIdDraft] = useState({
    section_label: '',
    section_title: '',
    section_description: '',
    cta_text: '',
  });
  const [featuredDraft, setFeaturedDraft] = useState<FeaturedStoryItemRecord[]>(() =>
    cloneFeaturedList(featuredStoriesBundle.featured_stories)
  );
  const [isSectionDirty, setIsSectionDirty] = useState(false);
  const [isSavingSection, setIsSavingSection] = useState(false);
  const [selectedAddStoryId, setSelectedAddStoryId] = useState<string>('');
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [previewSlideIndex, setPreviewSlideIndex] = useState<number>(0);

  // State for Tab 2 (Master Story Management)
  const [storySearch, setStorySearch] = useState<string>('');
  const [storyStatusFilter, setStoryStatusFilter] = useState<'all' | StoryStatus>('all');
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [storyForm, setStoryForm] = useState<StoryFormState>(() => createEmptyStoryForm());
  const [storyIdDraft, setStoryIdDraft] = useState<{
    title: string;
    category: string;
    story_type: string;
    location: string;
    theme: string;
    short_summary: string;
    full_content: string;
    pull_quotes: Record<string, string>;
  }>({
    title: '',
    category: '',
    story_type: '',
    location: '',
    theme: '',
    short_summary: '',
    full_content: '',
    pull_quotes: {},
  });
  const [isUploadingImage, setIsUploadingImage] = useState<boolean>(false);
  const [isSavingStory, setIsSavingStory] = useState<boolean>(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [storyPreviewMode, setStoryPreviewMode] = useState<StoryPreviewMode>('card');

  // Shared Feedback Banner
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  // Media Library Modal
  const [isMediaModalOpen, setIsMediaModalOpen] = useState<boolean>(false);
  const [mediaModalTarget, setMediaModalTarget] = useState<'primary' | 'gallery' | 'inline'>(
    'primary'
  );
  const [mediaSearch, setMediaSearch] = useState<string>('');
  const [isUploadingGalleryImage, setIsUploadingGalleryImage] = useState<boolean>(false);
  const [isUploadingInlineImage, setIsUploadingInlineImage] = useState<boolean>(false);

  // Focal Point Dragging & Full Content Highlight Refs
  const [isDraggingFocal, setIsDraggingFocal] = useState<boolean>(false);
  const focalFrameRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const galleryFileInputRef = useRef<HTMLInputElement | null>(null);
  const inlineFileInputRef = useRef<HTMLInputElement | null>(null);
  const fullContentIdRef = useRef<HTMLTextAreaElement | null>(null);
  const fullContentEnRef = useRef<HTMLTextAreaElement | null>(null);

  // Sync section & featured list draft when bundle updates externally and draft is clean
  useEffect(() => {
    if (!isSectionDirty) {
      setSectionDraft(cloneSectionConfig(featuredStoriesBundle.section));
      setFeaturedDraft(cloneFeaturedList(featuredStoriesBundle.featured_stories));
      setSectionIdDraft({
        section_label: getCmsIdField('stories', 'section', 'section_label'),
        section_title: getCmsIdField('stories', 'section', 'section_title'),
        section_description: getCmsIdField('stories', 'section', 'section_description'),
        cta_text: getCmsIdField('stories', 'section', 'cta_text'),
      });
    }
  }, [featuredStoriesBundle, isSectionDirty, getCmsIdField]);

  const allStories = featuredStoriesBundle.stories || [];
  const storyMap = useMemo(
    () => new Map<string, StoryRecord>(allStories.map((s) => [s.id, s])),
    [allStories]
  );

  const featuredStoryIdsSet = useMemo(
    () => new Set(featuredDraft.map((f) => f.story_id)),
    [featuredDraft]
  );

  // Published stories available to be added into Featured Stories
  const addablePublishedStories = useMemo(
    () => allStories.filter((s) => s.status === 'published' && !featuredStoryIdsSet.has(s.id)),
    [allStories, featuredStoryIdsSet]
  );

  useEffect(() => {
    if (
      addablePublishedStories.length > 0 &&
      !addablePublishedStories.some((s) => s.id === selectedAddStoryId)
    ) {
      setSelectedAddStoryId(addablePublishedStories[0].id);
    } else if (addablePublishedStories.length === 0) {
      setSelectedAddStoryId('');
    }
  }, [addablePublishedStories, selectedAddStoryId]);

  // Active Published stories for Live Section Preview
  const previewActiveStories = useMemo<StoryRecord[]>(() => {
    return featuredDraft
      .filter((item) => item.is_active)
      .sort((a, b) => a.display_order - b.display_order)
      .map((item) => storyMap.get(item.story_id))
      .filter((st): st is StoryRecord => Boolean(st && st.status === 'published'));
  }, [featuredDraft, storyMap]);

  useEffect(() => {
    if (previewActiveStories.length > 0 && previewSlideIndex >= previewActiveStories.length) {
      setPreviewSlideIndex(0);
    }
  }, [previewActiveStories.length, previewSlideIndex]);

  // Filtered stories in Tab 2
  const filteredStories = useMemo(() => {
    const q = storySearch.trim().toLowerCase();
    return allStories.filter((st) => {
      if (storyStatusFilter !== 'all' && st.status !== storyStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        st.title.toLowerCase().includes(q) ||
        st.slug.toLowerCase().includes(q) ||
        st.category.toLowerCase().includes(q) ||
        st.location.toLowerCase().includes(q) ||
        (st.author || '').toLowerCase().includes(q)
      );
    });
  }, [allStories, storySearch, storyStatusFilter]);

  const statusCounts = useMemo(() => {
    let pub = 0;
    let drf = 0;
    let arc = 0;
    for (const s of allStories) {
      if (s.status === 'published') pub += 1;
      else if (s.status === 'draft') drf += 1;
      else if (s.status === 'archived') arc += 1;
    }
    return {
      all: allStories.length,
      published: pub,
      draft: drf,
      archived: arc,
    };
  }, [allStories]);

  // Raster photos in Media Library
  const photoMediaItems = useMemo(() => {
    const q = mediaSearch.trim().toLowerCase();
    return (media || []).filter((item: MediaItem) => {
      const lowerUrl = String(item.url || '').toLowerCase();
      const lowerMime = String(item.mimeType || '').toLowerCase();
      if (
        lowerMime.includes('svg') ||
        lowerMime.includes('icon') ||
        lowerUrl.endsWith('.svg') ||
        lowerUrl.endsWith('.ico')
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.altText || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q)
      );
    });
  }, [media, mediaSearch]);

  // Group internal pages for Main CTA dropdown
  const coreInternalPages = useMemo(
    () => availablePages.filter((p) => p.group === 'Halaman Utama Website'),
    [availablePages]
  );
  const storyInternalPages = useMemo(
    () => availablePages.filter((p) => p.group === 'Halaman Cerita & Artikel'),
    [availablePages]
  );

  // =======================================================================
  // HANDLERS: TAB 1 (SECTION CONFIG & CURATED FEATURED STORIES)
  // =======================================================================
  const updateSectionField = <K extends keyof FeaturedStoriesSectionConfig>(
    key: K,
    value: FeaturedStoriesSectionConfig[K]
  ) => {
    setSectionDraft((prev) => ({ ...prev, [key]: value }));
    setIsSectionDirty(true);
    setFeedback(null);
  };

  const handleAddFeaturedStory = () => {
    if (!selectedAddStoryId) return;
    if (featuredDraft.some((f) => f.story_id === selectedAddStoryId)) return;
    const nextList: FeaturedStoryItemRecord[] = [
      ...featuredDraft,
      {
        id: `featured-item-${Date.now().toString(36)}`,
        story_id: selectedAddStoryId,
        display_order: featuredDraft.length + 1,
        is_active: true,
      },
    ];
    setFeaturedDraft(nextList);
    setIsSectionDirty(true);
    setFeedback(null);
  };

  const handleMoveFeatured = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= featuredDraft.length) return;
    const copy = [...featuredDraft];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    setFeaturedDraft(copy.map((item, idx) => ({ ...item, display_order: idx + 1 })));
    setPreviewSlideIndex(0);
    setIsSectionDirty(true);
    setFeedback(null);
  };

  const handleReplaceFeaturedStory = (index: number, newStoryId: string) => {
    if (!newStoryId) return;
    setFeaturedDraft((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, story_id: newStoryId } : item))
    );
    setIsSectionDirty(true);
    setFeedback(null);
  };

  const handleToggleFeaturedItemActive = (index: number) => {
    setFeaturedDraft((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, is_active: !item.is_active } : item))
    );
    setIsSectionDirty(true);
    setFeedback(null);
  };

  const handleRemoveFromFeatured = (index: number) => {
    setFeaturedDraft((prev) =>
      prev.filter((_, idx) => idx !== index).map((item, idx) => ({ ...item, display_order: idx + 1 }))
    );
    setIsSectionDirty(true);
    setFeedback(null);
  };

  const handleResetSectionDraft = () => {
    setSectionDraft(cloneSectionConfig(featuredStoriesBundle.section));
    setFeaturedDraft(cloneFeaturedList(featuredStoriesBundle.featured_stories));
    setSectionIdDraft({
      section_label: getCmsIdField('stories', 'section', 'section_label'),
      section_title: getCmsIdField('stories', 'section', 'section_title'),
      section_description: getCmsIdField('stories', 'section', 'section_description'),
      cta_text: getCmsIdField('stories', 'section', 'cta_text'),
    });
    setIsSectionDirty(false);
    setFeedback(null);
  };

  const handleSaveSectionAndFeatured = async () => {
    setFeedback(null);
    if (!sectionDraft.section_label.trim()) {
      setFeedback({ type: 'error', message: 'Section Label (English) wajib diisi.' });
      return;
    }
    if (!sectionDraft.section_title.trim()) {
      setFeedback({ type: 'error', message: 'Section Title (English) wajib diisi.' });
      return;
    }
    if (!sectionDraft.section_description.trim()) {
      setFeedback({ type: 'error', message: 'Section Description (English) wajib diisi.' });
      return;
    }
    if (sectionDraft.cta_is_active && !sectionDraft.cta_text.trim()) {
      setFeedback({ type: 'error', message: 'Teks tombol CTA (English) wajib diisi saat tombol aktif.' });
      return;
    }
    if (
      sectionDraft.cta_is_active &&
      sectionDraft.destination_type === 'custom_url' &&
      !String(sectionDraft.custom_url || '').trim()
    ) {
      setFeedback({ type: 'error', message: 'Masukkan Custom URL tujuan untuk tombol CTA.' });
      return;
    }

    setIsSavingSection(true);
    const res = await saveFeaturedStoriesSection({
      section: sectionDraft,
      featured_stories: featuredDraft,
    });

    if (res.success && res.data) {
      await patchCmsTranslations([
        {
          section: 'stories',
          recordId: 'section',
          en: {
            section_label: sectionDraft.section_label.trim(),
            section_title: sectionDraft.section_title.trim(),
            section_description: sectionDraft.section_description.trim(),
            cta_text: sectionDraft.cta_text.trim(),
          },
          id: {
            section_label: sectionIdDraft.section_label.trim(),
            section_title: sectionIdDraft.section_title.trim(),
            section_description: sectionIdDraft.section_description.trim(),
            cta_text: sectionIdDraft.cta_text.trim(),
          },
        },
      ]);
      setIsSavingSection(false);
      setSectionDraft(cloneSectionConfig(res.data.section));
      setFeaturedDraft(cloneFeaturedList(res.data.featured_stories));
      setIsSectionDirty(false);
      setFeedback({
        type: 'success',
        message:
          'Pengaturan Featured Stories (Bahasa Indonesia & English) & urutan tampilan berhasil disimpan dan dipublikasikan.',
      });
    } else {
      setIsSavingSection(false);
      setFeedback({
        type: 'error',
        message: res.error || 'Gagal menyimpan pengaturan Featured Stories.',
      });
    }
  };

  // =======================================================================
  // HANDLERS: TAB 2 (STORY MANAGEMENT CRUD + IMAGE UPLOAD + FOCAL POINT)
  // =======================================================================
  const openCreateStoryEditor = () => {
    setStoryForm(createEmptyStoryForm());
    setStoryIdDraft({
      title: '',
      category: '',
      story_type: 'Cerita Lapangan',
      location: '',
      theme: '',
      short_summary: '',
      full_content: '',
      pull_quotes: {},
    });
    setIsEditorOpen(true);
    setActiveTab('story-management');
    setFeedback(null);
  };

  const openEditStoryEditor = (story: StoryRecord) => {
    const isCurrentlyFeatured = featuredStoriesBundle.featured_stories.some(
      (f) => f.story_id === story.id
    );
    const quoteIdMap: Record<string, string> = {};
    if (Array.isArray(story.pull_quotes)) {
      story.pull_quotes.forEach((q) => {
        quoteIdMap[q.id] = getCmsIdField('stories', story.id, `quote_${q.id}`);
      });
    }
    setStoryForm(storyToFormState(story, isCurrentlyFeatured));
    setStoryIdDraft({
      title: getCmsIdField('stories', story.id, 'title'),
      category: getCmsIdField('stories', story.id, 'category'),
      story_type: getCmsIdField('stories', story.id, 'story_type'),
      location: getCmsIdField('stories', story.id, 'location'),
      theme: getCmsIdField('stories', story.id, 'theme'),
      short_summary: getCmsIdField('stories', story.id, 'short_summary'),
      full_content: getCmsIdField('stories', story.id, 'full_content'),
      pull_quotes: quoteIdMap,
    });
    setIsEditorOpen(true);
    setActiveTab('story-management');
    setFeedback(null);
  };

  const handleStoryTitleChange = (val: string) => {
    setStoryForm((prev) => ({
      ...prev,
      title: val,
      slug: prev.slugManuallyEdited ? prev.slug : slugifyClient(val),
      image_alt: !prev.id && !prev.image_alt ? val : prev.image_alt,
    }));
  };

  const handleStorySlugChange = (val: string) => {
    setStoryForm((prev) => ({
      ...prev,
      slug: slugifyClient(val),
      slugManuallyEdited: true,
    }));
  };

  const handleRegenerateSlug = () => {
    setStoryForm((prev) => ({
      ...prev,
      slug: slugifyClient(prev.title),
      slugManuallyEdited: false,
    }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setFeedback(null);
    setIsUploadingImage(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = String(reader.result || '');
      const result = await uploadStoryImage(file.name, file.type, base64);
      setIsUploadingImage(false);

      if (result.success && result.image) {
        const img = result.image;
        setStoryForm((prev) => ({
          ...prev,
          featured_image_url: img.image_url,
          image_original_name: img.image_original_name,
          image_size_original: img.image_size_original,
          image_size_optimized: img.image_size_optimized,
          image_width: img.image_width,
          image_height: img.image_height,
          image_alt: prev.image_alt || prev.title || file.name.replace(/\.[^.]+$/, ''),
        }));
        setFeedback({
          type: 'success',
          message: `Gambar berhasil dikonversi ke WebP (${formatFileSize(
            img.image_size_original
          )} → ${formatFileSize(img.image_size_optimized)}).`,
        });
      } else {
        setFeedback({
          type: 'error',
          message: result.error || 'Gagal mengunggah gambar story.',
        });
      }
    };
    reader.onerror = () => {
      setIsUploadingImage(false);
      setFeedback({ type: 'error', message: 'Gagal membaca file gambar dari perangkat.' });
    };
    reader.readAsDataURL(file);
  };

  const handleGalleryFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setFeedback(null);
    setIsUploadingGalleryImage(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = String(reader.result || '');
      const result = await uploadStoryImage(file.name, file.type, base64);
      setIsUploadingGalleryImage(false);

      if (result.success && result.image) {
        const img = result.image;
        const nextSlide: StoryGallerySlide = {
          id: `slide-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          image_url: img.image_url,
          image_alt: storyForm.title || file.name.replace(/\.[^.]+$/, ''),
          caption: '',
          credit: storyForm.featured_image_credit || 'Photo: WIJNA Field Archive',
        };
        setStoryForm((prev) => ({
          ...prev,
          gallery_images: [...prev.gallery_images, nextSlide].slice(0, 8),
        }));
        setFeedback({
          type: 'success',
          message: `Foto tambahan slideshow berhasil ditambahkan dalam format WebP (${formatFileSize(
            img.image_size_optimized
          )}).`,
        });
      } else {
        setFeedback({
          type: 'error',
          message: result.error || 'Gagal mengunggah foto tambahan slideshow.',
        });
      }
    };
    reader.onerror = () => {
      setIsUploadingGalleryImage(false);
      setFeedback({ type: 'error', message: 'Gagal membaca file gambar dari perangkat.' });
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateGallerySlide = (idx: number, patch: Partial<StoryGallerySlide>) => {
    setStoryForm((prev) => ({
      ...prev,
      gallery_images: prev.gallery_images.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleMoveGallerySlide = (idx: number, dir: -1 | 1) => {
    setStoryForm((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.gallery_images.length) return prev;
      const copy = [...prev.gallery_images];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return { ...prev, gallery_images: copy };
    });
  };

  const handleRemoveGallerySlide = (idx: number) => {
    setStoryForm((prev) => ({
      ...prev,
      gallery_images: prev.gallery_images.filter((_, i) => i !== idx),
    }));
  };

  const formParagraphs = useMemo(() => {
    const split = storyForm.full_content
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    return split.length > 0 ? split : ['(Paragraf 1 belum diisi)'];
  }, [storyForm.full_content]);

  const handleInlineFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setFeedback(null);
    setIsUploadingInlineImage(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = String(reader.result || '');
      const result = await uploadStoryImage(file.name, file.type, base64);
      setIsUploadingInlineImage(false);

      if (result.success && result.image) {
        const img = result.image;
        const defaultPara = Math.min(2, Math.max(1, formParagraphs.length));
        const nextInline: StoryInlineImage = {
          id: `inline-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          image_url: img.image_url,
          image_alt: storyForm.title || file.name.replace(/\.[^.]+$/, ''),
          caption: '',
          credit:
            storyForm.featured_image_credit.replace(/^Photo:\s*/i, '') || 'WIJNA Field Archive',
          after_paragraph: defaultPara,
        };
        setStoryForm((prev) => ({
          ...prev,
          inline_images: [...prev.inline_images, nextInline].slice(0, 6),
        }));
        setFeedback({
          type: 'success',
          message: `Foto sisipan artikel berhasil ditambahkan dalam format WebP (${formatFileSize(
            img.image_size_optimized
          )}).`,
        });
      } else {
        setFeedback({
          type: 'error',
          message: result.error || 'Gagal mengunggah foto sisipan artikel.',
        });
      }
    };
    reader.onerror = () => {
      setIsUploadingInlineImage(false);
      setFeedback({ type: 'error', message: 'Gagal membaca file gambar dari perangkat.' });
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateInlineImage = (idx: number, patch: Partial<StoryInlineImage>) => {
    setStoryForm((prev) => ({
      ...prev,
      inline_images: prev.inline_images.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleMoveInlineImage = (idx: number, dir: -1 | 1) => {
    setStoryForm((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.inline_images.length) return prev;
      const copy = [...prev.inline_images];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return { ...prev, inline_images: copy };
    });
  };

  const handleRemoveInlineImage = (idx: number) => {
    setStoryForm((prev) => ({
      ...prev,
      inline_images: prev.inline_images.filter((_, i) => i !== idx),
    }));
  };

  // Pull Quotes CRUD & Ordering
  const handleAddPullQuote = (
    initialQuoteEn = '',
    initialQuoteId = '',
    initialAfterPara?: number
  ) => {
    const newId = `q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
    const defaultAfter =
      initialAfterPara !== undefined
        ? Math.max(0, Math.min(50, initialAfterPara))
        : storyForm.pull_quotes.length === 0
          ? 0
          : Math.min(formParagraphs.length, storyForm.pull_quotes.length);

    const nextQuote: StoryPullQuote = {
      id: newId,
      quote: initialQuoteEn,
      after_paragraph: defaultAfter,
      display_order: storyForm.pull_quotes.length + 1,
    };

    setStoryForm((prev) => ({
      ...prev,
      pull_quotes: [...prev.pull_quotes, nextQuote].slice(0, 20),
    }));
    setStoryIdDraft((prev) => ({
      ...prev,
      pull_quotes: { ...prev.pull_quotes, [newId]: initialQuoteId },
    }));
  };

  const handleUpdatePullQuote = (idx: number, patch: Partial<StoryPullQuote>) => {
    setStoryForm((prev) => ({
      ...prev,
      pull_quotes: prev.pull_quotes.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    }));
  };

  const handleUpdatePullQuoteIdText = (quoteId: string, val: string) => {
    setStoryIdDraft((prev) => ({
      ...prev,
      pull_quotes: { ...prev.pull_quotes, [quoteId]: val },
    }));
  };

  const handleMovePullQuote = (idx: number, dir: -1 | 1) => {
    setStoryForm((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.pull_quotes.length) return prev;
      const copy = [...prev.pull_quotes];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return {
        ...prev,
        pull_quotes: copy.map((q, i) => ({ ...q, display_order: i + 1 })),
      };
    });
  };

  const handleRemovePullQuote = (idx: number) => {
    const target = storyForm.pull_quotes[idx];
    setStoryForm((prev) => ({
      ...prev,
      pull_quotes: prev.pull_quotes
        .filter((_, i) => i !== idx)
        .map((q, i) => ({ ...q, display_order: i + 1 })),
    }));
    if (target) {
      setStoryIdDraft((prev) => {
        const nextMap = { ...prev.pull_quotes };
        delete nextMap[target.id];
        return { ...prev, pull_quotes: nextMap };
      });
    }
  };

  // Highlight & Make-Quote Actions for Full Content Textareas
  const handleHighlightFullContent = (lang: 'id' | 'en') => {
    const ref = lang === 'id' ? fullContentIdRef.current : fullContentEnRef.current;
    const currentValue = lang === 'id' ? storyIdDraft.full_content : storyForm.full_content;
    const selStart = ref ? ref.selectionStart : currentValue.length;
    const selEnd = ref ? ref.selectionEnd : currentValue.length;
    const placeholder = lang === 'id' ? 'teks penting' : 'highlighted text';

    const { nextValue, nextStart, nextEnd } = computeHighlightToggle(
      currentValue,
      selStart,
      selEnd,
      placeholder
    );

    if (lang === 'id') {
      setStoryIdDraft((prev) => ({ ...prev, full_content: nextValue }));
    } else {
      setStoryForm((prev) => ({ ...prev, full_content: nextValue }));
    }

    if (ref) {
      requestAnimationFrame(() => {
        ref.focus();
        ref.setSelectionRange(nextStart, nextEnd);
      });
    }
  };

  const handleCreateQuoteFromSelection = (lang: 'id' | 'en') => {
    const ref = lang === 'id' ? fullContentIdRef.current : fullContentEnRef.current;
    const currentValue = lang === 'id' ? storyIdDraft.full_content : storyForm.full_content;
    const selStart = ref ? ref.selectionStart : 0;
    const selEnd = ref ? ref.selectionEnd : 0;
    const selectedText =
      selEnd > selStart ? stripHighlightMarkers(currentValue.slice(selStart, selEnd)).trim() : '';

    if (!selectedText) {
      setFeedback({
        type: 'error',
        message:
          lang === 'id'
            ? 'Blok terlebih dahulu kalimat di Isi Lengkap Cerita (Bahasa Indonesia), lalu klik Jadikan Kutipan.'
            : 'Select a sentence in Full Content (English) first, then click Make Quote.',
      });
      return;
    }

    const paraIdx = getParagraphIndexAtCursor(currentValue, selEnd);
    handleAddPullQuote(
      lang === 'en' ? selectedText : '',
      lang === 'id' ? selectedText : '',
      paraIdx
    );
    setFeedback({
      type: 'success',
      message: `Kutipan baru ditambahkan setelah Paragraf ${paraIdx}. Anda dapat melengkapi terjemahan atau mengubah urutannya di bagian Kutipan Cerita.`,
    });
  };

  const handlePickFromMediaLibrary = async (item: MediaItem) => {
    setIsMediaModalOpen(false);
    setFeedback(null);

    if (mediaModalTarget === 'inline') {
      setIsUploadingInlineImage(true);
      const res = await selectStoryMediaImage(item.id);
      setIsUploadingInlineImage(false);

      if (res.success && res.image) {
        const img = res.image;
        const defaultPara = Math.min(2, Math.max(1, formParagraphs.length));
        const nextInline: StoryInlineImage = {
          id: `inline-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          image_url: img.image_url,
          image_alt: res.altText || storyForm.title || item.name,
          caption: item.caption || '',
          credit:
            storyForm.featured_image_credit.replace(/^Photo:\s*/i, '') || 'WIJNA Field Archive',
          after_paragraph: defaultPara,
        };
        setStoryForm((prev) => ({
          ...prev,
          inline_images: [...prev.inline_images, nextInline].slice(0, 6),
        }));
        setFeedback({
          type: 'success',
          message: `Foto "${img.image_original_name}" ditambahkan sebagai foto sisipan di dalam cerita.`,
        });
      } else {
        setFeedback({
          type: 'error',
          message: res.error || 'Gagal memilih gambar dari Media Library.',
        });
      }
      return;
    }

    if (mediaModalTarget === 'gallery') {
      setIsUploadingGalleryImage(true);
      const res = await selectStoryMediaImage(item.id);
      setIsUploadingGalleryImage(false);

      if (res.success && res.image) {
        const img = res.image;
        const nextSlide: StoryGallerySlide = {
          id: `slide-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          image_url: img.image_url,
          image_alt: res.altText || storyForm.title || item.name,
          caption: item.caption || '',
          credit: storyForm.featured_image_credit || 'Photo: WIJNA Field Archive',
        };
        setStoryForm((prev) => ({
          ...prev,
          gallery_images: [...prev.gallery_images, nextSlide].slice(0, 8),
        }));
        setFeedback({
          type: 'success',
          message: `Foto "${img.image_original_name}" ditambahkan ke slideshow galeri artikel.`,
        });
      } else {
        setFeedback({
          type: 'error',
          message: res.error || 'Gagal memilih gambar dari Media Library.',
        });
      }
      return;
    }

    setIsUploadingImage(true);

    const res = await selectStoryMediaImage(item.id);
    setIsUploadingImage(false);

    if (res.success && res.image) {
      const img = res.image;
      setStoryForm((prev) => ({
        ...prev,
        featured_image_url: img.image_url,
        image_original_name: img.image_original_name,
        image_size_original: img.image_size_original,
        image_size_optimized: img.image_size_optimized,
        image_width: img.image_width,
        image_height: img.image_height,
        image_alt: prev.image_alt || res.altText || prev.title || item.name,
      }));
      setFeedback({
        type: 'success',
        message: `Gambar "${img.image_original_name}" siap digunakan dalam format WebP optimal.`,
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Gagal memilih gambar dari Media Library.',
      });
    }
  };

  const updateFocalFromPointer = (clientX: number, clientY: number) => {
    const rect = focalFrameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const rawY = ((clientY - rect.top) / rect.height) * 100;
    const encoded = encodeCustomFocalPosition(rawX, rawY);
    setStoryForm((prev) => ({ ...prev, focal_position: encoded }));
  };

  const handleSaveStoryWithStatus = async (targetStatus: StoryStatus) => {
    setFeedback(null);
    if (!storyForm.title.trim()) {
      setFeedback({ type: 'error', message: 'Judul story wajib diisi.' });
      return;
    }
    if (!storyForm.category.trim()) {
      setFeedback({ type: 'error', message: 'Kategori story wajib diisi.' });
      return;
    }
    if (!storyForm.location.trim()) {
      setFeedback({ type: 'error', message: 'Lokasi komunitas / lapangan wajib diisi.' });
      return;
    }
    if (!storyForm.short_summary.trim()) {
      setFeedback({ type: 'error', message: 'Ringkasan singkat (Short Summary) wajib diisi.' });
      return;
    }
    if (!storyForm.full_content.trim()) {
      setFeedback({ type: 'error', message: 'Isi lengkap cerita (Full Content) wajib diisi.' });
      return;
    }
    if (!storyForm.featured_image_url.trim()) {
      setFeedback({
        type: 'error',
        message: 'Gambar utama story wajib diunggah atau dipilih dari Media Library.',
      });
      return;
    }
    if (!storyForm.image_alt.trim()) {
      setFeedback({
        type: 'error',
        message: 'Alt text gambar wajib diisi untuk aksesibilitas pembaca.',
      });
      return;
    }

    setIsSavingStory(true);
    const payload = {
      title: storyForm.title.trim(),
      slug: storyForm.slug.trim() || slugifyClient(storyForm.title),
      category: storyForm.category.trim(),
      theme: storyForm.theme.trim(),
      location: storyForm.location.trim(),
      publication_date: storyForm.publication_date,
      formatted_date: formatDatePreview(storyForm.publication_date),
      short_summary: storyForm.short_summary.trim(),
      full_content: storyForm.full_content.trim(),
      author: storyForm.author.trim() || 'WIJNA Editorial Desk',
      author_role: storyForm.author_role.trim() || 'Field Facilitator',
      story_type: storyForm.story_type.trim() || 'Field Story',
      featured_image_url: storyForm.featured_image_url.trim(),
      featured_image_caption: storyForm.featured_image_caption.trim(),
      featured_image_credit:
        storyForm.featured_image_credit.trim() || 'Photo: WIJNA Field Archive',
      image_alt: storyForm.image_alt.trim(),
      image_original_name: storyForm.image_original_name || `${slugifyClient(storyForm.title)}.webp`,
      image_size_original: storyForm.image_size_original,
      image_size_optimized: storyForm.image_size_optimized,
      image_width: storyForm.image_width || 1600,
      image_height: storyForm.image_height || 1067,
      focal_position: storyForm.focal_position,
      gallery_images: storyForm.gallery_images.map((g, idx) => ({
        id: g.id || `slide-${idx + 1}`,
        image_url: g.image_url.trim(),
        image_alt: g.image_alt.trim() || storyForm.title.trim(),
        caption: g.caption.trim(),
        credit: g.credit.trim() || 'Photo: WIJNA Field Archive',
      })),
      inline_images: storyForm.inline_images.map((img, idx) => ({
        id: img.id || `inline-${idx + 1}`,
        image_url: img.image_url.trim(),
        image_alt: img.image_alt.trim() || storyForm.title.trim(),
        caption: img.caption.trim(),
        credit: img.credit.trim() || 'WIJNA Field Archive',
        after_paragraph: Math.max(1, Math.min(50, Math.round(Number(img.after_paragraph) || 1))),
      })),
      pull_quotes: storyForm.pull_quotes
        .map((q, idx) => {
          const enText = q.quote.trim();
          const idText = (storyIdDraft.pull_quotes[q.id] || '').trim();
          return {
            id: q.id || `quote-${idx + 1}`,
            quote: enText || idText,
            after_paragraph: Math.max(0, Math.min(50, Math.round(Number(q.after_paragraph) || 0))),
            display_order: idx + 1,
          };
        })
        .filter((q) => Boolean(q.quote)),
      status: targetStatus,
      markAsFeatured: targetStatus === 'published' ? storyForm.markAsFeatured : false,
    };

    const result = storyForm.id
      ? await updateStoryRecord(storyForm.id, payload)
      : await createStoryRecord(payload);

    if (result.success && result.story && result.data) {
      const enQuoteOverrides: Record<string, string> = {};
      const idQuoteOverrides: Record<string, string> = {};
      payload.pull_quotes.forEach((q) => {
        const orig = storyForm.pull_quotes.find((item) => item.id === q.id);
        enQuoteOverrides[`quote_${q.id}`] = (orig?.quote || q.quote).trim();
        idQuoteOverrides[`quote_${q.id}`] = (storyIdDraft.pull_quotes[q.id] || '').trim();
      });

      await patchCmsTranslations([
        {
          section: 'stories',
          recordId: result.story.id,
          en: {
            title: payload.title,
            category: payload.category,
            theme: payload.theme,
            location: payload.location,
            formatted_date: payload.formatted_date,
            story_type: payload.story_type,
            short_summary: payload.short_summary,
            full_content: payload.full_content,
            ...enQuoteOverrides,
          },
          id: {
            title: storyIdDraft.title.trim(),
            category: storyIdDraft.category.trim(),
            theme: storyIdDraft.theme.trim(),
            location: storyIdDraft.location.trim(),
            formatted_date: formatDatePreviewId(payload.publication_date),
            story_type: storyIdDraft.story_type.trim(),
            short_summary: storyIdDraft.short_summary.trim(),
            full_content: storyIdDraft.full_content.trim(),
            ...idQuoteOverrides,
          },
        },
      ]);
      setIsSavingStory(false);
      const savedFeaturedIds = new Set(result.data.featured_stories.map((f) => f.story_id));
      setStoryForm(storyToFormState(result.story, savedFeaturedIds.has(result.story.id)));
      if (!isSectionDirty) {
        setSectionDraft(cloneSectionConfig(result.data.section));
        setFeaturedDraft(cloneFeaturedList(result.data.featured_stories));
      }
      setFeedback({
        type: 'success',
        message:
          targetStatus === 'published'
            ? `Story "${result.story.title}" (Bahasa Indonesia & English) berhasil dipublikasikan di #/stories/${result.story.slug}.`
            : targetStatus === 'draft'
              ? `Story "${result.story.title}" disimpan sebagai Draft (tidak ditampilkan di publik).`
              : `Story "${result.story.title}" berhasil diarsipkan.`,
      });
      setIsEditorOpen(false);
    } else {
      setIsSavingStory(false);
      setFeedback({
        type: 'error',
        message: result.error || 'Gagal menyimpan data story.',
      });
    }
  };

  const handleQuickToggleFeatured = async (story: StoryRecord) => {
    setFeedback(null);
    const currentlyFeatured = featuredStoriesBundle.featured_stories.some(
      (f) => f.story_id === story.id
    );
    if (!currentlyFeatured && story.status !== 'published') {
      setFeedback({
        type: 'error',
        message: 'Hanya story berstatus Published yang dapat ditambahkan ke Featured Stories.',
      });
      return;
    }

    const res = await updateStoryRecord(story.id, {
      markAsFeatured: !currentlyFeatured,
    });
    if (res.success && res.data) {
      setFeaturedDraft(cloneFeaturedList(res.data.featured_stories));
      setFeedback({
        type: 'success',
        message: !currentlyFeatured
          ? `"${story.title}" ditambahkan ke Featured Stories.`
          : `"${story.title}" dikeluarkan dari Featured Stories (cerita tetap tersimpan).`,
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Gagal memperbarui status Featured pada story.',
      });
    }
  };

  const handleQuickChangeStatus = async (story: StoryRecord, nextStatus: StoryStatus) => {
    setFeedback(null);
    const res = await updateStoryRecord(story.id, {
      status: nextStatus,
      markAsFeatured:
        nextStatus === 'published'
          ? featuredStoriesBundle.featured_stories.some((f) => f.story_id === story.id)
          : false,
    });
    if (res.success && res.data) {
      if (!isSectionDirty) {
        setFeaturedDraft(cloneFeaturedList(res.data.featured_stories));
      }
      setFeedback({
        type: 'success',
        message: `Status "${story.title}" diubah menjadi ${
          nextStatus === 'published'
            ? 'Published'
            : nextStatus === 'draft'
              ? 'Draft'
              : 'Archived'
        }.`,
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Gagal memperbarui status story.',
      });
    }
  };

  const handleConfirmDeleteStory = async (story: StoryRecord) => {
    setFeedback(null);
    const res = await deleteStoryRecord(story.id);
    setConfirmDeleteId(null);

    if (res.success && res.data) {
      setFeaturedDraft(cloneFeaturedList(res.data.featured_stories));
      if (storyForm.id === story.id) {
        setIsEditorOpen(false);
        setStoryForm(createEmptyStoryForm());
      }
      setFeedback({
        type: 'success',
        message: `Story "${story.title}" berhasil dihapus beserta referensinya dari Featured Stories.`,
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Gagal menghapus story.',
      });
    }
  };

  const parsedFocal = parseFocalPosition(storyForm.focal_position);
  const savingsPercent =
    storyForm.image_size_original > 0 &&
    storyForm.image_size_optimized > 0 &&
    storyForm.image_size_original > storyForm.image_size_optimized
      ? Math.round(
          ((storyForm.image_size_original - storyForm.image_size_optimized) /
            storyForm.image_size_original) *
            100
        )
      : 0;

  if (isFeaturedStoriesLoading) {
    return (
      <div className="space-y-6 max-w-6xl">
        <div className="h-8 w-80 bg-stone-100 animate-pulse rounded" />
        <div className="h-44 w-full bg-stone-100 animate-pulse rounded-lg" />
        <div className="h-72 w-full bg-stone-100 animate-pulse rounded-lg" />
      </div>
    );
  }

  // Preview active story & next story for Tab 1 Live Carousel Preview
  const safePrevIdx =
    previewActiveStories.length > 0 ? previewSlideIndex % previewActiveStories.length : 0;
  const previewPrimaryStory = previewActiveStories[safePrevIdx] || null;
  const previewNextStory =
    previewActiveStories.length > 1
      ? previewActiveStories[(safePrevIdx + 1) % previewActiveStories.length]
      : null;

  return (
    <div className="max-w-6xl space-y-8 pb-16">
      {/* ================================================================= */}
      {/* HEADER UTAMA & LOCKED DESIGN NOTICE                               */}
      {/* ================================================================= */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1A242B]">
            Featured Stories / Voices &amp; Dispatches
          </h1>
          <p className="text-sm text-stone-600 mt-1 max-w-2xl">
            Kelola pengaturan section Voices &amp; Dispatches di halaman utama, kurasi urutan
            Featured Stories, serta tulis dan publikasikan artikel lapangan melalui Story Management
            terpusat. Desain, tipografi, warna, dan layout dikunci sesuai identitas WIJNA.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {activeTab === 'section-featured' ? (
            <>
              {isSectionDirty && (
                <button
                  type="button"
                  onClick={handleResetSectionDraft}
                  className="px-4 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-stone-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Perubahan</span>
                </button>
              )}
              <button
                type="button"
                id="btn-publish-featured-stories-section"
                onClick={handleSaveSectionAndFeatured}
                disabled={isSavingSection}
                className="px-5 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSavingSection ? 'Menyimpan...' : 'Simpan & Publikasikan'}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              id="btn-create-new-story"
              onClick={openCreateStoryEditor}
              className="px-5 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124A55] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Buat Story Baru</span>
            </button>
          )}
        </div>
      </div>

      {/* Feedback Notification */}
      {feedback && (
        <div
          role="status"
          className={`p-4 rounded-lg border text-xs font-semibold flex items-center justify-between gap-4 ${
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

      {/* ================================================================= */}
      {/* SEGMENTED WORKSPACE TABS                                          */}
      {/* ================================================================= */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200">
          <button
            type="button"
            id="tab-featured-section-config"
            onClick={() => setActiveTab('section-featured')}
            className={`px-4 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'section-featured'
                ? 'bg-white text-[#1A242B] shadow-xs'
                : 'text-stone-600 hover:text-[#1A242B]'
            }`}
          >
            1. Pengaturan Section &amp; Urutan Featured ({previewActiveStories.length} Aktif)
          </button>
          <button
            type="button"
            id="tab-story-management-all"
            onClick={() => setActiveTab('story-management')}
            className={`px-4 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === 'story-management'
                ? 'bg-white text-[#1A242B] shadow-xs'
                : 'text-stone-600 hover:text-[#1A242B]'
            }`}
          >
            2. Story Management — Semua Cerita ({allStories.length})
          </button>
        </div>

        <div className="text-xs text-stone-500 tabular-nums">
          Published: <strong className="text-[#1A242B]">{statusCounts.published}</strong> · Draft:{' '}
          <strong className="text-[#1A242B]">{statusCounts.draft}</strong> · Archived:{' '}
          <strong className="text-[#1A242B]">{statusCounts.archived}</strong>
        </div>
      </div>

      {/* ================================================================= */}
      {/* TAB 1: PENGATURAN SECTION & DAFTAR FEATURED STORIES               */}
      {/* ================================================================= */}
      {activeTab === 'section-featured' && (
        <div className="space-y-10">
          {/* 1A. Section Heading, Description & Main CTA */}
          <section className="border border-stone-200 rounded-xl p-6 sm:p-7 bg-white space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <h2 className="text-base font-extrabold text-[#1A242B]">
                  01. Pengaturan Konten Section
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Atur label, judul utama, deskripsi pengantar, serta tombol CTA utama section.
                </p>
              </div>

              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none shrink-0">
                <input
                  type="checkbox"
                  checked={sectionDraft.is_active}
                  onChange={(e) => updateSectionField('is_active', e.target.checked)}
                  className="w-4 h-4 accent-[#165B68] rounded cursor-pointer"
                />
                <span className="text-xs font-bold text-[#1A242B] whitespace-nowrap">
                  {sectionDraft.is_active
                    ? 'Section Aktif di Homepage'
                    : 'Section Nonaktif (Disembunyikan)'}
                </span>
              </label>
            </div>

            <div className="space-y-4">
              <BilingualField
                label="Section Label (Eyebrow)"
                requiredEn
                valueId={sectionIdDraft.section_label}
                valueEn={sectionDraft.section_label}
                onChangeId={(val) => {
                  setSectionIdDraft((prev) => ({ ...prev, section_label: val }));
                  setIsSectionDirty(true);
                  setFeedback(null);
                }}
                onChangeEn={(val) => updateSectionField('section_label', val)}
                placeholderId="Suara & Catatan Lapangan"
                placeholderEn="Voices & Dispatches"
                helperText="Label kategori huruf kapital di atas judul section"
              />

              <BilingualField
                label="Section Title"
                requiredEn
                valueId={sectionIdDraft.section_title}
                valueEn={sectionDraft.section_title}
                onChangeId={(val) => {
                  setSectionIdDraft((prev) => ({ ...prev, section_title: val }));
                  setIsSectionDirty(true);
                  setFeedback(null);
                }}
                onChangeEn={(val) => updateSectionField('section_title', val)}
                placeholderId="Kisah perdamaian dan ketangguhan."
                placeholderEn="Stories of peace and resilience."
              />

              <BilingualField
                label="Section Description"
                requiredEn
                multiline
                rows={3}
                valueId={sectionIdDraft.section_description}
                valueEn={sectionDraft.section_description}
                onChangeId={(val) => {
                  setSectionIdDraft((prev) => ({ ...prev, section_description: val }));
                  setIsSectionDirty(true);
                  setFeedback(null);
                }}
                onChangeEn={(val) => updateSectionField('section_description', val)}
                placeholderId="Simak kisah inspiratif dari para penggerak perubahan dan komunitas akar rumput yang kami dampingi di seluruh Indonesia."
                placeholderEn="Listen to inspiring dispatches from the changemakers and grassroots communities we walk alongside across Indonesia."
              />
            </div>

            {/* Main CTA Button Configuration */}
            <div className="pt-5 border-t border-stone-200 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1A242B]">
                    Main CTA Button (“See All Stories”)
                  </h3>
                  <p className="text-xs text-stone-500">
                    Arahkan pengunjung ke direktori cerita internal atau tautan eksternal khusus.
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 cursor-pointer select-none shrink-0">
                  <input
                    type="checkbox"
                    checked={sectionDraft.cta_is_active}
                    onChange={(e) => updateSectionField('cta_is_active', e.target.checked)}
                    className="w-4 h-4 accent-[#165B68] rounded cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#1A242B] whitespace-nowrap">
                    {sectionDraft.cta_is_active ? 'Tombol CTA Aktif' : 'Tombol CTA Nonaktif'}
                  </span>
                </label>
              </div>

              {sectionDraft.cta_is_active && (
                <div className="space-y-4 pt-1">
                  <BilingualField
                    label="Teks Tombol CTA"
                    requiredEn
                    compact
                    valueId={sectionIdDraft.cta_text}
                    valueEn={sectionDraft.cta_text}
                    onChangeId={(val) => {
                      setSectionIdDraft((prev) => ({ ...prev, cta_text: val }));
                      setIsSectionDirty(true);
                      setFeedback(null);
                    }}
                    onChangeEn={(val) => updateSectionField('cta_text', val)}
                    placeholderId="Lihat semua cerita"
                    placeholderEn="See all stories"
                  />

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">

                  <div className="md:col-span-5">
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Jenis Tujuan
                    </label>
                    <div className="inline-flex w-full p-1 bg-stone-100 rounded-lg border border-stone-200">
                      <button
                        type="button"
                        onClick={() => updateSectionField('destination_type', 'internal_page')}
                        className={`flex-1 py-1.5 px-2.5 rounded text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          sectionDraft.destination_type === 'internal_page'
                            ? 'bg-white text-[#1A242B] shadow-xs'
                            : 'text-stone-600 hover:text-[#1A242B]'
                        }`}
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>Internal Page</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSectionField('destination_type', 'custom_url')}
                        className={`flex-1 py-1.5 px-2.5 rounded text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                          sectionDraft.destination_type === 'custom_url'
                            ? 'bg-white text-[#1A242B] shadow-xs'
                            : 'text-stone-600 hover:text-[#1A242B]'
                        }`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Custom URL</span>
                      </button>
                    </div>
                  </div>

                  <div className="md:col-span-7">
                    {sectionDraft.destination_type === 'internal_page' ? (
                      <div>
                        <label className="block text-xs font-bold text-stone-700 mb-1.5">
                          Pilih Halaman Internal Website
                        </label>
                        <select
                          value={sectionDraft.page_id || 'stories'}
                          onChange={(e) => updateSectionField('page_id', e.target.value)}
                          className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg bg-white focus:outline-none focus:border-[#165B68] cursor-pointer"
                        >
                          <optgroup label="Halaman Utama Website">
                            {coreInternalPages.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.title} ({p.path})
                              </option>
                            ))}
                          </optgroup>
                          {storyInternalPages.length > 0 && (
                            <optgroup label="Halaman Cerita & Artikel">
                              {storyInternalPages.map((p) => (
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
                        <label className="block text-xs font-bold text-stone-700">
                          Custom URL Tujuan
                        </label>
                        <input
                          type="url"
                          maxLength={500}
                          value={sectionDraft.custom_url || ''}
                          onChange={(e) => updateSectionField('custom_url', e.target.value)}
                          placeholder="https://wijna.or.id/stories"
                          className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                        />
                        <label className="inline-flex items-center gap-2 text-xs text-stone-700 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={sectionDraft.open_in_new_tab}
                            onChange={(e) =>
                              updateSectionField('open_in_new_tab', e.target.checked)
                            }
                            className="w-3.5 h-3.5 accent-[#165B68] rounded cursor-pointer"
                          />
                          <span>Buka tautan di tab baru</span>
                        </label>
                      </div>
                    )}
                  </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* 1B. Curated Featured Stories Selection & Ordering */}
          <section className="border border-stone-200 rounded-xl p-6 sm:p-7 bg-white space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <h2 className="text-base font-extrabold text-[#1A242B]">
                  02. Daftar &amp; Urutan Featured Stories
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Pilih cerita berstatus <strong>Published</strong> dari Story Management tanpa
                  mengetik ulang. Urutan <strong>#01</strong> otomatis tampil sebagai cerita utama
                  pertama di halaman depan.
                </p>
              </div>

              <button
                type="button"
                onClick={openCreateStoryEditor}
                className="px-3.5 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-[#1A242B] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tulis Story Baru</span>
              </button>
            </div>

            {/* Add Published Story Selector */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-4 bg-stone-50 border border-stone-200 rounded-lg">
              <div className="flex-1 min-w-0">
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Tambahkan Story Published ke Featured Section
                </label>
                {addablePublishedStories.length > 0 ? (
                  <select
                    value={selectedAddStoryId}
                    onChange={(e) => setSelectedAddStoryId(e.target.value)}
                    className="w-full px-3 py-2 text-xs sm:text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68] cursor-pointer"
                  >
                    {addablePublishedStories.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.title} — {st.category} · {st.location} ({st.formatted_date})
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-xs text-stone-500 py-1.5">
                    Seluruh cerita berstatus Published saat ini sudah masuk ke daftar Featured
                    Stories. Anda dapat menulis story baru di tab Story Management.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={handleAddFeaturedStory}
                disabled={!selectedAddStoryId}
                className="px-4 py-2.5 rounded-lg bg-[#F8B416] hover:bg-[#E5A209] disabled:opacity-45 text-[#221F1F] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 sm:mt-5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah ke Featured</span>
              </button>
            </div>

            {/* Curated Featured List */}
            {featuredDraft.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-stone-300 rounded-lg space-y-2">
                <p className="text-sm font-bold text-[#1A242B]">
                  Belum ada story di daftar Featured Stories.
                </p>
                <p className="text-xs text-stone-500">
                  Pilih salah satu story Published di atas lalu klik Tambah ke Featured.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-200 border border-stone-200 rounded-lg overflow-hidden">
                {featuredDraft.map((item, idx) => {
                  const linkedStory = storyMap.get(item.story_id);
                  if (!linkedStory) return null;

                  const isPrimaryFirst = idx === 0;
                  const isPublished = linkedStory.status === 'published';

                  // Replacement options: current story + all other published stories not currently in another slot
                  const replacementChoices = allStories.filter(
                    (s) =>
                      s.id === linkedStory.id ||
                      (s.status === 'published' && !featuredStoryIdsSet.has(s.id))
                  );

                  return (
                    <div
                      key={item.id}
                      className={`p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white hover:bg-stone-50/70 transition-colors ${
                        !item.is_active || !isPublished ? 'opacity-70' : ''
                      }`}
                    >
                      <div className="flex items-start gap-4 min-w-0 flex-1">
                        {/* Order Number & Up/Down Controls */}
                        <div className="flex flex-col items-center gap-1 shrink-0">
                          <span className="text-xs font-extrabold font-mono tabular-nums text-[#165B68]">
                            #{String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => handleMoveFeatured(idx, -1)}
                              disabled={idx === 0}
                              title="Naikkan urutan"
                              className="p-1 rounded border border-stone-200 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveFeatured(idx, 1)}
                              disabled={idx === featuredDraft.length - 1}
                              title="Turunkan urutan"
                              className="p-1 rounded border border-stone-200 hover:bg-stone-100 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {/* Story Thumbnail with Focal Point */}
                        <div className="w-24 h-16 bg-stone-200 rounded overflow-hidden shrink-0 border border-stone-200">
                          <img
                            src={linkedStory.featured_image_url}
                            alt={linkedStory.image_alt}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                              linkedStory.focal_position
                            )}`}
                           loading="lazy" decoding="async" />
                        </div>

                        {/* Story Info & Quick Replace Dropdown */}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-stone-500">
                            {isPrimaryFirst && (
                              <>
                                <span className="font-extrabold text-[#165B68] uppercase tracking-wider">
                                  Story Utama Pertama
                                </span>
                                <span aria-hidden="true">·</span>
                              </>
                            )}
                            <span className="font-bold text-[#177E8E] uppercase tracking-wider">
                              {linkedStory.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{linkedStory.location}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{linkedStory.formatted_date}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-stone-400">
                              #/stories/{linkedStory.slug}
                            </span>
                          </div>

                          <h3 className="text-sm font-extrabold text-[#1A242B] truncate">
                            {linkedStory.title}
                          </h3>

                          {!isPublished && (
                            <p className="text-xs font-semibold text-amber-700">
                              Status story saat ini adalah {linkedStory.status.toUpperCase()} —
                              otomatis tidak ditampilkan di Featured publik hingga berstatus
                              Published.
                            </p>
                          )}

                          {replacementChoices.length > 1 && (
                            <div className="pt-1 flex items-center gap-2">
                              <span className="text-[11px] font-semibold text-stone-500 whitespace-nowrap">
                                Ganti dengan:
                              </span>
                              <select
                                value={linkedStory.id}
                                onChange={(e) => handleReplaceFeaturedStory(idx, e.target.value)}
                                className="px-2 py-1 text-xs border border-stone-200 rounded bg-white text-stone-700 max-w-xs truncate cursor-pointer"
                              >
                                {replacementChoices.map((ch) => (
                                  <option key={ch.id} value={ch.id}>
                                    {ch.title} ({ch.location})
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Slot Actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 cursor-pointer select-none px-2.5 py-1.5 rounded border border-stone-200 bg-white">
                          <input
                            type="checkbox"
                            checked={item.is_active}
                            onChange={() => handleToggleFeaturedItemActive(idx)}
                            className="w-3.5 h-3.5 accent-[#165B68] cursor-pointer"
                          />
                          <span className="whitespace-nowrap">
                            {item.is_active ? 'Tampil' : 'Disembunyikan'}
                          </span>
                        </label>

                        <button
                          type="button"
                          onClick={() => openEditStoryEditor(linkedStory)}
                          className="px-3 py-1.5 rounded border border-stone-200 hover:bg-stone-100 text-xs font-bold text-[#1A242B] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit Story</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemoveFromFeatured(idx)}
                          title="Keluarkan dari Featured tanpa menghapus story"
                          className="px-3 py-1.5 rounded border border-stone-200 hover:border-red-300 hover:bg-red-50 text-xs font-bold text-red-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Keluarkan</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 1C. Live Preview Section Homepage (Desktop & Mobile) */}
          <section className="border border-stone-200 rounded-xl p-6 sm:p-7 bg-white space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <h2 className="text-base font-extrabold text-[#1A242B]">
                  03. Live Preview Section Homepage
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Pratinjau langsung tampilan Featured Stories dengan desain WIJNA sebelum disimpan.
                </p>
              </div>

              <div className="inline-flex items-center p-1 bg-stone-100 rounded-lg border border-stone-200">
                <button
                  type="button"
                  onClick={() => setPreviewViewport('desktop')}
                  className={`px-3 py-1.5 rounded text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    previewViewport === 'desktop'
                      ? 'bg-white text-[#1A242B] shadow-xs'
                      : 'text-stone-600 hover:text-[#1A242B]'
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
                      ? 'bg-white text-[#1A242B] shadow-xs'
                      : 'text-stone-600 hover:text-[#1A242B]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            {!sectionDraft.is_active ? (
              <div className="p-8 bg-stone-50 border border-stone-200 rounded-lg text-center">
                <p className="text-sm font-bold text-stone-700">
                  Section saat ini diatur Nonaktif — seluruh blok Featured Stories akan disembunyikan
                  dari halaman utama publik.
                </p>
              </div>
            ) : !previewPrimaryStory ? (
              <div className="p-8 bg-stone-50 border border-stone-200 rounded-lg text-center">
                <p className="text-sm font-bold text-stone-700">
                  Tidak ada story aktif berstatus Published untuk ditampilkan pada pratinjau.
                </p>
              </div>
            ) : (
              <div
                className={`mx-auto border border-stone-200 rounded-lg overflow-hidden bg-white relative ${
                  previewViewport === 'mobile' ? 'max-w-[390px]' : 'w-full'
                }`}
              >
                <div className="relative w-full bg-white text-[#221F1F] p-6 sm:p-10 overflow-hidden">
                  <div
                    className="absolute bottom-0 left-0 w-[40%] h-[42%] pointer-events-none opacity-12"
                    aria-hidden="true"
                  >
                    <SymmetricalPattern variant={2} color="#177E8E" />
                  </div>
                  <div
                    className="absolute top-0 right-0 w-[32%] h-[34%] pointer-events-none opacity-10"
                    aria-hidden="true"
                  >
                    <SymmetricalPattern variant={3} color="#177E8E" />
                  </div>

                  <div
                    className={`relative z-10 grid gap-8 items-center ${
                      previewViewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                    }`}
                  >
                    {/* Left Info Column */}
                    <div
                      className={
                        previewViewport === 'mobile' ? 'space-y-4' : 'lg:col-span-4 space-y-5'
                      }
                    >
                      <div>
                        <div className="text-[11px] font-bold tracking-widest uppercase text-[#177E8E] mb-2">
                          {sectionDraft.section_label || 'Voices & Dispatches'}
                        </div>
                        <h3 className="font-sans text-2xl sm:text-3xl font-extrabold leading-[1.1] text-[#1A242B] tracking-tight mb-3 text-balance">
                          {sectionDraft.section_title || 'Stories of peace and resilience.'}
                        </h3>
                        <p className="text-stone-600 text-sm leading-relaxed mb-5">
                          {sectionDraft.section_description}
                        </p>
                        {sectionDraft.cta_is_active && (
                          <span className="inline-flex px-5 py-2 rounded-full bg-[#F8B416] text-[#221F1F] font-bold text-xs whitespace-nowrap">
                            {sectionDraft.cta_text || 'See all stories'}
                          </span>
                        )}
                      </div>

                      {previewActiveStories.length > 1 && (
                        <div className="flex items-center gap-2 pt-2">
                          {previewActiveStories.map((st, idx) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => setPreviewSlideIndex(idx)}
                              aria-label={`Preview slide ${idx + 1}`}
                              className={`rounded-full transition-all cursor-pointer ${
                                idx === safePrevIdx
                                  ? 'w-3 h-3 bg-[#177E8E]'
                                  : 'w-2 h-2 bg-stone-300 hover:bg-stone-500'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Right Split Story Cards */}
                    <div className={previewViewport === 'mobile' ? 'w-full' : 'lg:col-span-8'}>
                      <div className="flex items-start gap-5 overflow-hidden">
                        <div
                          className={`${
                            previewNextStory && previewViewport === 'desktop'
                              ? 'w-[64%]'
                              : 'w-full'
                          } shrink-0 space-y-2.5`}
                        >
                          <div className="w-full h-48 sm:h-56 bg-stone-200 overflow-hidden shadow-xs">
                            <img
                              src={previewPrimaryStory.featured_image_url}
                              alt={previewPrimaryStory.image_alt}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                                previewPrimaryStory.focal_position
                              )}`}
                             loading="lazy" decoding="async" />
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#177E8E]">
                            <span>{previewPrimaryStory.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-stone-600 font-medium normal-case">
                              {previewPrimaryStory.location}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-stone-500 font-normal normal-case">
                              {previewPrimaryStory.formatted_date}
                            </span>
                          </div>
                          <h4 className="font-sans text-lg sm:text-xl font-extrabold text-[#1A242B] leading-snug line-clamp-2">
                            {previewPrimaryStory.title}
                          </h4>
                          <div className="text-xs font-bold text-[#177E8E] inline-flex items-center gap-1">
                            <span>{previewPrimaryStory.story_type}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </div>
                        </div>

                        {previewNextStory && previewViewport === 'desktop' && (
                          <div
                            onClick={() =>
                              setPreviewSlideIndex(
                                (safePrevIdx + 1) % previewActiveStories.length
                              )
                            }
                            className="w-[34%] shrink-0 opacity-85 hover:opacity-100 cursor-pointer space-y-2"
                          >
                            <div className="relative w-full h-48 sm:h-56 bg-stone-200 overflow-hidden">
                              <img
                                src={previewNextStory.featured_image_url}
                                alt={previewNextStory.image_alt}
                                referrerPolicy="no-referrer"
                                className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                                  previewNextStory.focal_position
                                )}`}
                               loading="lazy" decoding="async" />
                              <div className="absolute inset-0 bg-black/25" />
                              <div className="absolute top-1/2 left-3 -translate-y-1/2 w-9 h-9 rounded-full bg-[#F8B416] text-[#221F1F] flex items-center justify-center shadow">
                                <ArrowRight className="w-4 h-4" />
                              </div>
                            </div>
                            <div className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                              Next · {previewNextStory.location}
                            </div>
                            <h5 className="font-sans text-sm font-bold text-stone-700 line-clamp-2">
                              {previewNextStory.title}
                            </h5>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: MASTER STORY MANAGEMENT (CREATE / EDIT / ARCHIVE / DELETE) */}
      {/* ================================================================= */}
      {activeTab === 'story-management' && (
        <div className="space-y-8">
          {/* Story Create / Edit Workspace */}
          {isEditorOpen && (
            <section className="border border-stone-200 rounded-xl p-6 sm:p-7 bg-white space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-stone-200">
                <div>
                  <h2 className="text-base font-extrabold text-[#1A242B]">
                    {storyForm.id ? 'Edit Story' : 'Buat Story Baru'}
                  </h2>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Lengkapi konten cerita, unggah foto dokumentasi (otomatis WebP), dan atur titik
                    fokus gambar pada kartu.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-bold text-stone-600 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Tutup Editor</span>
                </button>
              </div>

              {/* Title (Bilingual) & Shared Slug */}
              <div className="space-y-4">
                <BilingualField
                  label="Judul Story"
                  requiredEn
                  valueId={storyIdDraft.title}
                  valueEn={storyForm.title}
                  onChangeId={(val) => setStoryIdDraft((prev) => ({ ...prev, title: val }))}
                  onChangeEn={handleStoryTitleChange}
                  placeholderId="Mereka Membangun Masa Depan Bersama"
                  placeholderEn="They Built Their Future Together"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-stone-700">
                        Slug URL Detail (Shared) <span className="text-red-600">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleRegenerateSlug}
                        className="text-[11px] font-bold text-[#165B68] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Buat Otomatis</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      maxLength={160}
                      value={storyForm.slug}
                      onChange={(e) => handleStorySlugChange(e.target.value)}
                      placeholder="they-built-their-future-together"
                      className="w-full px-3.5 py-2 text-sm font-mono border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                    />
                    <p className="text-[11px] text-stone-500 mt-1 font-mono truncate">
                      Tujuan otomatis: #/stories/{storyForm.slug || 'judul-story'}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Tanggal Publikasi (Shared)
                    </label>
                    <input
                      type="date"
                      value={storyForm.publication_date}
                      onChange={(e) =>
                        setStoryForm((prev) => ({ ...prev, publication_date: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm tabular-nums border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                    />
                    <p className="text-[11px] text-stone-500 mt-1">
                      ID: <strong>{formatDatePreviewId(storyForm.publication_date)}</strong> · EN:{' '}
                      <strong>{formatDatePreview(storyForm.publication_date)}</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Bilingual Metadata Fields */}
              <div className="space-y-3">
                <BilingualField
                  label="Kategori"
                  requiredEn
                  compact
                  valueId={storyIdDraft.category}
                  valueEn={storyForm.category}
                  onChangeId={(val) => setStoryIdDraft((prev) => ({ ...prev, category: val }))}
                  onChangeEn={(val) => setStoryForm((prev) => ({ ...prev, category: val }))}
                  placeholderId="Bina Damai / Aksi Iklim / Pemberdayaan Perempuan"
                  placeholderEn="Peacebuilding / Climate Action / Women's Empowerment"
                />

                <BilingualField
                  label="Label Story Type"
                  requiredEn
                  compact
                  valueId={storyIdDraft.story_type}
                  valueEn={storyForm.story_type}
                  onChangeId={(val) => setStoryIdDraft((prev) => ({ ...prev, story_type: val }))}
                  onChangeEn={(val) => setStoryForm((prev) => ({ ...prev, story_type: val }))}
                  placeholderId="Cerita Lapangan"
                  placeholderEn="Field Story"
                />

                <BilingualField
                  label="Lokasi"
                  requiredEn
                  compact
                  valueId={storyIdDraft.location}
                  valueEn={storyForm.location}
                  onChangeId={(val) => setStoryIdDraft((prev) => ({ ...prev, location: val }))}
                  onChangeEn={(val) => setStoryForm((prev) => ({ ...prev, location: val }))}
                  placeholderId="Ambon, Maluku"
                  placeholderEn="Ambon, Maluku"
                />

                <BilingualField
                  label="Tema / Fokus Program"
                  compact
                  valueId={storyIdDraft.theme}
                  valueEn={storyForm.theme}
                  onChangeId={(val) => setStoryIdDraft((prev) => ({ ...prev, theme: val }))}
                  onChangeEn={(val) => setStoryForm((prev) => ({ ...prev, theme: val }))}
                  placeholderId="Pemuda Lintas Iman & Perdamaian Komunitas"
                  placeholderEn="Interfaith Youth & Community Peace"
                />
              </div>

              {/* Author (Shared) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Penulis (Author)
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={storyForm.author}
                    onChange={(e) => setStoryForm((prev) => ({ ...prev, author: e.target.value }))}
                    placeholder="WIJNA Editorial Desk"
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Peran Penulis
                  </label>
                  <input
                    type="text"
                    maxLength={180}
                    value={storyForm.author_role}
                    onChange={(e) =>
                      setStoryForm((prev) => ({ ...prev, author_role: e.target.value }))
                    }
                    placeholder="Peacebuilding Field Coordinator"
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                  />
                </div>
              </div>

              <div className="p-4 bg-stone-50 border border-stone-200 rounded-lg flex flex-wrap items-center justify-between gap-4">
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={storyForm.markAsFeatured}
                    onChange={(e) =>
                      setStoryForm((prev) => ({ ...prev, markAsFeatured: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#165B68] rounded cursor-pointer"
                  />
                  <span className="text-xs font-bold text-[#1A242B]">
                    Tampilkan cerita ini di Featured Stories Homepage (saat dipublikasikan)
                  </span>
                </label>
                <span className="text-[11px] text-stone-500">
                  Catatan: Story yang disimpan sebagai Draft atau Archived otomatis disembunyikan
                  dari Featured publik.
                </span>
              </div>

              {/* Summary & Full Content (Bilingual) */}
              <div className="space-y-4">
                <BilingualField
                  label="Ringkasan Singkat (Short Summary)"
                  requiredEn
                  multiline
                  rows={3}
                  valueId={storyIdDraft.short_summary}
                  valueEn={storyForm.short_summary}
                  onChangeId={(val) =>
                    setStoryIdDraft((prev) => ({ ...prev, short_summary: val }))
                  }
                  onChangeEn={(val) =>
                    setStoryForm((prev) => ({ ...prev, short_summary: val }))
                  }
                  placeholderId="Ringkasan pengantar cerita (1–2 kalimat) dalam Bahasa Indonesia..."
                  placeholderEn="Short intro summary (1–2 sentences) in English..."
                />

                <BilingualField
                  label="Isi Lengkap Cerita (Full Content)"
                  requiredEn
                  multiline
                  rows={8}
                  textareaRefId={fullContentIdRef}
                  textareaRefEn={fullContentEnRef}
                  valueId={storyIdDraft.full_content}
                  valueEn={storyForm.full_content}
                  onChangeId={(val) =>
                    setStoryIdDraft((prev) => ({ ...prev, full_content: val }))
                  }
                  onChangeEn={(val) =>
                    setStoryForm((prev) => ({ ...prev, full_content: val }))
                  }
                  placeholderId="Tulis narasi lengkap versi Bahasa Indonesia. Pisahkan antar paragraf menggunakan baris kosong..."
                  placeholderEn="Write full story narrative in English. Separate paragraphs with a blank line..."
                  helperText="Blok teks lalu klik Highlight (==teks==) untuk menyorot bagian penting di halaman cerita"
                  toolbarId={
                    <div className="flex items-center gap-1.5">
                      {countHighlights(storyIdDraft.full_content) > 0 && (
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                          {countHighlights(storyIdDraft.full_content)} highlight
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleHighlightFullContent('id')}
                        title="Blok teks lalu klik untuk menyorot (==teks==)"
                        className="px-2 py-1 rounded border border-amber-300 bg-amber-50 hover:bg-amber-100 text-[11px] font-bold text-[#1A242B] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Highlighter className="w-3 h-3 text-amber-700" />
                        <span>Highlight</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCreateQuoteFromSelection('id')}
                        title="Jadikan teks yang diblok sebagai kotak kutipan"
                        className="px-2 py-1 rounded border border-stone-300 bg-white hover:bg-stone-100 text-[11px] font-bold text-[#165B68] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Quote className="w-3 h-3" />
                        <span>+ Kutipan</span>
                      </button>
                    </div>
                  }
                  toolbarEn={
                    <div className="flex items-center gap-1.5">
                      {countHighlights(storyForm.full_content) > 0 && (
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                          {countHighlights(storyForm.full_content)} highlight
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleHighlightFullContent('en')}
                        title="Select text then click to highlight (==text==)"
                        className="px-2 py-1 rounded border border-amber-300 bg-amber-50 hover:bg-amber-100 text-[11px] font-bold text-[#1A242B] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Highlighter className="w-3 h-3 text-amber-700" />
                        <span>Highlight</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCreateQuoteFromSelection('en')}
                        title="Create pull quote card from selected text"
                        className="px-2 py-1 rounded border border-stone-300 bg-white hover:bg-stone-100 text-[11px] font-bold text-[#165B68] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Quote className="w-3 h-3" />
                        <span>+ Quote</span>
                      </button>
                    </div>
                  }
                />

                {/* Editorial Pull Quotes (Quote-Only Cards, Flexible Count & Placement) */}
                <div className="pt-4 border-t border-stone-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#1A242B] inline-flex items-center gap-2">
                        <Quote className="w-4 h-4 text-[#165B68]" />
                        <span>Kutipan Cerita (Editorial Pull Quotes)</span>
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Tambahkan kutipan sebanyak yang dibutuhkan (hanya kutipannya saja, tanpa nama/label)
                        dan susun posisinya di awal cerita atau di sela-sela paragraf.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddPullQuote()}
                      disabled={storyForm.pull_quotes.length >= 20}
                      className="px-3.5 py-2 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Kutipan</span>
                    </button>
                  </div>

                  {storyForm.pull_quotes.length > 0 ? (
                    <div className="space-y-3">
                      {storyForm.pull_quotes.map((qItem, qIdx) => (
                        <div
                          key={qItem.id || qIdx}
                          className="p-4 border border-stone-200 rounded-lg bg-stone-50/70 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#177E8E]">
                                Kutipan #{qIdx + 1}
                              </span>
                              <div className="flex items-center gap-1.5 min-w-0">
                                <label className="text-[11px] font-bold text-stone-700 whitespace-nowrap">
                                  Posisi Tampil:
                                </label>
                                <select
                                  value={Math.min(
                                    formParagraphs.length,
                                    Math.max(0, Math.round(Number(qItem.after_paragraph) || 0))
                                  )}
                                  onChange={(e) =>
                                    handleUpdatePullQuote(qIdx, {
                                      after_paragraph: Math.max(0, Number(e.target.value) || 0),
                                    })
                                  }
                                  className="px-2.5 py-1 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68] max-w-xs truncate"
                                >
                                  <option value={0}>Di Awal Cerita (Sebelum Paragraf 1)</option>
                                  {formParagraphs.map((pText, pIdx) => {
                                    const cleanPreview = stripHighlightMarkers(pText);
                                    return (
                                      <option key={pIdx + 1} value={pIdx + 1}>
                                        Setelah Paragraf {pIdx + 1} — {cleanPreview.slice(0, 38)}
                                        {cleanPreview.length > 38 ? '...' : ''}
                                      </option>
                                    );
                                  })}
                                </select>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleMovePullQuote(qIdx, -1)}
                                disabled={qIdx === 0}
                                title="Naikkan urutan"
                                className="p-1.5 rounded border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMovePullQuote(qIdx, 1)}
                                disabled={qIdx === storyForm.pull_quotes.length - 1}
                                title="Turunkan urutan"
                                className="p-1.5 rounded border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemovePullQuote(qIdx)}
                                title="Hapus kutipan"
                                className="p-1.5 rounded border border-stone-200 bg-white hover:bg-red-50 hover:border-red-200 text-red-700 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <BilingualField
                            label="Isi Kutipan (Hanya Kutipan)"
                            multiline
                            rows={2}
                            compact
                            valueId={storyIdDraft.pull_quotes[qItem.id] || ''}
                            valueEn={qItem.quote}
                            onChangeId={(val) => handleUpdatePullQuoteIdText(qItem.id, val)}
                            onChangeEn={(val) => handleUpdatePullQuote(qIdx, { quote: val })}
                            placeholderId="Tulis kutipan penting versi Bahasa Indonesia..."
                            placeholderEn="Enter pull quote in English..."
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 border border-dashed border-stone-300 rounded-lg bg-stone-50 text-xs text-stone-500 text-center">
                      Belum ada kutipan cerita. Klik <strong>Tambah Kutipan</strong> atau blok teks di
                      Isi Lengkap Cerita lalu klik <strong>+ Kutipan</strong>.
                    </div>
                  )}
                </div>
              </div>

              {/* Image Upload, WebP Telemetry & Focal Point Selector */}
              <div className="pt-5 border-t border-stone-200 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 space-y-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1A242B]">
                      Gambar Utama Story &amp; Optimasi WebP <span className="text-red-600">*</span>
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Format didukung: JPG, JPEG, PNG, WEBP (maks. 15 MB). Otomatis dikonversi ke
                      WebP ringan tanpa merusak rasio.
                    </p>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploadingImage}
                      className="px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {isUploadingImage ? 'Mengoptimalkan WebP...' : 'Unggah Foto Baru'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMediaModalTarget('primary');
                        setIsMediaModalOpen(true);
                      }}
                      disabled={isUploadingImage}
                      className="px-4 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-[#1A242B] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Pilih dari Media Library</span>
                    </button>
                  </div>

                  {storyForm.featured_image_url && (
                    <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-lg space-y-1.5 text-xs tabular-nums">
                      <div className="font-bold text-[#1A242B] truncate">
                        File: {storyForm.image_original_name || storyForm.featured_image_url}
                      </div>
                      <div className="text-stone-600 flex flex-wrap items-center gap-2">
                        <span>Asli: {formatFileSize(storyForm.image_size_original)}</span>
                        <span aria-hidden="true">→</span>
                        <span className="font-bold text-emerald-700">
                          WebP Optimal: {formatFileSize(storyForm.image_size_optimized)}
                        </span>
                        {savingsPercent > 0 && (
                          <span className="text-emerald-700 font-semibold">
                            (-{savingsPercent}%)
                          </span>
                        )}
                        {storyForm.image_width > 0 && storyForm.image_height > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {storyForm.image_width} × {storyForm.image_height} px
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Alt Text Gambar (Wajib untuk Aksesibilitas){' '}
                      <span className="text-red-600">*</span>
                    </label>
                    <input
                      type="text"
                      maxLength={240}
                      value={storyForm.image_alt}
                      onChange={(e) =>
                        setStoryForm((prev) => ({ ...prev, image_alt: e.target.value }))
                      }
                      placeholder="Deskripsi subjek utama foto dokumentasi lapangan..."
                      className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Catatan Keterangan Foto Utama (Slide 1)
                    </label>
                    <textarea
                      rows={2}
                      maxLength={600}
                      value={storyForm.featured_image_caption}
                      onChange={(e) =>
                        setStoryForm((prev) => ({
                          ...prev,
                          featured_image_caption: e.target.value,
                        }))
                      }
                      placeholder="Catatan keterangan editorial untuk foto utama di halaman artikel..."
                      className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Kredit Fotografer (Slide 1)
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={storyForm.featured_image_credit}
                      onChange={(e) =>
                        setStoryForm((prev) => ({
                          ...prev,
                          featured_image_credit: e.target.value,
                        }))
                      }
                      placeholder="Photo: WIJNA Field Archive"
                      className="w-full px-3.5 py-2 text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                    />
                  </div>
                </div>

                {/* Interactive Focal Point Frame matching Featured Story Card Ratio */}
                <div className="lg:col-span-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#1A242B] inline-flex items-center gap-1.5">
                      <Crosshair className="w-3.5 h-3.5 text-[#165B68]" />
                      <span>Posisi Titik Fokus Gambar (Image Focal Point)</span>
                    </span>
                    <span className="text-xs font-mono text-stone-500 tabular-nums">
                      {parsedFocal.label}
                    </span>
                  </div>

                  {storyForm.featured_image_url ? (
                    <>
                      <ImageProportionGuide
                        src={storyForm.featured_image_url}
                        alt={storyForm.image_alt || 'Focal preview'}
                        aspectClass="aspect-[16/10]"
                        focalPosition={storyForm.focal_position}
                        onFocalChange={(next) =>
                          setStoryForm((prev) => ({ ...prev, focal_position: next }))
                        }
                        allowDeviceSwitch
                      />

                      {/* 9 Focal Point Presets */}
                      <div className="grid grid-cols-3 gap-1.5">
                        {HERO_FOCAL_PRESETS.map((preset) => {
                          const isSelected = parsedFocal.preset === preset.value;
                          return (
                            <button
                              key={preset.value}
                              type="button"
                              onClick={() =>
                                setStoryForm((prev) => ({
                                  ...prev,
                                  focal_position: preset.value,
                                }))
                              }
                              className={`px-2.5 py-1.5 rounded text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                                isSelected
                                  ? 'bg-[#165B68] text-white border-[#165B68]'
                                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="w-full aspect-[16/10] bg-stone-50 border border-dashed border-stone-300 rounded-lg flex flex-col items-center justify-center p-6 text-center text-xs text-stone-500">
                      Unggah foto atau pilih dari Media Library untuk mengatur posisi titik fokus
                      gambar pada kartu story.
                    </div>
                  )}
                </div>
              </div>

              {/* Multi-Photo Slideshow Gallery & Per-Slide Captions */}
              <div className="pt-5 border-t border-stone-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1A242B] inline-flex items-center gap-2">
                      <Images className="w-4 h-4 text-[#165B68]" />
                      <span>Galeri Slideshow Artikel &amp; Catatan Keterangan (Multi-Foto)</span>
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Foto utama menjadi Slide #1. Tambahkan foto tambahan (maks. 8) beserta catatan
                      keterangan dan kredit fotografer untuk ditampilkan sebagai slideshow di halaman
                      artikel.
                    </p>
                  </div>

                  <input
                    ref={galleryFileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={handleGalleryFileChange}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => galleryFileInputRef.current?.click()}
                      disabled={isUploadingGalleryImage || storyForm.gallery_images.length >= 8}
                      className="px-3.5 py-2 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {isUploadingGalleryImage ? 'Mengunggah...' : 'Tambah Foto Slideshow'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMediaModalTarget('gallery');
                        setIsMediaModalOpen(true);
                      }}
                      disabled={isUploadingGalleryImage || storyForm.gallery_images.length >= 8}
                      className="px-3.5 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 disabled:opacity-50 text-xs font-bold text-[#1A242B] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Dari Media Library</span>
                    </button>
                  </div>
                </div>

                {storyForm.gallery_images.length > 0 ? (
                  <div className="space-y-3">
                    {storyForm.gallery_images.map((slide, sIdx) => (
                      <div
                        key={slide.id || sIdx}
                        className="p-4 border border-stone-200 rounded-lg bg-stone-50/70 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                      >
                        <div className="md:col-span-3 space-y-2">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#177E8E]">
                            Slide #{sIdx + 2}
                          </div>
                          <div className="w-full aspect-[16/10] bg-stone-200 rounded overflow-hidden border border-stone-200">
                            <img
                              src={slide.image_url}
                              alt={slide.image_alt || `Slide ${sIdx + 2}`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                             loading="lazy" decoding="async" />
                          </div>
                        </div>

                        <div className="md:col-span-9 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-stone-600 truncate">
                              {slide.image_url}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleMoveGallerySlide(sIdx, -1)}
                                disabled={sIdx === 0}
                                title="Naikkan urutan"
                                className="p-1.5 rounded border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveGallerySlide(sIdx, 1)}
                                disabled={sIdx === storyForm.gallery_images.length - 1}
                                title="Turunkan urutan"
                                className="p-1.5 rounded border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveGallerySlide(sIdx)}
                                title="Hapus slide foto"
                                className="p-1.5 rounded border border-stone-200 bg-white hover:bg-red-50 hover:border-red-200 text-red-700 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-stone-700 mb-1">
                              Catatan Keterangan Foto (Caption)
                            </label>
                            <textarea
                              rows={2}
                              maxLength={600}
                              value={slide.caption}
                              onChange={(e) =>
                                handleUpdateGallerySlide(sIdx, { caption: e.target.value })
                              }
                              placeholder="Tulis keterangan dokumentasi aktivitas, tempat, atau momen pada foto ini..."
                              className="w-full px-3 py-1.5 text-xs sm:text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                Alt Text Foto
                              </label>
                              <input
                                type="text"
                                maxLength={240}
                                value={slide.image_alt}
                                onChange={(e) =>
                                  handleUpdateGallerySlide(sIdx, { image_alt: e.target.value })
                                }
                                placeholder="Deskripsi singkat aksesibilitas foto..."
                                className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                Kredit Fotografer
                              </label>
                              <input
                                type="text"
                                maxLength={160}
                                value={slide.credit}
                                onChange={(e) =>
                                  handleUpdateGallerySlide(sIdx, { credit: e.target.value })
                                }
                                placeholder="Photo: WIJNA Field Archive"
                                className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 border border-dashed border-stone-300 rounded-lg bg-stone-50 text-xs text-stone-500 text-center">
                    Belum ada foto tambahan pada galeri slideshow. Tambahkan foto kedua dan seterusnya
                    agar pembaca dapat menggeser slideshow dokumentasi di halaman artikel.
                  </div>
                )}
              </div>

              {/* Inline Editorial Photos Embedded Between Story Paragraphs */}
              <div className="pt-5 border-t border-stone-200 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1A242B] inline-flex items-center gap-2">
                      <ImagePlus className="w-4 h-4 text-[#165B68]" />
                      <span>Foto Sisipan di Dalam Isi Cerita (Inline Story Photos)</span>
                    </h3>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Tampilkan foto dokumentasi melebar di sela-sela paragraf cerita lengkap dengan
                      tombol info keterangan <strong className="text-[#177E8E]">(i)</strong> dan
                      kotak catatan editorial di bawah foto (maks. 6 foto).
                    </p>
                  </div>

                  <input
                    ref={inlineFileInputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={handleInlineFileChange}
                    className="hidden"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => inlineFileInputRef.current?.click()}
                      disabled={isUploadingInlineImage || storyForm.inline_images.length >= 6}
                      className="px-3.5 py-2 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {isUploadingInlineImage ? 'Mengunggah...' : 'Tambah Foto Sisipan'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMediaModalTarget('inline');
                        setIsMediaModalOpen(true);
                      }}
                      disabled={isUploadingInlineImage || storyForm.inline_images.length >= 6}
                      className="px-3.5 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 disabled:opacity-50 text-xs font-bold text-[#1A242B] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      <span>Dari Media Library</span>
                    </button>
                  </div>
                </div>

                {storyForm.inline_images.length > 0 ? (
                  <div className="space-y-3">
                    {storyForm.inline_images.map((inlineImg, iIdx) => (
                      <div
                        key={inlineImg.id || iIdx}
                        className="p-4 border border-stone-200 rounded-lg bg-stone-50/70 grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
                      >
                        <div className="md:col-span-3 space-y-2">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#177E8E]">
                            Foto Sisipan #{iIdx + 1}
                          </div>
                          <div className="relative w-full aspect-[16/10] bg-stone-200 rounded overflow-hidden border border-stone-200">
                            <img
                              src={inlineImg.image_url}
                              alt={inlineImg.image_alt || `Foto Sisipan ${iIdx + 1}`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                             loading="lazy" decoding="async" />
                            <span className="absolute bottom-1.5 right-1.5 w-5 h-5 rounded-full bg-[#177E8E] text-white text-[10px] font-extrabold flex items-center justify-center shadow-xs">
                              i
                            </span>
                          </div>
                        </div>

                        <div className="md:col-span-9 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <label className="text-[11px] font-bold text-stone-700 whitespace-nowrap">
                                Tampil Setelah:
                              </label>
                              <select
                                value={Math.min(
                                  formParagraphs.length,
                                  Math.max(1, Number(inlineImg.after_paragraph) || 1)
                                )}
                                onChange={(e) =>
                                  handleUpdateInlineImage(iIdx, {
                                    after_paragraph: Math.max(1, Number(e.target.value) || 1),
                                  })
                                }
                                className="px-2.5 py-1 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68] max-w-xs truncate"
                              >
                                {formParagraphs.map((pText, pIdx) => {
                                  const cleanPreview = stripHighlightMarkers(pText);
                                  return (
                                    <option key={pIdx + 1} value={pIdx + 1}>
                                      Paragraf {pIdx + 1} — {cleanPreview.slice(0, 42)}
                                      {cleanPreview.length > 42 ? '...' : ''}
                                    </option>
                                  );
                                })}
                              </select>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleMoveInlineImage(iIdx, -1)}
                                disabled={iIdx === 0}
                                title="Naikkan urutan"
                                className="p-1.5 rounded border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveInlineImage(iIdx, 1)}
                                disabled={iIdx === storyForm.inline_images.length - 1}
                                title="Turunkan urutan"
                                className="p-1.5 rounded border border-stone-200 bg-white hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveInlineImage(iIdx)}
                                title="Hapus foto sisipan"
                                className="p-1.5 rounded border border-stone-200 bg-white hover:bg-red-50 hover:border-red-200 text-red-700 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-bold text-stone-700 mb-1">
                              Catatan Keterangan Foto (Caption Editorial)
                            </label>
                            <textarea
                              rows={2}
                              maxLength={800}
                              value={inlineImg.caption}
                              onChange={(e) =>
                                handleUpdateInlineImage(iIdx, { caption: e.target.value })
                              }
                              placeholder="Tulis narasi keterangan foto dokumentasi lapangan secara lengkap..."
                              className="w-full px-3 py-1.5 text-xs sm:text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                            />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                Alt Text Foto
                              </label>
                              <input
                                type="text"
                                maxLength={240}
                                value={inlineImg.image_alt}
                                onChange={(e) =>
                                  handleUpdateInlineImage(iIdx, { image_alt: e.target.value })
                                }
                                placeholder="Deskripsi singkat aksesibilitas foto..."
                                className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-stone-700 mb-1">
                                Kredit Fotografer (Tampil dalam tanda kurung)
                              </label>
                              <input
                                type="text"
                                maxLength={160}
                                value={inlineImg.credit}
                                onChange={(e) =>
                                  handleUpdateInlineImage(iIdx, { credit: e.target.value })
                                }
                                placeholder="WIJNA photo/Denny Kristianto"
                                className="w-full px-3 py-1.5 text-xs bg-white border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 border border-dashed border-stone-300 rounded-lg bg-stone-50 text-xs text-stone-500 text-center">
                    Belum ada foto sisipan di dalam isi cerita. Tambahkan foto untuk menampilkan
                    gambar dokumentasi lebar beserta tombol info keterangan (i) di sela-sela paragraf.
                  </div>
                )}
              </div>

              {/* Story Preview before Publishing (Card & Article View) */}
              {storyForm.title.trim() && (
                <div className="pt-5 border-t border-stone-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
                      Pratinjau Story Sebelum Disimpan
                    </span>
                    <div className="inline-flex p-1 bg-stone-100 rounded-lg border border-stone-200">
                      <button
                        type="button"
                        onClick={() => setStoryPreviewMode('card')}
                        className={`px-3 py-1 rounded text-xs font-bold cursor-pointer whitespace-nowrap ${
                          storyPreviewMode === 'card'
                            ? 'bg-white text-[#1A242B] shadow-xs'
                            : 'text-stone-600'
                        }`}
                      >
                        Kartu Featured
                      </button>
                      <button
                        type="button"
                        onClick={() => setStoryPreviewMode('article')}
                        className={`px-3 py-1 rounded text-xs font-bold cursor-pointer whitespace-nowrap ${
                          storyPreviewMode === 'article'
                            ? 'bg-white text-[#1A242B] shadow-xs'
                            : 'text-stone-600'
                        }`}
                      >
                        Halaman Artikel
                      </button>
                    </div>
                  </div>

                  {storyPreviewMode === 'card' ? (
                    <div className="max-w-md border border-stone-200 p-4 rounded-lg bg-white space-y-2.5">
                      <div className="w-full h-52 bg-stone-200 overflow-hidden">
                        {storyForm.featured_image_url && (
                          <img
                            src={storyForm.featured_image_url}
                            alt={storyForm.image_alt}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                              storyForm.focal_position
                            )}`}
                           loading="lazy" decoding="async" />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#177E8E]">
                        <span>{storyForm.category || 'Category'}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-stone-600 font-medium normal-case">
                          {storyForm.location || 'Indonesia'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-stone-500 font-normal normal-case">
                          {formatDatePreview(storyForm.publication_date)}
                        </span>
                      </div>
                      <h4 className="font-sans text-xl font-extrabold text-[#1A242B] leading-snug">
                        {storyForm.title}
                      </h4>
                      <div className="text-xs font-bold text-[#177E8E] inline-flex items-center gap-1">
                        <span>{storyForm.story_type || 'Field Story'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  ) : (
                    <div className="border border-stone-200 rounded-lg overflow-hidden bg-white">
                      <div className="bg-[#165B68] text-white p-6 space-y-2">
                        <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#FDE047]">
                          {storyForm.category} · {storyForm.location}
                        </div>
                        <h4 className="font-sans text-2xl font-extrabold leading-tight">
                          {storyForm.title}
                        </h4>
                        <p className="text-sm text-white/85">{storyForm.short_summary}</p>
                        <div className="pt-2 text-xs text-white/75">
                          {storyForm.author} · {storyForm.author_role} ·{' '}
                          {formatDatePreview(storyForm.publication_date)}
                        </div>
                      </div>
                      <div className="p-6 space-y-4 text-sm text-[#221F1F] leading-relaxed max-h-[520px] overflow-y-auto">
                        {(() => {
                          const paras = storyForm.full_content
                            .split(/\n\s*\n/)
                            .map((p) => p.trim())
                            .filter(Boolean);
                          const effectiveParas =
                            paras.length > 0 ? paras : [storyForm.short_summary];
                          const topPreviewQuotes = storyForm.pull_quotes.filter(
                            (q) =>
                              Math.round(Number(q.after_paragraph) || 0) <= 0 &&
                              Boolean(q.quote.trim() || (storyIdDraft.pull_quotes[q.id] || '').trim())
                          );
                          return (
                            <>
                              {topPreviewQuotes.map((q) => (
                                <div key={q.id} className="max-w-xl mx-auto">
                                  <StoryPullQuoteCard
                                    quote={q.quote.trim() || storyIdDraft.pull_quotes[q.id] || ''}
                                    compact
                                  />
                                </div>
                              ))}
                              {effectiveParas.map((p, i) => {
                                const paraNum = i + 1;
                                const attachedInline = storyForm.inline_images.filter((img) => {
                                  const clamped = Math.max(
                                    1,
                                    Math.min(
                                      effectiveParas.length,
                                      Math.round(Number(img.after_paragraph) || 1)
                                    )
                                  );
                                  return clamped === paraNum && Boolean(img.image_url);
                                });
                                const attachedQuotes = storyForm.pull_quotes.filter((q) => {
                                  const rawAfter = Math.round(Number(q.after_paragraph) || 0);
                                  if (rawAfter <= 0) return false;
                                  const clamped = Math.max(
                                    1,
                                    Math.min(effectiveParas.length, rawAfter)
                                  );
                                  return (
                                    clamped === paraNum &&
                                    Boolean(
                                      q.quote.trim() || (storyIdDraft.pull_quotes[q.id] || '').trim()
                                    )
                                  );
                                });
                                return (
                                  <React.Fragment key={i}>
                                    <p className="max-w-xl mx-auto">{renderHighlightedText(p)}</p>
                                    {attachedQuotes.map((q) => (
                                      <div key={q.id} className="max-w-xl mx-auto">
                                        <StoryPullQuoteCard
                                          quote={
                                            q.quote.trim() || storyIdDraft.pull_quotes[q.id] || ''
                                          }
                                          compact
                                        />
                                      </div>
                                    ))}
                                    {attachedInline.map((img, fIdx) => (
                                      <StoryInlineFigure
                                        key={img.id || `prev-inline-${fIdx}`}
                                        url={img.image_url}
                                        alt={img.image_alt}
                                        caption={img.caption}
                                        credit={img.credit}
                                        fallbackTitle={storyForm.title}
                                        compact={true}
                                      />
                                    ))}
                                  </React.Fragment>
                                );
                              })}
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Editor Save / Publish / Archive Actions */}
              <div className="pt-5 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-stone-700 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Batal
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  {storyForm.id && (
                    <button
                      type="button"
                      disabled={isSavingStory}
                      onClick={() => handleSaveStoryWithStatus('archived')}
                      className="px-4 py-2 rounded-lg border border-stone-300 hover:bg-stone-100 text-xs font-bold text-stone-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>Arsipkan Story</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isSavingStory}
                    onClick={() => handleSaveStoryWithStatus('draft')}
                    className="px-4 py-2 rounded-lg border border-[#165B68] text-[#165B68] hover:bg-stone-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Simpan sebagai Draft</span>
                  </button>

                  <button
                    type="button"
                    id="btn-save-publish-story"
                    disabled={isSavingStory}
                    onClick={() => handleSaveStoryWithStatus('published')}
                    className="px-5 py-2.5 rounded-lg bg-[#165B68] hover:bg-[#124A55] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isSavingStory ? 'Menyimpan...' : 'Simpan & Publish Story'}</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Master Story List Filter Bar */}
          <section className="border border-stone-200 rounded-xl p-6 sm:p-7 bg-white space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={storySearch}
                  onChange={(e) => setStorySearch(e.target.value)}
                  placeholder="Cari judul, slug, lokasi, atau kategori story..."
                  className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                />
                {storySearch && (
                  <button
                    type="button"
                    onClick={() => setStorySearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="inline-flex items-center p-1 bg-stone-100 rounded-lg border border-stone-200 overflow-x-auto">
                {(
                  [
                    { key: 'all', label: `Semua (${statusCounts.all})` },
                    { key: 'published', label: `Published (${statusCounts.published})` },
                    { key: 'draft', label: `Draft (${statusCounts.draft})` },
                    { key: 'archived', label: `Archived (${statusCounts.archived})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStoryStatusFilter(tab.key)}
                    className={`px-3 py-1.5 rounded text-xs font-bold tabular-nums cursor-pointer whitespace-nowrap shrink-0 ${
                      storyStatusFilter === tab.key
                        ? 'bg-white text-[#1A242B] shadow-xs'
                        : 'text-stone-600 hover:text-[#1A242B]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Master Stories Table */}
            {filteredStories.length === 0 ? (
              <div className="p-10 text-center border border-dashed border-stone-300 rounded-lg space-y-3">
                <BookOpen className="w-7 h-7 text-stone-400 mx-auto" />
                <p className="text-sm font-bold text-[#1A242B]">
                  Tidak ada cerita yang cocok dengan filter pencarian.
                </p>
                <button
                  type="button"
                  onClick={openCreateStoryEditor}
                  className="px-4 py-2 rounded-lg bg-[#165B68] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Buat Story Pertama</span>
                </button>
              </div>
            ) : (
              <div className="divide-y divide-stone-200 border border-stone-200 rounded-lg overflow-hidden">
                {filteredStories.map((story) => {
                  const isFeatured = featuredStoriesBundle.featured_stories.some(
                    (f) => f.story_id === story.id && f.is_active
                  );
                  const isConfirmingDelete = confirmDeleteId === story.id;

                  return (
                    <div
                      key={story.id}
                      className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white hover:bg-stone-50/70 transition-colors"
                    >
                      <div className="flex items-start gap-4 min-w-0 flex-1">
                        <div className="w-24 h-16 bg-stone-200 rounded overflow-hidden shrink-0 border border-stone-200">
                          <img
                            src={story.featured_image_url}
                            alt={story.image_alt}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                              story.focal_position
                            )}`}
                           loading="lazy" decoding="async" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-stone-500">
                            <span
                              className={`font-extrabold uppercase tracking-wider ${
                                story.status === 'published'
                                  ? 'text-emerald-700'
                                  : story.status === 'draft'
                                    ? 'text-amber-700'
                                    : 'text-stone-500'
                              }`}
                            >
                              {story.status}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-bold text-[#177E8E] uppercase tracking-wider">
                              {story.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{story.location}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{story.formatted_date}</span>
                            {isFeatured && story.status === 'published' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-extrabold text-[#165B68]">
                                  Featured di Homepage
                                </span>
                              </>
                            )}
                          </div>

                          <h3 className="text-sm font-extrabold text-[#1A242B] truncate">
                            {story.title}
                          </h3>

                          <div className="text-[11px] text-stone-500 flex flex-wrap items-center gap-2">
                            <span className="font-mono text-stone-400">
                              #/stories/{story.slug}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{story.story_type}</span>
                            <span aria-hidden="true">·</span>
                            <span>Oleh {story.author || 'WIJNA Editorial Desk'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Row Actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {story.status === 'published' && (
                          <button
                            type="button"
                            onClick={() => handleQuickToggleFeatured(story)}
                            className={`px-3 py-1.5 rounded border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                              isFeatured
                                ? 'bg-[#F8B416]/20 border-[#F8B416] text-[#221F1F]'
                                : 'border-stone-200 hover:bg-stone-100 text-stone-700'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5" />
                            <span>{isFeatured ? 'Featured' : 'Jadikan Featured'}</span>
                          </button>
                        )}

                        {story.status !== 'published' ? (
                          <button
                            type="button"
                            onClick={() => handleQuickChangeStatus(story, 'published')}
                            className="px-3 py-1.5 rounded border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-800 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Publish
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickChangeStatus(story, 'draft')}
                            className="px-3 py-1.5 rounded border border-stone-200 hover:bg-stone-100 text-xs font-bold text-stone-700 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            Jadikan Draft
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => openEditStoryEditor(story)}
                          className="px-3 py-1.5 rounded border border-stone-200 hover:bg-stone-100 text-xs font-bold text-[#1A242B] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        {!isConfirmingDelete ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(story.id)}
                            className="px-3 py-1.5 rounded border border-stone-200 hover:border-red-300 hover:bg-red-50 text-xs font-bold text-red-700 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 px-2.5 py-1 rounded">
                            <span className="text-[11px] font-bold text-red-800 whitespace-nowrap">
                              Hapus permanen?
                            </span>
                            <button
                              type="button"
                              onClick={() => handleConfirmDeleteStory(story)}
                              className="px-2 py-0.5 rounded bg-red-600 text-white text-[11px] font-bold cursor-pointer whitespace-nowrap"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-0.5 rounded bg-white border border-stone-200 text-stone-700 text-[11px] font-bold cursor-pointer whitespace-nowrap"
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
          </section>
        </div>
      )}

      {/* ================================================================= */}
      {/* MEDIA LIBRARY PICKER MODAL                                        */}
      {/* ================================================================= */}
      {isMediaModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pilih foto story dari Media Library"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-stone-200 rounded-xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-extrabold text-[#1A242B]">
                  Pilih Gambar Story dari Media Library
                </h3>
                <p className="text-xs text-stone-500">
                  Setiap gambar yang dipilih akan dipastikan teroptimasi dalam format WebP ringan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMediaModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-500 cursor-pointer"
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
                  placeholder="Cari nama file atau deskripsi foto..."
                  className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#165B68]"
                />
              </div>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-4">
              {photoMediaItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePickFromMediaLibrary(item)}
                  className="text-left border border-stone-200 hover:border-[#165B68] rounded-lg overflow-hidden group cursor-pointer bg-white flex flex-col"
                >
                  <div className="w-full aspect-[16/10] bg-stone-100 overflow-hidden">
                    <img
                      src={item.url}
                      alt={item.altText || item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                     loading="lazy" decoding="async" />
                  </div>
                  <div className="p-2.5 space-y-0.5">
                    <div className="text-xs font-bold text-[#1A242B] truncate">{item.name}</div>
                    <div className="text-[11px] text-stone-500 tabular-nums">
                      {formatFileSize(item.sizeBytes)}
                    </div>
                  </div>
                </button>
              ))}
              {photoMediaItems.length === 0 && (
                <div className="col-span-full py-10 text-center text-xs text-stone-500">
                  Tidak ada foto yang ditemukan pada Media Library.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
