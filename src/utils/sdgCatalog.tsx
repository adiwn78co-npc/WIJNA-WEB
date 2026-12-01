import React from 'react';

export interface OfficialSdgDefinition {
  number: number;
  code: string;
  officialTitle: string;
  lines: string[];
  bgClass: string;
  labelSizeClass: string;
  renderIcon: () => React.ReactNode;
}

export interface LockedThematicCardTheme {
  overlayClass: string;
  previewSwatchClass: string;
  patternVariant: 1 | 2 | 3 | 4;
  themeName: string;
}

export const LOCKED_THEMATIC_AREA_THEMES: LockedThematicCardTheme[] = [
  {
    overlayClass: 'bg-[#177E8E]/90 group-hover:bg-[#136B79]/85',
    previewSwatchClass: 'bg-[#177E8E]',
    patternVariant: 2,
    themeName: 'WIJNA Teal Editorial',
  },
  {
    overlayClass: 'bg-[#C96A16]/90 group-hover:bg-[#B35C10]/85',
    previewSwatchClass: 'bg-[#C96A16]',
    patternVariant: 3,
    themeName: 'WIJNA Warm Ochre',
  },
  {
    overlayClass: 'bg-[#23353F]/92 group-hover:bg-[#1B2A32]/86',
    previewSwatchClass: 'bg-[#23353F]',
    patternVariant: 4,
    themeName: 'WIJNA Deep Slate',
  },
];

export function getLockedThematicAreaTheme(slotIndex: number): LockedThematicCardTheme {
  const safeIdx = Math.abs(Math.trunc(slotIndex)) % LOCKED_THEMATIC_AREA_THEMES.length;
  return LOCKED_THEMATIC_AREA_THEMES[safeIdx] || LOCKED_THEMATIC_AREA_THEMES[0];
}

export function getSdgGridColsClass(activeCount: number): string {
  switch (activeCount) {
    case 1:
      return 'grid-cols-1';
    case 2:
      return 'grid-cols-2';
    case 3:
      return 'grid-cols-3';
    case 4:
      return 'grid-cols-2 sm:grid-cols-4';
    case 5:
      return 'grid-cols-5';
    case 6:
      return 'grid-cols-3 sm:grid-cols-6';
    case 7:
      return 'grid-cols-4 sm:grid-cols-7';
    case 8:
      return 'grid-cols-4 sm:grid-cols-8';
    default:
      return 'grid-cols-3 sm:grid-cols-5 lg:grid-cols-6';
  }
}

const SHORT_2LINE_CLASS =
  'font-sans text-[6px] sm:text-[9px] md:text-[11px] lg:text-xs font-extrabold uppercase leading-[1.08] tracking-tight pt-0.5';
const MEDIUM_2LINE_CLASS =
  'font-sans text-[5.5px] sm:text-[8.5px] md:text-[10px] lg:text-[11.5px] font-extrabold uppercase leading-[1.06] tracking-tight pt-0.5';
const LONG_3LINE_CLASS =
  'font-sans text-[5.2px] sm:text-[8px] md:text-[9.5px] lg:text-[11px] font-extrabold uppercase leading-[1.04] tracking-tight pt-0.5';

