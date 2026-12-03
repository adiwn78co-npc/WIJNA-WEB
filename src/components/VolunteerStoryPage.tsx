import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Globe2 } from 'lucide-react';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { ActiveDrawer } from '../types';
import { VolunteerRecord, VolunteerStatRecord } from '../types/cms';
import { SymmetricalPattern } from './SymmetricalPattern';
import { EditorialLink } from './EditorialLink';
import { getHeroFocalImageClasses } from '../utils/heroFocal';
import { renderHighlightedText } from '../utils/storyTextFormat';

interface VolunteerStoryPageProps {
  volunteerSlugOrId?: string;
  previewVolunteer?: VolunteerRecord;
  previewStats?: VolunteerStatRecord[];
  isPreview?: boolean;
  previewViewport?: 'desktop' | 'mobile';
  onBackToVolunteers?: () => void;
  onSelectVolunteerStory?: (slugOrId: string) => void;
  onOpenExchangeProgram?: () => void;
  onOpenStoriesDirectory?: () => void;
  onOpenDrawer?: (drawer: ActiveDrawer) => void;
}

export const VolunteerStoryPage: React.FC<VolunteerStoryPageProps> = ({
  volunteerSlugOrId = '',
  previewVolunteer,
  previewStats,
  isPreview = false,
  previewViewport = 'desktop',
  onBackToVolunteers,
  onSelectVolunteerStory,
  onOpenExchangeProgram,
  onOpenStoriesDirectory,
  onOpenDrawer,
}) => {
  const { volunteersBundle, t, language } = useLocalizedCms();
  const [copiedToast, setCopiedToast] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [failedRelatedImages, setFailedRelatedImages] = useState<Record<string, boolean>>({});

  const isMobileSim = isPreview && previewViewport === 'mobile';

  const publishedVolunteers = useMemo(() => {
    return [...(volunteersBundle?.volunteers || [])]
      .filter((v) => v.status === 'published')
      .sort((a, b) => a.display_order - b.display_order);
  }, [volunteersBundle?.volunteers]);

  const activeStats = useMemo(() => {
    const sourceStats = previewStats || volunteersBundle?.stats || [];
    return [...sourceStats]
      .filter((s) => s.is_active)
      .sort((a, b) => a.display_order - b.display_order);
  }, [previewStats, volunteersBundle?.stats]);

  const matchedVolunteer = useMemo(() => {
    if (previewVolunteer) return previewVolunteer;
    const cleanTarget = String(volunteerSlugOrId || '').trim().toLowerCase();
    const direct = publishedVolunteers.find(
      (v) => v.slug.toLowerCase() === cleanTarget || v.id.toLowerCase() === cleanTarget
    );
    if (direct) return direct;

    // Legacy slug fallback mapping
    if (cleanTarget.includes('clara') || cleanTarget.includes('laura')) {
      return publishedVolunteers[0];
    }
    if (cleanTarget.includes('marcus') || cleanTarget.includes('maya')) {
      return publishedVolunteers[1] || publishedVolunteers[0];
    }
    return publishedVolunteers[0];
  }, [previewVolunteer, publishedVolunteers, volunteerSlugOrId]);

  useEffect(() => {
    setPortraitFailed(false);
    if (!isPreview) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [volunteerSlugOrId, matchedVolunteer?.image_url, isPreview]);

  if (!matchedVolunteer) {
    return (
      <div className="min-h-[60vh] pt-28 pb-20 bg-[#F9F8F4] text-[#221F1F] px-6 text-center flex flex-col items-center justify-center">
        <Globe2 className="w-10 h-10 text-[#165B68] mb-3" />
        <h1 className="font-sans text-2xl font-extrabold mb-2">
          {t('volunteers.emptyTitle')}
        </h1>
        <p className="text-sm text-stone-600 max-w-md mb-6">
          {t('volunteers.emptyDesc')}
        </p>
        {onBackToVolunteers && (
          <button
            type="button"
            onClick={onBackToVolunteers}
            className="px-6 py-2.5 rounded-full bg-[#165B68] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            {t('common.backToVolunteers')}
          </button>
        )}
      </div>
    );
  }

  const paragraphs = String(matchedVolunteer.full_story || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const bodyParagraphs =
    paragraphs.length > 0
      ? paragraphs
      : [matchedVolunteer.story_summary || matchedVolunteer.quote];

  const wordCount = bodyParagraphs.join(' ').split(/\s+/).filter(Boolean).length;
  const readTimeMinutes = Math.max(2, Math.round(wordCount / 180));

  const storyHeadline =
    matchedVolunteer.story_title?.trim() ||
    `${matchedVolunteer.name}: Walking Together in ${matchedVolunteer.placement_location || 'Indonesia'}`;

  const firstName = matchedVolunteer.name.trim().split(/\s+/)[0] || matchedVolunteer.name;

  // Volunteer-only Prev / Next navigation (strictly isolated from Community Field Stories)
  const navPool = publishedVolunteers.length > 0 ? publishedVolunteers : [matchedVolunteer];
  const currentIdx = navPool.findIndex(
    (v) => v.id === matchedVolunteer.id || v.slug === matchedVolunteer.slug
  );
  const prevVolunteer =
    navPool.length > 1
      ? currentIdx > 0
        ? navPool[currentIdx - 1]
        : navPool[navPool.length - 1]
      : null;
  const nextVolunteer =
    navPool.length > 1
      ? currentIdx >= 0 && currentIdx < navPool.length - 1
        ? navPool[currentIdx + 1]
        : navPool[0]
      : null;

  const fellowVolunteers = navPool
    .filter((v) => v.id !== matchedVolunteer.id && v.slug !== matchedVolunteer.slug)
    .slice(0, 3);

  const handleCopyLink = () => {
    if (isPreview) return;
    const shareLink = `${window.location.origin}${window.location.pathname}#/volunteers/${matchedVolunteer.slug}`;
    navigator.clipboard.writeText(shareLink).then(() => {
      setCopiedToast(true);
      window.setTimeout(() => setCopiedToast(false), 2500);
    });
  };

  const canonicalShareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}#/volunteers/${matchedVolunteer.slug}`
      : '';
  const encodedTitle = encodeURIComponent(storyHeadline);
  const encodedUrl = encodeURIComponent(canonicalShareUrl);

  const navigateToVolunteer = (slug: string) => {
    if (isPreview) return;
    if (onSelectVolunteerStory) {
      onSelectVolunteerStory(slug);
    } else {
      window.location.hash = `#/volunteers/${slug}`;
    }
  };

  const navigateBackToArchive = () => {
    if (isPreview) return;
    if (onBackToVolunteers) {
      onBackToVolunteers();
    } else {
      window.location.hash = '#/volunteers';
    }
  };

  const navigateToExchange = () => {
    if (isPreview) return;
    if (onOpenExchangeProgram) {
      onOpenExchangeProgram();
    } else if (onOpenDrawer) {
      onOpenDrawer('exchange');
    } else {
      window.location.hash = '#/global-service-learning';
    }
  };

  return (
    <div
      id="volunteer-story-page"
      className={`min-h-screen ${
        isPreview ? 'pt-0' : 'pt-20'
      } bg-[#F9F8F4] text-[#221F1F] font-sans selection:bg-[#27A5BD] selection:text-white`}
    >
      {/* ================================================================= */}
      {/* 1. DEDICATED VOLUNTEER STORY MASTHEAD & PORTRAIT SPLIT            */}
      {/* ================================================================= */}
      <section className="relative bg-[#165B68] text-white py-10 sm:py-14 lg:py-16 overflow-hidden border-b border-stone-200">
        {/* WIJNA Symmetrical Jasmine Pattern */}
        <div
          className="absolute top-0 right-0 w-[44%] h-full pointer-events-none opacity-14"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={4} color="#FFFFFF" />
        </div>
        <div
          className="absolute bottom-0 left-0 w-[34%] h-[60%] pointer-events-none opacity-10"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#FFFFFF" />
        </div>

        <div
          className={`relative z-10 max-w-7xl mx-auto ${
            isMobileSim ? 'px-5' : 'px-6 sm:px-10 lg:px-16'
          }`}
        >
          {/* Breadcrumb Trail — Strictly Scoped to International Volunteers */}
          <nav
            aria-label="Volunteer story breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-white/75 mb-7"
          >
            <button
              type="button"
              onClick={navigateBackToArchive}
              className="inline-flex items-center gap-1.5 hover:text-[#FDE047] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('volunteers.allStoriesTitle')}</span>
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#FDE047]">{matchedVolunteer.country}</span>
            <span aria-hidden="true">·</span>
            <span>{matchedVolunteer.placement_location}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {readTimeMinutes} {t('common.minRead')}
            </span>
          </nav>

          <div
            className={`grid grid-cols-1 ${
              isMobileSim ? 'gap-8' : 'lg:grid-cols-12 gap-10 lg:gap-12'
            } items-stretch`}
          >
            {/* Left Narrative Masthead (7 cols) */}
            <div
              className={`${
                isMobileSim ? '' : 'lg:col-span-7'
              } flex flex-col justify-between space-y-6`}
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-[#FDE047]">
                  <span>
                    {language === 'id'
                      ? 'Refleksi Relawan Internasional'
                      : 'International Volunteer Reflection'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-white/90">{matchedVolunteer.country_pair}</span>
                </div>

                <h1
                  className={`font-sans ${
                    isMobileSim
                      ? 'text-2xl'
                      : 'text-3xl sm:text-4xl lg:text-[46px]'
                  } font-extrabold text-white leading-[1.08] tracking-tight text-balance`}
                >
                  {storyHeadline}
                </h1>

                {matchedVolunteer.story_summary && (
                  <p className="text-base sm:text-lg text-white/90 font-normal leading-relaxed max-w-2xl">
                    {matchedVolunteer.story_summary}
                  </p>
                )}
              </div>

              {/* Volunteer Identity & Share Bar */}
              <div className="pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-sans text-base font-extrabold text-white">
                    {matchedVolunteer.name}
                  </p>
                  <p className="text-xs text-white/80 mt-0.5">
                    {matchedVolunteer.role} · {matchedVolunteer.country} ·{' '}
                    <span className="tabular-nums">{matchedVolunteer.service_year}</span>
                  </p>
                </div>

                {!isPreview && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-white/70 font-bold uppercase tracking-wider hidden sm:inline">
                      {t('common.share')}:
                    </span>
                    <a
                      href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#F8B416] hover:text-[#221F1F] text-white transition-colors text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      WA
                    </a>
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#F8B416] hover:text-[#221F1F] text-white transition-colors text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      X
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="px-3.5 py-1.5 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] transition-colors cursor-pointer text-xs font-bold whitespace-nowrap shrink-0"
                    >
                      {copiedToast ? t('common.linkCopied') : t('common.copyLink')}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Volunteer Portrait Frame (5 cols) */}
            <div className={`${isMobileSim ? '' : 'lg:col-span-5'} flex flex-col`}>
              <div className="w-full aspect-[4/3] lg:h-full min-h-[260px] overflow-hidden bg-stone-800 border border-white/15">
                {!portraitFailed ? (
                  <img
                    src={matchedVolunteer.image_url}
                    alt={matchedVolunteer.image_alt || matchedVolunteer.name}
                    onError={() => setPortraitFailed(true)}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                      matchedVolunteer.focal_position || 'center'
                    )}`}
                   loading="lazy" decoding="async" />
                ) : (
                  <div className="w-full h-full bg-[#124A55] text-white flex flex-col items-center justify-center p-8 text-center">
                    <Globe2 className="w-10 h-10 text-[#FDE047] mb-3" />
                    <span className="font-sans text-lg font-extrabold">
                      {matchedVolunteer.name}
                    </span>
                    <span className="text-xs text-white/80 mt-1">
                      {matchedVolunteer.country_pair}
                    </span>
                  </div>
                )}
              </div>
              <p className="text-[11px] text-white/75 mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <span>
                  {matchedVolunteer.name} ({matchedVolunteer.country}) —{' '}
                  {matchedVolunteer.placement_location}
                </span>
                <span className="uppercase tracking-wider font-bold text-[#FDE047]">
                  {matchedVolunteer.country_pair}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. VOLUNTEER ACCOMPANIMENT DOSSIER RIBBON                         */}
      {/* ================================================================= */}
      <section className="bg-white border-b border-stone-200">
        <div
          className={`max-w-7xl mx-auto ${
            isMobileSim ? 'px-5 py-5' : 'px-6 sm:px-10 lg:px-16 py-6'
          }`}
        >
          <dl
            className={`grid grid-cols-1 ${
              isMobileSim ? 'gap-4' : 'sm:grid-cols-2 lg:grid-cols-4 gap-6'
            }`}
          >
            <div className="space-y-1">
              <dt className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                {t('volunteers.from')}
              </dt>
              <dd className="font-sans text-sm font-extrabold text-[#221F1F]">
                {matchedVolunteer.country}{' '}
                <span className="text-stone-500 font-normal">
                  ({matchedVolunteer.country_pair})
                </span>
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                {t('volunteers.serviceYear')}
              </dt>
              <dd className="font-sans text-sm font-extrabold text-[#165B68] tabular-nums">
                {matchedVolunteer.service_year || 'Global Service Cohort'}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                {language === 'id' ? 'Bidang Pengabdian' : 'Field of Service'}
              </dt>
              <dd className="font-sans text-sm font-extrabold text-[#221F1F]">
                {matchedVolunteer.role}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                {t('volunteers.placement')}
              </dt>
              <dd className="font-sans text-sm font-extrabold text-[#3C5D24]">
                {matchedVolunteer.placement_location}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. ASYMMETRIC FIRST-PERSON REFLECTION & SOLIDARITY MARGIN RAIL    */}
      {/* ================================================================= */}
      <article
        className={`max-w-7xl mx-auto ${
          isMobileSim ? 'px-5 py-10' : 'px-6 sm:px-10 lg:px-16 py-12 sm:py-16 lg:py-20'
        }`}
      >
        <div
          className={`grid grid-cols-1 ${
            isMobileSim ? 'gap-10' : 'lg:grid-cols-12 gap-12 lg:gap-16'
          } items-start`}
        >
          {/* Main Reflection Essay (8 cols, constrained to comfortable 68ch reading width) */}
          <div className={`${isMobileSim ? '' : 'lg:col-span-8'} max-w-2xl space-y-8`}>
            {/* Signature Volunteer Pull Quote (No border-l-4; full editorial frame) */}
            {matchedVolunteer.quote && (
              <blockquote className="p-6 sm:p-8 bg-white border border-stone-200 relative overflow-hidden">
                <div
                  className="absolute bottom-0 right-0 w-[40%] h-full pointer-events-none opacity-10"
                  aria-hidden="true"
                >
                  <SymmetricalPattern variant={4} color="#1E8A9E" />
                </div>
                <div className="relative z-10 space-y-3">
                  <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#1E8A9E]">
                    Voice of Reciprocal Solidarity
                  </div>
                  <p className="font-serif italic text-xl sm:text-2xl text-[#221F1F] leading-relaxed">
                    &ldquo;{matchedVolunteer.quote}&rdquo;
                  </p>
                  <footer className="pt-2 flex flex-wrap items-center gap-2 text-xs font-bold text-stone-600">
                    <span className="text-[#221F1F]">{matchedVolunteer.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{matchedVolunteer.country}</span>
                    <span aria-hidden="true">·</span>
                    <span>{matchedVolunteer.placement_location}</span>
                  </footer>
                </div>
              </blockquote>
            )}

            {/* Long-Form First-Person Reflection Paragraphs */}
            <div className="space-y-6 text-[#221F1F] text-base sm:text-lg leading-[1.82] font-normal">
              {bodyParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className={
                    idx === 0
                      ? 'first-letter:text-5xl first-letter:font-extrabold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#165B68]'
                      : ''
                  }
                >
                  {renderHighlightedText(para)}
                </p>
              ))}
            </div>

            {/* Clean Unboxed Story Classification Metadata */}
            <div className="pt-8 border-t border-stone-200 space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-[0.16em] text-stone-500 block">
                Volunteer Journey Metadata
              </span>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#165B68]">
                <span>International Volunteer Story</span>
                <span className="text-stone-400" aria-hidden="true">
                  ·
                </span>
                <span>{matchedVolunteer.country}</span>
                <span className="text-stone-400" aria-hidden="true">
                  ·
                </span>
                <span>{matchedVolunteer.role}</span>
                <span className="text-stone-400" aria-hidden="true">
                  ·
                </span>
                <span>{matchedVolunteer.placement_location}</span>
                <span className="text-stone-400" aria-hidden="true">
                  ·
                </span>
                <span className="tabular-nums">{matchedVolunteer.service_year}</span>
              </div>
            </div>
          </div>

          {/* Right Margin Context Rail (4 cols) */}
          <aside className={`${isMobileSim ? '' : 'lg:col-span-4'} space-y-6`}>
            <div className="p-6 sm:p-7 bg-white border border-stone-200 space-y-5">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#3C5D24] mb-1.5">
                  {language === 'id'
                    ? 'Pendampingan Relawan WIJNA'
                    : 'WIJNA Volunteer Accompaniment'}
                </div>
                <h2 className="font-sans text-lg font-extrabold text-[#221F1F]">
                  {t('volunteers.railHeading')}
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mt-2">
                  {t('volunteers.railDesc')}
                </p>
              </div>

              {activeStats.length > 0 && (
                <div className="pt-4 border-t border-stone-200 grid grid-cols-3 gap-3">
                  {activeStats.map((st, idx) => (
                    <div key={st.id || idx}>
                      <div
                        className={`font-sans text-xl sm:text-2xl font-extrabold tabular-nums leading-none mb-1 ${
                          idx % 3 === 0
                            ? 'text-[#27A5BD]'
                            : idx % 3 === 1
                              ? 'text-[#3C5D24]'
                              : 'text-[#221F1F]'
                        }`}
                      >
                        {st.value}
                        {st.suffix && st.suffix.length <= 2 ? st.suffix : ''}
                      </div>
                      <div className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                        {st.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t border-stone-200 space-y-2.5">
                <button
                  type="button"
                  onClick={navigateToExchange}
                  className="w-full px-5 py-2.5 rounded-full bg-[#221F1F] hover:bg-[#363232] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t('volunteers.exploreGsl')}
                </button>
                <button
                  type="button"
                  onClick={navigateBackToArchive}
                  className="w-full px-5 py-2.5 rounded-full border border-[#221F1F] text-[#221F1F] hover:bg-[#221F1F] hover:text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t('common.backToVolunteers')}
                </button>
              </div>
            </div>

            {/* Distinct Cross-Link to Community Field Stories */}
            {!isPreview && onOpenStoriesDirectory && (
              <div className="p-5 bg-white border border-stone-200 space-y-2">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#165B68]">
                  {t('stories.title')}
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t('stories.subtitle')}
                </p>
                <EditorialLink
                  onClick={onOpenStoriesDirectory}
                  arrow={true}
                  size="sm"
                  theme="dark"
                  className="text-[#165B68] font-bold"
                >
                  {t('volunteers.browseCommunityStories')}
                </EditorialLink>
              </div>
            )}
          </aside>
        </div>

        {/* =============================================================== */}
        {/* 4. VOLUNTEER-TO-VOLUNTEER PREV / NEXT NAVIGATION                */}
        {/* =============================================================== */}
        {prevVolunteer && nextVolunteer && (
          <div className="mt-16 pt-10 border-t border-stone-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <button
                type="button"
                onClick={() => navigateToVolunteer(prevVolunteer.slug)}
                className="p-6 bg-white hover:bg-stone-50 border border-stone-200 hover:border-[#165B68] text-left transition-colors group cursor-pointer flex items-center gap-4"
              >
                <span className="w-10 h-10 rounded-full bg-[#165B68] text-white flex items-center justify-center shrink-0">
                  <ArrowLeft className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E8A9E] block mb-0.5">
                    {t('volunteers.prevVolunteer')} · {prevVolunteer.country}
                  </span>
                  <h4 className="font-sans text-base text-[#221F1F] font-extrabold line-clamp-1">
                    {prevVolunteer.name} — {prevVolunteer.placement_location}
                  </h4>
                </div>
              </button>

              <button
                type="button"
                onClick={() => navigateToVolunteer(nextVolunteer.slug)}
                className="p-6 bg-white hover:bg-stone-50 border border-stone-200 hover:border-[#165B68] text-right transition-colors group cursor-pointer flex items-center justify-between gap-4"
              >
                <div className="text-right min-w-0">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E8A9E] block mb-0.5">
                    {t('volunteers.nextVolunteer')} · {nextVolunteer.country}
                  </span>
                  <h4 className="font-sans text-base text-[#221F1F] font-extrabold line-clamp-1">
                    {nextVolunteer.name} — {nextVolunteer.placement_location}
                  </h4>
                </div>
                <span className="w-10 h-10 rounded-full bg-[#F8B416] text-[#221F1F] flex items-center justify-center shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </button>
            </div>
          </div>
        )}

        {/* =============================================================== */}
        {/* 5. FELLOW INTERNATIONAL VOLUNTEERS SHOWCASE                     */}
        {/* =============================================================== */}
        {fellowVolunteers.length > 0 && !isMobileSim && (
          <div className="mt-20">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#3C5D24] block mb-1.5">
                  {t('volunteers.allStoriesEyebrow')}
                </span>
                <h3 className="font-sans text-2xl sm:text-3xl text-[#221F1F] font-extrabold tracking-tight">
                  {t('volunteers.moreStories')}
                </h3>
              </div>

              <EditorialLink
                onClick={navigateBackToArchive}
                arrow={true}
                size="sm"
                theme="dark"
                className="text-[#221F1F] hover:text-[#1E8A9E] font-bold"
              >
                {t('common.exploreAll')}
              </EditorialLink>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {fellowVolunteers.map((vol) => (
                <article
                  key={vol.id}
                  onClick={() => navigateToVolunteer(vol.slug)}
                  className="bg-white border border-stone-200 hover:border-[#1E8A9E] transition-colors group cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden bg-stone-200">
                      {!failedRelatedImages[vol.image_url] ? (
                        <img
                          src={vol.image_url}
                          alt={vol.image_alt || vol.name}
                          onError={() =>
                            setFailedRelatedImages((prev) => ({
                              ...prev,
                              [vol.image_url]: true,
                            }))
                          }
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                            vol.focal_position || 'center'
                          )} group-hover:scale-103 transition-transform duration-300`}
                         loading="lazy" decoding="async" />
                      ) : (
                        <div className="w-full h-full bg-[#165B68] text-white flex flex-col items-center justify-center p-6 text-center">
                          <Globe2 className="w-8 h-8 text-[#FDE047] mb-2" />
                          <span className="text-sm font-bold">{vol.name}</span>
                        </div>
                      )}
                    </div>

                    <div className="p-6 space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1E8A9E]">
                        <span>{vol.country}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-stone-600 font-medium normal-case">{vol.role}</span>
                      </div>
                      <h4 className="font-sans text-lg font-extrabold text-[#221F1F] group-hover:text-[#1E8A9E] transition-colors">
                        {vol.name}
                      </h4>
                      <p className="text-xs text-stone-500">
                        {vol.placement_location} ·{' '}
                        <span className="tabular-nums">{vol.service_year}</span>
                      </p>
                      <p className="italic font-serif text-sm text-stone-600 line-clamp-2 leading-relaxed">
                        &ldquo;{vol.quote}&rdquo;
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-stone-200 flex items-center justify-between text-xs">
                    <span className="text-stone-500 font-medium">{vol.country_pair}</span>
                    <EditorialLink
                      onClick={() => navigateToVolunteer(vol.slug)}
                      size="sm"
                      theme="dark"
                      className="text-[#1E8A9E] font-bold"
                    >
                      {(vol.story_link_text || `Read ${vol.name.split(/\s+/)[0]}'s Story`).replace(
                        /\s*→\s*$/,
                        ''
                      )}
                    </EditorialLink>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </article>
    </div>
  );
};
