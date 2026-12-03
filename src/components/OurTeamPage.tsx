import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  UserRound,
} from 'lucide-react';
import { ActiveDrawer } from '../types';
import {
  OurTeamBundle,
  TeamMemberGroup,
  TeamMemberRecord,
} from '../types/cms';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { SymmetricalPattern } from './SymmetricalPattern';
import { getHeroFocalImageClasses } from '../utils/heroFocal';

interface OurTeamPageProps {
  onBackToHome: () => void;
  onOpenVolunteersDirectory: () => void;
  onOpenStoriesDirectory?: () => void;
  onOpenDrawer: (drawer: ActiveDrawer) => void;
  overrideBundle?: OurTeamBundle;
}

type GroupFilter = 'all' | TeamMemberGroup;

function getInitials(name: string): string {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'W';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getGroupTitle(group: TeamMemberGroup, t: (key: string) => string): string {
  if (group === 'leadership') return t('team.leadership');
  if (group === 'board') return t('team.board');
  return t('team.coreStaff');
}

function getFocalObjectClass(focalPosition: string, fitMode: string): string {
  if (fitMode === 'cutout') {
    return 'object-contain object-bottom';
  }
  return `object-cover ${getHeroFocalImageClasses(focalPosition || 'center')}`;
}

interface TeamPortraitCardProps {
  member: TeamMemberRecord;
  isSelected: boolean;
  onSelect: (member: TeamMemberRecord) => void;
}

export const TeamPortraitCard: React.FC<TeamPortraitCardProps> = ({
  member,
  isSelected,
  onSelect,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [member.image_url]);

  const fitClasses = getFocalObjectClass(member.focal_position, member.photo_fit);

  return (
    <button
      type="button"
      onClick={() => onSelect(member)}
      aria-label={`View profile of ${member.name}, ${member.role}`}
      className="group w-full text-center flex flex-col items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#177E8E] focus-visible:ring-offset-4 rounded-sm"
    >
      {/* Studio Cutout Portrait Frame on Crisp #FFFFFF Canvas */}
      <div className="w-full aspect-[520/580] bg-white relative overflow-hidden flex items-end justify-center">
        {!imgFailed && member.image_url ? (
          <img
            src={member.image_url}
            alt={member.image_alt || `Studio portrait of ${member.name}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className={`w-full h-full ${fitClasses} select-none transition-all duration-200 ${
              isSelected
                ? 'grayscale-0 scale-[1.015]'
                : 'grayscale contrast-[1.03] group-hover:grayscale-0 group-focus-visible:grayscale-0 group-hover:scale-[1.015]'
            }`}
           decoding="async" />
        ) : (
          <div className="w-full h-full bg-stone-50 border border-stone-200 flex flex-col items-center justify-center gap-2 text-stone-400">
            <UserRound className="w-12 h-12 stroke-[1.4]" />
            <span className="font-sans text-sm font-bold tracking-wider text-stone-500">
              {getInitials(member.name)}
            </span>
          </div>
        )}

        {/* WIJNA Marigold Baseline Accent Bar (Flush Bottom Edge) */}
        <span
          aria-hidden="true"
          className={`absolute bottom-0 inset-x-0 h-2 sm:h-2.5 bg-[#F8B416] rounded-[2px] z-10 transition-opacity duration-200 ${
            isSelected
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
          }`}
        />
      </div>

      {/* Centered Editorial Name & Unboxed Role */}
      <div className="mt-3.5 px-1 max-w-full">
        <h3
          className={`font-sans text-[15px] sm:text-base leading-snug transition-colors duration-200 ${
            isSelected
              ? 'text-[#221F1F] font-bold'
              : 'text-stone-500 font-normal group-hover:text-[#221F1F] group-hover:font-bold group-focus-visible:text-[#221F1F] group-focus-visible:font-bold'
          }`}
        >
          {member.name}
        </h3>
        {member.role && (
          <p
            className={`mt-1 text-xs leading-relaxed transition-colors duration-200 ${
              isSelected
                ? 'text-[#165B68] font-medium'
                : 'text-stone-400 group-hover:text-[#177E8E] group-focus-visible:text-[#177E8E]'
            }`}
          >
            {member.role}
          </p>
        )}
      </div>
    </button>
  );
};

export const OurTeamPage: React.FC<OurTeamPageProps> = ({
  onBackToHome,
  onOpenVolunteersDirectory,
  onOpenStoriesDirectory,
  onOpenDrawer,
  overrideBundle,
}) => {
  const { ourTeamBundle, t, language } = useLocalizedCms();
  const activeBundle = overrideBundle || ourTeamBundle;
  const settings = activeBundle.settings;

  const [activeGroup, setActiveGroup] = useState<GroupFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [modalImgFailed, setModalImgFailed] = useState(false);

  const publishedMembers = useMemo(() => {
    return [...(activeBundle.members || [])]
      .filter((m) => m.status === 'published')
      .sort((a, b) => a.display_order - b.display_order);
  }, [activeBundle.members]);

  const groupCounts = useMemo(() => {
    const counts = {
      all: publishedMembers.length,
      leadership: 0,
      core_staff: 0,
      board: 0,
    };
    publishedMembers.forEach((m) => {
      if (m.group === 'leadership') counts.leadership += 1;
      else if (m.group === 'board') counts.board += 1;
      else counts.core_staff += 1;
    });
    return counts;
  }, [publishedMembers]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedMembers.filter((m) => {
      if (activeGroup !== 'all' && m.group !== activeGroup) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.hub_location.toLowerCase().includes(q) ||
        m.focus_area.toLowerCase().includes(q)
      );
    });
  }, [publishedMembers, activeGroup, searchQuery]);

  const sections = useMemo(() => {
    const defs: Array<{
      key: TeamMemberGroup;
      label: string;
      heading: string;
      description: string;
      members: TeamMemberRecord[];
    }> = [
      {
        key: 'leadership',
        label: settings.leadership_label,
        heading: settings.leadership_heading,
        description: settings.leadership_description,
        members: filteredMembers.filter((m) => m.group === 'leadership'),
      },
      {
        key: 'core_staff',
        label: settings.core_staff_label,
        heading: settings.core_staff_heading,
        description: settings.core_staff_description,
        members: filteredMembers.filter((m) => m.group === 'core_staff'),
      },
      {
        key: 'board',
        label: settings.board_label,
        heading: settings.board_heading,
        description: settings.board_description,
        members: filteredMembers.filter((m) => m.group === 'board'),
      },
    ];

    return defs.filter((sec) => {
      if (activeGroup !== 'all') return sec.key === activeGroup;
      return sec.members.length > 0;
    });
  }, [filteredMembers, activeGroup, settings]);

  const selectedMemberIndex = useMemo(() => {
    if (!selectedMemberId) return -1;
    return filteredMembers.findIndex((m) => m.id === selectedMemberId);
  }, [filteredMembers, selectedMemberId]);

  const selectedMember =
    selectedMemberIndex >= 0
      ? filteredMembers[selectedMemberIndex]
      : publishedMembers.find((m) => m.id === selectedMemberId) || null;

  useEffect(() => {
    setModalImgFailed(false);
  }, [selectedMember?.id, selectedMember?.image_url]);

  useEffect(() => {
    if (!selectedMember) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedMemberId(null);
      } else if (e.key === 'ArrowRight' && filteredMembers.length > 1) {
        const nextIdx = (selectedMemberIndex + 1) % filteredMembers.length;
        setSelectedMemberId(filteredMembers[nextIdx].id);
      } else if (e.key === 'ArrowLeft' && filteredMembers.length > 1) {
        const prevIdx =
          (selectedMemberIndex - 1 + filteredMembers.length) % filteredMembers.length;
        setSelectedMemberId(filteredMembers[prevIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedMember, selectedMemberIndex, filteredMembers]);

  const navigateInternalTarget = (pageId: string | null | undefined) => {
    const clean = String(pageId || '').trim().toLowerCase();
    if (!clean || clean === 'home') {
      onBackToHome();
      return;
    }
    if (clean === 'volunteers' || clean === 'volunteer-stories') {
      onOpenVolunteersDirectory();
      return;
    }
    if (clean === 'our-work' || clean === 'work') {
      onOpenDrawer('about');
      return;
    }
    if (clean === 'stories' || clean === 'our-stories') {
      if (onOpenStoriesDirectory) onOpenStoriesDirectory();
      else onOpenDrawer('stories');
      return;
    }
    if (clean === 'global-service-learning' || clean === 'exchange') {
      onOpenDrawer('exchange');
      return;
    }
    if (clean === 'about' || clean === 'about-us') {
      onOpenDrawer('about');
      return;
    }
    if (clean === 'impact') {
      onOpenDrawer('impact');
      return;
    }
    if (clean === 'give-peace-a-chance' || clean === 'partner') {
      onOpenDrawer('partner');
      return;
    }
    if (clean === 'contact') {
      onOpenDrawer('contact');
      return;
    }
    window.location.hash = `#/${clean.replace(/^\/+/, '')}`;
  };

  return (
    <div id="our-team-page" className="min-h-screen pt-20 bg-white text-[#221F1F]">
      {/* 1. Institutional WIJNA Masthead */}
      <section className="relative bg-[#165B68] text-white py-14 sm:py-20 overflow-hidden">
        <div
          className="absolute bottom-0 right-0 w-[44%] h-full pointer-events-none opacity-14"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#FFFFFF" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 sm:px-10 lg:px-14">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/80 hover:text-[#FDE047] transition-colors mb-6 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t('common.backToHome')}</span>
          </button>

          <div className="text-xs font-bold tracking-widest uppercase text-[#FDE047] mb-3">
            {settings.hero_eyebrow}
          </div>

          <h1 className="font-sans text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight max-w-3xl text-balance">
            {settings.hero_title}
          </h1>

          <p className="mt-5 text-white/90 text-base sm:text-lg leading-relaxed max-w-2xl">
            {settings.hero_description}
          </p>
        </div>
      </section>

      {/* 2. Functional Department Filter & Search Toolbar */}
      <section
        aria-label="Filter team members"
        className="border-b border-stone-200 bg-white"
      >
        <div className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-14 py-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-1.5 p-1 bg-stone-100 rounded-lg overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveGroup('all')}
              className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeGroup === 'all'
                  ? 'bg-white text-[#165B68] shadow-xs'
                  : 'text-stone-600 hover:text-[#221F1F]'
              }`}
            >
              {t('team.allTeam')} ({groupCounts.all})
            </button>
            <button
              type="button"
              onClick={() => setActiveGroup('leadership')}
              className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeGroup === 'leadership'
                  ? 'bg-white text-[#165B68] shadow-xs'
                  : 'text-stone-600 hover:text-[#221F1F]'
              }`}
            >
              {settings.leadership_heading} ({groupCounts.leadership})
            </button>
            <button
              type="button"
              onClick={() => setActiveGroup('core_staff')}
              className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                activeGroup === 'core_staff'
                  ? 'bg-white text-[#165B68] shadow-xs'
                  : 'text-stone-600 hover:text-[#221F1F]'
              }`}
            >
              {settings.core_staff_heading} ({groupCounts.core_staff})
            </button>
            {groupCounts.board > 0 && (
              <button
                type="button"
                onClick={() => setActiveGroup('board')}
                className={`px-3.5 py-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeGroup === 'board'
                    ? 'bg-white text-[#165B68] shadow-xs'
                    : 'text-stone-600 hover:text-[#221F1F]'
                }`}
              >
                {settings.board_heading} ({groupCounts.board})
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('team.searchPlaceholder')}
                aria-label={t('team.searchPlaceholder')}
                className="w-full pl-9 pr-8 py-2 rounded-lg border border-stone-200 bg-white text-xs text-[#221F1F] placeholder:text-stone-400 focus:outline-none focus:border-[#177E8E]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={t('common.clearFilters')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-[#221F1F] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <span className="hidden sm:inline text-xs text-stone-500 tabular-nums whitespace-nowrap shrink-0">
              {t('team.peopleCount', {
                shown: filteredMembers.length,
                total: publishedMembers.length,
              })}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Studio Cutout Portrait Gallery on Pure #FFFFFF */}
      <section className="bg-white py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-14 space-y-20">
          {filteredMembers.length === 0 ? (
            <div className="py-16 text-center border border-stone-200 rounded-xl bg-stone-50/50 px-6">
              <p className="font-sans text-base font-bold text-[#221F1F]">
                {t('team.noMatch')}
              </p>
              <p className="mt-1 text-sm text-stone-500">
                {language === 'id'
                  ? 'Coba hapus kata pencarian atau kembali ke Semua Tim.'
                  : 'Try clearing your search query or switching back to All Team.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveGroup('all');
                  setSearchQuery('');
                }}
                className="mt-5 px-4 py-2 rounded-lg bg-[#165B68] hover:bg-[#124A55] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {t('common.clearFilters')}
              </button>
            </div>
          ) : (
            sections.map((sec) => (
              <div key={sec.key} id={`team-section-${sec.key}`} className="space-y-10">
                {/* Department Heading */}
                <div className="pb-5 border-b border-stone-200 flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold tracking-wider uppercase text-[#177E8E] mb-1.5">
                      {sec.label}
                    </div>
                    <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#165B68] tracking-tight text-balance">
                      {sec.heading}
                    </h2>
                  </div>
                  {sec.description && (
                    <p className="text-sm text-stone-600 max-w-xl leading-relaxed">
                      {sec.description}
                    </p>
                  )}
                </div>

                {/* 4-Column Studio Cutout Portrait Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 sm:gap-x-10 gap-y-12 sm:gap-y-14">
                  {sec.members.map((member) => (
                    <TeamPortraitCard
                      key={member.id}
                      member={member}
                      isSelected={selectedMember?.id === member.id}
                      onSelect={(m) => setSelectedMemberId(m.id)}
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 4. Bottom Institutional Solidarity Callout */}
      <section className="bg-[#F9F8F4] border-t border-stone-200 py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-2xl">
            <div className="text-xs font-bold tracking-widest uppercase text-[#177E8E] mb-2">
              {settings.cta_eyebrow}
            </div>
            <h2 className="font-sans text-2xl sm:text-3xl font-extrabold text-[#221F1F] tracking-tight text-balance">
              {settings.cta_title}
            </h2>
            {settings.cta_description && (
              <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
                {settings.cta_description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            {settings.cta_primary_text && (
              <button
                type="button"
                onClick={() => navigateInternalTarget(settings.cta_primary_page_id || 'volunteers')}
                className="px-6 py-3 rounded-full bg-[#165B68] hover:bg-[#124A55] text-white text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{settings.cta_primary_text}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            {settings.cta_secondary_text && (
              <button
                type="button"
                onClick={() => navigateInternalTarget(settings.cta_secondary_page_id || 'contact')}
                className="px-6 py-3 rounded-full border border-stone-300 bg-white hover:bg-stone-100 text-[#221F1F] text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {settings.cta_secondary_text}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 5. Interactive Team Member Profile Modal */}
      {selectedMember && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="team-member-modal-title"
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setSelectedMemberId(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-white border border-stone-200 rounded-xl shadow-xl overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedMemberId(null)}
              aria-label="Close member profile"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/95 border border-stone-200 hover:bg-stone-100 text-[#221F1F] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
              {/* Left Studio Portrait Column (Full Color + #F8B416 Baseline Bar) */}
              <div className="md:col-span-5 bg-white border-b md:border-b-0 md:border-r border-stone-200 pt-8 px-6 flex flex-col justify-end items-center relative">
                <div className="w-full max-w-[260px] aspect-[520/580] bg-white relative overflow-hidden flex items-end justify-center">
                  {!modalImgFailed && selectedMember.image_url ? (
                    <img
                      src={selectedMember.image_url}
                      alt={selectedMember.image_alt || selectedMember.name}
                      referrerPolicy="no-referrer"
                      onError={() => setModalImgFailed(true)}
                      className={`w-full h-full ${getFocalObjectClass(
                        selectedMember.focal_position,
                        selectedMember.photo_fit
                      )}`}
                     loading="lazy" decoding="async" />
                  ) : (
                    <div className="w-full h-full bg-stone-50 flex flex-col items-center justify-center gap-2 text-stone-400">
                      <UserRound className="w-12 h-12 stroke-[1.4]" />
                      <span className="font-sans text-sm font-bold text-stone-500">
                        {getInitials(selectedMember.name)}
                      </span>
                    </div>
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 inset-x-0 h-2.5 bg-[#F8B416] rounded-[2px]"
                  />
                </div>
              </div>

              {/* Right Institutional Biography Column */}
              <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  {/* Unboxed Metadata Line */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500 pr-10">
                    <span className="font-semibold text-[#177E8E]">
                      {getGroupTitle(selectedMember.group, t)}
                    </span>
                    {selectedMember.hub_location && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{selectedMember.hub_location}</span>
                      </>
                    )}
                    {selectedMember.tenure_label && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{selectedMember.tenure_label}</span>
                      </>
                    )}
                  </div>

                  <div>
                    <h2
                      id="team-member-modal-title"
                      className="font-sans text-2xl sm:text-3xl font-extrabold text-[#221F1F] tracking-tight text-balance"
                    >
                      {selectedMember.name}
                    </h2>
                    <p className="mt-1 text-sm sm:text-base font-bold text-[#165B68]">
                      {selectedMember.role}
                    </p>
                  </div>

                  {selectedMember.focus_area && (
                    <div className="text-xs text-stone-600">
                      <span className="font-bold text-[#221F1F]">{t('team.focusArea')}: </span>
                      <span>{selectedMember.focus_area}</span>
                    </div>
                  )}

                  {selectedMember.bio && (
                    <p className="text-sm sm:text-[15px] text-stone-700 leading-relaxed">
                      {selectedMember.bio}
                    </p>
                  )}

                  {selectedMember.quote && (
                    <blockquote className="border-y border-stone-200 py-3.5 text-sm italic text-stone-700 leading-relaxed">
                      &ldquo;{selectedMember.quote}&rdquo;
                    </blockquote>
                  )}
                </div>

                {/* Prev / Next Navigation Footer */}
                {filteredMembers.length > 1 && selectedMemberIndex >= 0 && (
                  <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const prevIdx =
                          (selectedMemberIndex - 1 + filteredMembers.length) %
                          filteredMembers.length;
                        setSelectedMemberId(filteredMembers[prevIdx].id);
                      }}
                      className="px-3.5 py-2 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>{t('common.previous')}</span>
                    </button>

                    <span className="text-xs text-stone-400 tabular-nums whitespace-nowrap">
                      {selectedMemberIndex + 1} / {filteredMembers.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = (selectedMemberIndex + 1) % filteredMembers.length;
                        setSelectedMemberId(filteredMembers[nextIdx].id);
                      }}
                      className="px-3.5 py-2 rounded-lg border border-stone-200 hover:bg-stone-100 text-xs font-bold text-[#221F1F] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{t('common.next')}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
