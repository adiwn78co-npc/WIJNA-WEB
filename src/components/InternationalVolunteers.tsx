import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, Globe2 } from 'lucide-react';
import { VolunteerStoryData, ActiveDrawer } from '../types';
import {
  InternationalVolunteersBundle,
  VolunteerRecord,
  VolunteerCtaDestinationType,
  AvailableInternalPage,
} from '../types/cms';
import { EditorialLink } from './EditorialLink';
import { SymmetricalPattern } from './SymmetricalPattern';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { getHeroFocalImageClasses } from '../utils/heroFocal';

interface InternationalVolunteersSectionViewProps {
  bundle: InternationalVolunteersBundle;
  availablePages?: AvailableInternalPage[];
  isPreview?: boolean;
  previewViewport?: 'desktop' | 'mobile';
  onOpenDrawer?: (drawer: ActiveDrawer) => void;
  onOpenStoryPage?: (slug: string) => void;
  onOpenVolunteerStoryPage?: (slug: string) => void;
  onOpenStoriesDirectory?: () => void;
  onBackToHome?: () => void;
}

interface InternationalVolunteersProps {
  volunteers?: VolunteerStoryData[];
  onOpenVolunteerDetail?: (volunteer: VolunteerStoryData) => void;
  onOpenDrawer: (drawer: ActiveDrawer) => void;
  onOpenStoryPage?: (slug: string) => void;
  onOpenVolunteerStoryPage?: (slug: string) => void;
  onOpenStoriesDirectory?: () => void;
  onBackToHome?: () => void;
}

const VOLUNTEER_DURATION_MS = 5500;
const TICK_INTERVAL_MS = 55;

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

function getProgressScaleClass(progress: number): string {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(progress) ? progress : 0));
  const stepIndex = Math.min(20, Math.max(0, Math.round(clamped / 5)));
  return PROGRESS_SCALE_CLASSES[stepIndex];
}

function resolveInternalPageHref(
  pageId: string | null | undefined,
  availablePages: AvailableInternalPage[]
): string {
  const clean = String(pageId || '').trim();
  if (!clean || clean === 'home') return '#/';
  if (clean === 'our-work' || clean === 'work') return '#/about';
  if (clean === 'our-stories' || clean === 'stories') return '#/our-stories';
  if (clean === 'our-team' || clean === 'team') return '#/our-team';
  if (clean === 'volunteers') return '#/volunteers';
  if (clean === 'global-service-learning' || clean === 'exchange') return '#/global-service-learning';
  if (clean === 'about-us' || clean === 'about') return '#/about';
  if (clean === 'impact') return '#/impact';
  if (clean === 'contact') return '#/contact';
  if (clean === 'give-peace-a-chance' || clean === 'partner') return '#/partner';
  if (clean.startsWith('volunteer:')) {
    return `#/volunteers/${clean.replace(/^volunteer:/, '')}`;
  }

  const matched = availablePages.find((p) => p.id === clean);
  if (matched?.path) {
    if (matched.path.startsWith('#')) return matched.path;
    if (matched.path.startsWith('/')) return `#${matched.path}`;
  }
  return `#/stories/${clean.replace(/^story:/, '')}`;
}

export const InternationalVolunteersSectionView: React.FC<
  InternationalVolunteersSectionViewProps
