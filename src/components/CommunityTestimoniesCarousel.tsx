import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SymmetricalPattern } from './SymmetricalPattern';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import { getHeroFocalImageClasses } from '../utils/heroFocal';
import { CommunityVoiceRecord } from '../types/cms';

export interface TestimonyItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  location: string;
  feedbackSource: string;
  associatedProject?: string;
  avatarUrl: string;
  activityImageUrl: string;
  activityCaption: string;
  focalPosition?: string;
  showQuote?: boolean;
  showName?: boolean;
  showRole?: boolean;
  showLocation?: boolean;
  showProject?: boolean;
}

// Additional 5 testimonies (total 10 max) specifically for the Give Peace a Chance header slider
const EXTRA_GIVE_PEACE_TESTIMONIES_EN: TestimonyItem[] = [
  {
    id: 'testimony-06',
    quote:
      'Our ancestral forest gardens and family grain reserves are now protected through participatory mapping. Young people in our village are proud again to care for heirloom seeds.',
    name: 'Mama Agustina W.',
    role: 'Customary Forest Garden Guardian',
    location: 'Keerom, Papua',
    feedbackSource: 'Community Learning Circle',
    avatarUrl:
      'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=400&q=75',
    activityImageUrl:
      'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=78',
    activityCaption: 'Customary forest garden preservation & local seed sovereignty in Papua',
    focalPosition: 'center',
    showQuote: true,
    showName: true,
    showRole: true,
    showLocation: true,
    showProject: true,
  },
  {
    id: 'testimony-07',
    quote:
      'Through our community radio network and village evacuation drills, residents on the volcano slopes now have emergency communication channels run directly by Nagari youth.',
    name: 'Andi Pratama',
    role: 'Nagari Disaster Preparedness Volunteer',
    location: 'Tanah Datar, West Sumatra',
    feedbackSource: 'Community Radio Network',
    avatarUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=75',
    activityImageUrl:
      'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=78',
    activityCaption: 'Youth- and community-led disaster preparedness in West Sumatra',
    focalPosition: 'center',
    showQuote: true,
    showName: true,
    showRole: true,
    showLocation: true,
    showProject: true,
  },
  {
    id: 'testimony-08',
    quote:
      'Every thread of naturally dyed cloth we weave together across faith communities is a living reminder that peace is nurtured through shared hands and everyday trust.',
    name: 'Ibu Elsye & Ibu Rahma',
    role: 'Tenun Gandong Master Weavers',
    location: 'Seram Island, Maluku',
    feedbackSource: 'Women’s Peace Forum',
    avatarUrl:
      'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=75',
    activityImageUrl:
      'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=1200&q=78',
    activityCaption: 'Interfaith weaving circle & natural botanical dyes in Maluku',
    focalPosition: 'center',
    showQuote: true,
    showName: true,
    showRole: true,
    showLocation: true,
    showProject: true,
  },
  {
    id: 'testimony-09',
    quote:
      'Replanting mangrove forests with fishers and coastal youth not only slows shoreline erosion—it brings back breeding grounds for crabs and reef fish.',
    name: 'Bapak Mateus L.',
    role: 'Customary Elder & Coastal Conservation Group',
    location: 'Lembata, East Nusa Tenggara',
    feedbackSource: 'Customary Coastal Deliberation',
    avatarUrl:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=75',
    activityImageUrl:
      'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=78',
    activityCaption: 'Coastal ecosystem & mangrove restoration alongside residents in Lembata',
    focalPosition: 'center',
    showQuote: true,
    showName: true,
    showRole: true,
    showLocation: true,
    showProject: true,
  },
  {
    id: 'testimony-10',
    quote:
      'Living and learning directly with village host families taught us that true solidarity is born from the humility to listen and walk side by side.',
    name: 'Clara & Rina',
    role: 'Global Service Learning Participants',
    location: 'Yogyakarta & Central Java',
    feedbackSource: 'Exchange Learning Reflection',
    avatarUrl:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=75',
    activityImageUrl:
      'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=78',
    activityCaption: 'Cross-cultural learning & community solidarity in rural villages',
    focalPosition: 'center',
    showQuote: true,
    showName: true,
    showRole: true,
    showLocation: true,
    showProject: true,
  },
];