export const OFFICIAL_UN_SDGS: OfficialSdgDefinition[] = [
  {
    number: 1,
    code: 'SDG 1',
    officialTitle: 'No Poverty',
    lines: ['NO', 'POVERTY'],
    bgClass: 'bg-[#E5243B]',
    labelSizeClass: SHORT_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 110 80" className="w-9 h-7 sm:w-14 sm:h-11 md:w-18 md:h-13 lg:w-22 lg:h-16" fill="white">
        <circle cx="24" cy="24" r="7" />
        <path d="M15 36 H33 L30 66 H18 Z" />
        <circle cx="55" cy="20" r="8" />
        <path d="M44 33 H66 L62 66 H48 Z" />
        <circle cx="86" cy="24" r="7" />
        <path d="M77 36 H95 L92 66 H80 Z" />
      </svg>
    ),
  },
  {
    number: 2,
    code: 'SDG 2',
    officialTitle: 'Zero Hunger',
    lines: ['ZERO', 'HUNGER'],
    bgClass: 'bg-[#DDA63A]',
    labelSizeClass: SHORT_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 100 90" className="w-8 h-8 sm:w-13 sm:h-13 md:w-16 md:h-16 lg:w-20 lg:h-20" fill="none">
        <path d="M22 48 H78 C76 68, 64 78, 50 78 C36 78, 24 68, 22 48 Z" fill="white" />
        <path d="M38 38 C36 28, 42 22, 40 14 M50 38 C48 28, 54 22, 52 14 M62 38 C60 28, 66 22, 64 14" stroke="white" strokeWidth="5.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: 3,
    code: 'SDG 3',
    officialTitle: 'Good Health and Well-Being',
    lines: ['GOOD HEALTH', 'AND WELL-BEING'],
    bgClass: 'bg-[#4C9F38]',
    labelSizeClass: MEDIUM_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 110 85" className="w-9 h-7 sm:w-14 sm:h-11 md:w-18 md:h-14 lg:w-22 lg:h-17" fill="none">
        <path d="M12 48 H34 L43 22 L55 68 L66 36 L74 48 H98" stroke="white" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    number: 4,
    code: 'SDG 4',
    officialTitle: 'Quality Education',
    lines: ['QUALITY', 'EDUCATION'],
    bgClass: 'bg-[#C5192D]',
    labelSizeClass: SHORT_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 110 85" className="w-9 h-7 sm:w-14 sm:h-11 md:w-18 md:h-14 lg:w-22 lg:h-17" fill="none">
        <path d="M18 22 L52 32 V70 L18 60 Z M86 22 L52 32 V70 L86 60 Z" stroke="white" strokeWidth="6.5" strokeLinejoin="round" />
        <path d="M96 20 V58" stroke="white" strokeWidth="6.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: 5,
    code: 'SDG 5',
    officialTitle: 'Gender Equality',
    lines: ['GENDER', 'EQUALITY'],
    bgClass: 'bg-[#FF3A21]',
    labelSizeClass: SHORT_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 100 100" className="w-8 h-8 sm:w-13 sm:h-13 md:w-16 md:h-16 lg:w-20 lg:h-20" fill="none">
        <circle cx="46" cy="46" r="22" stroke="white" strokeWidth="8" />
        <path d="M62 30 L80 12 M64 12 H80 V28" stroke="white" strokeWidth="8" strokeLinecap="square" strokeLinejoin="miter" />
        <path d="M46 68 V92 M34 81 H58" stroke="white" strokeWidth="8" strokeLinecap="square" />
        <path d="M36 41 H56 M36 51 H56" stroke="white" strokeWidth="6.5" strokeLinecap="square" />
      </svg>
    ),
  },
  {
    number: 6,
    code: 'SDG 6',
    officialTitle: 'Clean Water and Sanitation',
    lines: ['CLEAN WATER', 'AND SANITATION'],
    bgClass: 'bg-[#26BDE2]',
    labelSizeClass: MEDIUM_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 100 95" className="w-8 h-8 sm:w-13 sm:h-13 md:w-16 md:h-16 lg:w-20 lg:h-20" fill="none">
        <path d="M26 16 H74 L66 78 H34 Z" stroke="white" strokeWidth="6" strokeLinejoin="round" />
        <path d="M50 32 C42 44, 40 50, 40 56 C40 62, 44.5 66, 50 66 C55.5 66, 60 62, 60 56 C60 50, 58 44, 50 32 Z" fill="white" />
      </svg>
    ),
  },
  {
    number: 7,
    code: 'SDG 7',
    officialTitle: 'Affordable and Clean Energy',
    lines: ['AFFORDABLE AND', 'CLEAN ENERGY'],
    bgClass: 'bg-[#FCC30B]',
    labelSizeClass: MEDIUM_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 100 100" className="w-8 h-8 sm:w-13 sm:h-13 md:w-16 md:h-16 lg:w-20 lg:h-20" fill="none" stroke="white" strokeWidth="6.5" strokeLinecap="round">
        <circle cx="50" cy="50" r="18" />
        <path d="M50 14 V24 M50 76 V86 M14 50 H24 M76 50 H86 M25 25 L32 32 M68 68 L75 75 M75 25 L68 32 M32 68 L25 75" />
      </svg>
    ),
  },
  {
    number: 8,
    code: 'SDG 8',
    officialTitle: 'Decent Work and Economic Growth',
    lines: ['DECENT WORK AND', 'ECONOMIC GROWTH'],
    bgClass: 'bg-[#A21942]',
    labelSizeClass: MEDIUM_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 110 90" className="w-9 h-7 sm:w-14 sm:h-12 md:w-18 md:h-15 lg:w-22 lg:h-17" fill="white">
        <rect x="20" y="52" width="16" height="28" />
        <rect x="46" y="38" width="16" height="42" />
        <rect x="72" y="24" width="16" height="56" />
        <path d="M18 40 L48 22 L62 30 L88 12 M74 12 H88 V26" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    number: 9,
    code: 'SDG 9',
    officialTitle: 'Industry, Innovation and Infrastructure',
    lines: ['INDUSTRY, INNOVATION', 'AND INFRASTRUCTURE'],
    bgClass: 'bg-[#FD6925]',
    labelSizeClass: MEDIUM_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 100 100" className="w-8 h-8 sm:w-13 sm:h-13 md:w-16 md:h-16 lg:w-20 lg:h-20" fill="none" stroke="white" strokeWidth="6" strokeLinejoin="round">
        <rect x="22" y="48" width="26" height="26" />
        <rect x="52" y="48" width="26" height="26" />
        <rect x="37" y="22" width="26" height="26" />
      </svg>
    ),
  },
  {
    number: 10,
    code: 'SDG 10',
    officialTitle: 'Reduced Inequalities',
    lines: ['REDUCED', 'INEQUALITIES'],
    bgClass: 'bg-[#DD1367]',
    labelSizeClass: SHORT_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 100 100" className="w-8 h-8 sm:w-13 sm:h-13 md:w-16 md:h-16 lg:w-20 lg:h-20" fill="none">
        <circle cx="50" cy="50" r="30" stroke="white" strokeWidth="6.5" />
        <path d="M35 43 H65 M35 57 H65" stroke="white" strokeWidth="8" strokeLinecap="square" />
      </svg>
    ),
  },
  {
    number: 11,
    code: 'SDG 11',
    officialTitle: 'Sustainable Cities and Communities',
    lines: ['SUSTAINABLE CITIES', 'AND COMMUNITIES'],
    bgClass: 'bg-[#FD9D24]',
    labelSizeClass: MEDIUM_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 120 90" className="w-9 h-7 sm:w-15 sm:h-12 md:w-19 md:h-14 lg:w-23 lg:h-17" fill="white">
        <polygon points="10,52 24,36 38,52" />
        <rect x="12" y="54" width="24" height="28" />
        <rect x="20" y="64" width="8" height="18" fill="#FD9D24" />
        <rect x="42" y="18" width="24" height="64" />
        <rect x="46" y="24" width="6" height="6" fill="#FD9D24" />
        <rect x="56" y="24" width="6" height="6" fill="#FD9D24" />
        <rect x="46" y="34" width="6" height="6" fill="#FD9D24" />
        <rect x="56" y="34" width="6" height="6" fill="#FD9D24" />
        <rect x="46" y="44" width="6" height="6" fill="#FD9D24" />
        <rect x="56" y="44" width="6" height="6" fill="#FD9D24" />
        <rect x="46" y="54" width="6" height="6" fill="#FD9D24" />
        <rect x="56" y="54" width="6" height="6" fill="#FD9D24" />
        <rect x="46" y="64" width="6" height="6" fill="#FD9D24" />
        <rect x="56" y="64" width="6" height="6" fill="#FD9D24" />
        <polygon points="70,42 90,24 90,82 70,82" />
        <rect x="74" y="46" width="5" height="5" fill="#FD9D24" />
        <rect x="82" y="46" width="5" height="5" fill="#FD9D24" />
        <rect x="74" y="55" width="5" height="5" fill="#FD9D24" />
        <rect x="82" y="55" width="5" height="5" fill="#FD9D24" />
        <rect x="74" y="64" width="5" height="5" fill="#FD9D24" />
        <rect x="82" y="64" width="5" height="5" fill="#FD9D24" />
        <rect x="94" y="52" width="18" height="30" />
        <rect x="97" y="57" width="12" height="4" fill="#FD9D24" />
        <rect x="97" y="65" width="5" height="6" fill="#FD9D24" />
        <rect x="104" y="65" width="5" height="6" fill="#FD9D24" />
      </svg>
    ),
  },
  {
    number: 12,
    code: 'SDG 12',
    officialTitle: 'Responsible Consumption and Production',
    lines: ['RESPONSIBLE', 'CONSUMPTION', 'AND PRODUCTION'],
    bgClass: 'bg-[#BF8B2E]',
    labelSizeClass: LONG_3LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 120 80" className="w-9 h-7 sm:w-15 sm:h-11 md:w-19 md:h-13 lg:w-23 lg:h-16" fill="none">
        <path
          d="M36 26 C22 26, 14 35, 14 44 C14 53, 22 62, 36 62 C52 62, 68 26, 84 26 C98 26, 106 35, 106 44 C106 53, 98 62, 84 62 C68 62, 52 26, 36 26 Z"
          stroke="white"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    number: 13,
    code: 'SDG 13',
    officialTitle: 'Climate Action',
    lines: ['CLIMATE', 'ACTION'],
    bgClass: 'bg-[#3F7E44]',
    labelSizeClass: SHORT_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 120 80" className="w-9 h-7 sm:w-15 sm:h-11 md:w-19 md:h-13 lg:w-23 lg:h-16" fill="none">
        <path
          d="M8 40 C26 14, 94 14, 112 40 C94 66, 26 66, 8 40 Z"
          fill="white"
        />
        <circle cx="60" cy="40" r="19" fill="#3F7E44" />
        <path
          d="M48 30 C52 28, 57 31, 55 36 C53 40, 49 41, 47 45 C45 43, 44 35, 48 30 Z M63 26 C69 27, 74 33, 73 41 C71 46, 66 51, 62 48 C60 44, 65 40, 62 35 C59 32, 60 28, 63 26 Z"
          fill="white"
        />
      </svg>
    ),
  },
  {
    number: 14,
    code: 'SDG 14',
    officialTitle: 'Life Below Water',
    lines: ['LIFE', 'BELOW WATER'],
    bgClass: 'bg-[#0A97D9]',
    labelSizeClass: SHORT_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 120 85" className="w-9 h-7 sm:w-15 sm:h-11 md:w-19 md:h-14 lg:w-23 lg:h-17" fill="none">
        <path d="M16 24 C28 16, 40 32, 52 24 C64 16, 76 32, 88 24 C96 19, 102 22, 106 25" stroke="white" strokeWidth="6" strokeLinecap="round" />
        <path d="M26 54 C42 38, 68 38, 84 54 C68 70, 42 70, 26 54 Z M82 54 L98 42 V66 Z" fill="white" />
      </svg>
    ),
  },
  {
    number: 15,
    code: 'SDG 15',
    officialTitle: 'Life on Land',
    lines: ['LIFE', 'ON LAND'],
    bgClass: 'bg-[#56C02B]',
    labelSizeClass: SHORT_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 100 95" className="w-8 h-8 sm:w-13 sm:h-13 md:w-16 md:h-16 lg:w-20 lg:h-20" fill="white">
        <circle cx="50" cy="36" r="20" />
        <circle cx="36" cy="44" r="14" />
        <circle cx="64" cy="44" r="14" />
        <rect x="45" y="54" width="10" height="24" />
        <rect x="24" y="78" width="52" height="6" rx="2" />
      </svg>
    ),
  },
  {
    number: 16,
    code: 'SDG 16',
    officialTitle: 'Peace, Justice and Strong Institutions',
    lines: ['PEACE, JUSTICE', 'AND STRONG', 'INSTITUTIONS'],
    bgClass: 'bg-[#00689D]',
    labelSizeClass: LONG_3LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 110 95" className="w-8 h-7 sm:w-14 sm:h-12 md:w-17 md:h-15 lg:w-21 lg:h-18" fill="white">
        <path d="M26 30 C36 32, 46 40, 54 40 C58 32, 65 26, 76 26 C74 34, 77 41, 72 48 C66 56, 52 59, 38 56 C30 54, 23 58, 18 62 C20 53, 28 49, 28 44 C22 40, 19 34, 26 30 Z" />
        <path d="M75 26 L88 14 M82 19 L80 13 M85 22 L91 20" stroke="white" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M48 56 V68 M55 56 V68" stroke="white" strokeWidth="3.5" />
        <rect x="20" y="68" width="54" height="5.5" rx="2" />
        <rect x="68" y="60" width="16" height="22" rx="2" />
        <rect x="66" y="84" width="20" height="4" rx="1" />
      </svg>
    ),
  },
  {
    number: 17,
    code: 'SDG 17',
    officialTitle: 'Partnerships for the Goals',
    lines: ['PARTNERSHIPS', 'FOR THE GOALS'],
    bgClass: 'bg-[#19486A]',
    labelSizeClass: MEDIUM_2LINE_CLASS,
    renderIcon: () => (
      <svg viewBox="0 0 100 100" className="w-8 h-8 sm:w-13 sm:h-13 md:w-16 md:h-16 lg:w-20 lg:h-20" fill="none" stroke="white" strokeWidth="5.5">
        <circle cx="50" cy="33" r="16" />
        <circle cx="66" cy="45" r="16" />
        <circle cx="60" cy="64" r="16" />
        <circle cx="40" cy="64" r="16" />
        <circle cx="34" cy="45" r="16" />
      </svg>
    ),
  },
];

export function getOfficialSdgByNumber(sdgNumber: number): OfficialSdgDefinition {
  return (
    OFFICIAL_UN_SDGS.find((item) => item.number === Number(sdgNumber)) ||
    OFFICIAL_UN_SDGS.find((item) => item.number === 16)!
  );
}
