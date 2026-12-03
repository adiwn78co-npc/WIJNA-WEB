import React, { useState, useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SymmetricalPattern } from './SymmetricalPattern';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { ActiveDrawer } from '../types';
import { ThematicAreaRecord } from '../types/cms';
import { getHeroFocalImageClasses } from '../utils/heroFocal';
import {
  getLockedThematicAreaTheme,
  getOfficialSdgByNumber,
  getSdgGridColsClass,
} from '../utils/sdgCatalog';

interface CorePillarsStripProps {
  onSelectPillar?: () => void;
  onOpenDrawer?: (drawer: ActiveDrawer) => void;
  onOpenStoryPage?: (slug: string) => void;
  onOpenStoriesDirectory?: () => void;
  onBackToHome?: () => void;
}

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

function getThematicGridColsClass(count: number): string {
  if (count === 1) return 'grid-cols-1 md:grid-cols-1';
  if (count === 2) return 'grid-cols-1 grid-rows-2 md:grid-rows-1 md:grid-cols-2';
  return 'grid-cols-1 grid-rows-3 md:grid-rows-1 md:grid-cols-3';
}

export const CorePillarsStrip: React.FC<CorePillarsStripProps> = ({
  onSelectPillar,
  onOpenDrawer,
  onOpenStoryPage,
  onOpenStoriesDirectory,
  onBackToHome,
}) => {
  const { impactThematic } = useLocalizedCms();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const sectionConfig = impactThematic?.section;
  const activeAreas = useMemo(
    () =>
      (impactThematic?.thematic_areas || [])
        .filter((area) => area.is_active)
        .sort((a, b) => a.display_order - b.display_order),
    [impactThematic?.thematic_areas]
  );

  const activeSdgs = useMemo(
    () =>
      (impactThematic?.sdgs || [])
        .filter((s) => s.is_active)
        .sort((a, b) => a.display_order - b.display_order),
    [impactThematic?.sdgs]
  );

  // Cleanly hide section on public homepage if Admin marks section inactive
  if (sectionConfig && !sectionConfig.is_active) {
    return null;
  }

  const sectionHeadline =
    sectionConfig?.section_title || 'Working with Communities for Sustainable Change';
  const sectionSubtitle = (sectionConfig?.section_subtitle || '').trim();

  const handleInternalNavigate = (pageId: string | null) => {
    if (!pageId) {
      if (onSelectPillar) onSelectPillar();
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
      else window.location.hash = `#/our-stories/${slug}`;
      return;
    }

    switch (pageId) {
      case 'about':
      case 'our-work':
        if (onOpenDrawer) onOpenDrawer('about');
        else if (onSelectPillar) onSelectPillar();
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
        window.location.hash = `#/${pageId}`;
        break;
    }
  };

  const renderCardInner = (area: ThematicAreaRecord, slotIdx: number, isInteractive: boolean) => {
    const lockedTheme = getLockedThematicAreaTheme(slotIdx);
    const focalClasses = getHeroFocalImageClasses(area.focal_position);
    const displayNum = area.area_number || String(slotIdx + 1).padStart(2, '0');
    const imgBroken = Boolean(failedImages[area.id]);

    return (
      <>
        {/* Subtle Documentary Background Image with Focal Point */}
        {!imgBroken && area.image_url && (
          <img
            src={area.image_url}
            alt={area.image_alt || area.title}
            onError={() => setFailedImages((prev) => ({ ...prev, [area.id]: true }))}
            className={`absolute inset-0 w-full h-full ${focalClasses} grayscale contrast-110 transition-transform duration-700 ${
              isInteractive ? 'group-hover:scale-105' : ''
            } select-none pointer-events-none`}
            loading="lazy"
            referrerPolicy="no-referrer"
           decoding="async" />
        )}

        {/* Rich Tinted Color Overlay (Locked WIJNA Palette) */}
        <div
          className={`absolute inset-0 transition-colors duration-300 ${lockedTheme.overlayClass}`}
        />

        {/* Distinct Symmetrical Kawung/Floral Motif inside each Pillar Card */}
        <div
          className="absolute bottom-0 right-0 w-[68%] h-[68%] pointer-events-none opacity-15"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={lockedTheme.patternVariant} color="#FFFFFF" />
        </div>

        {/* Top-Aligned Foreground Content */}
        <div className="relative z-10 flex flex-col h-full justify-between">
          <div>
            {/* Perfectly Aligned Top Meta Row */}
            <div className="flex items-center justify-between gap-2.5 mb-2.5 pb-2 md:mb-4 md:pb-3 border-b border-white/15">
              <div className="flex items-center gap-2.5">
                <span className="font-sans text-xs font-extrabold tracking-widest text-white/90 px-2 py-0.5 rounded bg-black/20 tabular-nums">
                  {displayNum}
                </span>
                <span className="text-[10px] font-bold tracking-[0.15em] md:tracking-[0.16em] uppercase text-white/75">
                  {area.label}
                </span>
              </div>
              {isInteractive && (
                <ArrowUpRight className="w-4 h-4 text-white/60 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 shrink-0" />
              )}
            </div>

            {/* Title with consistent top alignment */}
            <h3 className="font-sans text-[15.5px] sm:text-[17px] md:text-[18px] lg:text-[19px] font-bold text-white leading-[1.26] md:leading-[1.3] tracking-tight mb-1.5 md:mb-3">
              {area.title}
            </h3>
          </div>

          {/* Description cleanly anchored at the bottom */}
          <p className="font-sans text-xs sm:text-[13px] md:text-[13.5px] text-white/90 font-normal leading-[1.48] md:leading-[1.6] pt-1">
            {area.description}
          </p>
        </div>
      </>
    );
  };

  return (
    <section
      id="core-pillars-strip"
      aria-label="Core Programmatic Pillars"
      className="relative z-30 w-full min-h-[100svh] md:min-h-0 flex flex-col bg-white text-[#221F1F] pt-6 sm:pt-10 lg:pt-14 pb-0 overflow-hidden"
    >
      {/* Symmetrical Pattern Variant 1 — Top Right */}
      <div
        className="absolute top-0 right-0 w-[55%] sm:w-[42%] h-[55%] pointer-events-none opacity-15"
        aria-hidden="true"
      >
        <SymmetricalPattern variant={1} color="#177E8E" />
      </div>

      {/* Symmetrical Pattern Variant 4 — Top Left */}
      <div
        className="absolute top-0 left-0 w-[45%] sm:w-[35%] h-[45%] pointer-events-none opacity-14"
        aria-hidden="true"
      >
        <SymmetricalPattern variant={4} color="#8C7A5B" />
      </div>

      <div className="relative z-10 w-full flex-1 flex flex-col">
        {/* Oversized Centered Headline & Optional Subtitle */}
        <div className="max-w-[980px] mx-auto text-center px-5 sm:px-8 mb-4 sm:mb-6 shrink-0">
          <h2 className="font-sans text-[26px] sm:text-4xl md:text-6xl lg:text-[64px] xl:text-[72px] font-bold leading-[1.1] md:leading-[1.06] tracking-[-0.025em] text-[#1A242B] text-balance">
            {sectionHeadline}
          </h2>
          {sectionSubtitle && (
            <p className="mt-3 max-w-2xl mx-auto font-sans text-sm sm:text-base text-[#4A5560] leading-relaxed">
              {sectionSubtitle}
            </p>
          )}
        </div>

        {/* Full-Width Thematic Areas Strip */}
        {activeAreas.length > 0 && (
          <div
            className={`w-full flex-1 grid ${getThematicGridColsClass(
              activeAreas.length
            )} gap-0 divide-y md:divide-y-0 md:divide-x divide-white/15`}
          >
            {activeAreas.map((area, idx) => {
              const baseCardClasses =
                'group relative overflow-hidden px-6 sm:px-8 md:px-9 lg:px-10 py-5 sm:py-7 md:py-9 lg:py-10 flex flex-col justify-between min-h-0 md:min-h-[240px] text-left';

              if (area.destination_type === 'custom_url' && area.custom_url?.trim()) {
                const href = normalizeCustomHref(area.custom_url);
                return (
                  <a
                    key={area.id}
                    href={href}
                    target={area.open_in_new_tab ? '_blank' : '_self'}
                    rel={area.open_in_new_tab ? 'noopener noreferrer' : undefined}
                    className={`${baseCardClasses} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white`}
                  >
                    {renderCardInner(area, idx, true)}
                  </a>
                );
              }

              if (area.destination_type === 'internal_page' && area.page_id) {
                return (
                  <div
                    key={area.id}
                    onClick={() => handleInternalNavigate(area.page_id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleInternalNavigate(area.page_id);
                      }
                    }}
                    className={`${baseCardClasses} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white`}
                  >
                    {renderCardInner(area, idx, true)}
                  </div>
                );
              }

              // destination_type === 'none' — cleanly non-clickable card
              return (
                <div key={area.id} className={baseCardClasses}>
                  {renderCardInner(area, idx, false)}
                </div>
              );
            })}
          </div>
        )}

        {/* ================================================================= */}
        {/* OFFICIAL UN SDG BOXES — RAPAT SATU SAMA LAIN DI BAWAH PILAR UTAMA */}
        {/* ================================================================= */}
        {activeSdgs.length > 0 && (
          <div
            className={`relative z-10 w-full grid ${getSdgGridColsClass(
              activeSdgs.length
            )} gap-0 divide-x divide-white/15 shrink-0`}
          >
            {activeSdgs.map((sdgItem) => {
              const def = getOfficialSdgByNumber(sdgItem.sdg_number);
              return (
                <div
                  key={sdgItem.id}
                  className={`${def.bgClass} h-[96px] sm:h-[135px] md:h-[155px] lg:h-[175px] p-2 sm:p-3.5 md:p-4 lg:p-5 flex flex-col justify-between text-white select-none overflow-hidden`}
                >
                  <div className="flex items-start gap-1 sm:gap-1.5">
                    <span className="font-sans text-base sm:text-2xl md:text-3xl lg:text-[36px] font-black leading-none tracking-tighter shrink-0 tabular-nums">
                      {def.number}
                    </span>
                    <span className={def.labelSizeClass}>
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
    </section>
  );
};