const EXTRA_GIVE_PEACE_TESTIMONIES_ID: TestimonyItem[] = [
  {
    id: 'testimony-06',
    quote:
      'Kebun hutan adat dan lumbung pangan keluarga kami kini terlindungi melalui pemetaan partisipatif. Anak-anak muda di kampung kembali bangga merawat benih warisan leluhur.',
    name: 'Mama Agustina W.',
    role: 'Penjaga Kebun Hutan Adat',
    location: 'Keerom, Papua',
    feedbackSource: 'Lingkar Belajar Komunitas',
    avatarUrl:
      'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=400&q=75',
    activityImageUrl:
      'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=78',
    activityCaption: 'Pelestarian kebun hutan adat & kedaulatan benih lokal di Papua',
    focalPosition: 'center',
    showQuote: true,
    showName: true,
    showRole: true,
    showLocation: true,
    showProject: true,
  },
  {
    id: 'testimony-07',
    quote:
      'Melalui jaringan radio komunitas dan simulasi evakuasi desa, warga di lereng gunung kini memiliki jalur komunikasi darurat yang dikelola langsung oleh pemuda nagari.',
    name: 'Andi Pratama',
    role: 'Relawan Siaga Bencana Nagari',
    location: 'Tanah Datar, Sumatera Barat',
    feedbackSource: 'Jaringan Radio Komunitas',
    avatarUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=75',
    activityImageUrl:
      'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=78',
    activityCaption: 'Kesiapsiagaan bencana berbasis pemuda & warga di Sumatera Barat',
    focalPosition: 'center',
    showQuote: true,
    showName: true,
    showRole: true,
    showLocation: true,
    showProject: true,
  },
  {
    id: 'testimony-08',
    quote:
      'Setiap helai benang tenun pewarna alami yang kami pintal bersama perempuan lintas-iman menjadi pengingat hidup bahwa perdamaian dirawat lewat kerja tangan dan kepercayaan sehari-hari.',
    name: 'Ibu Elsye & Ibu Rahma',
    role: 'Master Penenun Tenun Gandong',
    location: 'Pulau Seram, Maluku',
    feedbackSource: 'Forum Damai Perempuan',
    avatarUrl:
      'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=75',
    activityImageUrl:
      'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=1200&q=78',
    activityCaption: 'Lingkar tenun lintas-iman & pewarna alami di Maluku',
    focalPosition: 'center',
    showQuote: true,
    showName: true,
    showRole: true,
    showLocation: true,
    showProject: true,
  },
  {
    id: 'testimony-09',
    quote:
      'Penanaman kembali hutan bakau oleh kelompok nelayan dan pemuda pesisir tidak hanya menahan abrasi pantai, tetapi juga mengembalikan tempat berkembang biaknya kepiting dan ikan karang.',
    name: 'Bapak Mateus L.',
    role: 'Tetua Adat & Kelompok Konservasi Pesisir',
    location: 'Lembata, NTT',
    feedbackSource: 'Musyawarah Pesisir Adat',
    avatarUrl:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=75',
    activityImageUrl:
      'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=78',
    activityCaption: 'Restorasi ekosistem pesisir & hutan bakau bersama warga di Lembata',
    focalPosition: 'center',
    showQuote: true,
    showName: true,
    showRole: true,
    showLocation: true,
    showProject: true,
  },
  {
    id: 'testimony-10',
    quote:
      'Tinggal dan belajar langsung bersama keluarga angkat di desa mengajarkan kami bahwa solidaritas sejati lahir dari kerendahan hati untuk mendengar dan berjalan beriringan.',
    name: 'Clara & Rina',
    role: 'Peserta Global Service Learning',
    location: 'Yogyakarta & Jawa Tengah',
    feedbackSource: 'Refleksi Pertukaran Belajar',
    avatarUrl:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=75',
    activityImageUrl:
      'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=78',
    activityCaption: 'Pembelajaran lintas-budaya & solidaritas komunitas di desa',
    focalPosition: 'center',
    showQuote: true,
    showName: true,
    showRole: true,
    showLocation: true,
    showProject: true,
  },
];

