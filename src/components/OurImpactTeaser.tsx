import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ActiveDrawer } from '../types';
import {
  AvailableInternalPage,
  ImpactProjectsSectionRecord,
  StrategicPillarRecord,
} from '../types/cms';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { SymmetricalPattern } from './SymmetricalPattern';
import { getHeroFocalImageClasses } from '../utils/heroFocal';

interface OurImpactTeaserProps {
  onOpenDrawer: (drawer: ActiveDrawer) => void;
}

const SLOGAN_DURATION_MS = 6000; // 6 seconds per Strategic Pillar

export function resolveImpactProjectsCtaHref(
  section: ImpactProjectsSectionRecord,
  availablePages: AvailableInternalPage[]
): string {
  switch (section.cta_destination_type) {
    case 'projects_all':
    case 'impact_page':
    case 'project_category':
    case 'project_detail':
      return '#/impact';
    case 'internal_page': {
      const matchedPage = availablePages.find((p) => p.id === section.cta_page_id);
      if (matchedPage?.path && matchedPage.path !== '#/our-work') {
        return matchedPage.path;
      }
      return '#/about';
    }
    case 'custom_url': {
      const custom = String(section.cta_url || '').trim();
      return custom || '#/impact';
    }
    default:
      return '#/impact';
  }
}

export interface ImpactProjectsSectionViewProps {
  section: ImpactProjectsSectionRecord;
  pillars: StrategicPillarRecord[];
  availablePages: AvailableInternalPage[];
  onOpenDrawer?: (drawer: ActiveDrawer) => void;
  isPreview?: boolean;
  previewViewport?: 'desktop' | 'mobile';
}

