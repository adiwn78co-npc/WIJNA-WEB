import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, Globe2, Search, X } from 'lucide-react';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { ActiveDrawer } from '../types';
import { SymmetricalPattern } from './SymmetricalPattern';
import { EditorialLink } from './EditorialLink';
import { DirectoryPagination, PerPageOption } from './DirectoryPagination';
import { getHeroFocalImageClasses } from '../utils/heroFocal';

interface VolunteerStoriesDirectoryProps {
  onSelectVolunteerStory: (slug: string) => void;
  onBackToHome: () => void;
  onBackToGsl?: () => void;
  onOpenExchangeProgram: () => void;
  onOpenStoriesDirectory: () => void;
  onOpenDrawer: (drawer: ActiveDrawer) => void;
}

const SLIDE_INTERVAL_MS = 6000;

const PROGRESS_SCALE_CLASSES = [
  'scale-x-[0]',
  'scale-x-[0.05]',
  'scale-x-[0.1]',
  'scale-x-[0.15]',
  'scale-x-[0.2]',
  'scale-x-[0.25]',
  'scale-x-[0.3]',
  'scale-x-[0.35]',
  'scale-x-[0.4]',
  'scale-x-[0.45]',
  'scale-x-[0.5]',
  'scale-x-[0.55]',
  'scale-x-[0.6]',
  'scale-x-[0.65]',
  'scale-x-[0.7]',
  'scale-x-[0.75]',
  'scale-x-[0.8]',
  'scale-x-[0.85]',
  'scale-x-[0.9]',
  'scale-x-[0.95]',
  'scale-x-[1]',
] as const;

function getProgressScaleClass(percent: number): string {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(percent) ? percent : 0));
  const idx = Math.min(20, Math.max(0, Math.round(clamped / 5)));
  return PROGRESS_SCALE_CLASSES[idx];
}