// 10 diverse yet cohesive editorial colors (Design Locked — Not Editable by Admin)
export const TESTIMONY_VECTOR_THEMES: {
  panelBg: string;
  headlineColor: string;
  patternVariant: 1 | 2 | 3 | 4;
  themeName: string;
}[] = [
  { panelBg: 'bg-[#8C3B2B]', headlineColor: 'text-[#FDE047]', patternVariant: 1, themeName: 'Terracotta Clay' },
  { panelBg: 'bg-[#28385E]', headlineColor: 'text-[#FDE047]', patternVariant: 2, themeName: 'Deep Archipelago Indigo' },
  { panelBg: 'bg-[#8A5A19]', headlineColor: 'text-[#FDE047]', patternVariant: 3, themeName: 'Spiced Amber Ochre' },
  { panelBg: 'bg-[#1E5641]', headlineColor: 'text-[#FDE047]', patternVariant: 4, themeName: 'Forest Emerald' },
  { panelBg: 'bg-[#5B2346]', headlineColor: 'text-[#FDE047]', patternVariant: 1, themeName: 'Woven Mulberry Plum' },
  { panelBg: 'bg-[#733E24]', headlineColor: 'text-[#FDE047]', patternVariant: 2, themeName: 'Cinnamon Burnt Sienna' },
  { panelBg: 'bg-[#1F4E68]', headlineColor: 'text-[#FDE047]', patternVariant: 3, themeName: 'Coastal Slate Blue' },
  { panelBg: 'bg-[#3D5A27]', headlineColor: 'text-[#FDE047]', patternVariant: 4, themeName: 'Highland Olive Moss' },
  { panelBg: 'bg-[#7A202E]', headlineColor: 'text-[#FDE047]', patternVariant: 1, themeName: 'Songket Crimson Garnet' },
  { panelBg: 'bg-[#156064]', headlineColor: 'text-[#FDE047]', patternVariant: 2, themeName: 'Deep Lagoon Teal' },
];

export function mapVoiceRecordToSlideItem(v: CommunityVoiceRecord): TestimonyItem {
  const useAnonPhoto = !v.allow_photo_display || v.use_anonymous_photo;
  const safeImageUrl = useAnonPhoto
    ? v.anonymous_image_url || '/branding/community-anon-landscape.svg'
    : v.image_url || v.anonymous_image_url || '/branding/community-anon-landscape.svg';

  const showName = v.show_name !== false && v.identity_display_mode !== 'hidden';
  const safeName = showName ? v.display_name || '' : '';

  return {
    id: v.id,
    quote: v.show_quote !== false ? v.quote : '',
    name: safeName,
    role: v.show_role !== false ? v.role_description : '',
    location: v.show_location !== false ? v.location : '',
    feedbackSource: v.show_project !== false ? v.project_name : '',
    associatedProject: v.show_project !== false ? v.project_name : '',
    avatarUrl: safeImageUrl,
    activityImageUrl: safeImageUrl,
    activityCaption:
      v.image_alt ||
      (useAnonPhoto
        ? 'Ilustrasi komunitas anonim tanpa identitas wajah'
        : 'Dokumentasi kegiatan bersama komunitas mitra WIJNA'),
    focalPosition: v.focal_position || 'center',
    showQuote: v.show_quote !== false,
    showName,
    showRole: v.show_role !== false,
    showLocation: v.show_location !== false,
    showProject: v.show_project !== false,
  };
}

export function splitVoicesHeadlineLines(rawTitle: string): string[] {
  const trimmed = String(rawTitle || 'The Voices\nThat Shape Our Work').trim();
  if (trimmed.includes('\n')) {
    return trimmed
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  }
  if (trimmed.toLowerCase() === 'the voices that shape our work') {
    return ['The Voices', 'That Shape Our Work'];
  }
  return [trimmed];
}