export const ImpactProjectsSectionView: React.FC<ImpactProjectsSectionViewProps> = ({
  section,
  pillars,
  availablePages,
  onOpenDrawer,
  isPreview = false,
  previewViewport = 'desktop',
}) => {
  const activePillars = useMemo(() => {
    return [...(pillars || [])]
      .filter((p) => p.is_active)
      .sort((a, b) => (Number(a.display_order) || 0) - (Number(b.display_order) || 0));
  }, [pillars]);

  const [currentSloganIndex, setCurrentSloganIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const activePillar = activePillars[currentSloganIndex] || activePillars[0] || null;

  const desktopBgUrl =
    (activePillar?.image_url && activePillar.image_url.trim()) ||
    section.background_image_url ||
    '/branding/pillars/pillar-local-action.webp';
  const mobileBgUrl =
    (activePillar?.mobile_image_url && activePillar.mobile_image_url.trim()) ||
    (activePillar?.image_url && activePillar.image_url.trim()) ||
    section.background_mobile_image_url ||
    desktopBgUrl;
  const activeBgAlt =
    (activePillar?.image_alt && activePillar.image_alt.trim()) ||
    section.background_image_alt ||
    section.title;
  const activeFocalPos =
    (activePillar?.focal_position && activePillar.focal_position.trim()) ||
    section.background_focal_position;

  useEffect(() => {
    setImgBroken(false);
  }, [desktopBgUrl, mobileBgUrl]);

  // Keep index within bounds if active pillars array changes
  useEffect(() => {
    if (currentSloganIndex >= activePillars.length) {
      setCurrentSloganIndex(0);
    }
  }, [activePillars.length, currentSloganIndex]);

  // Auto-advance Strategic Pillar every 6 seconds when > 1 active pillar
  useEffect(() => {
    if (isPaused || activePillars.length <= 1) return;

    timerRef.current = setInterval(() => {
      setCurrentSloganIndex((prev) => (prev + 1) % activePillars.length);
    }, SLOGAN_DURATION_MS);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, currentSloganIndex, activePillars.length]);

  const resolvedHref = resolveImpactProjectsCtaHref(section, availablePages);
  const focalClasses = getHeroFocalImageClasses(activeFocalPos);

  const handleSelectSlogan = (index: number) => {
    setCurrentSloganIndex(index);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activePillars.length <= 1) return;
    setCurrentSloganIndex((prev) => (prev - 1 + activePillars.length) % activePillars.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activePillars.length <= 1) return;
    setCurrentSloganIndex((prev) => (prev + 1) % activePillars.length);
  };

  const handleSameTabCtaClick = () => {
    if (isPreview) return;

    if (resolvedHref === '#/impact' && onOpenDrawer) {
      onOpenDrawer('impact');
      window.location.hash = '#/impact';
      return;
    }
    if (resolvedHref === '#/about' && onOpenDrawer) {
      onOpenDrawer('about');
      window.location.hash = '#/about';
      return;
    }
    if (resolvedHref === '#/contact' && onOpenDrawer) {
      onOpenDrawer('contact');
      window.location.hash = '#/contact';
      return;
    }
    if (
      (resolvedHref === '#/give-peace-a-chance' || resolvedHref === '#/partner') &&
      onOpenDrawer
    ) {
      onOpenDrawer('partner');
      window.location.hash = resolvedHref;
      return;
    }
    if (resolvedHref.startsWith('#')) {
      window.location.hash = resolvedHref;
      return;
    }
    window.location.href = resolvedHref;
  };

  const isMobilePreview = isPreview && previewViewport === 'mobile';
  const effectivePreviewImg = isMobilePreview ? mobileBgUrl : desktopBgUrl;
  const bgTransitionKey = `${activePillar?.id || 'section-default'}::${effectivePreviewImg}`;

  const ctaSharedClasses = `group ${
    isMobilePreview ? 'w-full' : 'w-full sm:w-auto'
  } max-w-full inline-flex items-center justify-center text-center gap-2 sm:gap-2.5 px-5 sm:px-7 py-3.5 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] text-[11px] sm:text-sm font-bold tracking-tight transition-colors duration-150 cursor-pointer shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-white`;

  return (
    <section
      id={isPreview ? undefined : 'our-impact-section'}
      aria-label={`Section — ${section.section_label || 'Our Work in Action'}`}
      className={`relative w-full ${
        isMobilePreview ? 'min-h-[540px]' : 'min-h-[600px] lg:min-h-[660px]'
      } flex items-center select-none overflow-hidden bg-[#27A5BD]`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* 1. Full-Width Optimized Background Photograph Per Strategic Pillar with Focal Point */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-gradient-to-br from-[#165B68] via-[#1B313B] to-[#221F1F]">
        <AnimatePresence initial={false}>
          {!imgBroken && (
            <motion.div
              key={bgTransitionKey}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="absolute inset-0"
            >
              {isPreview ? (
                <img
                  src={effectivePreviewImg}
                  alt={activeBgAlt}
                  onError={() => setImgBroken(true)}
                  className={`absolute inset-0 w-full h-full object-cover ${focalClasses}`}
                  referrerPolicy="no-referrer"
                 loading="lazy" decoding="async" />
              ) : (
                <picture>
                  <source media="(max-width: 767px)" srcSet={mobileBgUrl} />
                  <img
                    src={desktopBgUrl}
                    alt={activeBgAlt}
                    onError={() => setImgBroken(true)}
                    className={`absolute inset-0 w-full h-full object-cover ${focalClasses}`}
                    referrerPolicy="no-referrer"
                   loading="lazy" decoding="async" />
                </picture>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Warm measured scrim for high legibility (Design Locked) */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#221F1F]/75 via-[#221F1F]/40 to-transparent z-1" />
      </div>

      {/* 2. Content Container (Design Locked) */}
      <div
        className={`relative z-10 w-full max-w-7xl mx-auto ${
          isMobilePreview
            ? 'px-4 py-10'
            : 'px-6 sm:px-10 lg:px-16 py-16 sm:py-20 lg:py-24'
        }`}
      >
        <div className="max-w-xl">
          {/* Solid Deep Slate-Teal Content Box with Geometric Line Motif */}
          <div
            id={isPreview ? undefined : 'impact-solid-box'}
            className={`relative bg-[#1B313B] border border-white/15 rounded-2xl shadow-xl ${
              isMobilePreview ? 'p-6' : 'p-7 sm:p-9 lg:p-10'
            } overflow-hidden`}
          >
            {/* Symmetrical Kawung Cecek Pattern (Variant 2) in Top-Right of Card */}
            <div
              className="absolute top-0 right-0 w-[52%] h-[52%] pointer-events-none opacity-15"
              aria-hidden="true"
            >
              <SymmetricalPattern variant={2} color="#FFFFFF" />
            </div>

            {/* Eyebrow: OUR WORK IN ACTION */}
            <div className="relative z-10 mb-2.5">
              <span className="text-xs font-bold tracking-widest text-[#F8B416] uppercase">
                {section.section_label || 'OUR WORK IN ACTION'}
              </span>
            </div>

            {/* Main Heading: See the work. Explore the results. */}
            <h2
              className={`font-sans ${
                isMobilePreview ? 'text-2xl' : 'text-3xl sm:text-4xl'
              } font-extrabold leading-[1.12] text-white tracking-tight mb-3 text-balance`}
            >
              {section.title || 'See the work. Explore the results.'}
            </h2>

            {/* Supporting Institutional Statement */}
            <p
              className={`${
                isMobilePreview ? 'text-sm' : 'text-sm sm:text-base'
              } text-white/90 font-normal leading-relaxed mb-6`}
            >
              {section.description ||
                'WIJNA works alongside communities and partners to strengthen locally led initiatives, project quality, learning, and long-term impact.'}
            </p>

            {/* Main Solid Marigold Pill CTA */}
            <div
              className={`${
                activePillars.length > 0 ? 'mb-8' : 'mb-0'
              } flex justify-center sm:justify-start`}
            >
              {!isPreview && section.cta_target === '_blank' ? (
                <a
                  id="see-impact-projects-cta"
                  href={resolvedHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ctaSharedClasses}
                  aria-label={section.cta_text || 'EXPLORE IMPACT & ONGOING PROJECTS'}
                >
                  <span className="text-center leading-tight">
                    {section.cta_text || 'EXPLORE IMPACT & ONGOING PROJECTS'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-1" />
                </a>
              ) : (
                <button
                  type="button"
                  id={isPreview ? undefined : 'see-impact-projects-cta'}
                  onClick={handleSameTabCtaClick}
                  className={ctaSharedClasses}
                  aria-label={section.cta_text || 'EXPLORE IMPACT & ONGOING PROJECTS'}
                >
                  <span className="text-center leading-tight">
                    {section.cta_text || 'EXPLORE IMPACT & ONGOING PROJECTS'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-1" />
                </button>
              )}
            </div>

            {/* Strategic Pillars Strip / Carousel */}
            {activePillars.length > 0 && activePillar && (
              <div
                id={isPreview ? undefined : 'slogan-carousel-area'}
                className="pt-6 border-t border-white/20"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-white/75">
                    STRATEGIC PILLARS
                  </span>

                  {/* Show Carousel Dots & Prev/Next Controls ONLY when > 1 Active Pillar */}
                  {activePillars.length > 1 && (
                    <div className="flex items-center gap-2">
                      {/* Dots */}
                      <div className="flex items-center gap-1.5 mr-2">
                        {activePillars.map((pillar, index) => {
                          const isActive = index === currentSloganIndex;
                          return (
                            <button
                              key={pillar.id || pillar.display_number}
                              type="button"
                              onClick={() => handleSelectSlogan(index)}
                              className="p-1 cursor-pointer outline-none group"
                              aria-label={`Jump to pillar ${pillar.display_number}`}
                              aria-current={isActive ? 'true' : undefined}
                            >
                              <span
                                className={`block rounded-full transition-all duration-200 ${
                                  isActive
                                    ? 'w-4 h-1.5 bg-[#F8B416]'
                                    : 'w-1.5 h-1.5 bg-white/40 group-hover:bg-white/70'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>

                      {/* Prev / Next Arrows */}
                      <button
                        type="button"
                        onClick={handlePrev}
                        className="p-1 rounded-md text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        aria-label="Previous Strategic Pillar"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        className="p-1 rounded-md text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        aria-label="Next Strategic Pillar"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Animated Strategic Pillar Content */}
                <div className="relative min-h-[54px] overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePillar.id || activePillar.display_number}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="space-y-0.5"
                    >
                      <div className="font-sans text-xs font-extrabold uppercase tracking-wider text-[#F8B416] tabular-nums">
                        {activePillar.display_number} —{' '}
                        {activePillar.title.replace(/^[0-9]+\s*[—-]\s*/, '')}
                      </div>
                      <p className="text-sm text-white/90 leading-relaxed">
                        {activePillar.description}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export const OurImpactTeaser: React.FC<OurImpactTeaserProps> = ({ onOpenDrawer }) => {
  const { impactProjectsBundle, availablePages } = useLocalizedCms();
  const { section, strategic_pillars } = impactProjectsBundle;

  // Respect Active / Inactive toggle from Impact & Ongoing Projects Management
  if (!section.is_active) {
    return null;
  }

  return (
    <ImpactProjectsSectionView
      section={section}
      pillars={strategic_pillars}
      availablePages={availablePages}
      onOpenDrawer={onOpenDrawer}
      isPreview={false}
    />
  );
};