export const VolunteerStoriesDirectory: React.FC<VolunteerStoriesDirectoryProps> = ({
  onSelectVolunteerStory,
  onBackToHome,
  onBackToGsl,
  onOpenExchangeProgram,
  onOpenStoriesDirectory,
}) => {
  const { volunteersBundle, t, language } = useLocalizedCms();
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Hero Highlight Carousel State (Exact OurStoriesDirectory pattern)
  const [highlightIndex, setHighlightIndex] = useState<number>(0);
  const [slideDirection, setSlideDirection] = useState<number>(1);
  const [isHighlightHovered, setIsHighlightHovered] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<PerPageOption>(6);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const directoryTopRef = useRef<HTMLDivElement>(null);

  const publishedVolunteers = useMemo(() => {
    return [...(volunteersBundle?.volunteers || [])]
      .filter((v) => v.status === 'published')
      .sort((a, b) => a.display_order - b.display_order);
  }, [volunteersBundle?.volunteers]);

  const availableCountries = useMemo(() => {
    return Array.from(
      new Set(publishedVolunteers.map((v) => v.country.trim()).filter(Boolean))
    );
  }, [publishedVolunteers]);

  const filteredVolunteers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedVolunteers.filter((v) => {
      if (selectedCountry !== 'all' && v.country.trim() !== selectedCountry) {
        return false;
      }
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.country.toLowerCase().includes(q) ||
        v.role.toLowerCase().includes(q) ||
        v.placement_location.toLowerCase().includes(q) ||
        v.quote.toLowerCase().includes(q) ||
        (v.story_title || '').toLowerCase().includes(q)
      );
    });
  }, [publishedVolunteers, selectedCountry, searchQuery]);

  const totalHighlights = publishedVolunteers.length;
  const safeHighlightIndex = totalHighlights > 0 ? highlightIndex % totalHighlights : 0;
  const activeHighlight = publishedVolunteers[safeHighlightIndex];

  useEffect(() => {
    if (highlightIndex >= totalHighlights && totalHighlights > 0) {
      setHighlightIndex(0);
    }
  }, [highlightIndex, totalHighlights]);

  const handleNextHighlight = useCallback(() => {
    if (totalHighlights <= 1) return;
    setSlideDirection(1);
    setHighlightIndex((prev) => (prev + 1) % totalHighlights);
  }, [totalHighlights]);

  const handlePrevHighlight = useCallback(() => {
    if (totalHighlights <= 1) return;
    setSlideDirection(-1);
    setHighlightIndex((prev) => (prev - 1 + totalHighlights) % totalHighlights);
  }, [totalHighlights]);

  const handleSelectHighlight = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= totalHighlights || idx === safeHighlightIndex) return;
      setSlideDirection(idx > safeHighlightIndex ? 1 : -1);
      setHighlightIndex(idx);
    },
    [totalHighlights, safeHighlightIndex]
  );

  // Auto-advance highlight carousel (pauses on hover)
  useEffect(() => {
    if (isHighlightHovered || totalHighlights <= 1) return;
    const id = window.setInterval(() => {
      setSlideDirection(1);
      setHighlightIndex((prev) => (prev + 1) % totalHighlights);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [isHighlightHovered, totalHighlights]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    setIsHighlightHovered(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    const dy = e.changedTouches[0].clientY - touchStartYRef.current;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 36) {
      if (dx < 0) handleNextHighlight();
      else handlePrevHighlight();
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
    setIsHighlightHovered(false);
  };

  const settings = volunteersBundle?.settings;

  const handleCardKeyDown = (e: React.KeyboardEvent, slug: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectVolunteerStory(slug);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCountry, searchQuery, itemsPerPage]);

  const effectivePerPage =
    itemsPerPage === 'all' ? Math.max(1, filteredVolunteers.length) : itemsPerPage;
  const totalPages = Math.max(1, Math.ceil(filteredVolunteers.length / effectivePerPage));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedVolunteers = useMemo(() => {
    if (itemsPerPage === 'all') return filteredVolunteers;
    const startIdx = (safeCurrentPage - 1) * itemsPerPage;
    return filteredVolunteers.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredVolunteers, itemsPerPage, safeCurrentPage]);

  const handlePageChange = (nextPage: number) => {
    setCurrentPage(nextPage);
    if (directoryTopRef.current) {
      const y = directoryTopRef.current.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  const volunteerGridClass =
    paginatedVolunteers.length === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12'
      : paginatedVolunteers.length === 2
        ? 'grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12'
        : paginatedVolunteers.length === 1
          ? 'grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-12'
          : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12';

  const progressPercent =
    totalHighlights > 0 ? ((safeHighlightIndex + 1) / totalHighlights) * 100 : 100;

  return (
    <div
      id="volunteer-stories-directory"
      className="min-h-[calc(100vh-80px)] pt-20 bg-white text-[#221F1F] font-sans selection:bg-[#27A5BD] selection:text-white"
    >
      {/* ================================================================= */}
      {/* 1. HERO & VOLUNTEER HIGHLIGHT CAROUSEL (CERITA PERUBAHAN STYLE)   */}
      {/* ================================================================= */}
      <section
        aria-label={t('volunteers.allStoriesTitle')}
        className="relative w-full bg-[#165B68] text-white py-7 sm:py-10 lg:py-12 overflow-hidden select-none"
        onMouseEnter={() => setIsHighlightHovered(true)}
        onMouseLeave={() => setIsHighlightHovered(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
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
            {/* LEFT COLUMN (4 cols on lg): Intro & Carousel Controls */}
            <div className="lg:col-span-4 lg:h-[490px] flex flex-col justify-between">
              <div>
                <div className="mb-3">
                  <span className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#FDE047]">
                    {t('volunteers.allStoriesEyebrow')}
                  </span>
                </div>

                <h1 className="font-sans text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.08] tracking-tight text-white mb-4">
                  {settings?.section_title || t('volunteers.allStoriesTitle')}
                </h1>

                <p className="text-sm sm:text-base text-white/85 font-normal leading-relaxed mb-6">
                  {settings?.section_description || t('volunteers.allStoriesSubtitle')}
                </p>

                {/* Subtle Navigation Return Link */}
                <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-white/75">
                  <button
                    type="button"
                    onClick={onBackToGsl || onOpenExchangeProgram}
                    className="inline-flex items-center gap-1.5 text-[#FDE047] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Global Service Learning</span>
                  </button>
                  <span className="text-white/30" aria-hidden="true">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={onBackToHome}
                    className="text-white/70 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {language === 'id' ? 'Beranda' : 'Homepage'}
                  </button>
                </div>
              </div>

              {/* Pagination, Progress Bar & Circular Marigold Controls */}
              {publishedVolunteers.length > 0 && (
                <div className="pt-6 mt-6 lg:mt-0 border-t border-white/15 shrink-0">
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <div className="flex items-center gap-1.5">
                      {publishedVolunteers.map((vol, idx) => {
                        const isCurrent = idx === safeHighlightIndex;
                        return (
                          <button
                            key={vol.id}
                            type="button"
                            onClick={() => handleSelectHighlight(idx)}
                            aria-label={`Highlight story ${idx + 1}: ${vol.name}`}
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
                        aria-label={language === 'id' ? 'Cerita sebelumnya' : 'Previous story'}
                        className="w-10 h-10 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextHighlight}
                        aria-label={language === 'id' ? 'Cerita berikutnya' : 'Next story'}
                        className="w-10 h-10 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] flex items-center justify-center transition-colors shadow-md cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Thin Marigold Progress Bar */}
                  <div className="w-full h-1 bg-white/15 overflow-hidden">
                    <div
                      className={`h-full w-full origin-left bg-[#F8B416] transition-transform duration-300 ease-out ${getProgressScaleClass(
                        progressPercent
                      )}`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN (8 cols on lg): Split Editorial Highlight Slide Card */}
            {activeHighlight && (
              <div className="lg:col-span-8 relative">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.article
                    key={activeHighlight.id}
                    initial={{ opacity: 0, x: slideDirection * 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: slideDirection * -24 }}
                    transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectVolunteerStory(activeHighlight.slug)}
                    onKeyDown={(e) => handleCardKeyDown(e, activeHighlight.slug)}
                    className="bg-white text-[#221F1F] shadow-2xl grid grid-cols-1 md:grid-cols-12 md:h-[450px] lg:h-[490px] overflow-hidden cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047]"
                  >
                    {/* Left: Full-Bleed Documentary Portrait */}
                    <div className="md:col-span-6 relative h-[250px] sm:h-[290px] md:h-full overflow-hidden bg-stone-900">
                      {!failedImages[activeHighlight.image_url] ? (
                        <img
                          key={activeHighlight.image_url}
                          src={activeHighlight.image_url}
                          alt={activeHighlight.image_alt || activeHighlight.name}
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [activeHighlight.image_url]: true,
                            }))
                          }
                          referrerPolicy="no-referrer"
                          className={`absolute inset-0 w-full h-full object-cover ${getHeroFocalImageClasses(
                            activeHighlight.focal_position || 'center'
                          )} group-hover:scale-105 transition-transform duration-700 motion-reduce:transition-none`}
                          loading="eager"
                          decoding="async"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#104651] text-white flex flex-col items-center justify-center p-6 text-center">
                          <Globe2 className="w-9 h-9 text-[#FDE047] mb-2" />
                          <span className="font-sans text-base font-extrabold">
                            {activeHighlight.name}
                          </span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                      {/* Top-Left Category Tag */}
                      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 bg-[#165B68] text-[#FDE047] text-[10px] font-extrabold tracking-[0.16em] uppercase truncate max-w-full">
                          {activeHighlight.country} · {activeHighlight.service_year}
                        </span>
                      </div>

                      {/* Bottom Image Caption */}
                      <div className="absolute bottom-4 left-4 right-4 text-white">
                        <div className="text-[10px] font-extrabold tracking-[0.16em] uppercase text-[#FDE047] mb-0.5 truncate">
                          {activeHighlight.placement_location}
                        </div>
                        <div className="text-xs text-white/85 font-normal line-clamp-1">
                          {activeHighlight.country_pair || `${activeHighlight.country} ↔ Indonesia`}
                        </div>
                      </div>
                    </div>

                    {/* Right: Crisp White Editorial Narrative Panel */}
                    <div className="md:col-span-6 h-[290px] sm:h-[280px] md:h-full min-w-0 p-6 sm:p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden bg-white">
                      {/* Subtle Symmetrical Pattern in Bottom-Right of Card */}
                      <div
                        className="absolute bottom-0 right-0 w-[55%] h-[55%] pointer-events-none opacity-10"
                        aria-hidden="true"
                      >
                        <SymmetricalPattern variant={3} color="#165B68" />
                      </div>

                      <div className="relative z-10 space-y-3.5 min-w-0 overflow-hidden">
                        {/* Unboxed Metadata Line */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-stone-500 font-medium line-clamp-2">
                          <span className="font-bold uppercase tracking-wider text-[#177E8E]">
                            {t('featured.featuredLabel')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{activeHighlight.country}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums whitespace-nowrap">
                            {activeHighlight.service_year}
                          </span>
                        </div>

                        {/* Bold Geometric Sans Headline */}
                        <h2 className="font-sans text-xl sm:text-2xl lg:text-[26px] font-extrabold text-[#1A242B] leading-[1.18] tracking-tight group-hover:text-[#177E8E] transition-colors line-clamp-3">
                          {activeHighlight.story_title || activeHighlight.name}
                        </h2>

                        {/* Clean Excerpt / Quote */}
                        <p className="text-sm sm:text-[15px] text-stone-600 font-normal leading-relaxed line-clamp-4">
                          &ldquo;{activeHighlight.quote}&rdquo;
                        </p>
                      </div>

                      {/* Bottom Volunteer Attribution & EditorialLink */}
                      <div className="relative z-10 pt-4 mt-4 border-t border-stone-200 flex items-center justify-between gap-4 shrink-0">
                        <div className="min-w-0 flex-1">
                          <div className="font-sans text-xs font-extrabold text-[#1A242B] truncate">
                            {activeHighlight.name}
                          </div>
                          <div className="text-[11px] text-stone-500 font-medium truncate">
                            {activeHighlight.role} · {activeHighlight.placement_location}
                          </div>
                        </div>

                        <EditorialLink
                          onClick={() => onSelectVolunteerStory(activeHighlight.slug)}
                          arrow={true}
                          size="sm"
                          theme="dark"
                          className="text-[#1A242B] font-bold group-hover:text-[#177E8E] whitespace-nowrap shrink-0"
                        >
                          {t('common.readStory')}
                        </EditorialLink>
                      </div>
                    </div>
                  </motion.article>
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. VOLUNTEER STORIES DIRECTORY & ARCHIVE                          */}
      {/* ================================================================= */}
      <main className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-12 sm:py-16 space-y-10">
        {/* Subtle Symmetrical Pattern in Background */}
        <div
          className="absolute top-0 right-0 w-[36%] h-[320px] pointer-events-none opacity-10"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={4} color="#8C7A5B" />
        </div>

        {/* Compact Single-Row Filter Toolbar */}
        <div ref={directoryTopRef} className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-stone-200">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-50 border border-stone-200">
              <button
                type="button"
                onClick={() => setSelectedCountry('all')}
                className={`px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCountry === 'all'
                    ? 'bg-[#165B68] text-white'
                    : 'text-stone-600 hover:text-[#165B68]'
                }`}
              >
                {t('volunteers.allCountries')} ({publishedVolunteers.length})
              </button>
              {availableCountries.map((country) => (
                <button
                  key={country}
                  type="button"
                  onClick={() => setSelectedCountry(country)}
                  className={`px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCountry === country
                      ? 'bg-[#165B68] text-white'
                      : 'text-stone-600 hover:text-[#165B68]'
                  }`}
                >
                  {country}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('volunteers.searchPlaceholder')}
                aria-label={t('volunteers.searchPlaceholder')}
                className="w-full bg-white border border-stone-300 pl-8 pr-8 py-2 text-xs text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#165B68]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={t('common.clearFilters')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-[#221F1F] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Complete Volunteer Story Cards Directory (Unboxed Editorial Layout) */}
        {filteredVolunteers.length === 0 ? (
          <div className="relative z-10 p-10 bg-stone-50 border border-stone-200 text-center space-y-3">
            <p className="font-sans text-base font-extrabold text-[#221F1F]">
              {t('common.noResults')}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCountry('all');
                setSearchQuery('');
              }}
              className="px-5 py-2 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] text-xs font-bold cursor-pointer"
            >
              {t('common.clearFilters')}
            </button>
          </div>
        ) : (
          <div className="relative z-10">
            <div className={`grid ${volunteerGridClass}`}>
              {paginatedVolunteers.map((vol) => (
                <article
                  key={vol.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectVolunteerStory(vol.slug)}
                  onKeyDown={(e) => handleCardKeyDown(e, vol.slug)}
                  className="cursor-pointer group flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#177E8E]"
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden bg-stone-200 mb-4">
                      {!failedImages[vol.image_url] ? (
                        <img
                          src={vol.image_url}
                          alt={vol.image_alt || vol.name}
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [vol.image_url]: true }))
                          }
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                            vol.focal_position
                          )} group-hover:scale-[1.04] transition-transform duration-500 motion-reduce:transition-none`}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#165B68] text-white flex flex-col items-center justify-center p-5 text-center">
                          <Globe2 className="w-8 h-8 text-[#FDE047] mb-2" />
                          <span className="font-sans text-sm font-bold">{vol.name}</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1E8A9E]">
                        <span>{vol.country}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-stone-500 font-medium tabular-nums normal-case">
                          {vol.service_year}
                        </span>
                      </div>

                      <h3 className="font-sans text-lg font-extrabold text-[#1A242B] group-hover:text-[#165B68] transition-colors leading-snug">
                        {vol.name}
                      </h3>

                      <p className="text-xs text-stone-500 font-medium leading-snug">
                        {vol.role} · {vol.placement_location}
                      </p>

                      <p className="italic font-serif text-[13.5px] text-stone-600 leading-relaxed line-clamp-3 pt-0.5">
                        &ldquo;{vol.quote}&rdquo;
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 mt-5 border-t border-stone-200/80 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#165B68] group-hover:text-[#1E8A9E] transition-colors whitespace-nowrap">
                      <span>
                        {(vol.story_link_text || `Read ${vol.name.split(/\s+/)[0]}'s Story`).replace(
                          /\s*→\s*$/,
                          ''
                        )}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-1" />
                    </span>
                  </div>
                </article>
              ))}
            </div>

            <DirectoryPagination
              currentPage={safeCurrentPage}
              totalItems={filteredVolunteers.length}
              itemsPerPage={itemsPerPage}
              perPageOptions={[6, 9, 12, 'all']}
              onPageChange={handlePageChange}
              onItemsPerPageChange={setItemsPerPage}
              language={language}
              itemLabel={{ id: 'cerita relawan', en: 'volunteer stories' }}
            />
          </div>
        )}

        {/* Link Strip to Community & Field Dispatches */}
        <div className="relative z-10 px-6 py-5 bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#165B68] mb-0.5">
              {t('stories.title')}
            </div>
            <p className="text-sm text-stone-600">{t('stories.subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={onOpenStoriesDirectory}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#165B68] hover:text-[#1E8A9E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>{t('volunteers.browseCommunityStories')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>
    </div>
  );
};
