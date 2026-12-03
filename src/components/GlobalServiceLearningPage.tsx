import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Globe2,
  Mail,
  MapPin,
  X,
} from 'lucide-react';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { useLanguage } from '../context/LanguageContext';
import { ActiveDrawer } from '../types';
import { SymmetricalPattern } from './SymmetricalPattern';
import { getHeroFocalImageClasses } from '../utils/heroFocal';
import { GslExperienceChapterRecord } from '../types/siteContent';
import { GSL_ASSET_MAP, resolveSiteAsset } from '../utils/siteAssetResolver';

const hostFamilyMealImg = GSL_ASSET_MAP['asset:gsl-host-meal'];
const youthCreativeCircleImg = GSL_ASSET_MAP['asset:gsl-youth-circle'];
const culturalBatikCraftImg = GSL_ASSET_MAP['asset:gsl-batik-craft'];
const friendshipGoldenHourImg = GSL_ASSET_MAP['asset:gsl-friendship'];
const resolveGslAsset = (src: string): string => resolveSiteAsset(src);

interface GlobalServiceLearningPageProps {
  onBackToHome: () => void;
  onOpenVolunteersDirectory: () => void;
  onSelectVolunteerStory: (slug: string) => void;
  onOpenDrawer: (drawer: ActiveDrawer) => void;
}

interface LightboxPhoto {
  src: string;
  alt: string;
  caption: string;
  location: string;
}

interface ExperienceChapterStyle {
  tiltClass: string;
  borderClass: string;
  headerBgClass: string;
  titleClass: string;
  subtitleClass: string;
  chevronBgClass: string;
  bodyBgClass: string;
  bodyBorderClass: string;
  patternVariant: 1 | 2 | 3 | 4;
  patternColor: string;
}

type StyledExperienceChapter = GslExperienceChapterRecord & ExperienceChapterStyle;

const INCOMING_CHAPTER_STYLES: ExperienceChapterStyle[] = [
  {
    tiltClass: '-rotate-2',
    borderClass: 'border-[#165B68]/25',
    headerBgClass: 'bg-[#165B68] hover:bg-[#124D58] text-white',
    titleClass: 'text-white',
    subtitleClass: 'text-[#FDE047]',
    chevronBgClass: 'bg-[#F8B416] text-[#221F1F]',
    bodyBgClass: 'bg-[#F9F8F4]',
    bodyBorderClass: 'border-[#165B68]/20',
    patternVariant: 1,
    patternColor: '#FFFFFF',
  },
  {
    tiltClass: 'rotate-1',
    borderClass: 'border-[#177E8E]/25',
    headerBgClass: 'bg-[#177E8E] hover:bg-[#146D7B] text-white',
    titleClass: 'text-white',
    subtitleClass: 'text-[#FDE047]',
    chevronBgClass: 'bg-[#F8B416] text-[#221F1F]',
    bodyBgClass: 'bg-[#F2F9FA]',
    bodyBorderClass: 'border-[#177E8E]/20',
    patternVariant: 2,
    patternColor: '#FFFFFF',
  },
  {
    tiltClass: '-rotate-1',
    borderClass: 'border-[#5E7432]/25',
    headerBgClass: 'bg-[#5E7432] hover:bg-[#4F6329] text-white',
    titleClass: 'text-white',
    subtitleClass: 'text-[#FDE047]',
    chevronBgClass: 'bg-[#F8B416] text-[#221F1F]',
    bodyBgClass: 'bg-[#F7F9F3]',
    bodyBorderClass: 'border-[#5E7432]/20',
    patternVariant: 3,
    patternColor: '#FFFFFF',
  },
  {
    tiltClass: 'rotate-2',
    borderClass: 'border-[#F8B416]/50',
    headerBgClass: 'bg-[#F8B416] hover:bg-[#E8A610] text-[#1A242B]',
    titleClass: 'text-[#1A242B]',
    subtitleClass: 'text-[#165B68]',
    chevronBgClass: 'bg-[#165B68] text-white',
    bodyBgClass: 'bg-[#FFFDF7]',
    bodyBorderClass: 'border-[#F8B416]/40',
    patternVariant: 4,
    patternColor: '#165B68',
  },
];

const OUTBOUND_CHAPTER_STYLES: ExperienceChapterStyle[] = INCOMING_CHAPTER_STYLES.map((style, i) => ({
  ...style,
  borderClass: i === 2 ? 'border-[#5E7432]/30' : style.borderClass,
  headerBgClass: i === 2 ? 'bg-[#5E7432] hover:bg-[#4F6229] text-white' : style.headerBgClass,
  bodyBgClass: 'bg-white',
}));

/**
 * Hand-drawn curved dashed SVG arrows pointing from each staggered label toward each
 * Selection Committee member's portrait, inspired by clean studio editorial lineups.
 */
const CommitteeCalloutArrow: React.FC<{ variant: number; className?: string }> = ({
  variant,
  className = '',
}) => {
  switch (variant % 4) {
    case 0:
      // Sweeps gently down-left then hooks right toward temple (leftmost member)
      return (
        <svg viewBox="0 0 96 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M32 4 C16 20, 18 44, 40 55"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeDasharray="5 5"
            strokeLinecap="round"
          />
          <path d="M35 49 L45 56 L34 59 Z" fill="currentColor" />
        </svg>
      );
    case 1:
      // Curves out right then points down-left toward face
      return (
        <svg viewBox="0 0 96 60" fill="none" className={className} aria-hidden="true">
          <path
            d="M66 4 C80 20, 74 42, 50 51"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeDasharray="5 5"
            strokeLinecap="round"
          />
          <path d="M55 45 L45 52 L56 55 Z" fill="currentColor" />
        </svg>
      );
    case 2:
      // Graceful S-swoop left then pointing right toward face
      return (
        <svg viewBox="0 0 96 66" fill="none" className={className} aria-hidden="true">
          <path
            d="M50 4 C44 22, 16 26, 26 45 C30 53, 38 56, 46 58"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeDasharray="5 5"
            strokeLinecap="round"
          />
          <path d="M41 52 L51 59 L40 62 Z" fill="currentColor" />
        </svg>
      );
    default:
      // Sweeps wide left then points down-right toward rightmost member
      return (
        <svg viewBox="0 0 96 64" fill="none" className={className} aria-hidden="true">
          <path
            d="M68 4 C36 10, 18 30, 38 54"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeDasharray="5 5"
            strokeLinecap="round"
          />
          <path d="M32 49 L42 58 L39 46 Z" fill="currentColor" />
        </svg>
      );
  }
};

