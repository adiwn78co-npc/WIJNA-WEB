import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { FeaturedStoryData, ActiveDrawer } from '../types';
import { StoryRecord } from '../types/cms';
import { EditorialLink } from './EditorialLink';
import { SymmetricalPattern } from './SymmetricalPattern';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { getHeroFocalImageClasses } from '../utils/heroFocal';

interface FeaturedStoriesProps {
  stories: FeaturedStoryData[];
  onOpenStoryDetail: (story: FeaturedStoryData) => void;
  onOpenDrawer: (drawer: ActiveDrawer) => void;
  onOpenStoryPage?: (slug: string) => void;
  onOpenStoriesDirectory?: () => void;
  onBackToHome?: () => void;
}

const STORY_DURATION_MS = 6000;
const TICK_INTERVAL_MS = 50;

function normalizeCustomHref(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function getProgressWidthClass(progressPercent: number): string {
  if (progressPercent <= 10) return 'w-1/12';
  if (progressPercent <= 25) return 'w-1/4';
  if (progressPercent <= 40) return 'w-2/5';
  if (progressPercent <= 55) return 'w-1/2';
  if (progressPercent <= 70) return 'w-2/3';
  if (progressPercent <= 85) return 'w-5/6';
  return 'w-full';
}

export const FeaturedStories: React.FC<FeaturedStoriesProps> = ({
  onOpenStoryDetail,
  onOpenDrawer,
  onOpenStoryPage,
  onOpenStoriesDirectory,
  onBackToHome,
}) => {
  const { featuredStoriesBundle, t } = useLocalizedCms();
  const sectionConfig = featuredStoriesBundle?.section;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const timerRef = useRef<number | null>(null);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  // Resolve curated Featured Stories strictly from Published StoryRecords
  const resolvedStories = useMemo<StoryRecord[]>(() => {
    const allStories = featuredStoriesBundle?.stories || [];
    const storyMap = new Map<string, StoryRecord>(allStories.map((s) => [s.id, s]));
    const curated = featuredStoriesBundle?.featured_stories || [];

    return curated
      .filter((item) => item.is_active)
      .sort((a, b) => a.display_order - b.display_order)
      .map((item) => storyMap.get(item.story_id))
      .filter((st): st is StoryRecord => Boolean(st && st.status === 'published'));
  }, [featuredStoriesBundle?.stories, featuredStoriesBundle?.featured_stories]);

  const totalStories = resolvedStories.length;

  useEffect(() => {
    if (totalStories > 0 && currentIndex >= totalStories) {
      setCurrentIndex(0);
    }
  }, [totalStories, currentIndex]);

  const goToNext = useCallback(() => {
    if (totalStories <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % totalStories);
    setProgress(0);
  }, [totalStories]);

  const goToPrev = useCallback(() => {
    if (totalStories <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + totalStories) % totalStories);
    setProgress(0);
  }, [totalStories]);

  const selectStory = useCallback((index: number) => {
    setCurrentIndex(index);
    setProgress(0);
    setIsAutoPlay(false);
  }, []);

  useEffect(() => {
    if (!isAutoPlay || isInteracting || totalStories <= 1) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const increment = (TICK_INTERVAL_MS / STORY_DURATION_MS) * 100;

    timerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          goToNext();
          return 0;
        }
        return prev + increment;
      });
    }, TICK_INTERVAL_MS);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isAutoPlay, isInteracting, totalStories, goToNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    setIsInteracting(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;

    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;

    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 35) {
      if (deltaX < 0) {
        goToNext();
      } else {
        goToPrev();
      }
      setIsAutoPlay(false);
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
    setIsInteracting(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'ArrowRight') {
        goToNext();
        setIsAutoPlay(false);
      } else if (e.key === 'ArrowLeft') {
        goToPrev();
        setIsAutoPlay(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNext, goToPrev]);

  // Hide entire section cleanly if Admin marks section inactive or no published featured stories exist
  if ((sectionConfig && !sectionConfig.is_active) || totalStories === 0) {
    return null;
  }

  const safeIndex = currentIndex % totalStories;
  const activeStory = resolvedStories[safeIndex] || resolvedStories[0];
  const nextIndex = (safeIndex + 1) % totalStories;
  const nextStory = resolvedStories[nextIndex] || resolvedStories[0];

  const getCategoryAccentClass = (cat: string) => {
    const lower = cat.toLowerCase();
    if (lower.includes('climate') || lower.includes('reef') || lower.includes('eco')) {
      return 'bg-[#27A5BD]';
    }
    return 'bg-[#F8B416]';
  };

  const handleNavigateStory = (story: StoryRecord) => {
    if (onOpenStoryPage) {
      onOpenStoryPage(story.slug);
      return;
    }
    onOpenStoryDetail({
      id: story.id,
      slug: story.slug,
      category: story.category,
      location: story.location,
      date: story.formatted_date,
      title: story.title,
      excerpt: story.short_summary,
      imageUrl: story.featured_image_url,
      imageAlt: story.image_alt,
      storyType: story.story_type,
      fullArticle: story.full_content
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean),
    });
  };

  const handleCtaInternalNavigate = (pageId: string | null) => {
    if (!pageId || pageId === 'stories' || pageId === 'our-stories') {
      if (onOpenStoriesDirectory) onOpenStoriesDirectory();
      else onOpenDrawer('stories');
      return;
    }

    if (pageId === 'home') {
      if (onBackToHome) onBackToHome();
      else {
        window.location.hash = '#/';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (pageId.startsWith('story:')) {
      const slug = pageId.replace(/^story:/, '');
      if (onOpenStoryPage) onOpenStoryPage(slug);
      else window.location.hash = `#/stories/${slug}`;
      return;
    }

    switch (pageId) {
      case 'about':
      case 'our-work':
        onOpenDrawer('about');
        break;
      case 'our-team':
        window.location.hash = '#/our-team';
        break;
      case 'volunteers':
        onOpenDrawer('volunteers');
        break;
      case 'impact':
        onOpenDrawer('impact');
        break;
      case 'exchange':
        onOpenDrawer('exchange');
        break;
      case 'faith-partner':
        onOpenDrawer('faith-partner');
        break;
      case 'contact':
        onOpenDrawer('contact');
        break;
      case 'partner':
        onOpenDrawer('partner');
        break;
      default:
        if (onOpenStoriesDirectory) onOpenStoriesDirectory();
        else onOpenDrawer('stories');
        break;
    }
  };

  const sectionLabel = sectionConfig?.section_label || 'Voices & Dispatches';
  const sectionTitle = sectionConfig?.section_title || 'Stories of peace and resilience.';
  const sectionDescription =
    sectionConfig?.section_description ||
    'Listen to inspiring dispatches from the changemakers and grassroots communities we walk alongside across Indonesia.';
  const ctaText = (sectionConfig?.cta_text || 'See all stories').replace(/\s*→\s*$/, '');
  const ctaIsActive = sectionConfig?.cta_is_active !== false;
  const ctaDestType = sectionConfig?.destination_type || 'internal_page';
  const ctaCustomHref =
    ctaDestType === 'custom_url' && sectionConfig?.custom_url
      ? normalizeCustomHref(sectionConfig.custom_url)
      : null;

  return (
    <section
      id="featured-stories-section"
      aria-label="Featured Stories from WIJNA communities"
      className="relative w-full bg-white text-[#221F1F] py-20 sm:py-24 lg:py-28 border-b border-stone-200 flex items-center select-none overflow-hidden"
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Symmetrical Kawung Cecek Pattern (Variant 2) on Bottom Left */}
      <div
        className="absolute bottom-0 left-0 w-[42%] h-[44%] pointer-events-none opacity-14"
        aria-hidden="true"
      >
        <SymmetricalPattern variant={2} color="#177E8E" />
      </div>

      {/* Symmetrical Cross-Oval Pattern (Variant 3) on Top Right */}
      <div
        className="absolute top-0 right-0 w-[34%] h-[36%] pointer-events-none opacity-12"
        aria-hidden="true"
      >
        <SymmetricalPattern variant={3} color="#177E8E" />
      </div>

      <div className="relative w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* ======================================================== */}
          {/* LEFT COLUMN: Bold Dark Typography on Crisp White          */}
          {/* ======================================================== */}
          <div className="lg:col-span-4 flex flex-col justify-between space-y-6 pr-0 lg:pr-4">
            <div>
              {/* Clean unboxed eyebrow */}
              <div className="text-xs font-bold tracking-widest uppercase text-[#177E8E] mb-3">
                {sectionLabel}
              </div>

              {/* Large bold sans heading in crisp dark charcoal */}
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.08] text-[#1A242B] tracking-tight mb-4 text-balance">
                {sectionTitle}
              </h2>

              {/* Intro Narrative */}
              <p className="text-stone-600 text-base sm:text-lg leading-relaxed font-normal mb-7 max-w-md">
                {sectionDescription}
              </p>

              {/* Main CTA Button (Active/Inactive + Internal Page / Custom URL) */}
              {ctaIsActive && (
                <div>
                  {ctaDestType === 'custom_url' && ctaCustomHref ? (
                    <a
                      id="see-all-stories-link"
                      href={ctaCustomHref}
                      target={sectionConfig?.open_in_new_tab ? '_blank' : undefined}
                      rel={sectionConfig?.open_in_new_tab ? 'noopener noreferrer' : undefined}
                      className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] font-bold text-sm transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                    >
                      {ctaText}
                    </a>
                  ) : (
                    <button
                      type="button"
                      id="see-all-stories-link"
                      onClick={() => handleCtaInternalNavigate(sectionConfig?.page_id ?? 'stories')}
                      className="px-6 py-2.5 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] font-bold text-sm transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
                    >
                      {ctaText}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Pagination Controls */}
            {totalStories > 1 && (
              <div className="pt-4 lg:pt-6 flex flex-col gap-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    {resolvedStories.map((s, idx) => {
                      const isActive = idx === safeIndex;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => selectStory(idx)}
                          className="group flex items-center justify-center p-1 bg-transparent border-none cursor-pointer outline-none"
                          aria-label={`Jump to featured story ${idx + 1}: ${s.title}`}
                          aria-current={isActive ? 'true' : undefined}
                        >
                          <span
                            className={`block rounded-full transition-all duration-200 ${
                              isActive
                                ? 'w-3 h-3 bg-[#177E8E]'
                                : 'w-2 h-2 bg-stone-300 group-hover:bg-stone-500'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Progress bar (pure Tailwind classes, zero inline style) */}
                <div className="w-44 h-[3px] rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ease-linear ${getCategoryAccentClass(
                      activeStory.category
                    )} ${isAutoPlay ? `${getProgressWidthClass(progress)} opacity-100` : 'w-full opacity-70'}`}
                  />
                </div>
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* RIGHT COLUMN: Horizontal Carousel (Approx 65%)           */}
          {/* ======================================================== */}
          <div className="lg:col-span-8 relative">
            <div className="relative w-full overflow-visible">
              <div className="relative flex items-start gap-6 sm:gap-7">
                {/* 1. DOMINANT ACTIVE STORY */}
                <div
                  id={`featured-story-active-${activeStory.id}`}
                  className={`${
                    totalStories > 1 ? 'w-[74%] sm:w-[66%] lg:w-[64%]' : 'w-full max-w-2xl'
                  } flex-shrink-0 cursor-pointer group`}
                  onClick={() => handleNavigateStory(activeStory)}
                >
                  <div className="relative w-full h-[240px] sm:h-[290px] lg:h-[330px] overflow-hidden bg-stone-200 mb-4 shadow-md">
                    {!failedImages[activeStory.id] ? (
                      <AnimatePresence mode="wait">
                        <motion.img
                          key={`${activeStory.id}-${activeStory.featured_image_url}`}
                          src={activeStory.featured_image_url}
                          alt={activeStory.image_alt || activeStory.title}
                          initial={{ opacity: 0.85 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0.85 }}
                          transition={{ duration: 0.3 }}
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [activeStory.id]: true }))
                          }
                          className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                            activeStory.focal_position
                          )} select-none group-hover:scale-102 transition-transform duration-300`}
                          referrerPolicy="no-referrer"
                         loading="lazy" decoding="async" />
                      </AnimatePresence>
                    ) : (
                      <div className="w-full h-full bg-[#165B68] text-white flex flex-col items-center justify-center p-6 text-center">
                        <BookOpen className="w-8 h-8 text-[#FDE047] mb-2" />
                        <span className="text-xs font-bold uppercase tracking-wider text-white/80">
                          {activeStory.category}
                        </span>
                        <span className="text-sm font-extrabold mt-1 line-clamp-2">
                          {activeStory.title}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Story Details (Clean unboxed metadata + bold dark title) */}
                  <div className="space-y-2">
                    <div className="min-h-[1.25rem] flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#177E8E] overflow-hidden">
                      <span className="truncate">{activeStory.category}</span>
                      <span aria-hidden="true" className="shrink-0">
                        ·
                      </span>
                      <span className="text-stone-600 font-medium normal-case truncate">
                        {activeStory.location}
                      </span>
                      <span aria-hidden="true" className="shrink-0">
                        ·
                      </span>
                      <span className="text-stone-500 font-normal normal-case whitespace-nowrap shrink-0">
                        {activeStory.formatted_date}
                      </span>
                    </div>

                    <div className="min-h-[3.6rem] sm:min-h-[4.2rem] flex items-start">
                      <h3 className="font-sans text-xl sm:text-2xl lg:text-[26px] font-extrabold leading-[1.2] text-[#1A242B] tracking-tight transition-colors duration-200 group-hover:text-[#177E8E] line-clamp-2">
                        {activeStory.title}
                      </h3>
                    </div>

                    <div className="pt-1">
                      <EditorialLink
                        id={`featured-story-link-${activeStory.id}`}
                        onClick={() => handleNavigateStory(activeStory)}
                        size="sm"
                        theme="dark"
                        className="text-[#177E8E] font-bold"
                      >
                        {activeStory.story_type.replace(/\s*→\s*$/, '')}
                      </EditorialLink>
                    </div>
                  </div>
                </div>

                {/* 2. PARTIAL VIEW OF THE NEXT STORY */}
                {totalStories > 1 && (
                  <div
                    id={`featured-story-peek-${nextStory.id}`}
                    className="w-[45%] sm:w-[38%] lg:w-[34%] flex-shrink-0 cursor-pointer group opacity-85 hover:opacity-100 transition-opacity duration-200 relative"
                    onClick={goToNext}
                    aria-label={`Next story: ${nextStory.title}`}
                  >
                    <div className="relative w-full h-[240px] sm:h-[290px] lg:h-[330px] overflow-hidden bg-stone-200 mb-4 shadow-sm">
                      {!failedImages[nextStory.id] ? (
                        <img
                          src={nextStory.featured_image_url}
                          alt={nextStory.image_alt || nextStory.title}
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [nextStory.id]: true }))
                          }
                          className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                            nextStory.focal_position
                          )} select-none`}
                          referrerPolicy="no-referrer"
                         loading="lazy" decoding="async" />
                      ) : (
                        <div className="w-full h-full bg-[#165B68] text-white flex flex-col items-center justify-center p-4 text-center">
                          <BookOpen className="w-6 h-6 text-[#FDE047] mb-1.5" />
                          <span className="text-xs font-bold line-clamp-2">{nextStory.title}</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/25 group-hover:bg-black/10 transition-colors" />

                      {/* Floating Center/Left Marigold Arrow Button */}
                      <div
                        className="absolute top-1/2 left-4 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#F8B416] text-[#221F1F] flex items-center justify-center group-hover:bg-[#E5A209] transition-colors shadow-md"
                        aria-hidden="true"
                      >
                        <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                        {t('common.next')} · {nextStory.location}
                      </div>
                      <div className="min-h-[3.6rem] sm:min-h-[4.2rem] flex items-start">
                        <h4 className="font-sans text-lg sm:text-xl font-bold leading-[1.22] text-stone-700 line-clamp-2 group-hover:text-[#1A242B] transition-colors">
                          {nextStory.title}
                        </h4>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
