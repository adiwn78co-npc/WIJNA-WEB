import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Globe2,
  MapPin,
  X,
} from 'lucide-react';
import { ActiveDrawer } from '../types';
import { SymmetricalPattern } from './SymmetricalPattern';
import { ProgressNavigation } from './ProgressNavigation';
import { getHeroFocalImageClasses, getLockedSlideTheme } from '../utils/heroFocal';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { useLanguage } from '../context/LanguageContext';
import { FaithHighlightStoryRecord } from '../types/siteContent';
import { resolveSiteAsset } from '../utils/siteAssetResolver';

const resolveFbpAsset = (src: string): string => resolveSiteAsset(src);

interface FaithBasedPartnerPageProps {
  onBackToHome: () => void;
  onOpenDrawer: (drawer: ActiveDrawer) => void;
}

interface LightboxPhoto {
  src: string;
  alt: string;
  caption: string;
  location: string;
}

const HERO_SLIDE_DURATION_MS = 5500;
const HERO_TICK_INTERVAL_MS = 50;

const WHY_PILLAR_ACCENTS = ['bg-[#165B68]', 'bg-[#177E8E]', 'bg-[#5E7432]'];

const COLLAB_STYLES: Array<{
  headerBgClass: string;
  titleClass: string;
  subtitleClass: string;
  chevronBgClass: string;
  bodyBgClass: string;
  borderClass: string;
  bodyBorderClass: string;
  patternVariant: 1 | 2 | 3 | 4;
  patternColor: string;
}> = [
  {
    headerBgClass: 'bg-[#165B68] hover:bg-[#124D58] text-white',
    titleClass: 'text-white',
    subtitleClass: 'text-[#FDE047]',
    chevronBgClass: 'bg-[#F8B416] text-[#221F1F]',
    bodyBgClass: 'bg-white',
    borderClass: 'border-[#165B68]/25',
    bodyBorderClass: 'border-[#165B68]/20',
    patternVariant: 1,
    patternColor: '#FFFFFF',
  },
  {
    headerBgClass: 'bg-[#177E8E] hover:bg-[#146D7B] text-white',
    titleClass: 'text-white',
    subtitleClass: 'text-[#FDE047]',
    chevronBgClass: 'bg-[#F8B416] text-[#221F1F]',
    bodyBgClass: 'bg-white',
    borderClass: 'border-[#177E8E]/25',
    bodyBorderClass: 'border-[#177E8E]/20',
    patternVariant: 2,
    patternColor: '#FFFFFF',
  },
  {
    headerBgClass: 'bg-[#5E7432] hover:bg-[#4F6229] text-white',
    titleClass: 'text-white',
    subtitleClass: 'text-[#FDE047]',
    chevronBgClass: 'bg-[#F8B416] text-[#221F1F]',
    bodyBgClass: 'bg-white',
    borderClass: 'border-[#5E7432]/30',
    bodyBorderClass: 'border-[#5E7432]/20',
    patternVariant: 3,
    patternColor: '#FFFFFF',
  },
];

const ACTION_STYLES: Array<{
  topAccentClass: string;
  titleColorClass: string;
  ctaBgClass: string;
  patternVariant: 1 | 2 | 3 | 4;
}> = [
  {
    topAccentClass: 'bg-[#165B68]',
    titleColorClass: 'text-[#165B68]',
    ctaBgClass: 'bg-[#165B68] hover:bg-[#124D58]',
    patternVariant: 1,
  },
  {
    topAccentClass: 'bg-[#177E8E]',
    titleColorClass: 'text-[#177E8E]',
    ctaBgClass: 'bg-[#177E8E] hover:bg-[#146D7B]',
    patternVariant: 2,
  },
  {
    topAccentClass: 'bg-[#5E7432]',
    titleColorClass: 'text-[#4F6229]',
    ctaBgClass: 'bg-[#5E7432] hover:bg-[#4F6229]',
    patternVariant: 3,
  },
];

