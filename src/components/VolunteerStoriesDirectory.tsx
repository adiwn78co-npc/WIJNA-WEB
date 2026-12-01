import React, { useState, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Globe2, Search, X } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { ActiveDrawer } from '../types';
import { SymmetricalPattern } from './SymmetricalPattern';
import { getHeroFocalImageClasses } from '../utils/heroFocal';

interface VolunteerStoriesDirectoryProps {
  onSelectVolunteerStory: (slug: string) => void;
  onBackToHome: () => void;
  onBackToGsl?: () => void;
  onOpenExchangeProgram: () => void;
  onOpenStoriesDirectory: () => void;
  onOpenDrawer: (drawer: ActiveDrawer) => void;
}

export const VolunteerStoriesDirectory: React.FC<VolunteerStoriesDirectoryProps> = ({
  onSelectVolunteerStory,
  onBackToHome,
  onBackToGsl,
  onOpenExchangeProgram,
  onOpenStoriesDirectory,
}) => {
  const { volunteersBundle } = useCms();
  const [selectedCountry, setSelectedCountry] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const publishedVolunteers = useMemo(() => {
    return [...(volunteersBundle?.volunteers || [])]
      .filter((v) => v.status === 'published')
      .sort((a, b) => a.display_order - b.display_order);
  }, [volunteersBundle?.volunteers]);

  const activeStats = useMemo(() => {
    return [...(volunteersBundle?.stats || [])]
      .filter((s) => s.is_active)
      .sort((a, b) => a.display_order - b.display_order);
  }, [volunteersBundle?.stats]);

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

  const heroMosaicVolunteers = useMemo(
    () => publishedVolunteers.slice(0, 3),
    [publishedVolunteers]
  );

  const leadVolunteer =
    selectedCountry === 'all' && !searchQuery.trim() && filteredVolunteers.length > 0
      ? filteredVolunteers[0]
      : null;

  const gridVolunteers = leadVolunteer ? filteredVolunteers.slice(1) : filteredVolunteers;

  const settings = volunteersBundle?.settings;

  const handleCardKeyDown = (e: React.KeyboardEvent, slug: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectVolunteerStory(slug);
    }
  };

  // Adaptive grid columns to prevent orphan trailing cards and wasted horizontal space
  const volunteerGridClass =
    gridVolunteers.length === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'
      : gridVolunteers.length === 2
        ? 'grid-cols-1 md:grid-cols-2 gap-6'
        : gridVolunteers.length === 1
          ? 'grid-cols-1 md:grid-cols-2 gap-6'
          : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';

  return (
    <div
      id="volunteer-stories-directory"
      className="min-h-[calc(100vh-80px)] pt-20 bg-[#F9F8F4] text-[#221F1F] font-sans selection:bg-[#27A5BD] selection:text-white"
    >
      {/* ================================================================= */}
      {/* 1. COMPACT WIJNA-STYLE HERO WITH INTEGRATED METRICS & MOSAIC      */}
      {/* ================================================================= */}
      <section className="relative bg-[#165B68] text-white py-8 sm:py-10 lg:py-12 overflow-hidden">
        <div
          className="absolute top-0 right-0 w-[42%] h-full pointer-events-none opacity-14"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={4} color="#FFFFFF" />
        </div>
        <div
          className="absolute bottom-0 left-0 w-[30%] h-[65%] pointer-events-none opacity-10"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#FFFFFF" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/75 mb-5"
          >
            <button
              type="button"
              onClick={onBackToGsl || onOpenExchangeProgram}
              className="inline-flex items-center gap-1.5 text-white/85 hover:text-[#FDE047] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Global Service Learning</span>
            </button>
            <span className="text-white/40" aria-hidden="true">
              /
            </span>
            <span className="text-[#FDE047]">Meet Alumni &amp; Volunteers</span>
            <span className="text-white/30 mx-1 hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={onBackToHome}
              className="text-white/65 hover:text-white transition-colors cursor-pointer whitespace-nowrap hidden sm:inline"
            >
              Homepage
            </button>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Title, Intro, Integrated Metrics & Primary CTA */}
            <div className="lg:col-span-7 space-y-4">
              <div className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#FDE047]">
                Global Service Learning · Meet Alumni &amp; Volunteers
              </div>

              <h1 className="font-sans text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.08] tracking-tight text-white [text-wrap:balance]">
                {settings?.section_title || 'International volunteers walking together.'}
              </h1>

              <p className="text-white/90 text-sm sm:text-base leading-relaxed max-w-2xl">
                {settings?.section_description ||
                  'International volunteers walk alongside Indonesian communities—bringing their talents, learning from indigenous wisdom, and building joyful reciprocal friendships.'}
              </p>

              {/* Integrated Metrics + CTA Stacked Below Numbers */}
              <div className="pt-4 mt-2 border-t border-white/15 flex flex-col items-start gap-4">
                {activeStats.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                    {activeStats.map((st) => (
                      <div key={st.id} className="flex items-baseline gap-1.5">
                        <span className="font-sans text-2xl sm:text-3xl font-extrabold tabular-nums text-white leading-none">
                          {st.value}
                          {st.suffix && st.suffix.length <= 2 ? st.suffix : ''}
                        </span>
                        {st.suffix && st.suffix.length > 2 && (
                          <span className="text-[11px] font-extrabold uppercase text-[#FDE047]">
                            {st.suffix}
                          </span>
                        )}
                        <span className="text-[11px] font-bold uppercase tracking-wider text-white/75 ml-0.5">
                          {st.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={onOpenExchangeProgram}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Explore MCC Global Service Learning</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Column: Sharp-Cropped WIJNA Volunteer Photo Mosaic */}
            {heroMosaicVolunteers.length > 0 && (
              <div className="lg:col-span-5 grid grid-cols-12 gap-2.5 h-[240px] sm:h-[280px] lg:h-[296px]">
                {heroMosaicVolunteers[0] && (
                  <button
                    type="button"
                    onClick={() => onSelectVolunteerStory(heroMosaicVolunteers[0].slug)}
                    aria-label={`Read ${heroMosaicVolunteers[0].name}'s volunteer story`}
                    className="col-span-7 relative h-full overflow-hidden bg-[#104651] group cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047]"
                  >
                    {!failedImages[heroMosaicVolunteers[0].image_url] ? (
                      <img
                        src={heroMosaicVolunteers[0].image_url}
                        alt={heroMosaicVolunteers[0].image_alt || heroMosaicVolunteers[0].name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [heroMosaicVolunteers[0].image_url]: true,
                          }))
                        }
                        className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                          heroMosaicVolunteers[0].focal_position || 'center'
                        )} group-hover:scale-[1.04] transition-transform duration-300 motion-reduce:transition-none`}
                       loading="lazy" decoding="async" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Globe2 className="w-8 h-8 text-[#FDE047]" />
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/35 to-transparent">
                      <p className="text-xs font-bold text-white leading-snug truncate">
                        {heroMosaicVolunteers[0].name.split(/\s+/).slice(0, 2).join(' ')}
                      </p>
                      <p className="text-[11px] text-white/80 truncate">
                        {heroMosaicVolunteers[0].country} · {heroMosaicVolunteers[0].placement_location}
                      </p>
                    </div>
                  </button>
                )}

                <div className="col-span-5 grid grid-rows-2 gap-2.5 h-full">
                  {heroMosaicVolunteers.slice(1, 3).map((vol) => (
                    <button
                      key={vol.id}
                      type="button"
                      onClick={() => onSelectVolunteerStory(vol.slug)}
                      aria-label={`Read ${vol.name}'s volunteer story`}
                      className="relative h-full overflow-hidden bg-[#104651] group cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047]"
                    >
                      {!failedImages[vol.image_url] ? (
                        <img
                          src={vol.image_url}
                          alt={vol.image_alt || vol.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [vol.image_url]: true }))
                          }
                          className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                            vol.focal_position || 'center'
                          )} group-hover:scale-[1.04] transition-transform duration-300 motion-reduce:transition-none`}
                         loading="lazy" decoding="async" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Globe2 className="w-6 h-6 text-[#FDE047]" />
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/80 via-black/35 to-transparent">
                        <p className="text-[11px] font-bold text-white leading-tight truncate">
                          {vol.name.split(/\s+/)[0]}
                        </p>
                        <p className="text-[10px] text-white/80 truncate">
                          {vol.country} · {vol.placement_location}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 2. COMPACT & PROPORTIONAL VOLUNTEER STORIES ARCHIVE               */}
      {/* ================================================================= */}
      <main className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 py-9 sm:py-11 space-y-8">
        {/* Featured Volunteer Story Spotlight */}
        {leadVolunteer && (
          <article
            role="button"
            tabIndex={0}
            onClick={() => onSelectVolunteerStory(leadVolunteer.slug)}
            onKeyDown={(e) => handleCardKeyDown(e, leadVolunteer.slug)}
            className="bg-white border border-stone-200 hover:border-[#1E8A9E] transition-colors cursor-pointer group grid grid-cols-1 lg:grid-cols-12 items-stretch overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#177E8E]"
          >
            <div className="lg:col-span-5 aspect-[16/10] lg:aspect-auto lg:min-h-[300px] bg-stone-200 overflow-hidden">
              {!failedImages[leadVolunteer.image_url] ? (
                <img
                  src={leadVolunteer.image_url}
                  alt={leadVolunteer.image_alt || leadVolunteer.name}
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [leadVolunteer.image_url]: true }))
                  }
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${getHeroFocalImageClasses(
                    leadVolunteer.focal_position || 'center'
                  )} group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transition-none`}
                 loading="lazy" decoding="async" />
              ) : (
                <div className="w-full h-full bg-[#165B68] text-white flex flex-col items-center justify-center p-6 text-center">
                  <Globe2 className="w-9 h-9 text-[#FDE047] mb-2" />
                  <span className="font-sans text-base font-extrabold">{leadVolunteer.name}</span>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5 relative overflow-hidden">
              <div
                className="absolute bottom-0 right-0 w-[40%] h-[50%] pointer-events-none opacity-[0.08]"
                aria-hidden="true"
              >
                <SymmetricalPattern variant={4} color="#1E8A9E" />
              </div>

              <div className="relative z-10 space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1E8A9E]">
                  <span>Featured Volunteer Story</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadVolunteer.country}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-stone-500 tabular-nums">{leadVolunteer.service_year}</span>
                </div>

                <h2 className="font-sans text-2xl sm:text-[28px] font-extrabold text-[#1A242B] group-hover:text-[#165B68] transition-colors leading-tight [text-wrap:balance]">
                  {leadVolunteer.story_title || leadVolunteer.name}
                </h2>

                <p className="text-xs font-bold text-stone-600">
                  {leadVolunteer.name} · {leadVolunteer.role} · {leadVolunteer.placement_location}
                </p>

                <p className="italic font-serif text-[15px] sm:text-base text-stone-600 leading-relaxed pt-1">
                  &ldquo;{leadVolunteer.quote}&rdquo;
                </p>
              </div>

              <div className="relative z-10 pt-4 border-t border-stone-200 flex items-center justify-between gap-4">
                <span className="text-xs font-medium text-stone-500">
                  {leadVolunteer.country_pair}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#165B68] group-hover:text-[#1E8A9E] transition-colors whitespace-nowrap">
                  <span>
                    {(
                      leadVolunteer.story_link_text ||
                      `Read ${leadVolunteer.name.split(/\s+/)[0]}'s Story`
                    ).replace(/\s*→\s*$/, '')}
                  </span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
                </span>
              </div>
            </div>
          </article>
        )}

        {/* Compact Filter & Search Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-stone-200">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-stone-200">
            <button
              type="button"
              onClick={() => setSelectedCountry('all')}
              className={`px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                selectedCountry === 'all'
                  ? 'bg-[#165B68] text-white'
                  : 'text-stone-600 hover:text-[#165B68]'
              }`}
            >
              All Countries ({publishedVolunteers.length})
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
              placeholder="Search volunteer, country, location..."
              aria-label="Search volunteer stories"
              className="w-full bg-white border border-stone-300 pl-8 pr-8 py-2 text-xs text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#165B68]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-[#221F1F] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Balanced Volunteer Story Cards Grid (Zero Orphan Empty Slots) */}
        {filteredVolunteers.length === 0 ? (
          <div className="p-10 bg-white border border-stone-200 text-center space-y-3">
            <p className="font-sans text-base font-extrabold text-[#221F1F]">
              No volunteer stories match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCountry('all');
                setSearchQuery('');
              }}
              className="px-5 py-2 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] text-xs font-bold cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          gridVolunteers.length > 0 && (
            <div className={`grid ${volunteerGridClass}`}>
              {gridVolunteers.map((vol) => (
                <article
                  key={vol.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectVolunteerStory(vol.slug)}
                  onKeyDown={(e) => handleCardKeyDown(e, vol.slug)}
                  className="bg-white border border-stone-200 hover:border-[#1E8A9E] transition-colors cursor-pointer group flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#177E8E]"
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden bg-stone-200">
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
                          )} group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transition-none`}
                         loading="lazy" decoding="async" />
                      ) : (
                        <div className="w-full h-full bg-[#165B68] text-white flex flex-col items-center justify-center p-5 text-center">
                          <Globe2 className="w-8 h-8 text-[#FDE047] mb-2" />
                          <span className="font-sans text-sm font-bold">{vol.name}</span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 space-y-2">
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

                  <div className="px-5 py-3.5 border-t border-stone-200 flex items-center justify-between gap-2">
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
          )
        )}

        {/* Existing Compact Link Strip to Community & Field Dispatches */}
        <div className="px-6 py-5 bg-white border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#165B68] mb-0.5">
              Community &amp; Field Dispatches
            </div>
            <p className="text-sm text-stone-600">
              Explore WIJNA&apos;s grassroots peacebuilding, disaster resilience, and indigenous
              stewardship stories across Indonesia.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenStoriesDirectory}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#165B68] hover:text-[#1E8A9E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Browse Community Stories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>
    </div>
  );
};
