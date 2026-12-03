import React, { useState, useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { SymmetricalPattern } from './SymmetricalPattern';
import { useLocalizedCms } from '../hooks/useLocalizedCms';
import peaceDialogueImg from '../assets/images/wijna_peace_dialogue_1795341858429.webp';
import livelihoodRecoveryImg from '../assets/images/wijna_livelihood_recovery_1795341858820.webp';
import localPartnershipImg from '../assets/images/wijna_local_partnership_1795341858747.webp';
import localActionImg from '../assets/images/pillar_local_action_1794491972067.webp';
import projectQualityImg from '../assets/images/pillar_project_quality_1794491973790.webp';
import learningImpactImg from '../assets/images/pillar_learning_impact_1794491975103.webp';

interface CollagePhoto {
  id: string;
  src: string;
  alt: string;
  aspectClass: string;
}

const COLLAGE_COLUMN_A: CollagePhoto[] = [
  {
    id: 'peace-dialogue',
    src: peaceDialogueImg,
    alt: 'Community elders, women leaders, and youth seated in a shaded village pavilion during a peacebuilding dialogue circle in Maluku',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'local-action',
    src: localActionImg,
    alt: 'Local community members and facilitators collaborating on grassroots peace and resilience initiatives',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'local-partnership',
    src: localPartnershipImg,
    alt: 'Women community leaders and civil society facilitators collaborating over village land and watershed maps in East Nusa Tenggara',
    aspectClass: 'aspect-[3/2]',
  },
];

const COLLAGE_COLUMN_B: CollagePhoto[] = [
  {
    id: 'livelihood-recovery',
    src: livelihoodRecoveryImg,
    alt: 'Local women cooperative members and field facilitators walking along terraced agroecology gardens in Central Sulawesi',
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'learning-impact',
    src: learningImpactImg,
    alt: 'Community reflection and shared learning session with local partners in Indonesia',
    aspectClass: 'aspect-[3/2]',
  },
  {
    id: 'project-quality',
    src: projectQualityImg,
    alt: 'Field accompaniment with local partners strengthening inclusive community resilience',
    aspectClass: 'aspect-[4/3]',
  },
];

export interface AccordionEntry {
  number: string;
  title: string;
  description: string;
}

interface EditorialAccordionListProps {
  items: AccordionEntry[];
  openMap: Record<string, boolean>;
  onToggle: (key: string) => void;
  idPrefix: string;
}

const EditorialAccordionList: React.FC<EditorialAccordionListProps> = ({
  items,
  openMap,
  onToggle,
  idPrefix,
}) => {
  return (
    <div className="border-t border-b border-stone-200 divide-y divide-stone-200">
      {items.map((item) => {
        const isOpen = Boolean(openMap[item.number]);
        const buttonId = `${idPrefix}-btn-${item.number}`;
        const panelId = `${idPrefix}-panel-${item.number}`;

        return (
          <div
            key={item.number}
            className={`transition-colors duration-200 ${
              isOpen ? 'bg-[#F9F8F4]/75' : 'bg-white hover:bg-[#F9F8F4]/55'
            }`}
          >
            <button
              id={buttonId}
              type="button"
              onClick={() => onToggle(item.number)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="w-full py-5 sm:py-6 px-3 sm:px-5 flex items-center justify-between gap-5 text-left cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#177E8E]"
            >
              <div className="flex items-baseline gap-4 sm:gap-6 min-w-0">
                <span
                  className={`font-sans tabular-nums text-xs font-extrabold tracking-[0.18em] shrink-0 transition-colors duration-200 ${
                    isOpen
                      ? 'text-[#177E8E]'
                      : 'text-stone-400 group-hover:text-[#177E8E]'
                  }`}
                >
                  {item.number}
                </span>
                <span
                  className={`font-sans text-[17px] sm:text-[19px] font-bold tracking-tight leading-snug transition-colors duration-200 ${
                    isOpen
                      ? 'text-[#165B68]'
                      : 'text-[#1A242B] group-hover:text-[#165B68]'
                  }`}
                >
                  {item.title}
                </span>
              </div>

              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors duration-200 ${
                  isOpen
                    ? 'bg-[#165B68]/10 text-[#165B68]'
                    : 'bg-transparent text-stone-400 group-hover:bg-stone-100 group-hover:text-[#165B68]'
                }`}
                aria-hidden="true"
              >
                <ChevronDown
                  className={`w-[18px] h-[18px] stroke-[2] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                    isOpen ? 'rotate-180' : 'rotate-0'
                  }`}
                />
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="pb-6 pt-0.5 pl-11 sm:pl-[66px] pr-8 sm:pr-12">
                  <p className="text-[15px] sm:text-[15.5px] text-stone-600 leading-[1.8] font-normal max-w-[66ch]">
                    {item.description}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

interface VisionMissionShowcaseProps {
  /** Whether to render the top institutional page title header (used on About / Vision & Mission view). */
  showPageHeader?: boolean;
}

export const VisionMissionShowcase: React.FC<VisionMissionShowcaseProps> = ({
  showPageHeader = true,
}) => {
  const { siteContent, language, t } = useLocalizedCms();
  const { visionStatement, missionStatements, whatWeDoItems } = siteContent.institutionalWork;

  const baseId = useId();
  const [openMissions, setOpenMissions] = useState<Record<string, boolean>>({});
  const [openPractices, setOpenPractices] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const allMissionsOpen =
    missionStatements.length > 0 &&
    missionStatements.every((item) => openMissions[item.number]);
  const allPracticesOpen =
    whatWeDoItems.length > 0 && whatWeDoItems.every((item) => openPractices[item.number]);

  const toggleMission = (key: string) => {
    setOpenMissions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAllMissions = () => {
    if (allMissionsOpen) {
      setOpenMissions({});
    } else {
      const next: Record<string, boolean> = {};
      missionStatements.forEach((item) => {
        next[item.number] = true;
      });
      setOpenMissions(next);
    }
  };

  const togglePractice = (key: string) => {
    setOpenPractices((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAllPractices = () => {
    if (allPracticesOpen) {
      setOpenPractices({});
    } else {
      const next: Record<string, boolean> = {};
      whatWeDoItems.forEach((item) => {
        next[item.number] = true;
      });
      setOpenPractices(next);
    }
  };

  return (
    <div className="space-y-14 sm:space-y-16">
      {/* Institutional Header (shown on dedicated About / Vision & Mission view) */}
      {showPageHeader && (
        <header className="max-w-3xl space-y-3">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#177E8E]">
            YAYASAN WAHANA WIJNAMURTI INDONESIA
          </p>
          <h2 className="font-sans text-3xl sm:text-4xl lg:text-[44px] text-[#1A242B] font-extrabold leading-[1.08] tracking-tight [text-wrap:balance]">
            {language === 'id' ? 'Visi & Misi' : 'Vision & Mission'}
          </h2>
        </header>
      )}

      {/* ================================================================= */}
      {/* 01 · OUR VISION — Singular Focal Anchor on Deep WIJNA Teal        */}
      {/* ================================================================= */}
      <section
        aria-label={t('drawer.about.visionLabel')}
        className="relative bg-[#165B68] text-white px-7 py-10 sm:px-12 sm:py-14 lg:px-14 lg:py-16 overflow-hidden"
      >
        <div
          className="absolute top-0 right-0 w-[48%] sm:w-[38%] h-full pointer-events-none opacity-[0.11]"
          aria-hidden="true"
        >
          <SymmetricalPattern variant={2} color="#FFFFFF" />
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <div className="lg:col-span-3 space-y-3 pt-1">
            <span className="block w-8 h-[2px] bg-[#F8B416]" aria-hidden="true" />
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#FDE047]">
              {t('drawer.about.visionLabel')}
            </p>
            <p className="text-xs font-medium text-white/65 tracking-wide">
              {language === 'id' ? 'Pernyataan Visi' : 'Vision Statement'}
            </p>
          </div>

          <div className="lg:col-span-9 space-y-7">
            <blockquote className="font-sans text-2xl sm:text-[30px] lg:text-[34px] text-white font-extrabold leading-[1.24] tracking-[-0.015em] [text-wrap:balance]">
              “{visionStatement}”
            </blockquote>

            <div className="pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs text-white/75 tracking-wider uppercase font-semibold">
              <span>Yayasan Wahana Wijnamurti Indonesia</span>
              <span className="text-[#FDE047]/90">
                {language === 'id'
                  ? 'Pendampingan · Perdamaian · Ketangguhan'
                  : 'Accompaniment · Peace · Resilience'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 02 · OUR MISSION — 4 Mission Pillars (Minimalist Accordion)       */}
      {/* ================================================================= */}
      <section aria-label={t('drawer.about.missionLabel')} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#177E8E]">
              {t('drawer.about.missionLabel')}
            </p>
            <h3 className="font-sans text-2xl sm:text-[28px] text-[#1A242B] font-extrabold leading-[1.15] tracking-tight [text-wrap:balance]">
              {t('vision.missionHeading')}
            </h3>
          </div>

          <div className="pt-2 flex items-center gap-4 text-xs">
            <span className="font-semibold text-stone-400 tabular-nums uppercase tracking-wider">
              {String(missionStatements.length).padStart(2, '0')}{' '}
              {language === 'id' ? 'Pilar Misi' : 'Mission Pillars'}
            </span>
            <span className="text-stone-300" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={toggleAllMissions}
              className="font-bold text-[#177E8E] hover:text-[#165B68] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:underline"
            >
              {allMissionsOpen ? t('vision.collapseAll') : t('vision.expandAll')}
            </button>
          </div>
        </div>

        <div className="lg:col-span-8">
          <EditorialAccordionList
            items={missionStatements}
            openMap={openMissions}
            onToggle={toggleMission}
            idPrefix={`${baseId}-mission`}
          />
        </div>
      </section>

      {/* ================================================================= */}
      {/* 03 · MISSION IN CONTEXT + FULL-BLEED MOVING PHOTO COLLAGE (RIGHT) */}
      {/* ================================================================= */}
      <section
        aria-label={t('vision.aboutMissionTag')}
        className="relative overflow-hidden border-t border-b border-stone-200/90 bg-gradient-to-br from-[#F9F8F4] via-[#FAF9F5] to-[#F2F6F7]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Column: Clean Editorial Prose Only */}
          <div className="relative lg:col-span-6 px-7 py-12 sm:px-11 sm:py-14 lg:px-14 lg:py-16 flex flex-col justify-center">
            {/* Whisper-quiet WIJNA motif anchor in bottom-left */}
            <div
              className="absolute -bottom-10 -left-10 w-[44%] max-w-[300px] aspect-square pointer-events-none opacity-[0.06]"
              aria-hidden="true"
            >
              <SymmetricalPattern variant={4} color="#165B68" />
            </div>

            <div className="relative z-10 space-y-6">
              <div className="space-y-3">
                <span className="block w-8 h-[2px] bg-[#F8B416]" aria-hidden="true" />
                <div className="space-y-1.5">
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#177E8E]">
                    {t('drawer.about.missionLabel')}
                  </p>
                  <h3 className="font-sans text-2xl sm:text-[28px] text-[#1A242B] font-extrabold leading-[1.18] tracking-tight">
                    {language === 'id' ? 'Tentang Misi Kami' : 'About Our Mission'}
                  </h3>
                </div>
              </div>

              <div className="space-y-4 max-w-[58ch]">
                <p className="text-[16px] sm:text-[16.5px] text-[#1A242B]/90 leading-[1.8] font-medium">
                  {t('vision.aboutMissionP1')}
                </p>
                <p className="text-[15px] sm:text-[15.5px] text-stone-600 leading-[1.85] font-normal">
                  {t('vision.aboutMissionP2')}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Full-Bleed Animated Moving Photo Collage (Pure Photography, Zero Text) */}
          <div
            className="collage-stage relative lg:col-span-6 h-[360px] sm:h-[430px] lg:h-auto lg:min-h-[500px] overflow-hidden bg-[#E7ECEC] border-t lg:border-t-0 lg:border-l border-stone-200/80"
            aria-label="Documentary photo collage of WIJNA community work"
          >
            <div className="absolute inset-0 grid grid-cols-2 gap-2.5 px-2.5 overflow-hidden">
              {/* Vertical Moving Column A (Upward) */}
              <div className="overflow-hidden">
                <div className="collage-track-up flex flex-col">
                  {[0, 1].map((dupIndex) => (
                    <div
                      key={`col-a-${dupIndex}`}
                      aria-hidden={dupIndex === 1}
                      className="flex flex-col gap-2.5 pb-2.5 shrink-0"
                    >
                      {COLLAGE_COLUMN_A.map((photo) => {
                        const isBroken = Boolean(failedImages[photo.id]);
                        return (
                          <div
                            key={`${photo.id}-${dupIndex}`}
                            className={`relative w-full ${photo.aspectClass} overflow-hidden bg-stone-200`}
                          >
                            {isBroken ? (
                              <div className="w-full h-full bg-[#165B68]/15" />
                            ) : (
                              <img
                                src={photo.src}
                                alt={dupIndex === 0 ? photo.alt : ''}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({ ...prev, [photo.id]: true }))
                                }
                                className="w-full h-full object-cover object-center"
                               decoding="async" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              {/* Vertical Moving Column B (Downward) */}
              <div className="overflow-hidden">
                <div className="collage-track-down flex flex-col">
                  {[0, 1].map((dupIndex) => (
                    <div
                      key={`col-b-${dupIndex}`}
                      aria-hidden={dupIndex === 1}
                      className="flex flex-col gap-2.5 pb-2.5 shrink-0"
                    >
                      {COLLAGE_COLUMN_B.map((photo) => {
                        const isBroken = Boolean(failedImages[photo.id]);
                        return (
                          <div
                            key={`${photo.id}-${dupIndex}`}
                            className={`relative w-full ${photo.aspectClass} overflow-hidden bg-stone-200`}
                          >
                            {isBroken ? (
                              <div className="w-full h-full bg-[#177E8E]/15" />
                            ) : (
                              <img
                                src={photo.src}
                                alt={dupIndex === 0 ? photo.alt : ''}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({ ...prev, [photo.id]: true }))
                                }
                                className="w-full h-full object-cover object-center"
                               decoding="async" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 04 · WHAT WE DO — 6 Core Practice Areas (Minimalist Accordion)    */}
      {/* ================================================================= */}
      <section aria-label={t('vision.whatWeDoTag')} className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#177E8E]">
              {language === 'id' ? 'Praktik Inti' : 'Core Practices'}
            </p>
            <h3 className="font-sans text-2xl sm:text-[28px] text-[#1A242B] font-extrabold leading-[1.15] tracking-tight">
              {language === 'id' ? 'Apa yang Kami Lakukan' : 'What We Do'}
            </h3>
          </div>

          <div className="pt-2 flex items-center gap-4 text-xs">
            <span className="font-semibold text-stone-400 tabular-nums uppercase tracking-wider">
              {String(whatWeDoItems.length).padStart(2, '0')}{' '}
              {language === 'id' ? 'Bidang Praktik' : 'Practice Areas'}
            </span>
            <span className="text-stone-300" aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              onClick={toggleAllPractices}
              className="font-bold text-[#177E8E] hover:text-[#165B68] transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:underline"
            >
              {allPracticesOpen ? t('vision.collapseAll') : t('vision.expandAll')}
            </button>
          </div>
        </div>

        <div className="lg:col-span-8">
          <EditorialAccordionList
            items={whatWeDoItems}
            openMap={openPractices}
            onToggle={togglePractice}
            idPrefix={`${baseId}-practice`}
          />
        </div>
      </section>
    </div>
  );
};