export const FaithBasedPartnerPage: React.FC<FaithBasedPartnerPageProps> = ({
  onOpenDrawer,
}) => {
  const { siteContent } = useLocalizedCms();
  const { language, t } = useLanguage();
  const isId = language === 'id';
  const fbpData = siteContent.programs.faithBasedPartner;

  const heroSlides = useMemo(
    () =>
      (fbpData.heroSlides || []).map((s) => ({
        ...s,
        photo: resolveFbpAsset(s.photo),
      })),
    [fbpData.heroSlides]
  );

  const whyPillars = useMemo(
    () =>
      (fbpData.whyPillars || []).map((p, idx) => ({
        ...p,
        photo: resolveFbpAsset(p.photo),
        accentTopClass: WHY_PILLAR_ACCENTS[idx % WHY_PILLAR_ACCENTS.length],
      })),
    [fbpData.whyPillars]
  );

  const collaborationPillars = useMemo(
    () =>
      (fbpData.collaborationPillars || []).map((c, idx) => ({
        ...c,
        photo: resolveFbpAsset(c.photo),
        ...COLLAB_STYLES[idx % COLLAB_STYLES.length],
      })),
    [fbpData.collaborationPillars]
  );

  const communityActions = useMemo(
    () =>
      (fbpData.communityActions || []).map((a, idx) => ({
        ...a,
        photo: resolveFbpAsset(a.photo),
        ...ACTION_STYLES[idx % ACTION_STYLES.length],
      })),
    [fbpData.communityActions]
  );

  const highlightStories = useMemo(
    () =>
      (fbpData.highlightStories || []).map((st) => ({
        ...st,
        photo: resolveFbpAsset(st.photo),
      })),
    [fbpData.highlightStories]
  );

  const [heroIndex, setHeroIndex] = useState<number>(0);
  const [heroProgress, setHeroProgress] = useState<number>(0);
  const [isHeroHovered, setIsHeroHovered] = useState<boolean>(false);
  const [activeCollabIndex, setActiveCollabIndex] = useState<number>(0);
  const [selectedHighlightStory, setSelectedHighlightStory] =
    useState<FaithHighlightStoryRecord | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightboxPhoto, setLightboxPhoto] = useState<LightboxPhoto | null>(null);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const totalHeroSlides = Math.max(1, heroSlides.length);
  const activeCollab = collaborationPillars[activeCollabIndex] || collaborationPillars[0];

  const goToNextHero = useCallback(() => {
    setHeroIndex((prev) => (prev + 1) % totalHeroSlides);
    setHeroProgress(0);
  }, [totalHeroSlides]);

  const goToPrevHero = useCallback(() => {
    setHeroIndex((prev) => (prev - 1 + totalHeroSlides) % totalHeroSlides);
    setHeroProgress(0);
  }, [totalHeroSlides]);

  const selectHeroSlide = useCallback((index: number) => {
    setHeroIndex(index);
    setHeroProgress(0);
  }, []);

  // Auto-advance hero slider smoothly like homepage StoryCarousel
  useEffect(() => {
    if (isHeroHovered || lightboxPhoto || selectedHighlightStory) return;
    const stepIncrement = (HERO_TICK_INTERVAL_MS / HERO_SLIDE_DURATION_MS) * 100;
    const timer = window.setInterval(() => {
      setHeroProgress((prev) => {
        if (prev >= 100) {
          goToNextHero();
          return 0;
        }
        return prev + stepIncrement;
      });
    }, HERO_TICK_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isHeroHovered, lightboxPhoto, selectedHighlightStory, goToNextHero]);

  useEffect(() => {
    if (!lightboxPhoto && !selectedHighlightStory) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhoto(null);
        setSelectedHighlightStory(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxPhoto, selectedHighlightStory]);

  const handleHeroTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleHeroTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 40) {
      if (deltaX < 0) goToNextHero();
      else goToPrevHero();
    }
    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openPhotoLightbox = (src: string, alt: string, caption: string, location: string) => {
    setLightboxPhoto({ src, alt, caption, location });
  };

  const heroNavItems = heroSlides.map((s, idx) => ({
    id: s.id,
    number: String(idx + 1).padStart(2, '0'),
    headline: s.title,
  }));

  return (
    <div
      id="faith-based-partner-page"
      className="min-h-screen bg-white text-[#221F1F] font-sans selection:bg-[#27A5BD] selection:text-white overflow-x-clip"
    >
      {/* ===================================================================== */}
      {/* 1. FULL-PAGE SPLIT-BLEED HERO SLIDER (MATCHING HOMEPAGE STORYCAROUSEL) */}
      {/* ===================================================================== */}
      <section
        aria-label="Faith-Based Partner Hero Slider"
        className="relative w-full h-screen min-h-[620px] bg-[#27A5BD] overflow-hidden select-none"
        onMouseEnter={() => setIsHeroHovered(true)}
        onMouseLeave={() => setIsHeroHovered(false)}
        onTouchStart={handleHeroTouchStart}
        onTouchEnd={handleHeroTouchEnd}
      >
        {heroSlides.map((slide, index) => {
          const isActive = index === heroIndex;
          const theme = getLockedSlideTheme(index);

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 w-full h-full overflow-hidden transition-opacity duration-700 ${theme.panelBg} ${
                isActive ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {/* MOBILE / TABLET VIEW (< lg): Solid top panel + bottom full-bleed photo */}
              <div className="flex flex-col w-full h-full lg:hidden">
                <div
                  className={`relative w-full ${theme.panelBg} px-6 sm:px-10 pt-24 pb-6 shrink-0 overflow-hidden`}
                >
                  <div
                    className="absolute bottom-0 right-0 w-[78%] h-[55%] pointer-events-none opacity-15"
                    aria-hidden="true"
                  >
                    <SymmetricalPattern variant={theme.patternVariant} color="#FFFFFF" />
                  </div>

                  <div className="relative z-10">
                    <h1
                      className={`font-sans text-2xl sm:text-4xl font-bold leading-[1.1] tracking-[-0.02em] ${theme.headlineColor} mb-3 text-balance`}
                    >
                      {slide.title}
                    </h1>

                    <p className="text-white/95 text-xs sm:text-sm font-normal leading-[1.5] mb-5 max-w-xl">
                      {slide.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => scrollToSection(slide.primaryScrollTarget)}
                        className={`px-5 py-2.5 rounded-full bg-white hover:bg-[#FDE047] ${theme.btnText} hover:text-[#221F1F] font-bold text-xs tracking-tight transition-colors duration-150 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm`}
                      >
                        <span>{slide.primaryCtaLabel}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenDrawer(slide.secondaryDrawer)}
                        className="px-5 py-2.5 rounded-full border border-white/40 hover:border-white bg-white/5 hover:bg-white/15 text-white font-semibold text-xs tracking-tight transition-colors duration-150 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                      >
                        <span>{slide.secondaryCtaLabel}</span>
                        <ArrowDown className="w-3.5 h-3.5 -rotate-90" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Bottom Full-Bleed Photo + Mobile Prev/Next Mustard Arrows */}
                <div className="relative w-full flex-1 min-h-0 overflow-hidden bg-stone-900">
                  {!failedImages[slide.photo] ? (
                    <img
                      src={slide.photo}
                      alt={slide.photoAlt}
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [slide.photo]: true }))
                      }
                      className={`w-full h-full object-cover ${getHeroFocalImageClasses(slide.focal_position)} select-none`}
                      loading="eager"
                      referrerPolicy="no-referrer"
                     decoding="async" />
                  ) : (
                    <div
                      className={`w-full h-full flex items-center justify-center ${theme.panelBg}`}
                    >
                      <Globe2 className="w-10 h-10 text-[#FDE047]" />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={goToPrevHero}
                    aria-label="Previous slide"
                    className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-[#F8B416] hover:bg-[#E5A209] active:scale-95 text-[#221F1F] flex items-center justify-center shadow-md transition-all duration-150 cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={goToNextHero}
                    aria-label="Next slide"
                    className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#F8B416] hover:bg-[#E5A209] active:scale-95 text-[#221F1F] flex items-center justify-center shadow-md transition-all duration-150 cursor-pointer"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* DESKTOP VIEW (lg+): Left 37% Solid Brand Panel + Right 63% Full-Bleed Photo */}
              <div className="hidden lg:block w-full h-full relative">
                <div className="absolute inset-0 flex flex-row">
                  {/* Left 37% Solid Color Block with Symmetrical Batik Pattern */}
                  <div
                    className={`w-[37%] h-full ${theme.panelBg} relative shrink-0 overflow-hidden`}
                  >
                    <div
                      className="absolute bottom-0 right-0 w-[82%] h-[38%] pointer-events-none opacity-15"
                      aria-hidden="true"
                    >
                      <SymmetricalPattern variant={theme.patternVariant} color="#FFFFFF" />
                    </div>
                  </div>

                  {/* Right 63% Full-Bleed Documentary Photo */}
                  <div className="w-[63%] h-full relative overflow-hidden bg-stone-900">
                    {!failedImages[slide.photo] ? (
                      <motion.img
                        key={slide.photo}
                        src={slide.photo}
                        alt={slide.photoAlt}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [slide.photo]: true }))
                        }
                        initial={{ scale: 1.04 }}
                        animate={isActive ? { scale: 1.0 } : { scale: 1.04 }}
                        transition={{ duration: 6.5, ease: [0.25, 0.1, 0.25, 1.0] }}
                        className={`w-full h-full object-cover ${getHeroFocalImageClasses(slide.focal_position)} select-none`}
                        loading="eager"
                        referrerPolicy="no-referrer"
                       decoding="async" />
                    ) : (
                      <div
                        className={`w-full h-full flex items-center justify-center ${theme.panelBg}`}
                      >
                        <Globe2 className="w-12 h-12 text-[#FDE047]" />
                      </div>
                    )}

                    {/* Left-edge vignette so overlapping yellow headline pops crisply */}
                    <div className="absolute inset-0 pointer-events-none bg-linear-to-r from-black/35 via-black/15 to-transparent" />
                  </div>
                </div>

                {/* Foreground Content Layer: Oversized Headline Overlapping Seam + Left Copy & Dual Pills */}
                <div className="relative z-20 w-full h-full max-w-[1400px] mx-auto px-14 pt-24 pb-10 flex flex-col justify-center">
                  {/* 1. OVERSIZED BOLD HEADLINE OVERLAPPING THE SEAM */}
                  <div className="w-full max-w-[840px] xl:max-w-[920px] pr-8 mb-8 pointer-events-none">
                    <motion.h1
                      initial={{ opacity: 0, y: 16 }}
                      animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                      transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                      className={`font-sans text-[60px] xl:text-[70px] font-bold leading-[1.06] tracking-[-0.025em] ${theme.headlineColor} hero-headline-shadow text-balance`}
                    >
                      {slide.title}
                    </motion.h1>
                  </div>

                  {/* 2. SUPPORTING BODY COPY STRICTLY INSIDE LEFT 33% COLUMN */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                    transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full max-w-[33%] mb-9 pr-6"
                  >
                    <p className="text-white/95 text-[17px] font-normal leading-[1.55]">
                      {slide.description}
                    </p>
                  </motion.div>

                  {/* 3. LOCKED DUAL PILL CTA BUTTONS */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    transition={{ duration: 0.45, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-wrap items-center gap-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => scrollToSection(slide.primaryScrollTarget)}
                      className={`px-7 py-3.5 rounded-full bg-white hover:bg-[#FDE047] ${theme.btnText} hover:text-[#221F1F] font-bold text-sm tracking-tight transition-colors duration-150 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 shadow-sm`}
                    >
                      <span>{slide.primaryCtaLabel}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenDrawer(slide.secondaryDrawer)}
                      className="px-6 py-3.5 rounded-full border border-white/40 hover:border-white bg-white/5 hover:bg-white/15 text-white font-semibold text-sm tracking-tight transition-colors duration-150 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <span>{slide.secondaryCtaLabel}</span>
                      <ArrowDown className="w-4 h-4 -rotate-90" />
                    </button>
                  </motion.div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Vertical Mustard Dot Navigation on Right Edge (Desktop, Matching Homepage) */}
        <ProgressNavigation
          slides={heroNavItems}
          currentIndex={heroIndex}
          progress={heroProgress}
          isPaused={isHeroHovered}
          onSelectSlide={selectHeroSlide}
        />
      </section>

      {/* ===================================================================== */}
      {/* 2. WHY FAITH-BASED PARTNERSHIPS MATTER + FULL-BLEED 3-CARD STRIP      */}
      {/* ===================================================================== */}
      <section id="fbp-why" className="bg-white pt-14 sm:pt-18 lg:pt-20 pb-0">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pb-12 lg:pb-14">
          {/* Editorial Narrative Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#1E8A9E]">
                {t('fbp.whyEyebrow')}
              </p>
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.06] tracking-tight text-[#1A242B] [text-wrap:balance]">
                {isId ? 'Agama adalah bagian berpengaruh dari ' : 'Religion is an influential part of '}
                <span className="font-serif italic font-normal text-[#165B68]">
                  {isId ? 'lanskap sosial Indonesia.' : "Indonesia's social landscape."}
                </span>
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-4 text-[15px] sm:text-base text-stone-700 leading-[1.72] max-w-2xl">
              <p>
                {isId
                  ? 'Di Indonesia, agama membentuk cara banyak komunitas memahami tanggung jawab, solidaritas, keadilan, relasi, kepemimpinan, dan kehidupan bersama. Lembaga keagamaan dan tokoh agama kerap memegang pengaruh sosial yang besar, memelihara hubungan jangka panjang dengan masyarakat, serta berkontribusi pada cara masyarakat merespons krisis dan tantangan sosial.'
                  : 'In Indonesia, religion shapes how many communities understand responsibility, solidarity, justice, relationships, leadership, and collective life. Religious institutions and faith leaders often hold significant social influence, maintain long-standing relationships with communities, and contribute to the ways people respond to crises and social challenges.'}
              </p>
              <p className="font-semibold text-[#1A242B]">
                {isId
                  ? 'WIJNA mengakui organisasi berbasis iman dan komunitas keagamaan sebagai pemangku kepentingan penting dalam ekosistem pembangunan, kemanusiaan, dan bina damai yang lebih luas.'
                  : 'WIJNA recognizes faith-based organizations and religious communities as important stakeholders in the broader development, humanitarian, and peacebuilding ecosystem.'}
              </p>
              <p>
                {isId
                  ? 'Melalui kemitraan yang bermakna, relasi yang telah terjalin, pengetahuan lokal, jejaring kelembagaan, dan nilai-nilai mereka dapat berkontribusi pada inisiatif yang berakar pada realitas komunitas serta berkelanjutan dari waktu ke waktu.'
                  : 'Through meaningful partnerships, their existing relationships, local knowledge, institutional networks, and values can contribute to initiatives that are grounded in community realities and sustained over time.'}
              </p>
            </div>
          </div>
        </div>

        {/* Edge-to-Edge Sharp Rectangular 3-Card Strip — Zero Gaps, Zero Wasted Space */}
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-0">
          {whyPillars.map((pillar) => (
            <button
              key={pillar.index}
              type="button"
              onClick={() =>
                openPhotoLightbox(
                  pillar.photo,
                  pillar.photoAlt,
                  pillar.photoCaption,
                  pillar.photoLocation
                )
              }
              className="group relative block w-full h-[380px] sm:h-[430px] lg:h-[480px] rounded-none overflow-hidden bg-stone-900 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FDE047]"
            >
              {!failedImages[pillar.photo] ? (
                <img
                  src={pillar.photo}
                  alt={pillar.photoAlt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [pillar.photo]: true }))
                  }
                  className={`w-full h-full object-cover ${getHeroFocalImageClasses(pillar.focal_position)} group-hover:scale-[1.04] transition-transform duration-500 motion-reduce:transition-none`}
                 loading="lazy" decoding="async" />
              ) : (
                <div className="w-full h-full bg-[#165B68] flex items-center justify-center">
                  <Globe2 className="w-8 h-8 text-[#FDE047]" />
                </div>
              )}

              {/* Deep Contrast Bottom Scrim */}
              <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/35 to-transparent pointer-events-none" />

              {/* Bottom-Left Overlay Typography */}
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 space-y-2 text-white">
                <h3 className="font-sans text-2xl sm:text-[28px] font-extrabold leading-[1.08] tracking-tight text-white">
                  {pillar.shortTitle}
                </h3>

                <div className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.18em] uppercase text-white/90">
                  <MapPin className="w-3.5 h-3.5 text-[#F8B416] shrink-0" />
                  <span>{pillar.locationTag}</span>
                </div>

                <p className="text-sm text-white/85 leading-relaxed pt-1 max-w-md">
                  {pillar.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. HOW WE COLLABORATE — INTERACTIVE WIJNA ACCORDION & PHOTO SHOWCASE  */}
      {/* ===================================================================== */}
      <section
        id="fbp-collaborate"
        className="relative bg-[#F9F8F4] py-14 sm:py-18 lg:py-20 border-t border-stone-200 overflow-hidden"
      >
        {/* Signature WIJNA Batik Ornaments Framing Left & Right Margins */}
        <div
          className="absolute -top-6 right-0 w-[34%] max-w-[460px] h-[68%] pointer-events-none opacity-[0.08]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={4} color="#165B68" />
        </div>
        <div
          className="absolute bottom-0 left-0 w-[28%] max-w-[380px] h-[56%] pointer-events-none opacity-[0.08]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={1} color="#177E8E" />
        </div>
        <div
          className="absolute bottom-0 right-0 w-[22%] max-w-[300px] h-[34%] pointer-events-none opacity-[0.09]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#E09B0A" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 space-y-8 lg:space-y-10">
          {/* Header Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end pb-6 border-b border-stone-200">
            <div className="lg:col-span-6 space-y-2">
              <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#1E8A9E]">
                {t('fbp.collabEyebrow')}
              </p>
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.06] tracking-tight text-[#1A242B] [text-wrap:balance]">
                {isId ? 'Berjalan Berdampingan dengan ' : 'Walking Alongside '}
                <span className="font-serif italic font-normal text-[#165B68]">
                  {isId ? 'Mitra Berbasis Iman.' : 'Faith-Based Partners.'}
                </span>
              </h2>
            </div>

            <div className="lg:col-span-6">
              <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed">
                {isId
                  ? 'Kolaborasi bersama lembaga keagamaan dan komunitas beriman bertumpu pada rasa saling menghormati—memperkuat kapasitas internal dan safeguarding, merawat perdamaian serta ketangguhan lintas iman, dan mengambil aksi kolektif yang dipimpin komunitas lokal bersama-sama.'
                  : 'Collaboration with religious institutions and faith communities centers on mutual respect—strengthening internal capacity and safeguarding, nurturing interfaith peace and resilience, and taking locally led collective action together.'}
              </p>
            </div>
          </div>

          {/* 2-Column Interactive Storyboard */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* Left Column (6 cols): Signature WIJNA Brand Accordion */}
            <div className="lg:col-span-6 space-y-3">
              {collaborationPillars.map((item, idx) => {
                const isActive = idx === activeCollabIndex;
                return (
                  <div
                    key={item.index}
                    className={`border ${item.borderClass} overflow-hidden transition-shadow ${
                      isActive ? 'shadow-sm' : ''
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={isActive}
                      onClick={() => setActiveCollabIndex(idx)}
                      className={`w-full relative ${item.headerBgClass} px-5 py-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FDE047]`}
                    >
                      <div
                        className="absolute top-0 right-0 w-44 h-full pointer-events-none opacity-15"
                        aria-hidden="true"
                      >
                        <SymmetricalPattern
                          variant={item.patternVariant}
                          color={item.patternColor}
                        />
                      </div>

                      <div className="relative z-10 min-w-0">
                        <h3
                          className={`font-sans text-lg sm:text-xl font-extrabold tracking-tight leading-snug ${item.titleClass}`}
                        >
                          <span className="mr-2 tabular-nums opacity-85">{item.index}.</span>
                          {item.title}
                        </h3>
                        <p className={`text-xs font-bold mt-0.5 truncate ${item.subtitleClass}`}>
                          {item.subtitle}
                        </p>
                      </div>

                      <span
                        className={`relative z-10 w-8 h-8 rounded-full ${item.chevronBgClass} flex items-center justify-center shrink-0`}
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isActive ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </button>

                    {isActive && (
                      <div
                        className={`${item.bodyBgClass} px-5 py-4.5 border-t ${item.bodyBorderClass}`}
                      >
                        <p className="text-sm sm:text-[15px] text-stone-700 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right Column (6 cols): Clean Sharp-Edged Rectangular Photo Boxes */}
            {activeCollab && (
              <div className="lg:col-span-6 space-y-2">
                <button
                  type="button"
                  onClick={() =>
                    openPhotoLightbox(
                      activeCollab.photo,
                      activeCollab.photoAlt,
                      activeCollab.photoCaption,
                      activeCollab.photoLocation
                    )
                  }
                  aria-label={`View ${activeCollab.title} photo`}
                  className="relative block w-full aspect-[16/10] rounded-none overflow-hidden bg-stone-200 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#165B68]"
                >
                  {collaborationPillars.map((item, idx) => {
                    const isCurrent = idx === activeCollabIndex;
                    return (
                      <img
                        key={`collab-photo-${item.index}`}
                        src={item.photo}
                        alt={item.photoAlt}
                        referrerPolicy="no-referrer"
                        className={`absolute inset-0 w-full h-full object-cover ${getHeroFocalImageClasses(item.focal_position)} transition-opacity duration-300 ease-out motion-reduce:transition-none ${
                          isCurrent
                            ? 'opacity-100 group-hover:scale-[1.03] transition-transform'
                            : 'opacity-0 pointer-events-none'
                        }`}
                        loading="lazy"
                        decoding="async"
                      />
                    );
                  })}
                </button>

                {/* 3 Sharp-Edged Rectangular Photo Tiles */}
                <div className="grid grid-cols-3 gap-2">
                  {collaborationPillars.map((item, idx) => {
                    const isSelected = idx === activeCollabIndex;
                    return (
                      <button
                        key={`collab-thumb-${item.index}`}
                        type="button"
                        onClick={() => setActiveCollabIndex(idx)}
                        aria-label={`Select ${item.title}`}
                        className={`relative block w-full aspect-[4/3] rounded-none overflow-hidden bg-stone-200 cursor-pointer transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#165B68] ${
                          isSelected
                            ? 'ring-2 ring-inset ring-[#F8B416]'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={item.photo}
                          alt={item.photoAlt}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${getHeroFocalImageClasses(item.focal_position)}`}
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4. ENGAGE YOUR FAITH COMMUNITY — WIJNA RECTANGULAR 3-CARD HORIZON     */}
      {/* ===================================================================== */}
      <section
        id="fbp-community-actions"
        aria-label="Engage Your Faith Community"
        className="relative bg-white pt-14 sm:pt-18 lg:pt-20 pb-0 overflow-hidden border-t border-stone-200"
      >
        {/* Subtle Top-Right WIJNA Batik Ornament on Upper White Canvas */}
        <div
          className="absolute -top-6 right-0 w-[30%] max-w-[400px] h-[340px] pointer-events-none opacity-[0.07]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={3} color="#165B68" />
        </div>

        {/* Editorial Heading on Clean White Upper Canvas */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 pb-10 lg:pb-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#1E8A9E]">
                {isId ? 'Bekerja Bersama WIJNA' : 'Work Together with WIJNA'}
              </p>
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.06] tracking-tight text-[#1A242B] [text-wrap:balance]">
                {isId ? 'Gerakkan ' : 'Mobilize Your '}
                <span className="font-serif italic font-normal text-[#165B68]">
                  {isId ? 'Komunitas Beriman Anda Bersama.' : 'Faith Community Together.'}
                </span>
              </h2>
            </div>

            <p className="text-sm text-stone-600 max-w-md leading-relaxed">
              {isId
                ? 'Cara-cara sederhana dan bermakna bagi komunitas beriman serta mitra lokal untuk terlibat dalam perdamaian, refleksi, dan aksi kolektif.'
                : 'Simple, meaningful ways for faith communities and local partners to engage in peace, reflection, and collective action.'}
            </p>
          </div>
        </div>

        {/* Split White / Soft Mist-Teal Horizon Backdrop with WIJNA Batik Ornaments */}
        <div className="relative pb-16 sm:pb-20 lg:pb-24">
          <div
            className="absolute inset-x-0 top-[140px] sm:top-[170px] lg:top-[185px] bottom-0 bg-[#EAF6F9] overflow-hidden pointer-events-none"
            aria-hidden="true"
          >
            {/* Left Batik Ornament */}
            <div className="absolute bottom-0 left-0 w-[32%] max-w-[420px] h-[85%] opacity-[0.11]">
              <SymmetricalPattern variant={1} color="#165B68" />
            </div>
            {/* Right Batik Ornament */}
            <div className="absolute top-0 right-0 w-[30%] max-w-[400px] h-[85%] opacity-[0.11]">
              <SymmetricalPattern variant={4} color="#177E8E" />
            </div>
            {/* Warm Gold Center-Bottom Batik Accent */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[38%] max-w-[480px] h-[55%] opacity-[0.09]">
              <SymmetricalPattern variant={2} color="#E09B0A" />
            </div>
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
              {communityActions.map((action) => (
                <article
                  key={action.id}
                  className="group flex flex-col bg-white rounded-none shadow-[0_14px_34px_-16px_rgba(22,91,104,0.2)] border border-stone-200 overflow-hidden transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none"
                >
                  {/* Signature WIJNA Solid Color Top Bar */}
                  <div className={`h-1.5 w-full ${action.topAccentClass}`} aria-hidden="true" />

                  {/* Top Full-Bleed Sharp Rectangular Photograph */}
                  <button
                    type="button"
                    onClick={() =>
                      openPhotoLightbox(
                        action.photo,
                        action.photoAlt,
                        action.photoCaption,
                        action.photoLocation
                      )
                    }
                    aria-label={`View photo for ${action.title}`}
                    className="relative block w-full aspect-[16/10] bg-stone-200 overflow-hidden rounded-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#165B68]"
                  >
                    {!failedImages[action.photo] ? (
                      <img
                        src={action.photo}
                        alt={action.photoAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [action.photo]: true }))
                        }
                        className={`w-full h-full object-cover ${getHeroFocalImageClasses(action.focal_position)} group-hover:scale-[1.04] transition-transform duration-500 motion-reduce:transition-none`}
                       loading="lazy" decoding="async" />
                    ) : (
                      <div className="w-full h-full bg-[#165B68] flex items-center justify-center">
                        <Globe2 className="w-8 h-8 text-[#FDE047]" />
                      </div>
                    )}
                  </button>

                  {/* Centered Card Copy & Sharp Rectangular WIJNA CTA Bar */}
                  <div className="flex-1 flex flex-col items-center text-center px-6 sm:px-7 pt-7 pb-7">
                    <h3
                      className={`font-sans text-xl sm:text-[22px] font-extrabold leading-snug tracking-tight mb-3.5 [text-wrap:balance] ${action.titleColorClass}`}
                    >
                      {action.title}
                    </h3>

                    <p className="text-sm sm:text-[15px] text-stone-700 leading-[1.68] mb-7 max-w-[30ch]">
                      {action.description}
                    </p>

                    <button
                      type="button"
                      onClick={() => onOpenDrawer(action.targetDrawer)}
                      className={`relative mt-auto w-full py-4 px-6 ${action.ctaBgClass} active:scale-[0.99] text-white rounded-none font-extrabold text-xs sm:text-[13px] tracking-[0.14em] uppercase leading-[1.35] transition-all duration-200 overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#165B68]`}
                    >
                      <div
                        className="absolute inset-y-0 right-0 w-28 pointer-events-none opacity-15"
                        aria-hidden="true"
                      >
                        <SymmetricalPattern variant={action.patternVariant} color="#FFFFFF" />
                      </div>
                      <span className="relative z-10 block">{action.ctaLine1}</span>
                      <span className="relative z-10 block">{action.ctaLine2}</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. HIGHLIGHT STORIES — COMPACT 3-STORY HIGHLIGHT PREVIEW              */}
      {/* ===================================================================== */}
      <section
        id="fbp-highlight-stories"
        aria-label="Highlight Stories from Faith-Based Partnerships"
        className="bg-white py-14 sm:py-18 border-t border-stone-200"
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#1E8A9E]">
                {isId ? 'Suara dari Kemitraan · Sorotan' : 'Voices From Partnerships · Highlights'}
              </p>
              <h2 className="font-sans text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-tight text-[#1A242B] [text-wrap:balance]">
                {isId ? 'Berbeda Tradisi. ' : 'Different Traditions. '}
                <span className="font-serif italic font-normal text-[#165B68]">
                  {isId ? 'Komitmen yang Sama.' : 'Shared Commitment.'}
                </span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onOpenDrawer('stories')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#165B68] hover:bg-[#104853] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <span>{t('common.exploreAllStories')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Compact 3-Story Highlight Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {highlightStories.map((story) => (
              <article
                key={story.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedHighlightStory(story)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedHighlightStory(story);
                  }
                }}
                className="group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#165B68] rounded-xl flex flex-col justify-between bg-[#F9F8F4] p-3.5 border border-stone-200/80 hover:border-[#165B68] transition-colors shadow-xs"
              >
                <div>
                  <div className="aspect-[16/10] rounded-lg overflow-hidden bg-stone-200">
                    {!failedImages[story.photo] ? (
                      <img
                        src={story.photo}
                        alt={story.photoAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [story.photo]: true }))
                        }
                        className={`w-full h-full object-cover ${getHeroFocalImageClasses(story.focal_position)} group-hover:scale-[1.04] transition-transform duration-300 motion-reduce:transition-none`}
                       loading="lazy" decoding="async" />
                    ) : (
                      <div className="w-full h-full bg-[#165B68] flex items-center justify-center">
                        <Globe2 className="w-8 h-8 text-[#FDE047]" />
                      </div>
                    )}
                  </div>

                  <div className="pt-3.5 px-1 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#1E8A9E]">
                      {story.category} · {story.location}
                    </p>
                    <h3 className="font-sans text-lg font-extrabold text-[#1A242B] group-hover:text-[#165B68] transition-colors leading-snug line-clamp-2">
                      {story.title}
                    </h3>
                    <p className="font-serif italic text-[13.5px] text-stone-600 leading-relaxed line-clamp-2">
                      &ldquo;{story.quote.text}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="pt-3 mt-3 px-1 border-t border-stone-200/80 flex items-center justify-between text-xs font-bold text-[#165B68]">
                  <span>{t('common.readStory')}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 6. CLOSING INVITATION BAND — DEEP TEAL WITH BATIK PATTERN             */}
      {/* ===================================================================== */}
      <section className="relative bg-[#165B68] text-white py-14 sm:py-18 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.1]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={4} color="#FFFFFF" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-10 text-center space-y-5">
          <p className="text-xs font-extrabold tracking-[0.2em] uppercase text-[#FDE047]">
            {isId ? 'Kemitraan Lokal Berkelanjutan' : 'Sustained Local Partnerships'}
          </p>

          <h2 className="font-sans text-3xl sm:text-4xl lg:text-[46px] font-extrabold leading-[1.08] tracking-tight text-white [text-wrap:balance]">
            {isId ? 'Siap Memulai Percakapan Kemitraan?' : 'Ready to Start a Partnership Conversation?'}
          </h2>

          <p className="font-serif italic text-base sm:text-xl text-white/90 max-w-2xl mx-auto leading-relaxed">
            {isId
              ? 'Baik organisasi berbasis iman Anda sedang menjajaki safeguarding dan penguatan kapasitas, bina damai lintas iman, maupun aksi komunitas yang dipimpin warga lokal, kami dengan senang hati berjalan berdampingan dengan Anda.'
              : 'Whether your faith-based organization is exploring safeguarding and capacity building, interfaith peacebuilding, or locally led community action, we welcome walking alongside you.'}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => onOpenDrawer('partner')}
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] font-extrabold text-sm sm:text-base transition-colors cursor-pointer shadow-lg whitespace-nowrap shrink-0"
            >
              <span>{isId ? 'Bermitra dengan Kami' : 'Partner with Us'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onOpenDrawer('contact')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/40 hover:border-[#FDE047] bg-white/5 hover:bg-white/10 text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{isId ? 'Hubungi WIJNA' : 'Contact WIJNA'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* HIGHLIGHT STORY READER MODAL                                          */}
      {/* ===================================================================== */}
      {selectedHighlightStory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedHighlightStory.title}
          onClick={() => setSelectedHighlightStory(null)}
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-stone-200 relative shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setSelectedHighlightStory(null)}
              aria-label="Close highlight story"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative w-full aspect-[16/9] bg-stone-900 overflow-hidden">
              <img
                src={selectedHighlightStory.photo}
                alt={selectedHighlightStory.photoAlt}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover ${getHeroFocalImageClasses(selectedHighlightStory.focal_position)}`}
               loading="lazy" decoding="async" />
              <div className="absolute inset-0 bg-linear-to-t from-black/65 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#FDE047]">
                <span>{selectedHighlightStory.category}</span>
                <span>·</span>
                <span className="text-white">{selectedHighlightStory.location}</span>
                <span>·</span>
                <span className="text-white/85">{selectedHighlightStory.date}</span>
              </div>
            </div>

            <div className="p-6 sm:p-10 space-y-6">
              <h2 className="font-sans text-2xl sm:text-3xl font-extrabold leading-tight tracking-tight text-[#1A242B]">
                {selectedHighlightStory.title}
              </h2>

              <div className="space-y-4 text-sm sm:text-base text-stone-700 leading-[1.75]">
                {selectedHighlightStory.narrative.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {/* Community Pull Quote */}
              <blockquote className="p-5 sm:p-6 bg-[#F9F8F4] border border-stone-200 border-t-2 border-t-[#165B68] space-y-2">
                <p className="font-serif italic text-base sm:text-lg text-[#1A242B] leading-relaxed">
                  “{selectedHighlightStory.quote.text}”
                </p>
                <footer className="text-xs font-bold text-[#165B68]">
                  — {selectedHighlightStory.quote.author},{' '}
                  <span className="font-normal text-stone-600">
                    {selectedHighlightStory.quote.role}
                  </span>
                </footer>
              </blockquote>

              {/* Key Partnership Insights */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#177E8E]">
                  {t('fbp.modalLearningsTitle')}
                </h3>
                <ul className="space-y-2.5 list-none p-0 m-0">
                  {selectedHighlightStory.keyInsights.map((insight, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-stone-700 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#177E8E] shrink-0 mt-0.5" />
                      <span>{insight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedHighlightStory(null);
                    onOpenDrawer('partner');
                  }}
                  className="px-6 py-2.5 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {t('fbp.modalPartnerCta')} →
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedHighlightStory(null);
                    onOpenDrawer('stories');
                  }}
                  className="text-xs font-extrabold uppercase tracking-wider text-[#165B68] hover:text-[#177E8E] transition-colors cursor-pointer"
                >
                  {isId ? 'Jelajahi Kisah Perubahan →' : 'Explore Stories of Change →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* FULLSCREEN EDITORIAL PHOTO LIGHTBOX                                   */}
      {/* ===================================================================== */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.caption}
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-[#104853] rounded-2xl overflow-hidden shadow-2xl border border-white/15"
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close photo viewer"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="max-h-[72vh] overflow-hidden bg-black flex items-center justify-center">
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.alt}
                referrerPolicy="no-referrer"
                className="max-h-[72vh] w-auto object-contain"
               loading="lazy" decoding="async" />
            </div>

            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-white">
              <p className="font-serif italic text-sm sm:text-base text-white/95">
                {lightboxPhoto.caption}
              </p>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FDE047] shrink-0">
                {lightboxPhoto.location}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