export const GlobalServiceLearningPage: React.FC<GlobalServiceLearningPageProps> = ({
  onBackToHome,
  onOpenVolunteersDirectory,
  onSelectVolunteerStory,
  onOpenDrawer,
}) => {
  const { volunteersBundle, websiteIdentity, siteContent } = useLocalizedCms();
  const { language, t } = useLanguage();
  const isId = language === 'id';
  const gslData = siteContent.programs.gsl;
  const gslConfig = gslData.config;
  const gslPrograms = gslData.programs;
  const selectionCommitteeMembers = gslData.selectionCommittee;

  const experienceChapters: StyledExperienceChapter[] = useMemo(
    () =>
      (gslData.incomingChapters || []).map((chapter, idx) => ({
        ...chapter,
        photo: resolveGslAsset(chapter.photo),
        ...INCOMING_CHAPTER_STYLES[idx % INCOMING_CHAPTER_STYLES.length],
      })),
    [gslData.incomingChapters]
  );

  const outboundChapters: StyledExperienceChapter[] = useMemo(
    () =>
      (gslData.outboundChapters || []).map((chapter, idx) => ({
        ...chapter,
        photo: resolveGslAsset(chapter.photo),
        ...OUTBOUND_CHAPTER_STYLES[idx % OUTBOUND_CHAPTER_STYLES.length],
      })),
    [gslData.outboundChapters]
  );

  const [activeExperienceIndex, setActiveExperienceIndex] = useState<number>(0);
  const [activeOutboundIndex, setActiveOutboundIndex] = useState<number>(0);
  const [activeProgramIndex, setActiveProgramIndex] = useState<number>(0);
  const [isProgramSliderPaused, setIsProgramSliderPaused] = useState<boolean>(false);
  const [hoveredCommitteeId, setHoveredCommitteeId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightboxPhoto, setLightboxPhoto] = useState<LightboxPhoto | null>(null);
  const activeExperience = experienceChapters[activeExperienceIndex] || experienceChapters[0];
  const activeOutboundExperience = outboundChapters[activeOutboundIndex] || outboundChapters[0];

  const publishedVolunteers = useMemo(() => {
    return [...(volunteersBundle?.volunteers || [])]
      .filter((v) => v.status === 'published')
      .sort((a, b) => a.display_order - b.display_order);
  }, [volunteersBundle?.volunteers]);

  const activeStats = useMemo(() => {
    const cmsStats = [...(volunteersBundle?.stats || [])]
      .filter((s) => s.is_active)
      .sort((a, b) => a.display_order - b.display_order);

    const officialLabels = isId
      ? [
          'Relawan Internasional',
          'Negara Terwakili',
          'Tahun Solidaritas Lintas Budaya',
        ]
      : [
          'International Volunteers',
          'Countries Represented',
          'Years of Cross-Cultural Solidarity',
        ];

    if (cmsStats.length >= 3) {
      return cmsStats.slice(0, 3).map((st, idx) => ({
        id: st.id,
        value: st.value,
        suffix: st.suffix,
        label: officialLabels[idx] || st.label,
      }));
    }

    return [
      { id: 'gsl-stat-volunteers', value: '180', suffix: '+', label: officialLabels[0] },
      { id: 'gsl-stat-countries', value: '28', suffix: '+', label: officialLabels[1] },
      {
        id: 'gsl-stat-years',
        value: '14',
        suffix: '',
        label: officialLabels[2],
      },
    ];
  }, [volunteersBundle?.stats, isId]);

  const wijnaOfficialLogoUrl = websiteIdentity?.logo_url || '/branding/wijna-logo.svg';
  const highlightedVolunteers = publishedVolunteers.slice(0, 3);

  const programSlides = useMemo(() => {
    const presets = [
      {
        photo: youthCreativeCircleImg,
        panelBg: 'bg-[#177E8E]',
        btnText: 'text-[#177E8E]',
        patternVariant: 1 as const,
        defaultLine1: 'YAMEN — Young Anabaptist',
        defaultLine2: 'Mennonite Exchange Network',
      },
      {
        photo: hostFamilyMealImg,
        panelBg: 'bg-[#165B68]',
        btnText: 'text-[#165B68]',
        patternVariant: 2 as const,
        defaultLine1: 'IVEP — International',
        defaultLine2: 'Volunteer Exchange Program',
      },
      {
        photo: friendshipGoldenHourImg,
        panelBg: 'bg-[#53712F]',
        btnText: 'text-[#53712F]',
        patternVariant: 4 as const,
        defaultLine1: 'SALT — Serving and',
        defaultLine2: 'Learning Together',
      },
    ];

    return gslPrograms.map((program, idx) => {
      const preset = presets[idx % presets.length];
      const words = `${program.acronym} — ${program.fullName}`.split(' ');
      const mid = Math.ceil(words.length / 2);
      const isDefaultYamen = program.id === 'yamen' && program.fullName === 'Young Anabaptist Mennonite Exchange Network';
      const isDefaultIvep = program.id === 'ivep' && program.fullName === 'International Volunteer Exchange Program';
      const isDefaultSalt = program.id === 'salt' && program.fullName === 'Serving and Learning Together';
      return {
        program,
        indexLabel: String(idx + 1).padStart(2, '0'),
        headlineLine1: isDefaultYamen
          ? presets[0].defaultLine1
          : isDefaultIvep
            ? presets[1].defaultLine1
            : isDefaultSalt
              ? presets[2].defaultLine1
              : words.slice(0, mid).join(' '),
        headlineLine2: isDefaultYamen
          ? presets[0].defaultLine2
          : isDefaultIvep
            ? presets[1].defaultLine2
            : isDefaultSalt
              ? presets[2].defaultLine2
              : words.slice(mid).join(' '),
        ownershipTag: program.ownershipLabel,
        photo: program.imageUrl ? resolveGslAsset(program.imageUrl) : preset.photo,
        focalClasses: getHeroFocalImageClasses(program.focal_position),
        panelBg: preset.panelBg,
        btnText: preset.btnText,
        patternVariant: preset.patternVariant,
      };
    });
  }, [gslPrograms]);

  // Auto-advance YAMEN / IVEP / SALT slider gently when not paused
  useEffect(() => {
    if (isProgramSliderPaused || programSlides.length === 0) return;
    const timer = window.setInterval(() => {
      setActiveProgramIndex((prev) => (prev + 1) % programSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isProgramSliderPaused, programSlides.length]);

  const mccContactHref = gslConfig.mccOfficialEmail
    ? `mailto:${gslConfig.mccOfficialEmail}`
    : gslConfig.mccContactUrl;

  useEffect(() => {
    if (!lightboxPhoto) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxPhoto]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openPhotoLightbox = (src: string, alt: string, caption: string, location: string) => {
    setLightboxPhoto({ src, alt, caption, location });
  };

  const handlePrevProgram = () => {
    setIsProgramSliderPaused(true);
    setActiveProgramIndex((prev) => (prev - 1 + programSlides.length) % programSlides.length);
  };

  const handleNextProgram = () => {
    setIsProgramSliderPaused(true);
    setActiveProgramIndex((prev) => (prev + 1) % programSlides.length);
  };

  return (
    <div
      id="global-service-learning-page"
      className="min-h-[calc(100vh-80px)] pt-20 bg-[#F9F8F4] text-[#221F1F] font-sans selection:bg-[#27A5BD] selection:text-white overflow-x-clip"
    >
      {/* ===================================================================== */}
      {/* 1. ASYMMETRICAL EDITORIAL HERO & SCRAPBOOK PHOTO COLLAGE              */}
      {/* ===================================================================== */}
      <section className="relative bg-[#165B68] text-white pt-8 pb-16 sm:pt-10 sm:pb-22 lg:pt-12 lg:pb-24 overflow-hidden">
        {/* Subtle Organic Batik / Cultural Texture Layers */}
        <div
          className="absolute -top-8 right-0 w-[48%] h-full pointer-events-none opacity-[0.12]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={4} color="#FFFFFF" />
        </div>
        <div
          className="absolute bottom-0 left-0 w-[26%] h-[50%] pointer-events-none opacity-[0.09]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#FDE047" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
          {/* Top Breadcrumb + Integrated Partnership Identity Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-white/15">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/80 hover:text-[#FDE047] transition-colors cursor-pointer whitespace-nowrap self-start"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t('common.backToHome')}</span>
            </button>

            <div className="flex flex-wrap items-center gap-3 text-xs text-white/85">
              <span className="font-bold tracking-wide text-white">
                Mennonite Central Committee (MCC)
              </span>
              <span className="font-serif italic text-[#FDE047]" aria-hidden="true">
                {isId ? 'bermitra dengan' : 'in partnership with'}
              </span>
              <span className="inline-flex items-center bg-[#F9F8F4] px-2.5 py-1 rounded-md">
                <img
                  src={wijnaOfficialLogoUrl}
                  alt={isId ? 'WIJNA — Mitra Internasional MCC di Indonesia' : "WIJNA — MCC's International Partner in Indonesia"}
                  referrerPolicy="no-referrer"
                  className="h-5 w-auto object-contain"
                 loading="lazy" decoding="async" />
              </span>
            </div>
          </div>

          {/* Asymmetrical Editorial Split: Expressive Type Left + Layered Scrapbook Collage Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center pt-10 lg:pt-12">
            {/* Left Column: Sculptural Editorial Typography */}
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-extrabold tracking-[0.2em] uppercase text-[#FDE047]">
                {isId
                  ? 'Pembelajaran Layanan Global · Solidaritas Lintas Budaya'
                  : 'Global Service Learning · Cross-Cultural Solidarity'}
              </p>

              <h1 className="font-sans text-4xl sm:text-5xl lg:text-[60px] font-extrabold leading-[1.03] tracking-tight text-white [text-wrap:balance]">
                {isId ? 'Relawan Internasional, ' : 'International Volunteers, '}
                <span className="font-serif italic font-normal text-[#FDE047] block mt-1">
                  {isId ? 'Berjalan Bersama.' : 'Walking Together.'}
                </span>
              </h1>

              <p className="text-white/90 text-base sm:text-lg leading-relaxed max-w-xl">
                {isId
                  ? 'Makan bersama keluarga angkat di Indonesia, sore hari melukis bersama pemuda desa, dan persahabatan keseharian yang menjembatani benua melalui pelayanan dan pembelajaran timbal balik.'
                  : 'Shared meals with Indonesian host families, afternoons painting with village youth, and everyday friendships that bridge continents through service and mutual learning.'}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/75 pt-1">
                <span className="font-serif italic text-sm text-white/90">
                  {isId ? 'Program internasional MCC' : 'An MCC international program'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {isId
                    ? 'WIJNA — Mitra Internasional MCC di Indonesia'
                    : "WIJNA — MCC's International Partner in Indonesia"}
                </span>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-4">
                <a
                  href={gslConfig.gslOverviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] font-bold text-sm transition-colors whitespace-nowrap shrink-0 shadow-sm"
                >
                  <span>
                    {isId ? 'Jelajahi Global Service Learning MCC' : 'Explore MCC Global Service Learning'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() => scrollToSection('gsl-volunteer-stories')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-white hover:text-[#FDE047] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{isId ? 'Jelajahi Kisah Relawan' : 'Explore Volunteer Stories'}</span>
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Column: Layered Scrapbook Photographic Composition */}
            <div className="lg:col-span-6 relative min-h-[420px] sm:min-h-[490px] lg:min-h-[520px] flex items-center justify-center">
              {/* Main Tall Arched Portrait Anchor */}
              <button
                type="button"
                onClick={() =>
                  openPhotoLightbox(
                    youthCreativeCircleImg,
                    'International volunteers painting community storyboards with Indonesian youth in a wooden pavilion',
                    'Creative afternoon with neighborhood children under the bamboo joglo.',
                    'Yogyakarta · Indonesia'
                  )
                }
                className="relative z-10 w-[78%] sm:w-[66%] ml-auto mr-4 sm:mr-10 aspect-[3/4] rounded-t-[140px] rounded-b-2xl overflow-hidden shadow-2xl border-4 border-white/15 group cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047]"
              >
                <img
                  src={youthCreativeCircleImg}
                  alt="International volunteers painting and laughing with Indonesian children under a bamboo pavilion"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transition-none"
                 loading="lazy" decoding="async" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 bg-gradient-to-t from-black/80 via-black/30 to-transparent">
                  <p className="font-serif italic text-xs sm:text-sm text-[#FDE047]">
                    {isId ? 'Lingkar Kreatif Joglo' : 'Joglo Creative Circle'}
                  </p>
                  <p className="text-xs font-bold text-white mt-0.5">
                    {isId ? 'Yogyakarta · Pemuda & Kehidupan Komunitas' : 'Yogyakarta · Youth & Community Life'}
                  </p>
                </div>
              </button>

              {/* Floating Polaroid Card — Bottom Left Overlap */}
              <button
                type="button"
                onClick={() =>
                  openPhotoLightbox(
                    hostFamilyMealImg,
                    'International volunteer sharing a warm home-cooked dinner with an Indonesian host family',
                    isId
                      ? 'Tawa sore hari menikmati nasi hangat dan tempe masakan rumahan bersama keluarga angkat.'
                      : 'Evening laughter over warm rice and home-cooked tempeh with a host family.',
                    isId ? 'Beranda Keluarga Angkat · Jawa' : 'Host Family Veranda · Java'
                  )
                }
                className="absolute z-20 left-0 sm:left-2 bottom-2 sm:bottom-6 w-[54%] sm:w-[48%] bg-[#F9F8F4] p-2 pb-3.5 rounded-xl shadow-2xl -rotate-3 hover:rotate-0 transition-transform duration-300 motion-reduce:transition-none cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047]"
              >
                <div className="aspect-[4/3] rounded-lg overflow-hidden bg-stone-200">
                  <img
                    src={hostFamilyMealImg}
                    alt="International volunteer laughing around a wooden dinner table with an Indonesian host family"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                   loading="lazy" decoding="async" />
                </div>
                <div className="pt-2.5 px-1 flex items-center justify-between gap-2">
                  <span className="font-serif italic text-xs text-[#221F1F] truncate">
                    {isId ? '“Makan malam serasa di rumah.”' : '“Dinner felt like home.”'}
                  </span>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#165B68] shrink-0">
                    {isId ? 'Keluarga Angkat' : 'Host Family'}
                  </span>
                </div>
              </button>

              {/* Floating Square Craft Snapshot — Top Right Overlap */}
              <button
                type="button"
                onClick={() =>
                  openPhotoLightbox(
                    culturalBatikCraftImg,
                    'International volunteer learning traditional Javanese batik wax drawing beside an elder Indonesian artisan',
                    isId
                      ? 'Belajar mencanting batik garis demi garis bersama Ibu Sri di halaman pagi.'
                      : 'Learning batik canting line by line beside Ibu Sri in the morning courtyard.',
                    isId ? 'Jawa Tengah · Pertukaran Budaya' : 'Central Java · Cultural Exchange'
                  )
                }
                className="hidden sm:block absolute z-20 right-0 top-4 w-[34%] bg-[#F9F8F4] p-1.5 pb-3 rounded-xl shadow-xl rotate-3 hover:rotate-0 transition-transform duration-300 motion-reduce:transition-none cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047]"
              >
                <div className="aspect-square rounded-lg overflow-hidden bg-stone-200">
                  <img
                    src={culturalBatikCraftImg}
                    alt="Volunteer and Indonesian elder smiling while making traditional batik together"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                   loading="lazy" decoding="async" />
                </div>
                <p className="font-serif italic text-[11px] text-[#221F1F] pt-2 px-1 truncate">
                  {isId ? 'Batik & teh · Jawa Tengah' : 'Batik & tea · Central Java'}
                </p>
              </button>

              {/* Editorial Stamp Note */}
              <div className="hidden lg:flex absolute -bottom-5 right-6 z-30 bg-[#F8B416] text-[#221F1F] px-4 py-2.5 rounded-lg shadow-lg items-center gap-2 rotate-1">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="text-xs font-extrabold tracking-wide whitespace-nowrap">
                  {isId
                    ? '5 Komunitas Indonesia · 1 Perjalanan Bersama'
                    : '5 Indonesian Communities · 1 Shared Journey'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 2. SCULPTURAL EDITORIAL NUMBERS STRIP (EDITABLE VIA CMS)              */}
      {/* ===================================================================== */}
      <section className="relative bg-[#F9F8F4] py-12 sm:py-14 border-b border-stone-200 overflow-hidden">
        <div
          className="absolute top-0 right-0 w-[26%] max-w-[340px] h-full pointer-events-none opacity-[0.07]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={1} color="#165B68" />
        </div>
        <div
          className="absolute bottom-0 left-0 w-[20%] max-w-[260px] h-[75%] pointer-events-none opacity-[0.07]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#E09B0A" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-4 space-y-2">
              <p className="font-serif italic text-base sm:text-lg text-[#165B68]">
                {isId ? 'Jurnal persahabatan yang hidup' : 'A living journal of friendship'}
              </p>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {isId
                  ? 'Melintasi pulau, rumah keluarga angkat, dan lingkungan warga—setiap angka menandai percakapan nyata dan relasi yang dibawa pulang.'
                  : 'Across islands, host homes, and neighborhoods—each number marks real conversations and relationships carried home.'}
              </p>
            </div>

            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-6">
              {activeStats.map((stat, idx) => (
                <div
                  key={stat.id}
                  className={`flex flex-col ${idx > 0 ? 'sm:border-l sm:border-stone-200 sm:pl-6' : ''}`}
                >
                  <div className="font-sans text-4xl sm:text-5xl font-extrabold tabular-nums tracking-tight text-[#165B68] leading-none">
                    {stat.value}
                    {stat.suffix && (
                      <span className="text-[#E09B0A] ml-0.5">{stat.suffix}</span>
                    )}
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-600 mt-2.5">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 3. MCC OFFICIAL PROGRAMS — WIJNA SIGNATURE SPLIT-BLEED CAROUSEL       */}
      {/*    Matches WIJNA homepage split panel + overlapping yellow headline   */}
      {/* ===================================================================== */}
      <section
        aria-label="MCC Official Global Service Learning Programs"
        className="relative w-full min-h-[600px] lg:h-[620px] bg-[#177E8E] overflow-hidden select-none"
        onMouseEnter={() => setIsProgramSliderPaused(true)}
        onMouseLeave={() => setIsProgramSliderPaused(false)}
      >
        {programSlides.map((slide, index) => {
          const isActive = index === activeProgramIndex;
          return (
            <div
              key={slide.program.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 w-full h-full overflow-hidden transition-opacity duration-700 ${slide.panelBg} ${
                isActive ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {/* MOBILE / TABLET LAYOUT (< lg): Solid top panel + bottom full-bleed photo */}
              <div className="flex flex-col w-full h-full lg:hidden">
                <div className={`relative w-full ${slide.panelBg} px-6 sm:px-10 py-8 shrink-0 overflow-hidden`}>
                  <div
                    className="absolute bottom-0 left-0 w-[75%] h-[58%] pointer-events-none opacity-15"
                    aria-hidden="true"
                  >
                    <SymmetricalPattern variant={slide.patternVariant} color="#FFFFFF" />
                  </div>

                  <div className="relative z-10 space-y-3">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/80">
                      {t('gsl.officialProgramsBadge')} · {slide.indexLabel} / 03
                    </p>

                    <h2 className="font-sans text-2xl sm:text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-[#FDE047] text-balance">
                      {slide.headlineLine1} {slide.headlineLine2}
                    </h2>

                    <p className="text-white/95 text-xs sm:text-sm leading-[1.55] max-w-xl">
                      {slide.program.description}
                    </p>

                    <p className="text-[11px] font-medium text-white/80">
                      {slide.ownershipTag}
                    </p>

                    <div className="pt-2 flex flex-wrap items-center gap-2.5">
                      <a
                        href={slide.program.learnMoreUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`px-5 py-2.5 rounded-full bg-white hover:bg-[#FDE047] ${slide.btnText} hover:text-[#221F1F] font-bold text-xs tracking-tight transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm`}
                      >
                        <span>{t('gsl.exploreAtMcc', { program: slide.program.acronym })}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={handleNextProgram}
                        className="px-5 py-2.5 rounded-full border border-white/45 hover:border-white bg-white/5 hover:bg-white/15 text-white font-semibold text-xs tracking-tight transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      >
                        <span>{t('gsl.nextProgram')}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="relative w-full flex-1 min-h-[250px] overflow-hidden bg-stone-900">
                  <img
                    src={slide.photo}
                    alt={slide.program.imageAlt}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full ${slide.focalClasses} select-none`}
                   loading="lazy" decoding="async" />

                  <button
                    type="button"
                    onClick={handlePrevProgram}
                    aria-label="Previous MCC program"
                    className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] flex items-center justify-center shadow-md cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNextProgram}
                    aria-label="Next MCC program"
                    className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] flex items-center justify-center shadow-md cursor-pointer"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* DESKTOP LAYOUT (lg+): Left 37% Solid Color Panel + Right 63% Full-Bleed Photo */}
              <div className="hidden lg:block w-full h-full relative">
                <div className="absolute inset-0 flex flex-row">
                  {/* Left 37% Solid Brand Block with Bottom Symmetrical Batik Pattern */}
                  <div className={`w-[37%] h-full ${slide.panelBg} relative shrink-0 overflow-hidden`}>
                    <div
                      className="absolute bottom-0 left-0 w-[86%] h-[42%] pointer-events-none opacity-15"
                      aria-hidden="true"
                    >
                      <SymmetricalPattern variant={slide.patternVariant} color="#FFFFFF" />
                    </div>
                  </div>

                  {/* Right 63% Full-Bleed Documentary Photograph */}
                  <div className="w-[63%] h-full relative overflow-hidden bg-stone-900">
                    <img
                      src={slide.photo}
                      alt={slide.program.imageAlt}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full ${slide.focalClasses} select-none transition-transform duration-[6500ms] ease-out ${
                        isActive ? 'scale-100' : 'scale-105'
                      }`}
                     loading="lazy" decoding="async" />
                    <div className="absolute inset-0 pointer-events-none bg-linear-to-r from-black/45 via-black/15 to-transparent" />
                  </div>
                </div>

                {/* Foreground Layer: Overlapping Bold Yellow Headline + Left Copy & Dual Pills */}
                <div className="relative z-20 w-full h-full max-w-[1400px] mx-auto px-14 py-12 flex flex-col justify-center">
                  {/* Compact Program Selector Strip inside Left Column */}
                  <div className="flex items-center gap-4 mb-5 text-xs font-extrabold uppercase tracking-[0.16em] text-white/75">
                    {programSlides.map((tabSlide, tabIdx) => {
                      const isTabActive = tabIdx === activeProgramIndex;
                      return (
                        <button
                          key={tabSlide.program.id}
                          type="button"
                          onClick={() => {
                            setIsProgramSliderPaused(true);
                            setActiveProgramIndex(tabIdx);
                          }}
                          className={`pb-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                            isTabActive
                              ? 'text-[#FDE047] border-[#FDE047]'
                              : 'text-white/65 border-transparent hover:text-white'
                          }`}
                        >
                          {tabSlide.program.acronym}
                        </button>
                      );
                    })}
                  </div>

                  {/* Oversized Yellow Headline Overlapping Across the Seam */}
                  <div className="w-full max-w-[820px] xl:max-w-[900px] pr-8 mb-6 pointer-events-none">
                    <h2 className="font-sans text-[50px] xl:text-[58px] font-bold leading-[1.06] tracking-[-0.025em] text-[#FDE047] hero-headline-shadow text-balance">
                      {slide.headlineLine1}
                      <br />
                      {slide.headlineLine2}
                    </h2>
                  </div>

                  {/* Supporting Copy Strictly Inside Left 33% Panel */}
                  <div className="w-full max-w-[33%] mb-8 pr-6 space-y-2.5">
                    <p className="text-white/95 text-[15px] font-normal leading-[1.58]">
                      {slide.program.description}
                    </p>
                    <p className="text-xs font-semibold text-[#FDE047]/90">
                      {slide.ownershipTag}
                    </p>
                  </div>

                  {/* Dual Pill CTAs Matching WIJNA StorySlide */}
                  <div className="flex flex-wrap items-center gap-3.5">
                    <a
                      href={slide.program.learnMoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`px-7 py-3.5 rounded-full bg-white hover:bg-[#FDE047] ${slide.btnText} hover:text-[#221F1F] font-bold text-sm tracking-tight transition-colors duration-150 inline-flex items-center gap-2 whitespace-nowrap shrink-0 shadow-sm`}
                    >
                      <span>{t('gsl.exploreAtMcc', { program: slide.program.acronym })}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>

                    <button
                      type="button"
                      onClick={handleNextProgram}
                      className="px-6 py-3.5 rounded-full border border-white/45 hover:border-white bg-white/5 hover:bg-white/15 text-white font-semibold text-sm tracking-tight transition-colors duration-150 cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                    >
                      <span>{t('gsl.nextProgram')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Vertical Yellow Dots Navigation on Right Edge (Desktop, Matching WIJNA Hero) */}
        <div
          className="hidden lg:flex flex-col items-center gap-3.5 absolute right-6 top-1/2 -translate-y-1/2 z-30"
          role="tablist"
          aria-label="Select MCC official program slide"
        >
          {programSlides.map((slide, idx) => {
            const isSelected = idx === activeProgramIndex;
            return (
              <button
                key={slide.program.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={`Show ${slide.program.acronym}`}
                title={slide.program.acronym}
                onClick={() => {
                  setIsProgramSliderPaused(true);
                  setActiveProgramIndex(idx);
                }}
                className={`rounded-full transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'w-3 h-3 bg-[#F8B416] ring-4 ring-[#F8B416]/25'
                    : 'w-2 h-2 bg-[#F8B416]/45 hover:bg-[#F8B416]'
                }`}
              />
            );
          })}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4A. INCOMING TO INDONESIA: THE VOLUNTEER EXPERIENCE (YAMEN & SALT)    */}
      {/* ===================================================================== */}
      <section className="relative bg-white py-10 sm:py-14 overflow-hidden">
        {/* Signature WIJNA Batik Ornaments */}
        <div
          className="absolute -top-6 right-0 w-[32%] max-w-[440px] h-[64%] pointer-events-none opacity-[0.07]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={4} color="#165B68" />
        </div>
        <div
          className="absolute bottom-0 left-0 w-[26%] max-w-[360px] h-[54%] pointer-events-none opacity-[0.07]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={1} color="#177E8E" />
        </div>
        <div
          className="absolute bottom-0 right-0 w-[20%] max-w-[280px] h-[34%] pointer-events-none opacity-[0.08]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#E09B0A" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 space-y-7 lg:space-y-8">
          {/* Top Full-Width Editorial Header Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end pb-6 border-b border-stone-200">
            <div className="lg:col-span-6 space-y-2">
              <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#1E8A9E]">
                {isId ? 'Datang ke Indonesia · YAMEN & SALT' : 'Incoming to Indonesia · YAMEN & SALT'}
              </p>
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-[40px] font-extrabold leading-[1.06] tracking-tight text-[#1A242B] [text-wrap:balance]">
                {isId ? '11 Bulan untuk Hidup, Belajar, dan ' : '11 Months to Live, Learn, and '}
                <span className="font-serif italic font-normal text-[#165B68]">
                  {isId ? 'Berbagi Indonesia dengan Dunia.' : 'Share Indonesia with the World.'}
                </span>
              </h2>
            </div>

            <div className="lg:col-span-6 space-y-2">
              <p className="text-sm sm:text-[15px] font-semibold text-[#1A242B] leading-relaxed">
                {isId
                  ? 'Bagi peserta internasional yang datang ke Indonesia melalui YAMEN dan SALT — Indonesia lebih dari sekadar destinasi. Indonesia adalah negeri untuk dihayati, bahasa untuk dipeluk, dan keberagaman kisah yang menanti untuk ditemukan.'
                  : 'For international participants coming to Indonesia through YAMEN and SALT — Indonesia is more than a destination. It is a country to experience, a language to embrace, and a diversity of stories waiting to be discovered.'}
              </p>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {isId
                  ? 'Melalui perjalanan 11 bulan hidup bersama, imersi budaya, pembelajaran bahasa, dan keterlibatan komunitas, relawan YAMEN dan SALT mengenal Indonesia melampaui hal-hal yang biasa—merasakan ragam budaya, tradisi, nilai, dan realitas sehari-hari sembari membangun persahabatan lintas batas.'
                  : 'Through an 11-month journey of shared living, cultural immersion, language learning, and community engagement, YAMEN and SALT volunteers discover Indonesia beyond the familiar—experiencing its many cultures, traditions, values, and everyday realities while building friendships that cross borders.'}
              </p>
            </div>
          </div>

          {/* Interactive Storyboard: Sized to Fit Cleanly Inside One Viewport (~480–510px) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Left Column (6 cols): Signature WIJNA Brand Accordion (Matching EditorialDrawer) */}
            <div className="lg:col-span-6 space-y-2.5">
              {experienceChapters.map((chapter, idx) => {
                const isActive = idx === activeExperienceIndex;
                return (
                  <div
                    key={chapter.index}
                    className={`border ${chapter.borderClass} overflow-hidden`}
                  >
                    <button
                      type="button"
                      aria-expanded={isActive}
                      onClick={() => setActiveExperienceIndex(idx)}
                      className={`w-full relative ${chapter.headerBgClass} px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FDE047]`}
                    >
                      <div
                        className="absolute top-0 right-0 w-44 h-full pointer-events-none opacity-15"
                        aria-hidden="true"
                      >
                        <SymmetricalPattern
                          variant={chapter.patternVariant}
                          color={chapter.patternColor}
                        />
                      </div>

                      <div className="relative z-10 min-w-0">
                        <h3
                          className={`font-sans text-base sm:text-lg font-extrabold tracking-tight leading-snug ${chapter.titleClass}`}
                        >
                          <span className="mr-2 tabular-nums opacity-85">{chapter.index}.</span>
                          {chapter.title}
                        </h3>
                        <p className={`text-xs font-bold mt-0.5 truncate ${chapter.subtitleClass}`}>
                          {chapter.subtitle}
                        </p>
                      </div>

                      <span
                        className={`relative z-10 w-8 h-8 rounded-full ${chapter.chevronBgClass} flex items-center justify-center shrink-0`}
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
                        className={`${chapter.bodyBgClass} px-4 py-4 sm:px-5 sm:py-4.5 border-t ${chapter.bodyBorderClass}`}
                      >
                        <p className="text-[13px] sm:text-sm text-stone-700 leading-relaxed">
                          {chapter.summary}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right Column (6 cols): Compact Uncropped 16:9 Spotlight + 4 Tactile Polaroids */}
            <div className="lg:col-span-6 space-y-3">
              {/* Main Framed Editorial Spotlight */}
              {activeExperience && (
                <div className="relative">
                  <div
                    className="hidden sm:block absolute -inset-1.5 bg-[#F9F8F4] rounded-2xl border border-stone-200/80 -rotate-1 pointer-events-none"
                    aria-hidden="true"
                  />

                  <div className="relative bg-white p-2 sm:p-2.5 rounded-2xl border border-stone-200 shadow-md">
                    <button
                      type="button"
                      onClick={() =>
                        openPhotoLightbox(
                          activeExperience.photo,
                          activeExperience.photoAlt,
                          activeExperience.photoCaption,
                          activeExperience.photoLocation
                        )
                      }
                      className="relative block w-full aspect-[16/9] rounded-xl overflow-hidden bg-stone-100 group cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#165B68]"
                    >
                      {experienceChapters.map((chapter, idx) => {
                        const isCurrent = idx === activeExperienceIndex;
                        return (
                          <img
                            key={chapter.index}
                            src={chapter.photo}
                            alt={chapter.photoAlt}
                            referrerPolicy="no-referrer"
                            className={`absolute inset-0 w-full h-full object-cover ${getHeroFocalImageClasses(chapter.focal_position)} transition-opacity duration-300 ease-out motion-reduce:transition-none ${
                              isCurrent
                                ? 'opacity-100 group-hover:scale-[1.02] transition-transform'
                                : 'opacity-0 pointer-events-none'
                            }`}
                            loading="lazy"
                            decoding="async"
                          />
                        );
                      })}

                      {/* Clean Corner Archival Stamp */}
                      <div className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 bg-[#165B68]/90 backdrop-blur-xs text-white px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase shadow-sm">
                        <span className="font-serif italic text-[#FDE047] text-[11px] normal-case">
                          {activeExperience.index} / {String(experienceChapters.length).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true" className="opacity-40">·</span>
                        <span>{activeExperience.shortTag}</span>
                      </div>
                    </button>

                    {/* Editorial Paper Margin Caption Bar Below Image */}
                    <div className="pt-2.5 px-1 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-serif italic text-xs sm:text-[13px] text-[#1A242B] leading-snug truncate">
                          {activeExperience.photoCaption}
                        </p>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#1E8A9E] mt-0.5">
                          {activeExperience.photoLocation}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveExperienceIndex(
                              (prev) => (prev - 1 + experienceChapters.length) % experienceChapters.length
                            )
                          }
                          aria-label="Previous experience moment"
                          className="w-7 h-7 rounded-full border border-stone-200 hover:border-[#165B68] hover:bg-[#165B68] hover:text-white text-[#1A242B] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveExperienceIndex(
                              (prev) => (prev + 1) % experienceChapters.length
                            )
                          }
                          aria-label="Next experience moment"
                          className="w-7 h-7 rounded-full border border-stone-200 hover:border-[#165B68] hover:bg-[#165B68] hover:text-white text-[#1A242B] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Creative 4-Print Tactile Polaroid Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {experienceChapters.map((chapter, idx) => {
                  const isSelected = idx === activeExperienceIndex;
                  return (
                    <button
                      key={`polaroid-${chapter.index}`}
                      type="button"
                      onClick={() => setActiveExperienceIndex(idx)}
                      className={`bg-[#F9F8F4] p-1 pb-2 rounded-xl border transition-all duration-200 motion-reduce:transition-none text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#165B68] ${
                        isSelected
                          ? 'border-[#F8B416] ring-2 ring-[#F8B416]/40 shadow-sm -translate-y-0.5 rotate-0 bg-white'
                          : `border-stone-200 shadow-xs hover:shadow-sm hover:rotate-0 hover:-translate-y-0.5 ${chapter.tiltClass}`
                      }`}
                    >
                      <div className="aspect-[16/10] rounded-lg overflow-hidden bg-stone-200">
                        <img
                          src={chapter.photo}
                          alt={chapter.photoAlt}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${getHeroFocalImageClasses(chapter.focal_position)} transition-opacity duration-200 ${
                            isSelected ? 'opacity-100' : 'opacity-85 hover:opacity-100'
                          }`}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                      <div className="pt-1.5 px-1 flex items-center justify-between gap-1">
                        <span
                          className={`font-serif italic text-[10px] truncate ${
                            isSelected ? 'text-[#165B68] font-semibold' : 'text-stone-600'
                          }`}
                        >
                          {chapter.shortTag}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold tabular-nums shrink-0 ${
                            isSelected ? 'text-[#E09B0A]' : 'text-stone-400'
                          }`}
                        >
                          {chapter.index}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 4B. OUTBOUND FROM INDONESIA: YAMEN & IVEP (PHOTOS LEFT, COPY RIGHT)   */}
      {/* ===================================================================== */}
      <section className="relative bg-[#F9F8F4] py-10 sm:py-14 border-t border-stone-200 overflow-hidden">
        {/* Signature WIJNA Batik Ornaments */}
        <div
          className="absolute -top-6 left-0 w-[30%] max-w-[420px] h-[62%] pointer-events-none opacity-[0.08]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={3} color="#177E8E" />
        </div>
        <div
          className="absolute bottom-0 right-0 w-[32%] max-w-[440px] h-[60%] pointer-events-none opacity-[0.08]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={4} color="#165B68" />
        </div>
        <div
          className="absolute bottom-0 left-0 w-[22%] max-w-[300px] h-[36%] pointer-events-none opacity-[0.07]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#5E7432" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 space-y-7 lg:space-y-8">
          {/* Top Full-Width Editorial Header Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end pb-6 border-b border-stone-200">
            <div className="lg:col-span-6 space-y-2">
              <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#1E8A9E]">
                {isId ? 'Berangkat dari Indonesia · YAMEN & IVEP' : 'Outbound From Indonesia · YAMEN & IVEP'}
              </p>
              <h2 className="font-sans text-3xl sm:text-4xl lg:text-[40px] font-extrabold leading-[1.06] tracking-tight text-[#1A242B] [text-wrap:balance]">
                {isId ? '11 Bulan Melayani di Luar Negeri dan ' : '11 Months to Serve Abroad and '}
                <span className="font-serif italic font-normal text-[#165B68]">
                  {isId ? 'Belajar Lintas Budaya Global.' : 'Learn Across Global Cultures.'}
                </span>
              </h2>
            </div>

            <div className="lg:col-span-6 space-y-2">
              <p className="text-sm sm:text-[15px] font-semibold text-[#1A242B] leading-relaxed">
                {isId
                  ? 'Kaum muda Indonesia juga melangkah dalam pelayanan lintas budaya global—hidup dan belajar berdampingan dengan komunitas tuan rumah di Amerika Latin, Korea Selatan, Afrika, Kanada, dan Amerika Serikat.'
                  : 'Young Indonesian adults also step into global cross-cultural service—living and learning alongside host communities in Latin America, South Korea, Africa, Canada, and the United States.'}
              </p>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {isId
                  ? 'YAMEN menghubungkan kaum muda Anabaptis lintas gereja global untuk penempatan pelayanan lintas budaya selama satu tahun di luar negara asal, menumbuhkan pembelajaran bersama, persekutuan Kristen global, dan kepemimpinan di komunitas tuan rumah di Amerika Latin, Korea Selatan, dan Afrika—sementara IVEP mengundang peserta Indonesia untuk tinggal bersama keluarga angkat dan melayani selama satu tahun di Kanada dan Amerika Serikat.'
                  : 'YAMEN connects young Anabaptist adults across the global church for one-year cross-cultural service placements outside their home countries, nurturing mutual learning, global Christian fellowship, and leadership within host communities in Latin America, South Korea, and Africa—while IVEP invites Indonesian participants to live with host families and serve for a year in Canada and the United States.'}
              </p>
            </div>
          </div>

          {/* Mirrored Interactive Storyboard: Photos on LEFT, WIJNA Brand Accordion on RIGHT */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Left Column (6 cols): Compact Uncropped 16:9 Spotlight + 4 Tactile Polaroids */}
            <div className="lg:col-span-6 space-y-3">
              {activeOutboundExperience && (
                <div className="relative">
                  <div
                    className="hidden sm:block absolute -inset-1.5 bg-white rounded-2xl border border-stone-200/80 rotate-1 pointer-events-none"
                    aria-hidden="true"
                  />

                  <div className="relative bg-white p-2 sm:p-2.5 rounded-2xl border border-stone-200 shadow-md">
                    <button
                      type="button"
                      onClick={() =>
                        openPhotoLightbox(
                          activeOutboundExperience.photo,
                          activeOutboundExperience.photoAlt,
                          activeOutboundExperience.photoCaption,
                          activeOutboundExperience.photoLocation
                        )
                      }
                      className="relative block w-full aspect-[16/9] rounded-xl overflow-hidden bg-stone-100 group cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#165B68]"
                    >
                      {outboundChapters.map((chapter, idx) => {
                        const isCurrent = idx === activeOutboundIndex;
                        return (
                          <img
                            key={`outbound-img-${chapter.index}`}
                            src={chapter.photo}
                            alt={chapter.photoAlt}
                            referrerPolicy="no-referrer"
                            className={`absolute inset-0 w-full h-full object-cover ${getHeroFocalImageClasses(chapter.focal_position)} transition-opacity duration-300 ease-out motion-reduce:transition-none ${
                              isCurrent
                                ? 'opacity-100 group-hover:scale-[1.02] transition-transform'
                                : 'opacity-0 pointer-events-none'
                            }`}
                            loading="lazy"
                            decoding="async"
                          />
                        );
                      })}

                      {/* Clean Corner Archival Stamp */}
                      <div className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 bg-[#165B68]/90 backdrop-blur-xs text-white px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase shadow-sm">
                        <span className="font-serif italic text-[#FDE047] text-[11px] normal-case">
                          {activeOutboundExperience.index} / {String(outboundChapters.length).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true" className="opacity-40">·</span>
                        <span>{activeOutboundExperience.shortTag}</span>
                      </div>
                    </button>

                    {/* Editorial Paper Margin Caption Bar Below Image */}
                    <div className="pt-2.5 px-1 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-serif italic text-xs sm:text-[13px] text-[#1A242B] leading-snug truncate">
                          {activeOutboundExperience.photoCaption}
                        </p>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#1E8A9E] mt-0.5">
                          {activeOutboundExperience.photoLocation}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveOutboundIndex(
                              (prev) =>
                                (prev - 1 + outboundChapters.length) % outboundChapters.length
                            )
                          }
                          aria-label="Previous outbound destination"
                          className="w-7 h-7 rounded-full border border-stone-200 hover:border-[#165B68] hover:bg-[#165B68] hover:text-white text-[#1A242B] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveOutboundIndex(
                              (prev) => (prev + 1) % outboundChapters.length
                            )
                          }
                          aria-label="Next outbound destination"
                          className="w-7 h-7 rounded-full border border-stone-200 hover:border-[#165B68] hover:bg-[#165B68] hover:text-white text-[#1A242B] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Creative 4-Print Tactile Polaroid Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {outboundChapters.map((chapter, idx) => {
                  const isSelected = idx === activeOutboundIndex;
                  return (
                    <button
                      key={`outbound-polaroid-${chapter.index}`}
                      type="button"
                      onClick={() => setActiveOutboundIndex(idx)}
                      className={`bg-white p-1 pb-2 rounded-xl border transition-all duration-200 motion-reduce:transition-none text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#165B68] ${
                        isSelected
                          ? 'border-[#F8B416] ring-2 ring-[#F8B416]/40 shadow-sm -translate-y-0.5 rotate-0'
                          : `border-stone-200 shadow-xs hover:shadow-sm hover:rotate-0 hover:-translate-y-0.5 ${chapter.tiltClass}`
                      }`}
                    >
                      <div className="aspect-[16/10] rounded-lg overflow-hidden bg-stone-200">
                        <img
                          src={chapter.photo}
                          alt={chapter.photoAlt}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover ${getHeroFocalImageClasses(chapter.focal_position)} transition-opacity duration-200 ${
                            isSelected ? 'opacity-100' : 'opacity-85 hover:opacity-100'
                          }`}
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                      <div className="pt-1.5 px-1 flex items-center justify-between gap-1">
                        <span
                          className={`font-serif italic text-[10px] truncate ${
                            isSelected ? 'text-[#165B68] font-semibold' : 'text-stone-600'
                          }`}
                        >
                          {chapter.shortTag}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold tabular-nums shrink-0 ${
                            isSelected ? 'text-[#E09B0A]' : 'text-stone-400'
                          }`}
                        >
                          {chapter.index}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column (6 cols): Signature WIJNA Brand Accordion */}
            <div className="lg:col-span-6 space-y-2.5">
              {outboundChapters.map((chapter, idx) => {
                const isActive = idx === activeOutboundIndex;
                return (
                  <div
                    key={`outbound-accordion-${chapter.index}`}
                    className={`border ${chapter.borderClass} overflow-hidden`}
                  >
                    <button
                      type="button"
                      aria-expanded={isActive}
                      onClick={() => setActiveOutboundIndex(idx)}
                      className={`w-full relative ${chapter.headerBgClass} px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#FDE047]`}
                    >
                      <div
                        className="absolute top-0 right-0 w-44 h-full pointer-events-none opacity-15"
                        aria-hidden="true"
                      >
                        <SymmetricalPattern
                          variant={chapter.patternVariant}
                          color={chapter.patternColor}
                        />
                      </div>

                      <div className="relative z-10 min-w-0">
                        <h3
                          className={`font-sans text-base sm:text-lg font-extrabold tracking-tight leading-snug ${chapter.titleClass}`}
                        >
                          <span className="mr-2 tabular-nums opacity-85">{chapter.index}.</span>
                          {chapter.title}
                        </h3>
                        <p className={`text-xs font-bold mt-0.5 truncate ${chapter.subtitleClass}`}>
                          {chapter.subtitle}
                        </p>
                      </div>

                      <span
                        className={`relative z-10 w-8 h-8 rounded-full ${chapter.chevronBgClass} flex items-center justify-center shrink-0`}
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
                        className={`${chapter.bodyBgClass} px-4 py-4 sm:px-5 sm:py-4.5 border-t ${chapter.bodyBorderClass}`}
                      >
                        <p className="text-[13px] sm:text-sm text-stone-700 leading-relaxed">
                          {chapter.summary}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. VOLUNTEER STORIES — COMPACT 3-STORY HIGHLIGHT PREVIEW              */}
      {/* ===================================================================== */}
      <section
        id="gsl-volunteer-stories"
        className="relative bg-white py-14 sm:py-18 border-t border-stone-200 overflow-hidden"
      >
        <div
          className="absolute top-0 right-0 w-[28%] max-w-[380px] h-[60%] pointer-events-none opacity-[0.07]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#177E8E" />
        </div>
        <div
          className="absolute bottom-0 left-0 w-[26%] max-w-[360px] h-[55%] pointer-events-none opacity-[0.07]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={3} color="#165B68" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 lg:px-16 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#1E8A9E]">
                {isId ? 'Suara dari Perjalanan · Sorotan' : 'Voices From the Journey · Highlights'}
              </p>
              <h2 className="font-sans text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-tight text-[#1A242B] [text-wrap:balance]">
                {isId ? 'Berbeda Negara. ' : 'Different Countries. '}
                <span className="font-serif italic font-normal text-[#165B68]">
                  {isId ? 'Berbagi Pengalaman.' : 'Shared Experiences.'}
                </span>
              </h2>
            </div>

            <button
              type="button"
              onClick={onOpenVolunteersDirectory}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#165B68] hover:bg-[#104853] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
            >
              <span>{isId ? 'Kenali Semua Alumni & Relawan' : 'Meet All Alumni & Volunteers'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Compact 3-Story Highlight Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {highlightedVolunteers.map((vol) => (
              <article
                key={vol.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectVolunteerStory(vol.slug)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectVolunteerStory(vol.slug);
                  }
                }}
                className="group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#165B68] rounded-xl flex flex-col justify-between bg-[#F9F8F4] p-3.5 border border-stone-200/80 hover:border-[#165B68] transition-colors shadow-xs"
              >
                <div>
                  <div className="aspect-[16/10] rounded-lg overflow-hidden bg-stone-200">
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
                      <div className="w-full h-full bg-[#165B68] flex items-center justify-center">
                        <Globe2 className="w-8 h-8 text-[#FDE047]" />
                      </div>
                    )}
                  </div>

                  <div className="pt-3.5 px-1 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#1E8A9E]">
                      {vol.country} · {vol.placement_location}
                    </p>
                    <h3 className="font-sans text-lg font-extrabold text-[#1A242B] group-hover:text-[#165B68] transition-colors leading-snug">
                      {vol.name}
                    </h3>
                    <p className="font-serif italic text-[13.5px] text-stone-600 leading-relaxed line-clamp-2">
                      &ldquo;{vol.quote}&rdquo;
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
      {/* 6. MEET OUR SELECTION COMMITTEE — LARGE 4-PERSON STUDIO LINEUP         */}
      {/* ===================================================================== */}
      <section
        aria-label={isId ? 'Kenali Komite Seleksi Kami' : 'Meet Our Selection Committee'}
        className="relative bg-white pt-10 sm:pt-12 pb-0 border-t border-stone-200 overflow-hidden"
      >
        <div
          className="absolute top-0 left-0 w-[26%] max-w-[360px] h-[55%] pointer-events-none opacity-[0.06]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={4} color="#165B68" />
        </div>
        <div
          className="absolute top-0 right-0 w-[26%] max-w-[360px] h-[55%] pointer-events-none opacity-[0.06]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={1} color="#E09B0A" />
        </div>
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10">
          {/* Compact Header Row — Zero Wasted Vertical Gap */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 sm:pb-6">
            <div className="space-y-1 max-w-2xl">
              <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-[#1E8A9E]">
                {isId ? 'Hubungi Komite Seleksi Kami' : 'Get in Touch with Our Selection Committee'}
              </p>
              <h2 className="font-sans text-3xl sm:text-4xl font-extrabold leading-[1.06] tracking-tight text-[#1A242B] [text-wrap:balance]">
                {isId ? 'Kenali ' : 'Meet Our '}
                <span className="font-serif italic font-normal text-[#165B68]">
                  {isId ? 'Komite Seleksi Kami.' : 'Selection Committee.'}
                </span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onOpenDrawer('contact')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#165B68] hover:bg-[#104853] text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto shadow-xs"
            >
              <Mail className="w-4 h-4" />
              <span>{isId ? 'Hubungi Kami' : 'Get in Touch'}</span>
            </button>
          </div>

          {/* Large 4-Person Seamless Studio Group Lineup — Tight, Edge-to-Edge, No Wasted Space */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-0 sm:gap-x-1 lg:gap-x-0 gap-y-4 items-end">
            {selectionCommitteeMembers.slice(0, 4).map((member, idx) => {
              const isHighlighted = hoveredCommitteeId === member.id;
              const isDimmed = hoveredCommitteeId !== null && !isHighlighted;
              // Gentle editorial stagger matching the reference without creating blank vertical gaps
              const calloutOffsetClasses = [
                'lg:translate-y-0',
                'lg:translate-y-5',
                'lg:-translate-y-2',
                'lg:translate-y-3',
              ][idx % 4];
              const labelAlignClasses = [
                'items-start text-left pl-2 sm:pl-4 lg:pl-6',
                'items-center text-center',
                'items-center text-center',
                'items-end text-right pr-2 sm:pr-4 lg:pr-6',
              ][idx % 4];

              return (
                <button
                  key={member.id}
                  type="button"
                  onMouseEnter={() => setHoveredCommitteeId(member.id)}
                  onMouseLeave={() => setHoveredCommitteeId(null)}
                  onFocus={() => setHoveredCommitteeId(member.id)}
                  onBlur={() => setHoveredCommitteeId(null)}
                  onClick={() =>
                    openPhotoLightbox(
                      member.imageUrl,
                      member.imageAlt,
                      `${member.name} — ${member.committeeRole}. ${member.focusNote}`,
                      member.location
                    )
                  }
                  aria-label={`${member.name}, ${member.committeeRole}`}
                  className={`group relative flex flex-col justify-end h-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#165B68] rounded-t-xl transition-opacity duration-200 ${
                    isDimmed ? 'opacity-75' : 'opacity-100'
                  }`}
                >
                  {/* Floating Name + Role + Curved Dashed Arrow tucked directly into portrait headroom */}
                  <div
                    className={`relative z-20 w-full flex flex-col ${labelAlignClasses} ${calloutOffsetClasses} -mb-10 sm:-mb-14 lg:-mb-16`}
                  >
                    <span
                      className={`font-sans text-sm sm:text-base lg:text-[18px] font-extrabold leading-tight transition-colors ${
                        isHighlighted
                          ? 'text-[#165B68]'
                          : 'text-[#1E7A8C] group-hover:text-[#165B68]'
                      }`}
                    >
                      {member.name}
                    </span>
                    <span className="font-sans text-[11px] sm:text-xs lg:text-[13px] text-stone-500 font-medium leading-snug mt-0.5">
                      {member.committeeRole}
                    </span>

                    <CommitteeCalloutArrow
                      variant={idx}
                      className={`w-16 h-11 sm:w-20 sm:h-14 lg:w-24 lg:h-16 mt-0.5 transition-colors duration-200 ${
                        isHighlighted
                          ? 'text-[#E09B0A]'
                          : 'text-stone-400 group-hover:text-[#165B68]'
                      }`}
                    />
                  </div>

                  {/* Oversized Seamless Studio Cutout Standing Flush on Bottom Seam */}
                  <div className="relative z-10 w-full h-[270px] sm:h-[340px] lg:h-[400px] xl:h-[450px] flex items-end justify-center overflow-hidden">
                    {!failedImages[resolveGslAsset(member.imageUrl)] ? (
                      <img
                        src={resolveGslAsset(member.imageUrl)}
                        alt={member.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [resolveGslAsset(member.imageUrl)]: true }))
                        }
                        className={`w-[106%] max-w-none h-full object-contain object-bottom origin-bottom select-none transition-all duration-300 motion-reduce:transition-none ${
                          isHighlighted
                            ? 'grayscale-0 scale-[1.05]'
                            : 'grayscale-[85%] contrast-[1.04] scale-[1.02] group-hover:grayscale-0 group-hover:scale-[1.05]'
                        }`}
                       loading="lazy" decoding="async" />
                    ) : (
                      <div className="w-36 h-36 mb-8 rounded-full bg-stone-100 flex items-center justify-center">
                        <span className="font-sans text-2xl font-extrabold text-[#165B68]">
                          {member.name
                            .split(' ')
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join('')}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 8. FINAL EDITORIAL INVITATION: READY TO EXPERIENCE LIFE ACROSS CULTURES? */}
      {/* ===================================================================== */}
      <section className="relative bg-[#165B68] text-white py-16 sm:py-22 lg:py-26 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.1]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={4} color="#FFFFFF" />
        </div>

        {/* Floating Corner Documentary Snapshots Framing the Invitation */}
        <div
          className="hidden lg:block absolute left-8 top-12 w-44 aspect-[4/3] rounded-xl overflow-hidden shadow-2xl border-4 border-white/15 -rotate-6 opacity-90 pointer-events-none"
          aria-hidden="true"
        >
          <img
            src={hostFamilyMealImg}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
           loading="lazy" decoding="async" />
        </div>
        <div
          className="hidden lg:block absolute right-10 bottom-12 w-44 aspect-square rounded-xl overflow-hidden shadow-2xl border-4 border-white/15 rotate-6 opacity-90 pointer-events-none"
          aria-hidden="true"
        >
          <img
            src={culturalBatikCraftImg}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
           loading="lazy" decoding="async" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto px-6 sm:px-10 text-center space-y-6">
          <p className="text-xs font-extrabold tracking-[0.2em] uppercase text-[#FDE047]">
            {isId ? 'Mulai Perjalanan Lintas Budaya Anda' : 'Begin Your Cross-Cultural Journey'}
          </p>

          <h2 className="font-sans text-3xl sm:text-5xl lg:text-[54px] font-extrabold leading-[1.06] tracking-tight text-white [text-wrap:balance]">
            {isId ? 'Siap Merasakan Kehidupan Lintas Budaya?' : 'Ready to Experience Life Across Cultures?'}
          </h2>

          <p className="font-serif italic text-lg sm:text-xl text-white/90 max-w-xl mx-auto leading-relaxed">
            {isId
              ? 'Temukan kesempatan untuk melayani, belajar, berbagi pengalaman, dan membangun relasi lintas budaya.'
              : 'Discover opportunities to serve, learn, share experiences, and build relationships across cultures.'}
          </p>

          <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
            <a
              href={mccContactHref}
              target={gslConfig.mccOfficialEmail ? undefined : '_blank'}
              rel={gslConfig.mccOfficialEmail ? undefined : 'noopener noreferrer'}
              className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-[#F8B416] hover:bg-[#E5A209] text-[#221F1F] font-extrabold text-sm sm:text-base transition-colors shadow-lg whitespace-nowrap shrink-0"
            >
              <span>{isId ? 'Hubungi MCC' : 'Get in Touch with MCC'}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => onOpenDrawer('about')}
              className="inline-flex items-center gap-2 px-5 py-3.5 text-white hover:text-[#FDE047] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{isId ? 'Kenali WIJNA' : 'Discover WIJNA'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-8 mt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-2 text-xs text-white/75">
            <span>
              {isId
                ? 'Seluruh pertanyaan dan pendaftaran program GSL ditujukan langsung ke MCC.'
                : 'All GSL program inquiries and applications go directly to MCC.'}
            </span>
            <span className="hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span>
              {isId
                ? 'WIJNA adalah Mitra Internasional MCC di Indonesia.'
                : "WIJNA is MCC's International Partner in Indonesia."}
            </span>
          </div>
        </div>
      </section>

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