export function renderVoicesDescriptionWithCfmHighlight(rawDescription: string): React.ReactNode {
  const text = String(
    rawDescription ||
      'Through our Community Feedback Mechanism (CFM), we listen to community voices and use their feedback to make our work more responsive and accountable.'
  );
  const markers = [
    'Community Feedback Mechanism (CFM)',
    'Mekanisme Umpan Balik Komunitas (CFM)',
  ];
  for (const marker of markers) {
    const idx = text.indexOf(marker);
    if (idx !== -1) {
      const before = text.slice(0, idx);
      const after = text.slice(idx + marker.length);
      return (
        <>
          {before}
          <strong className="font-bold text-white">{marker}</strong>
          {after}
        </>
      );
    }
  }
  return text;
}

interface CommunityTestimoniesCarouselProps {
  isGivePeaceHeader?: boolean;
  onBackToHome?: () => void;
}

export const CommunityTestimoniesCarousel: React.FC<CommunityTestimoniesCarouselProps> = ({
  isGivePeaceHeader = false,
}) => {
  const { communityVoicesBundle, language, t } = useLocalizedCms();
  const sectionConfig = communityVoicesBundle?.section;

  const publishedSlideItems = useMemo(() => {
    const rawVoices = Array.isArray(communityVoicesBundle?.voices)
      ? communityVoicesBundle.voices
      : [];
    return rawVoices
      .filter((v) => v.status === 'published' && v.consent_confirmed === true)
      .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
      .map(mapVoiceRecordToSlideItem);
  }, [communityVoicesBundle?.voices]);

  const items = useMemo(() => {
    if (isGivePeaceHeader) {
      const extraPool =
        language === 'id'
          ? EXTRA_GIVE_PEACE_TESTIMONIES_ID
          : EXTRA_GIVE_PEACE_TESTIMONIES_EN;
      const combined = [...publishedSlideItems];
      for (const extra of extraPool) {
        if (combined.length >= 10) break;
        if (!combined.some((existing) => existing.id === extra.id)) {
          combined.push(extra);
        }
      }
      return combined.slice(0, 10);
    }
    return publishedSlideItems;
  }, [publishedSlideItems, isGivePeaceHeader, language]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const total = Math.max(1, items.length);
  const safeIndex = currentIndex % total;

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (total <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % total);
    }, 7000);
    return () => clearInterval(timer);
  }, [total]);

  // Hide homepage section if Admin deactivated it or if zero published+consented voices exist
  if (!isGivePeaceHeader && (sectionConfig?.is_active === false || items.length === 0)) {
    return null;
  }

  if (items.length === 0) {
    return null;
  }

  const headlineLines = splitVoicesHeadlineLines(
    sectionConfig?.section_title || 'The Voices\nThat Shape Our Work'
  );
  const eyebrowLabel =
    sectionConfig?.section_label || 'COMMUNITY FEEDBACK & BENEFICIARY VOICES';
  const sectionDescriptionNode = renderVoicesDescriptionWithCfmHighlight(
    sectionConfig?.section_description ||
      'Through our Community Feedback Mechanism (CFM), we listen to community voices and use their feedback to make our work more responsive and accountable.'
  );

  return (
    <section
      id={isGivePeaceHeader ? 'give-peace-testimonies-header' : 'community-testimonies-section'}
      aria-label="Beneficiary Testimonies and Community Feedback"
      className={`relative w-full overflow-hidden select-none bg-[#165B68] text-white ${
        isGivePeaceHeader
          ? 'h-[560px] sm:h-[550px] lg:h-[calc(100vh-80px)] lg:min-h-[560px]'
          : 'h-[580px] sm:h-[560px] lg:h-screen lg:min-h-[620px]'
      }`}
    >
      {items.map((slideItem, idx) => {
        const isActive = idx === safeIndex;
        const slideTheme = TESTIMONY_VECTOR_THEMES[idx % TESTIMONY_VECTOR_THEMES.length];
        const focalClasses = getHeroFocalImageClasses(slideItem.focalPosition);
        const roleLocationLine = [slideItem.role, slideItem.location].filter(Boolean).join(' · ');

        return (
          <div
            key={slideItem.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 w-full h-full overflow-hidden transition-opacity duration-500 ease-in-out ${slideTheme.panelBg} ${
              isActive
                ? 'opacity-100 z-10 pointer-events-auto'
                : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {/* =========================================================== */}
            {/* MOBILE / TABLET (< lg): Vector Panel + Full Photo           */}
            {/* =========================================================== */}
            <div className="flex flex-col w-full h-full lg:hidden">
              <div
                className={`relative w-full h-[330px] sm:h-[320px] ${slideTheme.panelBg} px-6 sm:px-10 py-6 flex flex-col justify-between shrink-0 overflow-hidden`}
              >
                <div
                  className="absolute bottom-0 right-0 w-[75%] h-[55%] pointer-events-none opacity-15"
                  aria-hidden="true"
                >
                  <SymmetricalPattern variant={slideTheme.patternVariant} color="#FFFFFF" />
                </div>

                {/* Pinned Top Header */}
                <div className="relative z-10 shrink-0">
                  <div className="inline-flex items-center text-[11px] font-extrabold tracking-[0.16em] uppercase text-[#FDE047] mb-1.5">
                    <span>
                      {isGivePeaceHeader
                        ? t('voices.givePeaceEyebrow')
                        : eyebrowLabel}
                    </span>
                  </div>

                  {isGivePeaceHeader ? (
                    <>
                      <h1
                        className={`font-sans text-3xl sm:text-4xl font-extrabold leading-[1.03] tracking-tight ${slideTheme.headlineColor}`}
                      >
                        {t('voices.givePeaceHeading')}
                      </h1>
                      <p className="text-white text-xs sm:text-sm font-bold mt-1">
                        {t('voices.givePeaceSubtitle')}
                      </p>
                    </>
                  ) : (
                    <>
                      <h2
                        className={`font-sans text-2xl sm:text-3xl font-extrabold leading-[1.05] tracking-tight ${slideTheme.headlineColor}`}
                      >
                        {headlineLines.map((line, lineIdx) => (
                          <span key={lineIdx} className="block">
                            {line}
                          </span>
                        ))}
                      </h2>
                      <p className="text-white/95 text-xs sm:text-sm leading-snug mt-1.5 max-w-xl">
                        {sectionDescriptionNode}
                      </p>
                    </>
                  )}
                </div>

                {/* Fixed-Height Quote Box */}
                <div className="relative z-10 h-[96px] sm:h-[92px] flex items-center overflow-hidden my-1.5">
                  {slideItem.quote && (
                    <p className="text-white text-xs sm:text-sm leading-relaxed line-clamp-4">
                      “{slideItem.quote}”
                    </p>
                  )}
                </div>

                {/* Pinned Bottom Attribution & Dots */}
                <div className="relative z-10 shrink-0 pt-2.5 border-t border-white/20 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    {slideItem.name && (
                      <div className="font-sans text-sm sm:text-base font-extrabold text-[#FDE047] truncate">
                        {slideItem.name}
                      </div>
                    )}
                    {roleLocationLine && (
                      <div className="text-xs text-white/90 font-medium truncate">
                        {roleLocationLine}
                      </div>
                    )}
                    {!slideItem.name && !roleLocationLine && slideItem.feedbackSource && (
                      <div className="text-xs text-white/85 font-bold uppercase tracking-wider truncate">
                        {slideItem.feedbackSource}
                      </div>
                    )}
                  </div>

                  {items.length > 1 && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      {items.map((dotItem, dotIdx) => (
                        <button
                          key={dotItem.id}
                          type="button"
                          onClick={() => setCurrentIndex(dotIdx)}
                          aria-label={`Jump to testimony ${dotIdx + 1}${dotItem.name ? `: ${dotItem.name}` : ''}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            dotIdx === safeIndex ? 'w-5 bg-[#FDE047]' : 'w-2 bg-white/40'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Full-Bleed Photo — Only Circular Arrow Buttons */}
              <div className="relative w-full flex-1 min-h-0 overflow-hidden bg-stone-900">
                <img
                  src={slideItem.activityImageUrl}
                  alt={slideItem.activityCaption}
                  className={`w-full h-full ${focalClasses} select-none transition-transform duration-700 ease-out ${
                    isActive ? 'scale-100' : 'scale-105'
                  }`}
                  referrerPolicy="no-referrer"
                 loading="lazy" decoding="async" />

                {items.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goToPrev}
                      aria-label="Previous testimony"
                      className="absolute bottom-4 right-16 z-20 w-10 h-10 rounded-full bg-[#F8B416] hover:bg-[#E5A209] active:scale-95 text-[#221F1F] flex items-center justify-center shadow-md transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={goToNext}
                      aria-label="Next testimony"
                      className="absolute bottom-4 right-4 z-20 w-10 h-10 rounded-full bg-[#F8B416] hover:bg-[#E5A209] active:scale-95 text-[#221F1F] flex items-center justify-center shadow-md transition-all cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* =========================================================== */}
            {/* DESKTOP (lg+): Split Vector + Full Photo Layer              */}
            {/* =========================================================== */}
            <div className="hidden lg:block w-full h-full relative">
              {/* Background Split Layer */}
              <div className="absolute inset-0 flex flex-row">
                {/* Left 43% Colorful Vector Block */}
                <div
                  className={`w-[43%] h-full ${slideTheme.panelBg} relative shrink-0 overflow-hidden`}
                >
                  <div
                    className="absolute top-0 left-0 w-[65%] h-[34%] pointer-events-none opacity-12"
                    aria-hidden="true"
                  >
                    <SymmetricalPattern variant={slideTheme.patternVariant} color="#FFFFFF" />
                  </div>
                  <div
                    className="absolute bottom-0 right-0 w-[82%] h-[42%] pointer-events-none opacity-15"
                    aria-hidden="true"
                  >
                    <SymmetricalPattern variant={slideTheme.patternVariant} color="#FFFFFF" />
                  </div>
                </div>

                {/* Right 57% Full-Bleed Matched Photo — Only Arrow Buttons */}
                <div className="w-[57%] h-full relative overflow-hidden bg-stone-900">
                  <img
                    src={slideItem.activityImageUrl}
                    alt={slideItem.activityCaption}
                    className={`w-full h-full ${focalClasses} select-none transition-transform duration-1000 ease-out ${
                      isActive ? 'scale-100' : 'scale-105'
                    }`}
                    referrerPolicy="no-referrer"
                   loading="lazy" decoding="async" />

                  <div className="absolute inset-0 pointer-events-none testimony-photo-scrim" />

                  {/* Bottom-Right Circular Prev & Next Arrow Buttons Only */}
                  {items.length > 1 && (
                    <div className="absolute bottom-7 right-9 z-20 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={goToPrev}
                        aria-label="Previous testimony"
                        className="w-11 h-11 rounded-full bg-[#F8B416] hover:bg-[#E5A209] active:scale-95 text-[#221F1F] flex items-center justify-center transition-all shadow-lg cursor-pointer group"
                      >
                        <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
                      </button>

                      <button
                        type="button"
                        onClick={goToNext}
                        aria-label="Next testimony"
                        className="w-11 h-11 rounded-full bg-[#F8B416] hover:bg-[#E5A209] active:scale-95 text-[#221F1F] flex items-center justify-center transition-all shadow-lg cursor-pointer group"
                      >
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Foreground Content Layer: Locked 3-Zone Vertical Architecture */}
              <div className="relative z-20 w-full h-full max-w-[1400px] mx-auto px-14 py-9 xl:py-11 flex flex-col justify-between pointer-events-none">
                {/* ZONE 1 (PINNED TOP): Eyebrow + Headline + Subtitle */}
                <div className="shrink-0">
                  <div className="inline-flex items-center text-xs font-extrabold tracking-[0.18em] uppercase text-[#FDE047] mb-2">
                    <span>
                      {isGivePeaceHeader
                        ? t('voices.givePeaceEyebrow')
                        : eyebrowLabel}
                    </span>
                  </div>

                  {isGivePeaceHeader ? (
                    <div className="w-full max-w-[980px] xl:max-w-[1080px] pr-6">
                      <h1
                        className={`font-sans text-[54px] xl:text-[68px] font-extrabold leading-[1.0] tracking-[-0.02em] ${slideTheme.headlineColor} hero-headline-shadow`}
                      >
                        {t('voices.givePeaceHeading')}
                      </h1>
                      <p className="font-sans text-lg xl:text-[22px] font-bold text-white mt-2 hero-headline-shadow">
                        {t('voices.givePeaceSubtitle')}
                      </p>
                    </div>
                  ) : (
                    <div className="w-full max-w-[980px] xl:max-w-[1140px] pr-6">
                      <h2
                        className={`font-sans text-[46px] xl:text-[56px] font-extrabold leading-[1.04] tracking-[-0.02em] ${slideTheme.headlineColor} hero-headline-shadow`}
                      >
                        {headlineLines.map((line, lineIdx) => (
                          <span key={lineIdx} className="block">
                            {line}
                          </span>
                        ))}
                      </h2>
                      <p className="font-sans text-sm xl:text-[15.5px] font-normal text-white/95 mt-3 max-w-[39%] pr-6 leading-relaxed">
                        {sectionDescriptionNode}
                      </p>
                    </div>
                  )}
                </div>

                {/* ZONE 2 (FIXED-HEIGHT QUOTE BOX): Quote transitions together with the slide */}
                <div className="w-full max-w-[39%] pr-6 h-[144px] xl:h-[156px] flex items-center overflow-hidden pointer-events-auto">
                  {slideItem.quote && (
                    <p className="text-white text-[15px] xl:text-[16.5px] font-normal leading-[1.58] line-clamp-5">
                      “{slideItem.quote}”
                    </p>
                  )}
                </div>

                {/* ZONE 3 (PINNED BOTTOM): Beneficiary Attribution + Quote Mark + Slide Dots */}
                <div className="w-full max-w-[39%] pr-6 shrink-0 pointer-events-auto">
                  <div className="pt-3.5 border-t border-white/20 flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      {slideItem.name && (
                        <div className="font-sans text-lg xl:text-xl font-extrabold text-[#FDE047] leading-snug">
                          {slideItem.name}
                        </div>
                      )}
                      {roleLocationLine && (
                        <div className="text-xs xl:text-sm text-white/95 font-medium mt-0.5 leading-snug">
                          {roleLocationLine}
                        </div>
                      )}
                      {slideItem.feedbackSource && (
                        <div className="text-[11px] font-bold uppercase tracking-wider text-white/75 mt-1">
                          {slideItem.feedbackSource}
                        </div>
                      )}
                    </div>

                    <span
                      className="font-serif text-5xl leading-none text-[#FDE047] select-none shrink-0 translate-y-2"
                      aria-hidden="true"
                    >
                      ”
                    </span>
                  </div>

                  {items.length > 1 && (
                    <div className="mt-3.5 flex items-center gap-2">
                      {items.map((dotItem, dotIdx) => {
                        const isDotActive = dotIdx === safeIndex;
                        return (
                          <button
                            key={dotItem.id}
                            type="button"
                            onClick={() => setCurrentIndex(dotIdx)}
                            className="p-0.5 cursor-pointer outline-none group"
                            aria-label={`Jump to testimony ${dotIdx + 1}${dotItem.name ? `: ${dotItem.name}` : ''}`}
                            aria-current={isDotActive ? 'true' : undefined}
                          >
                            <span
                              className={`block rounded-full transition-all duration-300 ${
                                isDotActive
                                  ? 'w-6 h-2 bg-[#FDE047]'
                                  : 'w-2 h-2 bg-white/40 group-hover:bg-white/75'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};
