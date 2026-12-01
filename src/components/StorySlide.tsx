import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowLeft, ArrowRight, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { ActiveDrawer } from '../types';
import { HeroSectionRecord, HeroCtaButtonRecord } from '../types/cms';
import { SymmetricalPattern } from './SymmetricalPattern';
import { getHeroFocalImageClasses, getLockedSlideTheme } from '../utils/heroFocal';

interface StorySlideProps {
  hero: HeroSectionRecord;
  slideIndex: number;
  isActive: boolean;
  shouldLoadImage?: boolean;
  onOpenDrawer?: (drawer: ActiveDrawer) => void;
  onOpenStoryPage?: (slug: string) => void;
  onOpenStoriesDirectory?: () => void;
  onBackToHome?: () => void;
  onPrevSlide?: () => void;
  onNextSlide?: () => void;
}

function normalizeCustomHref(rawUrl: string | null): string {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '#/';
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/')
  ) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export const StorySlide: React.FC<StorySlideProps> = ({
  hero,
  slideIndex,
  isActive,
  shouldLoadImage = true,
  onOpenDrawer,
  onOpenStoryPage,
  onOpenStoriesDirectory,
  onBackToHome,
  onPrevSlide,
  onNextSlide,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [hasRequestedImg, setHasRequestedImg] = useState(shouldLoadImage || slideIndex === 0);

  if (shouldLoadImage && !hasRequestedImg) {
    setHasRequestedImg(true);
  }
  const canRenderImg = hasRequestedImg || shouldLoadImage || isActive || slideIndex === 0;
  const isFirstSlide = slideIndex === 0;

  const slideNum = String(slideIndex + 1).padStart(2, '0');
  const theme = getLockedSlideTheme(slideIndex);
  const focalClasses = getHeroFocalImageClasses(hero.image_focal_position);

  const activeCtas: HeroCtaButtonRecord[] = (hero.cta_buttons || [])
    .filter((btn) => btn.is_active && btn.button_text && btn.button_text.trim().length > 0)
    .sort((a, b) => a.display_order - b.display_order);

  const handleInternalNavigate = (pageId: string | null) => {
    if (!pageId || pageId === 'home') {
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
      else window.location.hash = `#/our-stories/${slug}`;
      return;
    }

    switch (pageId) {
      case 'about':
      case 'our-work':
        if (onOpenDrawer) onOpenDrawer('about');
        else window.location.hash = '#/about';
        break;
      case 'our-team':
        window.location.hash = '#/our-team';
        break;
      case 'volunteers':
        if (onOpenDrawer) onOpenDrawer('volunteers');
        else window.location.hash = '#/volunteers';
        break;
      case 'impact':
        if (onOpenDrawer) onOpenDrawer('impact');
        else window.location.hash = '#/impact';
        break;
      case 'stories':
        if (onOpenStoriesDirectory) onOpenStoriesDirectory();
        else if (onOpenDrawer) onOpenDrawer('stories');
        else window.location.hash = '#/our-stories';
        break;
      case 'global-service-learning':
        if (onOpenDrawer) onOpenDrawer('exchange');
        else window.location.hash = '#/global-service-learning';
        break;
      case 'faith-based-partner':
        if (onOpenDrawer) onOpenDrawer('faith-partner');
        else window.location.hash = '#/faith-based-partner';
        break;
      case 'contact':
        if (onOpenDrawer) onOpenDrawer('contact');
        else window.location.hash = '#/contact';
        break;
      case 'give-peace-a-chance':
        if (onOpenDrawer) onOpenDrawer('partner');
        else window.location.hash = '#/give-peace-a-chance';
        break;
      default:
        window.location.hash = `#/${pageId.replace(/^\/+/, '')}`;
        break;
    }
  };

  const renderCtaButton = (btn: HeroCtaButtonRecord, idx: number, isMobile: boolean) => {
    const isPrimary = idx === 0;
    const cleanLabel = btn.button_text.replace(/\s*→$/, '').trim();

    const primaryClasses = isMobile
      ? `px-5 py-2.5 rounded-full bg-white hover:bg-[#FDE047] ${theme.btnText} hover:text-[#221F1F] font-bold text-xs tracking-tight transition-colors duration-150 cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm`
      : `px-7 py-3.5 rounded-full bg-white hover:bg-[#FDE047] ${theme.btnText} hover:text-[#221F1F] font-bold text-sm tracking-tight transition-colors duration-150 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0 shadow-sm`;

    const secondaryClasses = isMobile
      ? 'px-5 py-2.5 rounded-full border border-white/40 hover:border-white bg-white/5 hover:bg-white/15 text-white font-semibold text-xs tracking-tight transition-colors duration-150 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0'
      : 'px-6 py-3.5 rounded-full border border-white/40 hover:border-white bg-white/5 hover:bg-white/15 text-white font-semibold text-sm tracking-tight transition-colors duration-150 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0';

    const className = isPrimary ? primaryClasses : secondaryClasses;

    if (btn.destination_type === 'custom_url') {
      const href = normalizeCustomHref(btn.custom_url);
      return (
        <a
          key={btn.id}
          href={href}
          target={btn.open_in_new_tab ? '_blank' : '_self'}
          rel={btn.open_in_new_tab ? 'noopener noreferrer' : undefined}
          className={className}
        >
          <span>{cleanLabel}</span>
          {btn.open_in_new_tab ? (
            <ExternalLink className={isMobile ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
          ) : !isPrimary ? (
            <ArrowDown className={isMobile ? 'w-3.5 h-3.5 -rotate-90' : 'w-4 h-4 -rotate-90'} />
          ) : null}
        </a>
      );
    }

    return (
      <button
        key={btn.id}
        type="button"
        id={!isMobile && idx === 1 ? `cta-slide-${slideNum}` : undefined}
        onClick={() => handleInternalNavigate(btn.page_id)}
        className={className}
      >
        <span>{cleanLabel}</span>
        {!isPrimary && (
          <ArrowDown className={isMobile ? 'w-3.5 h-3.5 -rotate-90' : 'w-4 h-4 -rotate-90'} />
        )}
      </button>
    );
  };

  return (
    <div
      id={`story-slide-${slideNum}`}
      className={`absolute inset-0 w-full h-full overflow-hidden transition-opacity duration-700 ${theme.panelBg} ${
        isActive ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
      }`}
      aria-hidden={!isActive}
    >
      {/* =================================================================== */}
      {/* MOBILE / TABLET VIEW (< lg): All text strictly in top vector panel  */}
      {/* =================================================================== */}
      <div className="flex flex-col w-full h-full lg:hidden">
        {/* Top Solid Vector Panel containing 100% of text & buttons */}
        <div className={`relative w-full ${theme.panelBg} px-6 sm:px-10 pt-20 pb-6 shrink-0 overflow-hidden`}>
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
              {hero.title}
            </h1>

            <p className="text-white/95 text-xs sm:text-sm font-normal leading-[1.5] mb-5 max-w-xl">
              {hero.description}
            </p>

            {activeCtas.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5">
                {activeCtas.map((btn, idx) => renderCtaButton(btn, idx, true))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Photo Panel — Pure Documentary Photo with Focal Point & Yellow Arrows */}
        <div className="relative w-full flex-1 min-h-0 overflow-hidden bg-stone-900">
          {!imgFailed && hero.image_url ? (
            canRenderImg ? (
              <img
                src={hero.image_url}
                alt={hero.image_alt || hero.title}
                onError={() => setImgFailed(true)}
                className={`w-full h-full select-none ${focalClasses}`}
                loading={isFirstSlide ? 'eager' : 'lazy'}
                decoding={isFirstSlide ? 'sync' : 'async'}
                fetchPriority={isFirstSlide ? 'high' : 'low'}
                referrerPolicy="no-referrer"
              />
            ) : null
          ) : (
            <div className={`w-full h-full flex flex-col items-center justify-center ${theme.panelBg} text-white/70 p-6`}>
              <ImageIcon className="w-10 h-10 mb-2 opacity-60" />
              <span className="text-xs font-medium text-center max-w-xs">{hero.image_alt || hero.title}</span>
            </div>
          )}

          {/* Top-Left Yellow Arrow Button on Photo */}
          {onPrevSlide && (
            <button
              type="button"
              onClick={onPrevSlide}
              aria-label="Previous slide"
              className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-[#F8B416] hover:bg-[#E5A209] active:scale-95 text-[#221F1F] flex items-center justify-center shadow-md transition-all duration-150 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          {/* Top-Right Yellow Arrow Button on Photo */}
          {onNextSlide && (
            <button
              type="button"
              onClick={onNextSlide}
              aria-label="Next slide"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#F8B416] hover:bg-[#E5A209] active:scale-95 text-[#221F1F] flex items-center justify-center shadow-md transition-all duration-150 cursor-pointer"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* =================================================================== */}
      {/* DESKTOP VIEW (lg+): Left 37% Solid Panel + Right 63% Full-Bleed     */}
      {/* =================================================================== */}
      <div className="hidden lg:block w-full h-full relative">
        <div className="absolute inset-0 flex flex-row">
          {/* Left Solid Color Block with intricate symmetrical Kawung & floral rosette motifs per slide */}
          <div className={`w-[37%] h-full ${theme.panelBg} relative shrink-0 overflow-hidden`}>
            <div
              className="absolute bottom-0 right-0 w-[82%] h-[38%] pointer-events-none opacity-15"
              aria-hidden="true"
            >
              <SymmetricalPattern variant={theme.patternVariant} color="#FFFFFF" />
            </div>
          </div>

          {/* Right Full-Bleed Photo Block with Admin Focal Point */}
          <div className="w-[63%] h-full relative overflow-hidden bg-stone-900">
            {!imgFailed && hero.image_url ? (
              canRenderImg ? (
                <motion.img
                  key={hero.image_url}
                  src={hero.image_url}
                  alt={hero.image_alt || hero.title}
                  onError={() => setImgFailed(true)}
                  initial={{ scale: 1.04 }}
                  animate={isActive ? { scale: 1.0 } : { scale: 1.04 }}
                  transition={{ duration: 6.5, ease: [0.25, 0.1, 0.25, 1.0] }}
                  className={`w-full h-full select-none ${focalClasses}`}
                  loading={isFirstSlide ? 'eager' : 'lazy'}
                  decoding={isFirstSlide ? 'sync' : 'async'}
                  fetchPriority={isFirstSlide ? 'high' : 'low'}
                  referrerPolicy="no-referrer"
                />
              ) : null
            ) : (
              <div className={`w-full h-full flex flex-col items-center justify-center ${theme.panelBg} text-white/70 p-8`}>
                <ImageIcon className="w-12 h-12 mb-3 opacity-60" />
                <span className="text-sm font-medium text-center max-w-sm">{hero.image_alt || hero.title}</span>
              </div>
            )}

            {/* Subtle left-edge vignette on photo so overlapping yellow headline pops cleanly */}
            <div className="absolute inset-0 pointer-events-none bg-linear-to-r from-black/35 via-black/15 to-transparent" />
          </div>
        </div>

        {/* Foreground Content Layer: Oversized Headline Overlapping the Seam + Left Column Paragraph & Dual Pills */}
        <div className="relative z-20 w-full h-full max-w-[1400px] mx-auto px-14 pt-24 pb-10 flex flex-col justify-center">
          {/* 1. OVERSIZED BOLD HEADLINE */}
          <div className="w-full max-w-[840px] xl:max-w-[920px] pr-8 mb-8 pointer-events-none">
            <motion.h1
              id={`headline-${slideNum}`}
              initial={{ opacity: 0, y: 16 }}
              animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className={`font-sans text-[64px] xl:text-[72px] font-bold leading-[1.06] tracking-[-0.025em] ${theme.headlineColor} hero-headline-shadow text-balance`}
            >
              {hero.title}
            </motion.h1>
          </div>

          {/* 2. SUPPORTING BODY COPY */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-[33%] mb-9 pr-6"
          >
            <p className="text-white/95 text-[17px] font-normal leading-[1.55]">
              {hero.description}
            </p>
          </motion.div>

          {/* 3. LOCKED PILL CTA BUTTONS */}
          {activeCtas.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={isActive ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 0.45, delay: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3.5"
            >
              {activeCtas.map((btn, idx) => renderCtaButton(btn, idx, false))}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
