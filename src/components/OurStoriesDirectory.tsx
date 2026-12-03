import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ALL_STORY_ARTICLES, StoryArticle } from '../data/allStoryArticles';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { ActiveDrawer } from '../types';
import { SymmetricalPattern } from './SymmetricalPattern';
import { EditorialLink } from './EditorialLink';
import { DirectoryPagination, PerPageOption } from './DirectoryPagination';
import { getHeroFocalImageClasses } from '../utils/heroFocal';
import {
  Search,
  ArrowRight,
  ArrowLeft,
  LayoutGrid,
  List,
} from 'lucide-react';

interface OurStoriesDirectoryProps {
  onSelectStory: (slugOrId: string) => void;
  onBackToHome: () => void;
  onOpenDrawer: (drawer: ActiveDrawer) => void;
  onOpenVolunteerStories?: () => void;
}

type ViewMode = 'grid' | 'list' | 'compact';
type SortOption = 'newest' | 'oldest' | 'title-asc' | 'title-desc' | 'read-time' | 'location';
type GroupOption = 'none' | 'year' | 'category' | 'project' | 'alphabet';

export const OurStoriesDirectory: React.FC<OurStoriesDirectoryProps> = ({
  onSelectStory,
  onOpenDrawer,
  onOpenVolunteerStories,
}) => {
  const { pages, labels, featuredStoriesBundle, t, language } = useLocalizedCms();
  const [selectedLabelId, setSelectedLabelId] = useState<string>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<SortOption>('newest');
  const [groupBy] = useState<GroupOption>('none');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [highlightIndex, setHighlightIndex] = useState<number>(0);
  const [isHighlightHovered, setIsHighlightHovered] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<PerPageOption>(6);
  const directoryTopRef = useRef<HTMLDivElement>(null);

  // Combine live published StoryRecords, published CMS pages, and static articles into a unified list
  const unifiedStories = useMemo(() => {
    const staticList: StoryArticle[] = [...ALL_STORY_ARTICLES];

    const masterList = (featuredStoriesBundle?.stories || [])
      .filter((st) => st.status === 'published')
      .map((st) => {
        const wordCount = st.full_content.trim().split(/\s+/).filter(Boolean).length;
        const readTimeMinutes = Math.max(2, Math.round(wordCount / 180));
        return {
          id: st.id,
          slug: st.slug,
          title: st.title,
          subtitle: st.short_summary,
          category: st.category,
          topicBadge: `${st.category.toUpperCase()} · ${st.location.toUpperCase()}`,
          location: st.location,
          region: st.location,
          country: 'Indonesia',
          date: st.formatted_date,
          publishedDateISO: st.publication_date,
          readTimeMinutes,
          author: {
            name: st.author || 'WIJNA Editorial Desk',
            role: st.author_role || 'Field Facilitator',
            organization: 'Yayasan Wahana Wijnamurti Indonesia',
            avatarUrl: '/assets/stories/story-01-ambon-peace.webp',
            bio: 'Documenting localized peacebuilding and community resilience initiatives.',
          },
          photographer: {
            name: 'WIJNA Media Collective',
            role: 'Field Photographer',
            creditText: 'WIJNA Field Archive',
          },
          heroImage: {
            url: st.featured_image_url,
            alt: st.image_alt || st.title,
            caption: `${st.location} — ${st.short_summary}`,
            credit: 'Photo: WIJNA Field Archive',
          },
          sections: [
            {
              id: `${st.id}-sec`,
              paragraphs: st.full_content
                .split(/\n\s*\n/)
                .map((p) => p.trim())
                .filter(Boolean),
            },
          ],
          sidebar: {
            partnerName: 'Grassroots Partner Network',
            partnerRole: 'Community Accompaniment Partner',
            focusAreas: [st.category, st.theme].filter(Boolean),
            beneficiaries: 'Local Indigenous & Coastal Communities',
            programDuration: 'Ongoing Partnership',
            locationDetails: st.location,
            sdgs: [{ code: 'SDG 16', name: 'Peace, Justice & Strong Institutions' }],
          },
          tags: [st.category, st.theme, st.story_type, st.location].filter(Boolean),
          relatedStorySlugs: [],
          _focalPosition: st.focal_position,
        } as StoryArticle & { _focalPosition?: string };
      });

    const cmsList: StoryArticle[] = (pages || [])
      .filter((p) => {
        if (p.status !== 'published') return false;
        const isVolunteer =
          String(p.category || '').toLowerCase().includes('volunteer') ||
          String(p.labelName || '').toLowerCase().includes('volunteer');
        return !isVolunteer;
      })
      .map((cmsPage) => {
        const sections = cmsPage.blocks.map((b, idx) => ({
          id: b.id || `sec-${idx}`,
          heading: b.type === 'heading' ? b.content : undefined,
          paragraphs: b.type === 'paragraph' && b.content ? [b.content] : [],
          inlineImage:
            b.type === 'image' && b.imageUrl
              ? {
                  url: b.imageUrl,
                  alt: b.imageAlt || '',
                  caption: b.imageCaption || '',
                  credit: 'Photo: WIJNA Field Archive',
                }
              : undefined,
          pullQuote:
            b.type === 'blockquote' && b.content
              ? {
                  quote: b.content,
                  author: b.quoteAuthor || 'Community Leader',
                  role: b.quoteRole || 'Local Partner',
                  affiliation: cmsPage.location,
                }
              : undefined,
          calloutBox:
            b.type === 'pillars' && b.pillars
              ? {
                  badge: 'KEY PILLARS',
                  title: 'Action Pathways',
                  text: 'Strategic pillars driving transformation on the ground:',
                  items: b.pillars.map((p) => `${p.number} — ${p.title}: ${p.text}`),
                }
              : undefined,
          takeaways:
            b.type === 'keyTakeaways' && b.items
              ? {
                  title: 'Key Takeaways',
                  items: b.items,
                }
              : undefined,
        }));

        return {
          id: cmsPage.id,
          slug: cmsPage.slug,
          title: cmsPage.title,
          subtitle: cmsPage.excerpt || '',
          category: cmsPage.labelName || cmsPage.category,
          topicBadge: `${(cmsPage.labelName || cmsPage.category).toUpperCase()} · ${(
            cmsPage.location || 'INDONESIA'
          ).toUpperCase()}`,
          location: cmsPage.location || 'Indonesia',
          region: cmsPage.region || cmsPage.location || 'Indonesia',
          country: cmsPage.country || 'Indonesia',
          date: cmsPage.date || 'Recent Field Dispatch',
          publishedDateISO: cmsPage.publishedDateISO || cmsPage.publishedAt || new Date().toISOString(),
          readTimeMinutes: cmsPage.readTimeMinutes || 4,
          author: {
            name: cmsPage.author || 'WIJNA Editorial Desk',
            role: cmsPage.authorRole || 'Field Facilitator',
            organization: cmsPage.organization || 'Yayasan Wahana Wijnamurti Indonesia',
            avatarUrl:
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=75&w=400&auto=format&fit=crop',
            bio: 'Documenting localized peacebuilding and community resilience initiatives.',
          },
          photographer: {
            name: cmsPage.photographerName || 'WIJNA Media Collective',
            role: 'Field Photographer',
            creditText: cmsPage.featuredImageCredit || 'WIJNA Field Archive',
          },
          heroImage: {
            url:
              cmsPage.featuredImage ||
              'https://images.unsplash.com/photo-1544551763-46a013bb70d5?q=75&w=1200&auto=format&fit=crop',
            alt: cmsPage.featuredImageAlt || cmsPage.title,
            caption: cmsPage.featuredImageCaption || `${cmsPage.location || 'Indonesia'} — ${cmsPage.excerpt}`,
            credit: cmsPage.featuredImageCredit || 'Photo: WIJNA Field Archive',
          },
          sections,
          sidebar: {
            partnerName: cmsPage.projectName || cmsPage.organization || 'Grassroots Partner Network',
            partnerRole: 'Community Accompaniment Partner',
            focusAreas: cmsPage.tags || [cmsPage.category, 'Community Peace', 'Resilience'],
            beneficiaries: 'Local Indigenous & Coastal Communities',
            programDuration: 'Ongoing Partnership',
            locationDetails: cmsPage.location || 'Indonesia',
            sdgs: [{ code: 'SDG 16', name: 'Peace, Justice & Strong Institutions' }],
          },
          tags: cmsPage.tags || [cmsPage.category, 'Indonesia', 'Community Peace'],
          relatedStorySlugs: cmsPage.relatedPageIds || ['envisioning-better-future', 'voices-of-peace-ambon'],
          _labelId: cmsPage.labelId,
          _projectId: cmsPage.projectId,
          _projectName: cmsPage.projectName,
        } as StoryArticle & { _labelId?: string; _projectId?: string; _projectName?: string };
      });

    const merged: Array<StoryArticle & { _focalPosition?: string }> = [...masterList];
    const seenSlugs = new Set(masterList.map((s) => s.slug));

    for (const c of cmsList) {
      if (!seenSlugs.has(c.slug)) {
        seenSlugs.add(c.slug);
        merged.push(c);
      }
    }
    for (const st of staticList) {
      if (
        st.slug === 'envisioning-better-future' &&
        seenSlugs.has('they-built-their-future-together')
      ) {
        continue;
      }
      if (!seenSlugs.has(st.slug)) {
        seenSlugs.add(st.slug);
        merged.push(st);
      }
    }

    return merged;
  }, [pages, featuredStoriesBundle?.stories]);

  // Dynamic filter lists
  const availableLabels = useMemo(() => {
    return [
      { id: 'all', name: 'All Stories & Dispatches' },
      ...labels,
    ];
  }, [labels]);

  // Filter and sort
  const filteredStories = useMemo(() => {
    return unifiedStories
      .filter((story: any) => {
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          story.title.toLowerCase().includes(q) ||
          story.subtitle.toLowerCase().includes(q) ||
          story.location.toLowerCase().includes(q) ||
          (story.tags && story.tags.some((t: string) => t.toLowerCase().includes(q))) ||
          (story.author && story.author.name.toLowerCase().includes(q)) ||
          (story._projectName && story._projectName.toLowerCase().includes(q));

        if (!matchesSearch) return false;

        if (selectedLabelId !== 'all') {
          const matchedLabel = labels.find((l) => l.id === selectedLabelId);
          const labelName = matchedLabel?.name?.toLowerCase();
          const storyCategory = story.category?.toLowerCase();
          const matchesLabel =
            story._labelId === selectedLabelId ||
            (labelName && storyCategory?.includes(labelName)) ||
            (labelName && story.tags?.some((t: string) => t.toLowerCase().includes(labelName)));
          if (!matchesLabel) return false;
        }

        if (selectedProjectId !== 'all') {
          const matchesProj = story._projectId === selectedProjectId;
          if (!matchesProj) return false;
        }

        return true;
      })
      .sort((a: any, b: any) => {
        if (sortOrder === 'title-asc') {
          return a.title.localeCompare(b.title, 'id', { sensitivity: 'base' });
        }
        if (sortOrder === 'title-desc') {
          return b.title.localeCompare(a.title, 'id', { sensitivity: 'base' });
        }
        if (sortOrder === 'read-time') {
          return (a.readTimeMinutes || 0) - (b.readTimeMinutes || 0);
        }
        if (sortOrder === 'location') {
          return (a.location || '').localeCompare(b.location || '', 'id', { sensitivity: 'base' });
        }
        const dateA = new Date(a.publishedDateISO || a.date).getTime() || 0;
        const dateB = new Date(b.publishedDateISO || b.date).getTime() || 0;
        if (sortOrder === 'oldest') {
          return dateA - dateB;
        }
        return dateB - dateA;
      });
  }, [unifiedStories, searchQuery, selectedLabelId, selectedProjectId, sortOrder, labels]);

  // Reset to page 1 when filters, search, sort, or page size changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedLabelId, selectedProjectId, sortOrder, itemsPerPage]);

  const effectivePerPage = itemsPerPage === 'all' ? Math.max(1, filteredStories.length) : itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(filteredStories.length / effectivePerPage));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedStories = useMemo(() => {
    if (itemsPerPage === 'all') return filteredStories;
    const startIdx = (safeCurrentPage - 1) * itemsPerPage;
    return filteredStories.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredStories, itemsPerPage, safeCurrentPage]);

  const handlePageChange = (nextPage: number) => {
    setCurrentPage(nextPage);
    if (directoryTopRef.current) {
      const y = directoryTopRef.current.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  // Grouped stories structure (computed over paginated slice)
  const groupedStories = useMemo(() => {
    if (groupBy === 'none') {
      return [{ groupTitle: '', stories: paginatedStories }];
    }

    const groups: { [key: string]: typeof paginatedStories } = {};

    paginatedStories.forEach((story: any) => {
      let groupKey = 'Other';

      if (groupBy === 'year') {
        const rawDate = story.publishedDateISO || story.date;
        const parsedYear = rawDate ? new Date(rawDate).getFullYear() : null;
        if (parsedYear && !isNaN(parsedYear)) {
          groupKey = `Year ${parsedYear}`;
        } else {
          const match = (story.date || '').match(/\b(202\d)\b/);
          groupKey = match ? `Year ${match[1]}` : 'Recent Archive';
        }
      } else if (groupBy === 'category') {
        groupKey = story.category || 'General Category';
      } else if (groupBy === 'project') {
        groupKey = story._projectName || 'Community & Field Accompaniment';
      } else if (groupBy === 'alphabet') {
        const firstLetter = (story.title || '').trim().charAt(0).toUpperCase();
        groupKey = /^[A-Z]$/.test(firstLetter) ? firstLetter : '#';
      }

      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(story);
    });

    const sortedKeys = Object.keys(groups).sort((a, b) => {
      if (groupBy === 'year') {
        return b.localeCompare(a);
      }
      if (groupBy === 'alphabet') {
        if (a === '#') return 1;
        if (b === '#') return -1;
        return a.localeCompare(b);
      }
      return a.localeCompare(b);
    });

    return sortedKeys.map((key) => ({
      groupTitle: key,
      stories: groups[key],
    }));
  }, [paginatedStories, groupBy]);

  // Maximum 5 highlight stories for this fiscal year
  const fiscalHighlightStories = useMemo(() => {
    return unifiedStories.slice(0, 5);
  }, [unifiedStories]);

  const activeHighlight =
    fiscalHighlightStories[highlightIndex % Math.max(1, fiscalHighlightStories.length)] ||
    fiscalHighlightStories[0];

  // Auto-advance highlight carousel every 6 seconds unless hovered
  useEffect(() => {
    if (isHighlightHovered || fiscalHighlightStories.length <= 1) return;
    const timer = setInterval(() => {
      setHighlightIndex((prev) => (prev + 1) % fiscalHighlightStories.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isHighlightHovered, fiscalHighlightStories.length]);

  const handlePrevHighlight = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHighlightIndex((prev) =>
      prev === 0 ? fiscalHighlightStories.length - 1 : prev - 1
    );
  };

  const handleNextHighlight = (e: React.MouseEvent) => {
    e.stopPropagation();
    setHighlightIndex((prev) => (prev + 1) % fiscalHighlightStories.length);
  };

  return (
    <div className="min-h-screen pt-20 bg-white text-[#221F1F] font-sans selection:bg-[#27A5BD] selection:text-white">
      {/* ================================================================= */}
      {/* HERO & FY 2026 HIGHLIGHT CAROUSEL (EXACT HOME PAGE TONE & STYLE)  */}
      {/* ================================================================= */}
      <section
        aria-label="Fiscal Year Highlight Stories"
        className="relative w-full bg-[#165B68] text-white py-7 sm:py-10 lg:py-12 overflow-hidden select-none"
        onMouseEnter={() => setIsHighlightHovered(true)}
        onMouseLeave={() => setIsHighlightHovered(false)}
      >
        {/* Symmetrical Pattern Variant 1 — Top Right */}
        <div
          className="absolute top-0 right-0 w-[48%] sm:w-[38%] h-[65%] pointer-events-none opacity-14"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={1} color="#FFFFFF" />
        </div>

        {/* Symmetrical Pattern Variant 2 — Bottom Left */}
        <div
          className="absolute bottom-0 left-0 w-[44%] sm:w-[32%] h-[55%] pointer-events-none opacity-12"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#FFFFFF" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* LEFT COLUMN (4 cols on lg): Intro & Carousel Controls (Home Page Style) */}
            <div className="lg:col-span-4 lg:h-[490px] flex flex-col justify-between">
              <div>
                <div className="mb-3">
                  <span className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#FDE047]">
                    {t('stories.eyebrow')}
                  </span>
                </div>

                <h1 className="font-sans text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.08] tracking-tight text-white mb-4">
                  {t('stories.title')}
                </h1>

                <p className="text-sm sm:text-base text-white/85 font-normal leading-relaxed mb-8">
                  {t('stories.subtitle')}
                </p>
              </div>

              {/* Pagination, Progress Bar & Circular Marigold Controls */}
              {fiscalHighlightStories.length > 0 && (
                <div className="pt-6 border-t border-white/15 shrink-0">
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <div className="flex items-center gap-1.5">
                      {fiscalHighlightStories.map((st, idx) => {
                        const isCurrent = idx === highlightIndex % fiscalHighlightStories.length;
                        return (
                          <button
                            key={st.id || st.slug || idx}
                            type="button"
                            onClick={() => setHighlightIndex(idx)}
                            aria-label={`Highlight story ${idx + 1}: ${st.title}`}
                            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                              isCurrent
                                ? 'w-7 bg-[#F8B416]'
                                : 'w-2 bg-white/30 hover:bg-white/60'
                            }`}
                          />
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handlePrevHighlight}
                        aria-label="Previous highlight story"
                        className="w-10 h-10 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextHighlight}
                        aria-label="Next highlight story"
                        className="w-10 h-10 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] flex items-center justify-center transition-colors shadow-md cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Thin Progress Bar (pure Tailwind classes, zero inline style) */}
                  <div className="w-full h-1 bg-white/15 overflow-hidden">
                    <div
                      className={`h-full bg-[#F8B416] transition-all duration-300 ${
                        (highlightIndex % fiscalHighlightStories.length) === 0
                          ? 'w-1/5'
                          : (highlightIndex % fiscalHighlightStories.length) === 1
                            ? 'w-2/5'
                            : (highlightIndex % fiscalHighlightStories.length) === 2
                              ? 'w-3/5'
                              : (highlightIndex % fiscalHighlightStories.length) === 3
                                ? 'w-4/5'
                                : 'w-full'
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN (8 cols on lg): Sharp Split Highlight Card (Locked Uniform Size Across All Slides) */}
            {activeHighlight && (
              <div className="lg:col-span-8 relative">
                <article
                  onClick={() => onSelectStory(activeHighlight.slug)}
                  className="bg-white text-[#221F1F] shadow-2xl grid grid-cols-1 md:grid-cols-12 md:h-[450px] lg:h-[490px] overflow-hidden cursor-pointer group"
                >
                  {/* Left: Sharp Full-Bleed Documentary Image (Fixed dimensions, zero aspect jitter) */}
                  <div className="md:col-span-6 relative h-[250px] sm:h-[290px] md:h-full overflow-hidden bg-stone-900">
                    <img
                      key={activeHighlight.heroImage.url}
                      src={activeHighlight.heroImage.url}
                      alt={activeHighlight.heroImage.alt}
                      referrerPolicy="no-referrer"
                      className={`absolute inset-0 w-full h-full object-cover ${getHeroFocalImageClasses(
                        (activeHighlight as any)._focalPosition || 'center'
                      )} group-hover:scale-105 transition-transform duration-700`}
                     loading="lazy" decoding="async" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                    {/* Top-Left Category Tag */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                      <span className="px-2.5 py-1 bg-[#165B68] text-[#FDE047] text-[10px] font-extrabold tracking-[0.16em] uppercase truncate max-w-full">
                        {activeHighlight.category}
                      </span>
                    </div>

                    {/* Bottom Image Caption */}
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <div className="text-[10px] font-extrabold tracking-[0.16em] uppercase text-[#FDE047] mb-0.5 truncate">
                        {activeHighlight.location}
                      </div>
                      <div className="text-xs text-white/85 font-normal line-clamp-1">
                        {activeHighlight.heroImage.credit || 'WIJNA Field Archive'}
                      </div>
                    </div>
                  </div>

                  {/* Right: Crisp White Editorial Narrative Panel (Locked Uniform Height) */}
                  <div className="md:col-span-6 h-[290px] sm:h-[280px] md:h-full min-w-0 p-6 sm:p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden bg-white">
                    {/* Subtle Symmetrical Pattern in Bottom-Right of Card */}
                    <div
                      className="absolute bottom-0 right-0 w-[55%] h-[55%] pointer-events-none opacity-10"
                      aria-hidden="true"
                    >
                      <SymmetricalPattern variant={3} color="#165B68" />
                    </div>

                    <div className="relative z-10 space-y-3.5 min-w-0 overflow-hidden">
                      {/* Unboxed Metadata Line (Home Page FeaturedStories format) */}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-stone-500 font-medium line-clamp-2">
                        <span className="font-bold uppercase tracking-wider text-[#177E8E]">
                          {activeHighlight.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{activeHighlight.location}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums whitespace-nowrap">
                          {activeHighlight.readTimeMinutes} {t('common.minRead')}
                        </span>
                      </div>

                      {/* Bold Geometric Sans Headline */}
                      <h2 className="font-sans text-xl sm:text-2xl lg:text-[26px] font-extrabold text-[#1A242B] leading-[1.18] tracking-tight group-hover:text-[#177E8E] transition-colors line-clamp-3">
                        {activeHighlight.title}
                      </h2>

                      {/* Clean Excerpt */}
                      <p className="text-sm sm:text-[15px] text-stone-600 font-normal leading-relaxed line-clamp-3">
                        {activeHighlight.subtitle}
                      </p>
                    </div>

                    {/* Bottom Author & EditorialLink */}
                    <div className="relative z-10 pt-4 mt-4 border-t border-stone-200 flex items-center justify-between gap-4 shrink-0">
                      <div className="min-w-0 flex-1">
                        <div className="font-sans text-xs font-extrabold text-[#1A242B] truncate">
                          {activeHighlight.author.name}
                        </div>
                        <div className="text-[11px] text-stone-500 font-medium truncate">
                          {activeHighlight.date}
                        </div>
                      </div>

                      <EditorialLink
                        onClick={() => onSelectStory(activeHighlight.slug)}
                        arrow={true}
                        size="sm"
                        theme="dark"
                        className="text-[#1A242B] font-bold group-hover:text-[#177E8E] whitespace-nowrap shrink-0"
                      >
                        {t('common.readStory')}
                      </EditorialLink>
                    </div>
                  </div>
                </article>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* STORIES DIRECTORY & ARCHIVE (HOME PAGE WHITE EDITORIAL STYLE)     */}
      {/* ================================================================= */}
      <main className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-14 sm:py-20">
        {/* Subtle Symmetrical Pattern in Background */}
        <div
          className="absolute top-0 right-0 w-[36%] h-[320px] pointer-events-none opacity-10"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={4} color="#8C7A5B" />
        </div>

        {/* Compact Single-Row Header + Filter Toolbar */}
        <div
          ref={directoryTopRef}
          className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-10 pb-5 border-b border-stone-200"
        >
          <div>
            <span className="text-[11px] font-extrabold tracking-[0.18em] uppercase text-[#177E8E] block mb-1 tabular-nums">
              {filteredStories.length === 0
                ? t('stories.showingCount', { shown: 0, total: unifiedStories.length })
                : language === 'id'
                  ? `Menampilkan ${(safeCurrentPage - 1) * effectivePerPage + 1}–${Math.min(
                      filteredStories.length,
                      safeCurrentPage * effectivePerPage
                    )} dari ${filteredStories.length} cerita`
                  : `Showing ${(safeCurrentPage - 1) * effectivePerPage + 1}–${Math.min(
                      filteredStories.length,
                      safeCurrentPage * effectivePerPage
                    )} of ${filteredStories.length} stories`}
            </span>
            <h2 className="font-sans text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A242B]">
              {language === 'id' ? 'Semua Cerita Komunitas' : 'All Community Stories'}
            </h2>
          </div>

          {/* Compact Controls Bar */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={t('stories.searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-stone-300 pl-8 pr-7 py-2 text-xs text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#177E8E] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-[#221F1F]"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Category Dropdown */}
            <select
              value={selectedLabelId}
              onChange={(e) => setSelectedLabelId(e.target.value)}
              aria-label={t('stories.allCategories')}
              className="bg-white border border-stone-300 px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#221F1F] focus:outline-none focus:border-[#177E8E] cursor-pointer"
            >
              <option value="all">{t('stories.allCategories')}</option>
              {labels
                .filter((lbl) => !lbl.name.toLowerCase().includes('volunteer'))
                .map((lbl) => (
                  <option key={lbl.id} value={lbl.id}>
                    {lbl.name}
                  </option>
                ))}
            </select>

            {/* Sort Dropdown */}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOption)}
              aria-label={language === 'id' ? 'Urutkan cerita' : 'Sort stories'}
              className="bg-white border border-stone-300 px-3 py-2 text-xs font-medium text-[#221F1F] focus:outline-none focus:border-[#177E8E] cursor-pointer"
            >
              <option value="newest">{t('stories.sortLatest')}</option>
              <option value="oldest">{t('stories.sortOldest')}</option>
              <option value="title-asc">{t('stories.sortAZ')}</option>
              <option value="location">
                {language === 'id' ? 'Berdasarkan Lokasi' : 'By Location'}
              </option>
            </select>

            {/* Compact Grid / List View Switcher */}
            <div className="flex items-center bg-stone-100 p-0.5 border border-stone-200">
              <button
                type="button"
                title={language === 'id' ? 'Tampilan Grid' : 'Grid View'}
                onClick={() => setViewMode('grid')}
                className={`p-1.5 transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#165B68] text-white'
                    : 'text-stone-500 hover:text-[#221F1F]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title={language === 'id' ? 'Tampilan Daftar' : 'List View'}
                onClick={() => setViewMode('list')}
                className={`p-1.5 transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#165B68] text-white'
                    : 'text-stone-500 hover:text-[#221F1F]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>

            {(selectedLabelId !== 'all' || searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedLabelId('all');
                  setSelectedProjectId('all');
                  setSearchQuery('');
                }}
                className="text-xs text-[#177E8E] hover:underline font-bold uppercase tracking-wider px-1 cursor-pointer"
              >
                {t('common.clearFilters')}
              </button>
            )}
          </div>
        </div>

        {/* ----------------------------------------------------------- */}
        {/* Story Rendering: Grid / List / Compact with Group Headers    */}
        {/* ----------------------------------------------------------- */}
        {filteredStories.length === 0 ? (
          <div className="py-20 text-center text-stone-600 bg-stone-50 border border-stone-200 p-8">
            <p className="font-sans text-lg font-extrabold text-[#1A242B]">
              {t('common.noResults')}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              {language === 'id'
                ? 'Coba hapus kata pencarian atau pilih kategori lain.'
                : 'Try clearing your search keyword or selecting another category.'}
            </p>
            <button
              onClick={() => {
                setSelectedLabelId('all');
                setSelectedProjectId('all');
                setSearchQuery('');
              }}
              className="mt-5 px-5 py-2.5 bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] font-bold text-xs uppercase tracking-wider rounded-full transition-colors cursor-pointer"
            >
              {t('common.clearFilters')}
            </button>
          </div>
        ) : (
          <div className="space-y-14 relative z-10">
            {groupedStories.map((group, gIdx) => (
              <div key={group.groupTitle || gIdx} className="space-y-6">
                {group.groupTitle && (
                  <div className="flex items-center gap-3 border-b-2 border-[#165B68] pb-2.5">
                    <span className="w-2.5 h-2.5 bg-[#F8B416]" />
                    <h3 className="font-sans text-xl sm:text-2xl text-[#1A242B] font-extrabold tracking-tight">
                      {group.groupTitle}
                    </h3>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-stone-500 ml-auto">
                      {group.stories.length} {group.stories.length === 1 ? 'Story' : 'Stories'}
                    </span>
                  </div>
                )}

                {/* 1. GRID VIEW (Clean Unboxed Editorial Layout) */}
                {viewMode === 'grid' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                    {group.stories.map((storyItem: any) => (
                      <article
                        key={storyItem.id || storyItem.slug}
                        onClick={() => onSelectStory(storyItem.slug)}
                        className="group cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          {/* Clean Documentary Image */}
                          <div className="aspect-[16/10] overflow-hidden bg-stone-200 relative mb-4">
                            <img
                              src={storyItem.heroImage.url}
                              alt={storyItem.heroImage.alt}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                                storyItem._focalPosition || 'center'
                              )} group-hover:scale-105 transition-transform duration-500`}
                              loading="lazy"
                              decoding="async"
                            />
                            {storyItem._projectName && (
                              <div className="absolute bottom-3 left-3 px-2.5 py-1 bg-[#165B68]/95 text-white text-[10px] font-bold uppercase tracking-wider">
                                {storyItem._projectName}
                              </div>
                            )}
                          </div>

                          <div>
                            {/* Metadata Row */}
                            <div className="flex flex-wrap items-center gap-1.5 mb-2 text-xs text-stone-500 font-medium">
                              <span className="font-bold uppercase tracking-wider text-[#177E8E]">
                                {storyItem.category}
                              </span>
                              <span>·</span>
                              <span>{storyItem.location}</span>
                              <span>·</span>
                              <span>
                                {storyItem.readTimeMinutes} {t('common.minRead')}
                              </span>
                            </div>

                            <h3 className="font-sans text-lg sm:text-xl font-extrabold text-[#1A242B] leading-snug tracking-tight mb-2.5 group-hover:text-[#177E8E] transition-colors line-clamp-2">
                              {storyItem.title}
                            </h3>

                            <p className="text-sm text-stone-600 font-normal leading-relaxed line-clamp-3">
                              {storyItem.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="pt-4 mt-5 border-t border-stone-200/80 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-[#1A242B] block">
                              {storyItem.author?.name || 'WIJNA Editorial Desk'}
                            </span>
                            <span className="text-[11px] text-stone-500">{storyItem.date}</span>
                          </div>
                          <EditorialLink
                            onClick={() => onSelectStory(storyItem.slug)}
                            arrow={true}
                            size="sm"
                            theme="dark"
                            className="text-[#1A242B] font-bold group-hover:text-[#177E8E]"
                          >
                            {t('common.readStory')}
                          </EditorialLink>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {/* 2. LIST VIEW (Unboxed Editorial Split Rows) */}
                {viewMode === 'list' && (
                  <div className="divide-y divide-stone-200">
                    {group.stories.map((storyItem: any) => (
                      <article
                        key={storyItem.id || storyItem.slug}
                        onClick={() => onSelectStory(storyItem.slug)}
                        className="py-7 first:pt-0 group cursor-pointer flex flex-col sm:flex-row items-stretch gap-6 sm:gap-8"
                      >
                        <div className="sm:w-80 sm:min-w-[320px] aspect-[16/10] sm:aspect-auto overflow-hidden bg-stone-200 relative">
                          <img
                            src={storyItem.heroImage.url}
                            alt={storyItem.heroImage.alt}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>

                        <div className="flex-1 flex flex-col justify-between space-y-4 py-1">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 font-medium mb-2">
                              <span className="font-bold uppercase tracking-wider text-[#177E8E]">
                                {storyItem.category}
                              </span>
                              <span>·</span>
                              <span>{storyItem.location}</span>
                              <span>·</span>
                              <span>{storyItem.date}</span>
                              <span>·</span>
                              <span>
                                {storyItem.readTimeMinutes} {t('common.minRead')}
                              </span>
                            </div>

                            <h3 className="font-sans text-xl sm:text-2xl text-[#1A242B] font-extrabold leading-snug tracking-tight group-hover:text-[#177E8E] transition-colors mb-2">
                              {storyItem.title}
                            </h3>

                            <p className="text-sm sm:text-base text-stone-600 font-normal leading-relaxed line-clamp-2">
                              {storyItem.subtitle}
                            </p>
                          </div>

                          <div className="pt-4 border-t border-stone-200/80 flex items-center justify-between text-xs">
                            <span className="font-bold text-[#1A242B]">
                              {t('common.by')} {storyItem.author?.name || 'WIJNA Editorial Desk'}
                            </span>

                            <EditorialLink
                              onClick={() => onSelectStory(storyItem.slug)}
                              arrow={true}
                              size="sm"
                              theme="dark"
                              className="text-[#1A242B] font-bold group-hover:text-[#177E8E]"
                            >
                              {t('common.readStory')}
                            </EditorialLink>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {/* 3. COMPACT INDEX VIEW */}
                {viewMode === 'compact' && (
                  <div className="divide-y divide-stone-200">
                    {group.stories.map((storyItem: any) => (
                      <div
                        key={storyItem.id || storyItem.slug}
                        onClick={() => onSelectStory(storyItem.slug)}
                        className="py-4 hover:bg-stone-50/70 transition-colors group cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start sm:items-center gap-4 min-w-0">
                          <img
                            src={storyItem.heroImage.url}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-14 h-14 object-cover flex-shrink-0 bg-stone-200"
                            loading="lazy"
                            decoding="async"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-1 text-xs text-stone-500 font-medium">
                              <span className="font-bold uppercase tracking-wider text-[#177E8E]">
                                {storyItem.category}
                              </span>
                              <span>·</span>
                              <span>{storyItem.location}</span>
                            </div>
                            <h4 className="font-sans text-base sm:text-lg text-[#1A242B] font-extrabold leading-snug group-hover:text-[#177E8E] transition-colors truncate">
                              {storyItem.title}
                            </h4>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6 text-xs text-stone-500 flex-shrink-0">
                          <div className="text-right hidden md:block">
                            <span className="block text-[#1A242B] font-bold">
                              {storyItem.author?.name || 'WIJNA Editorial Desk'}
                            </span>
                            <span className="text-[11px] text-stone-500">{storyItem.date}</span>
                          </div>

                          <EditorialLink
                            onClick={() => onSelectStory(storyItem.slug)}
                            arrow={true}
                            size="sm"
                            theme="dark"
                            className="text-[#1A242B] font-bold group-hover:text-[#177E8E]"
                          >
                            {t('common.readStory')}
                          </EditorialLink>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Numbered Pagination & Configurable Per-Page Selector */}
            <DirectoryPagination
              currentPage={safeCurrentPage}
              totalItems={filteredStories.length}
              itemsPerPage={itemsPerPage}
              perPageOptions={[6, 9, 12, 18, 'all']}
              onPageChange={handlePageChange}
              onItemsPerPageChange={setItemsPerPage}
              language={language}
              itemLabel={{ id: 'cerita', en: 'stories' }}
            />
          </div>
        )}

        {/* Cross-link to Dedicated International Volunteer Stories Archive */}
        <div className="relative z-10 mt-16 p-6 sm:p-8 bg-[#F9F8F4] border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#3C5D24] mb-1">
              {t('volunteers.allStoriesTitle')}
            </div>
            <p className="text-sm text-stone-600">{t('volunteers.allStoriesSubtitle')}</p>
          </div>
          <EditorialLink
            onClick={() => {
              if (onOpenVolunteerStories) onOpenVolunteerStories();
              else onOpenDrawer('volunteers');
            }}
            arrow={true}
            size="sm"
            theme="dark"
            className="text-[#165B68] font-bold shrink-0"
          >
            {t('stories.exploreVolunteers')}
          </EditorialLink>
        </div>
      </main>
    </div>
  );
};