> = ({
  bundle,
  availablePages = [],
  isPreview = false,
  previewViewport = 'desktop',
  onOpenDrawer,
  onOpenStoryPage,
  onOpenVolunteerStoryPage,
  onOpenStoriesDirectory,
  onBackToHome,
}) => {
  const settings = bundle?.settings;
  const isMobileSim = isPreview && previewViewport === 'mobile';

  // Automatic Homepage Carousel Filter: ONLY Published + Show on Homepage, sorted by display_order
  const carouselVolunteers = useMemo(() => {
    return [...(bundle?.volunteers || [])]
      .filter((v) => v.status === 'published' && v.show_on_homepage)
      .sort((a, b) => a.display_order - b.display_order);
  }, [bundle?.volunteers]);

  const activeStats = useMemo(() => {
    return [...(bundle?.stats || [])]
      .filter((s) => s.is_active)
      .sort((a, b) => a.display_order - b.display_order);
  }, [bundle?.stats]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const timerRef = useRef<number | null>(null);
  const resumeTimeoutRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const totalVolunteers = carouselVolunteers.length;

  useEffect(() => {
    if (currentIndex >= totalVolunteers && totalVolunteers > 0) {
      setCurrentIndex(0);
    }
  }, [currentIndex, totalVolunteers]);

  const pauseTemporarily = useCallback(() => {
    setIsInteracting(true);
    if (resumeTimeoutRef.current) {
      clearTimeout(resumeTimeoutRef.current);
    }
    resumeTimeoutRef.current = window.setTimeout(() => {
      setIsInteracting(false);
    }, 4000);
  }, []);

  const goToNext = useCallback(() => {
    if (totalVolunteers <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % totalVolunteers);
    setProgress(0);
  }, [totalVolunteers]);

  const goToPrev = useCallback(() => {
    if (totalVolunteers <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + totalVolunteers) % totalVolunteers);
    setProgress(0);
  }, [totalVolunteers]);

  const selectVolunteer = useCallback(
    (index: number) => {
      if (index < 0 || index >= totalVolunteers) return;
      setCurrentIndex(index);
      setProgress(0);
      pauseTemporarily();
    },
    [totalVolunteers, pauseTemporarily]
  );

  useEffect(() => {
    if (isInteracting || totalVolunteers <= 1) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const increment = (TICK_INTERVAL_MS / VOLUNTEER_DURATION_MS) * 100;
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
  }, [isInteracting, goToNext, totalVolunteers]);

  useEffect(() => {
    return () => {
      if (resumeTimeoutRef.current) clearTimeout(resumeTimeoutRef.current);
    };
  }, []);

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
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
    pauseTemporarily();
  };

  useEffect(() => {
    if (isPreview) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'ArrowRight') {
        goToNext();
        pauseTemporarily();
      } else if (e.key === 'ArrowLeft') {
        goToPrev();
        pauseTemporarily();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNext, goToPrev, pauseTemporarily, isPreview]);

  if (!settings?.is_active && !isPreview) {
    return null;
  }

  const safeIndex = totalVolunteers > 0 ? currentIndex % totalVolunteers : 0;
  const activeVolunteer: VolunteerRecord | undefined = carouselVolunteers[safeIndex];
  const nextVolunteer: VolunteerRecord | undefined =
    totalVolunteers > 1 ? carouselVolunteers[(safeIndex + 1) % totalVolunteers] : undefined;

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const handleOpenVolunteerStory = (vol: VolunteerRecord) => {
    if (isPreview) return;
    const customUrl = String(vol.story_url || '').trim();
    if (customUrl) {
      if (customUrl.startsWith('#/volunteers/') || customUrl.startsWith('#/volunteer-stories/')) {
        const slug = customUrl.replace(/^#\/(volunteers|volunteer-stories)\//, '').trim();
        if (onOpenVolunteerStoryPage && slug) {
          onOpenVolunteerStoryPage(slug);
          return;
        }
      }
      if (customUrl.startsWith('#/stories/')) {
        const slug = customUrl.replace('#/stories/', '').trim();
        if (onOpenStoryPage && slug) {
          onOpenStoryPage(slug);
          return;
        }
      }
      if (customUrl.startsWith('#')) {
        window.location.hash = customUrl;
        return;
      }
    }
    if (onOpenVolunteerStoryPage) {
      onOpenVolunteerStoryPage(vol.slug);
    } else {
      window.location.hash = `#/volunteers/${vol.slug}`;
    }
  };

  const executeSameTabDestination = (
    destType: VolunteerCtaDestinationType,
    pageId: string | null,
    url: string | null
  ) => {
    if (isPreview) return;

    if (destType === 'volunteer_listing') {
      if (onOpenDrawer) {
        onOpenDrawer('volunteers');
      } else {
        window.location.hash = '#/volunteers';
      }
      return;
    }

    if (destType === 'application_page') {
      if (onOpenDrawer) {
        onOpenDrawer('exchange');
      } else {
        window.location.hash = '#/global-service-learning';
      }
      return;
    }

    if (destType === 'form') {
      if (onOpenDrawer) {
        onOpenDrawer('partner');
      } else {
        window.location.hash = '#/partner';
      }
      return;
    }

    if (destType === 'internal_page') {
      const cleanId = String(pageId || '').trim();
      if (!cleanId || cleanId === 'home') {
        if (onBackToHome) onBackToHome();
        else window.location.hash = '#/';
        return;
      }
      if (cleanId === 'our-work' || cleanId === 'work') {
        if (onOpenDrawer) onOpenDrawer('about');
        else window.location.hash = '#/about';
        return;
      }
      if (cleanId === 'our-stories' || cleanId === 'stories') {
        if (onOpenStoriesDirectory) onOpenStoriesDirectory();
        else window.location.hash = '#/our-stories';
        return;
      }
      if (cleanId === 'our-team' || cleanId === 'team') {
        window.location.hash = '#/our-team';
        return;
      }
      if (cleanId === 'volunteers') {
        if (onOpenDrawer) onOpenDrawer('volunteers');
        else window.location.hash = '#/volunteers';
        return;
      }
      if (cleanId === 'global-service-learning' || cleanId === 'exchange') {
        if (onOpenDrawer) onOpenDrawer('exchange');
        else window.location.hash = '#/global-service-learning';
        return;
      }
      if (cleanId === 'about-us' || cleanId === 'about') {
        if (onOpenDrawer) onOpenDrawer('about');
        else window.location.hash = '#/about';
        return;
      }
      if (cleanId === 'impact') {
        if (onOpenDrawer) onOpenDrawer('impact');
        else window.location.hash = '#/impact';
        return;
      }
      if (cleanId === 'contact') {
        if (onOpenDrawer) onOpenDrawer('contact');
        else window.location.hash = '#/contact';
        return;
      }
      if (cleanId === 'give-peace-a-chance' || cleanId === 'partner') {
        if (onOpenDrawer) onOpenDrawer('partner');
        else window.location.hash = '#/partner';
        return;
      }
      if (cleanId.startsWith('volunteer:')) {
        const volSlug = cleanId.replace(/^volunteer:/, '');
        if (onOpenVolunteerStoryPage) onOpenVolunteerStoryPage(volSlug);
        else window.location.hash = `#/volunteers/${volSlug}`;
        return;
      }
      const slug = cleanId.replace(/^story:/, '');
      if (onOpenStoryPage) {
        onOpenStoryPage(slug);
      } else {
        window.location.hash = `#/stories/${slug}`;
      }
      return;
    }

    if (destType === 'custom_url' && url) {
      const cleanUrl = url.trim();
      if (cleanUrl.startsWith('#')) {
        window.location.hash = cleanUrl;
      } else {
        window.location.assign(cleanUrl);
      }
    }
  };

  const getCtaHref = (
    destType: VolunteerCtaDestinationType,
    pageId: string | null,
    url: string | null
  ): string => {
    if (destType === 'volunteer_listing') return '#/volunteers';
    if (destType === 'application_page') return '#/global-service-learning';
    if (destType === 'form') return '#/partner';
    if (destType === 'internal_page') return resolveInternalPageHref(pageId, availablePages);
    return String(url || '#/');
  };

  const renderCtaControl = (opts: {
    id: string;
    isActive: boolean;
    text: string;
    destType: VolunteerCtaDestinationType;
    pageId: string | null;
    url: string | null;
    openInNewTab: boolean;
    variant: 'outline' | 'solid';
  }) => {
    if (!opts.isActive || !opts.text.trim()) return null;

    const className =
      opts.variant === 'outline'
        ? 'px-6 py-2.5 rounded-full border-[1.5px] border-[#221F1F] text-[#221F1F] hover:bg-[#221F1F] hover:text-white font-bold text-sm transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center no-underline'
        : 'px-6 py-2.5 rounded-full bg-[#221F1F] hover:bg-[#363232] text-white font-bold text-sm transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center no-underline';

    const labelText = opts.text.replace(/\s*→\s*$/, '').trim();
    const resolvedHref = getCtaHref(opts.destType, opts.pageId, opts.url);
    const isExternalCustom =
      opts.destType === 'custom_url' &&
      Boolean(opts.url) &&
      !String(opts.url).trim().startsWith('#');

    if (!isPreview && (opts.openInNewTab || isExternalCustom)) {
      return (
        <a
          id={opts.id}
          href={resolvedHref}
          target={opts.openInNewTab ? '_blank' : '_self'}
          rel={opts.openInNewTab ? 'noopener noreferrer' : undefined}
          className={className}
        >
          {labelText}
        </a>
      );
    }

    return (
      <button
        type="button"
        id={opts.id}
        onClick={() => executeSameTabDestination(opts.destType, opts.pageId, opts.url)}
        className={className}
      >
        {labelText}
      </button>
    );
  };

  const activePlacementDisplay = activeVolunteer
    ? [activeVolunteer.role, activeVolunteer.placement_location]
        .map((part) => String(part || '').trim())
        .filter(Boolean)
        .join(' · ')
    : '';

  const isExternalStoryLink =
    Boolean(activeVolunteer?.story_url) &&
    /^https?:\/\//i.test(String(activeVolunteer?.story_url || '').trim());

  return (
    <section
      id="international-volunteers-section"
      aria-label="International Volunteers stories and reciprocal journeys"
      className={`relative w-full bg-[#F9F8F4] text-[#221F1F] ${
        isMobileSim ? 'py-12' : 'py-20 sm:py-24 lg:py-28'
      } border-b border-stone-200 flex flex-col justify-center select-none overflow-hidden`}
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {!settings?.is_active && isPreview && (
        <div className="relative z-20 max-w-7xl mx-auto w-full px-6 sm:px-10 lg:px-16 mb-6">
          <div className="px-4 py-2.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold rounded-lg">
            Section saat ini dinonaktifkan pada halaman utama publik — hanya terlihat di Live Preview Admin.
          </div>
        </div>
      )}

      {/* Symmetrical Jasmine & Star-Buds Pattern (Variant 4) on Bottom Right */}
      <div
        className="absolute bottom-0 right-0 w-[44%] h-[46%] pointer-events-none opacity-15"
        aria-hidden="true"
      >
        <SymmetricalPattern variant={4} color="#1E8A9E" />
      </div>

      <div
        className={`relative w-full max-w-7xl mx-auto ${
          isMobileSim ? 'px-5' : 'px-6 sm:px-10 lg:px-16'
        } z-10`}
      >
        <div
          className={`grid grid-cols-1 ${
            isMobileSim ? 'gap-8' : 'lg:grid-cols-12 gap-10 lg:gap-16'
          } items-center`}
        >
          {/* ======================================================== */}
          {/* LEFT COLUMN: Horizontal Carousel                         */}
          {/* ======================================================== */}
          <div className={`${isMobileSim ? '' : 'lg:col-span-7 order-2 lg:order-1'} relative`}>
            {activeVolunteer ? (
              <div className="relative w-full overflow-visible">
                <div className="relative flex items-start gap-5 sm:gap-6">
                  {/* 1. DOMINANT ACTIVE VOLUNTEER CARD */}
                  <div
                    id={`volunteer-story-active-${activeVolunteer.id}`}
                    className={`${
                      nextVolunteer
                        ? isMobileSim
                          ? 'w-[76%]'
                          : 'w-[78%] sm:w-[68%] lg:w-[64%]'
                        : 'w-full max-w-xl'
                    } flex-shrink-0 cursor-pointer group`}
                    onClick={() => {
                      if (!isExternalStoryLink) {
                        handleOpenVolunteerStory(activeVolunteer);
                      }
                    }}
                  >
                    <div
                      className={`relative w-full ${
                        isMobileSim ? 'h-[220px]' : 'h-[230px] sm:h-[280px] lg:h-[320px]'
                      } overflow-hidden bg-stone-200 mb-4 shadow-sm group-hover:shadow-md transition-shadow`}
                    >
                      <AnimatePresence mode="wait">
                        {!failedImages[activeVolunteer.image_url] ? (
                          <motion.img
                            key={`${activeVolunteer.id}-${activeVolunteer.image_url}`}
                            src={activeVolunteer.image_url}
                            alt={activeVolunteer.image_alt || activeVolunteer.name}
                            onError={() => markImageFailed(activeVolunteer.image_url)}
                            initial={{ opacity: 0.85 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0.85 }}
                            transition={{ duration: 0.2 }}
                            className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                              activeVolunteer.focal_position
                            )} select-none group-hover:scale-102 transition-transform duration-300`}
                            referrerPolicy="no-referrer"
                           loading="lazy" decoding="async" />
                        ) : (
                          <div
                            key={`${activeVolunteer.id}-fallback`}
                            className="w-full h-full bg-[#165B68] text-white flex flex-col items-center justify-center p-6 text-center"
                          >
                            <Globe2 className="w-9 h-9 text-[#FDE047] mb-2" />
                            <span className="font-sans text-base font-bold">
                              {activeVolunteer.name}
                            </span>
                            <span className="text-xs text-white/80 mt-0.5">
                              {activeVolunteer.country_pair}
                            </span>
                          </div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Volunteer Info (Clean unboxed metadata) */}
                    <div className="space-y-2">
                      <div className="min-h-[1.25rem] flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold uppercase tracking-wider text-[#1E8A9E]">
                        <span>{activeVolunteer.country}</span>
                        {activePlacementDisplay && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-stone-600 font-medium normal-case">
                              {activePlacementDisplay}
                            </span>
                          </>
                        )}
                        {activeVolunteer.service_year && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-stone-500 font-normal tabular-nums normal-case">
                              {activeVolunteer.service_year}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="min-h-[2.2rem]">
                        <h3
                          className={`font-sans ${
                            isMobileSim ? 'text-xl' : 'text-xl sm:text-2xl lg:text-[26px]'
                          } font-extrabold leading-[1.2] text-[#221F1F] tracking-tight transition-colors duration-150 group-hover:text-[#1E8A9E] truncate`}
                        >
                          {activeVolunteer.name}
                        </h3>
                      </div>

                      {/* Quote without thick left accent bar */}
                      <p className="min-h-[2.6rem] sm:min-h-[2.85rem] italic text-stone-600 text-xs sm:text-sm font-serif leading-relaxed my-2 line-clamp-2">
                        &ldquo;{activeVolunteer.quote}&rdquo;
                      </p>

                      {/* Link & Country Pair */}
                      <div className="pt-1 flex items-center justify-between gap-3">
                        {isExternalStoryLink && !isPreview ? (
                          <a
                            id={`volunteer-link-${activeVolunteer.id}`}
                            href={String(activeVolunteer.story_url).trim()}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E8A9E] hover:text-[#221F1F] underline underline-offset-4 decoration-[#1E8A9E]/40 hover:decoration-[#221F1F] transition-colors whitespace-nowrap"
                          >
                            <span>
                              {(
                                activeVolunteer.story_link_text ||
                                `Read ${activeVolunteer.name.split(/\s+/)[0]}'s Story`
                              ).replace(/\s*→\s*$/, '')}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <EditorialLink
                            id={`volunteer-link-${activeVolunteer.id}`}
                            onClick={() => handleOpenVolunteerStory(activeVolunteer)}
                            size="sm"
                            theme="dark"
                            className="text-[#1E8A9E] group-hover:text-[#221F1F] font-bold"
                          >
                            {(
                              activeVolunteer.story_link_text ||
                              `Read ${activeVolunteer.name.split(/\s+/)[0]}'s Story`
                            ).replace(/\s*→\s*$/, '')}
                          </EditorialLink>
                        )}

                        <span className="text-xs font-medium text-stone-500 whitespace-nowrap">
                          {activeVolunteer.country_pair}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 2. PARTIAL VIEW OF NEXT VOLUNTEER */}
                  {nextVolunteer && (
                    <div
                      id={`volunteer-story-peek-${nextVolunteer.id}`}
                      className={`${
                        isMobileSim ? 'w-[44%]' : 'w-[45%] sm:w-[38%] lg:w-[34%]'
                      } flex-shrink-0 cursor-pointer group opacity-85 hover:opacity-100 transition-opacity duration-200 relative`}
                      onClick={() => {
                        goToNext();
                        pauseTemporarily();
                      }}
                      aria-label={`Next volunteer: ${nextVolunteer.name}`}
                    >
                      <div
                        className={`relative w-full ${
                          isMobileSim ? 'h-[220px]' : 'h-[230px] sm:h-[280px] lg:h-[320px]'
                        } overflow-hidden bg-stone-200 mb-4 shadow-xs`}
                      >
                        {!failedImages[nextVolunteer.image_url] ? (
                          <img
                            src={nextVolunteer.image_url}
                            alt={nextVolunteer.image_alt || nextVolunteer.name}
                            onError={() => markImageFailed(nextVolunteer.image_url)}
                            className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                              nextVolunteer.focal_position
                            )} select-none`}
                            referrerPolicy="no-referrer"
                           loading="lazy" decoding="async" />
                        ) : (
                          <div className="w-full h-full bg-[#165B68] text-white flex flex-col items-center justify-center p-4 text-center">
                            <Globe2 className="w-7 h-7 text-[#FDE047] mb-1.5" />
                            <span className="text-xs font-bold line-clamp-1">
                              {nextVolunteer.name}
                            </span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/5 transition-colors" />

                        {/* Center/Left Marigold Arrow Button */}
                        <div
                          className="absolute top-1/2 left-3 sm:left-4 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#F8B416] text-[#221F1F] flex items-center justify-center group-hover:bg-[#E5A209] transition-colors shadow-md"
                          aria-hidden="true"
                        >
                          <ArrowRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                          Next · {nextVolunteer.country}
                        </p>
                        <h4 className="font-sans text-lg sm:text-xl font-bold leading-[1.22] text-[#221F1F] line-clamp-1 group-hover:text-[#1E8A9E] transition-colors">
                          {nextVolunteer.name}
                        </h4>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-8 border border-stone-200 bg-white/80 text-stone-600 text-sm">
                Belum ada profil volunteer berstatus Published yang diaktifkan untuk tampil pada carousel Homepage.
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* RIGHT COLUMN: Editorial Intro + Stats + CTAs + Controls   */}
          {/* ======================================================== */}
          <div
            className={`${
              isMobileSim ? '' : 'lg:col-span-5 order-1 lg:order-2 pl-0 lg:pl-4'
            } flex flex-col justify-between space-y-5`}
          >
            <div>
              {/* Clean unboxed eyebrow */}
              {settings?.section_eyebrow && (
                <div className="text-xs font-bold tracking-widest uppercase text-[#3C5D24] mb-3">
                  {settings.section_eyebrow}
                </div>
              )}

              {/* Large bold MCC sans heading */}
              <h2
                className={`font-sans ${
                  isMobileSim ? 'text-3xl' : 'text-3xl sm:text-4xl lg:text-5xl'
                } font-extrabold leading-[1.08] text-[#221F1F] tracking-tight mb-4 text-balance`}
              >
                {settings?.section_title || 'International volunteers walking together.'}
              </h2>

              {/* Intro Narrative */}
              <p className="text-stone-700 text-base sm:text-lg leading-relaxed font-normal mb-5 max-w-lg">
                {settings?.section_description ||
                  'International volunteers walk alongside Indonesian communities—bringing their talents, learning from indigenous wisdom, and building joyful reciprocal friendships.'}
              </p>

              {/* STATISTICAL METRICS ROW */}
              {activeStats.length > 0 && (
                <div className="py-3 my-2 grid grid-cols-3 gap-4 border-y border-stone-200">
                  {activeStats.map((stat, idx) => (
                    <div key={stat.id || idx}>
                      <div
                        className={`font-sans ${
                          isMobileSim ? 'text-2xl' : 'text-3xl sm:text-4xl'
                        } font-extrabold leading-none mb-1 tabular-nums ${
                          idx % 3 === 0
                            ? 'text-[#27A5BD]'
                            : idx % 3 === 1
                              ? 'text-[#3C5D24]'
                              : 'text-[#221F1F]'
                        }`}
                      >
                        {stat.value}
                        {stat.suffix ? (
                          <span
                            className={
                              stat.suffix.length <= 2
                                ? ''
                                : ' ml-1 text-xs font-bold text-[#3C5D24]'
                            }
                          >
                            {stat.suffix}
                          </span>
                        ) : null}
                      </div>
                      <div className="text-xs font-bold uppercase tracking-wider text-stone-600">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* MCC Pill Buttons (Locked WIJNA Styling) */}
              {(settings?.cta_primary_is_active || settings?.cta_secondary_is_active) && (
                <div className="flex flex-wrap items-center gap-3.5 pt-3">
                  {renderCtaControl({
                    id: 'meet-our-volunteers-link',
                    isActive: Boolean(settings?.cta_primary_is_active),
                    text: settings?.cta_primary_text || 'Meet our volunteers',
                    destType: settings?.cta_primary_destination_type || 'volunteer_listing',
                    pageId: settings?.cta_primary_page_id ?? null,
                    url: settings?.cta_primary_url ?? null,
                    openInNewTab: Boolean(settings?.cta_primary_open_in_new_tab),
                    variant: 'outline',
                  })}

                  {renderCtaControl({
                    id: 'become-volunteer-cta',
                    isActive: Boolean(settings?.cta_secondary_is_active),
                    text:
                      settings?.cta_secondary_text || 'Become an International Volunteer',
                    destType: settings?.cta_secondary_destination_type || 'application_page',
                    pageId: settings?.cta_secondary_page_id ?? null,
                    url: settings?.cta_secondary_url ?? null,
                    openInNewTab: Boolean(settings?.cta_secondary_open_in_new_tab),
                    variant: 'solid',
                  })}
                </div>
              )}
            </div>

            {/* Pagination Controls: Previous/Next + Dynamic Dot Indicators + Compositor Progress Bar */}
            {totalVolunteers > 1 && (
              <div className="pt-3 flex flex-col gap-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        goToPrev();
                        pauseTemporarily();
                      }}
                      aria-label="Previous volunteer"
                      className="w-8 h-8 rounded-full border border-stone-300 text-[#221F1F] hover:border-[#221F1F] hover:bg-[#221F1F] hover:text-white flex items-center justify-center transition-colors duration-150 cursor-pointer shrink-0"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        goToNext();
                        pauseTemporarily();
                      }}
                      aria-label="Next volunteer"
                      className="w-8 h-8 rounded-full border border-stone-300 text-[#221F1F] hover:border-[#221F1F] hover:bg-[#221F1F] hover:text-white flex items-center justify-center transition-colors duration-150 cursor-pointer shrink-0"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {carouselVolunteers.map((v, idx) => {
                      const isActive = idx === safeIndex;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => selectVolunteer(idx)}
                          className="group flex items-center justify-center p-1 bg-transparent border-none cursor-pointer outline-none"
                          aria-label={`Jump to volunteer ${idx + 1}: ${v.name}`}
                          aria-current={isActive ? 'true' : undefined}
                        >
                          <span
                            className={`block rounded-full transition-all duration-200 ${
                              isActive
                                ? 'w-3 h-3 bg-[#27A5BD]'
                                : 'w-2 h-2 bg-stone-300 group-hover:bg-stone-400'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <span className="text-xs font-medium text-stone-500 tabular-nums">
                    {String(safeIndex + 1).padStart(2, '0')} /{' '}
                    {String(totalVolunteers).padStart(2, '0')}
                  </span>
                </div>

                {/* Progress track (Zero inline style — pure compositor scale-x classes) */}
                <div className="w-40 h-[3px] rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className={`w-full h-full rounded-full origin-left bg-[#27A5BD] transition-transform ease-linear ${
                      isInteracting ? 'duration-0' : 'duration-75'
                    } ${getProgressScaleClass(progress)}`}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export const InternationalVolunteers: React.FC<InternationalVolunteersProps> = ({
  onOpenDrawer,
  onOpenStoryPage,
  onOpenVolunteerStoryPage,
  onOpenStoriesDirectory,
  onBackToHome,
}) => {
  const { volunteersBundle, availablePages } = useLocalizedCms();

  return (
    <InternationalVolunteersSectionView
      bundle={volunteersBundle}
      availablePages={availablePages}
      onOpenDrawer={onOpenDrawer}
      onOpenStoryPage={onOpenStoryPage}
      onOpenVolunteerStoryPage={onOpenVolunteerStoryPage}
      onOpenStoriesDirectory={onOpenStoriesDirectory}
      onBackToHome={onBackToHome}
    />
  );
};
