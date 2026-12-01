import { HeroFocalPreset } from '../types/cms';

export interface FocalPointOption {
  value: HeroFocalPreset;
  label: string;
  x: number;
  y: number;
}

export const HERO_FOCAL_PRESETS: FocalPointOption[] = [
  { value: 'top-left', label: 'Top Left', x: 0, y: 0 },
  { value: 'top-center', label: 'Top Center', x: 50, y: 0 },
  { value: 'top-right', label: 'Top Right', x: 100, y: 0 },
  { value: 'center-left', label: 'Center Left', x: 0, y: 50 },
  { value: 'center', label: 'Center', x: 50, y: 50 },
  { value: 'center-right', label: 'Center Right', x: 100, y: 50 },
  { value: 'bottom-left', label: 'Bottom Left', x: 0, y: 100 },
  { value: 'bottom-center', label: 'Bottom Center', x: 50, y: 100 },
  { value: 'bottom-right', label: 'Bottom Right', x: 100, y: 100 },
];

export function snapToFive(value: number): number {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 50));
  return Math.round(clamped / 5) * 5;
}

export function parseFocalPosition(focalValue?: string | null): {
  preset: HeroFocalPreset;
  x: number;
  y: number;
  label: string;
} {
  const raw = String(focalValue || 'center').trim().toLowerCase();

  const matchedPreset = HERO_FOCAL_PRESETS.find((p) => p.value === raw);
  if (matchedPreset) {
    return {
      preset: matchedPreset.value,
      x: matchedPreset.x,
      y: matchedPreset.y,
      label: matchedPreset.label,
    };
  }

  if (raw.startsWith('custom:')) {
    const coords = raw.replace('custom:', '').split(',');
    const parsedX = snapToFive(Number(coords[0]));
    const parsedY = snapToFive(Number(coords[1]));
    return {
      preset: 'custom',
      x: parsedX,
      y: parsedY,
      label: `Custom (${parsedX}%, ${parsedY}%)`,
    };
  }

  return {
    preset: 'center',
    x: 50,
    y: 50,
    label: 'Center',
  };
}

export function encodeCustomFocalPosition(x: number, y: number): string {
  const sx = snapToFive(x);
  const sy = snapToFive(y);
  const exactPreset = HERO_FOCAL_PRESETS.find((p) => p.x === sx && p.y === sy);
  if (exactPreset) {
    return exactPreset.value;
  }
  return `custom:${sx},${sy}`;
}

export function getHeroFocalImageClasses(focalValue?: string | null): string {
  const { x, y } = parseFocalPosition(focalValue);
  const sx = snapToFive(x);
  const sy = snapToFive(y);
  return `hero-focal-img focal-x-${sx} focal-y-${sy}`;
}

export function getHeroFocalPinClasses(focalValue?: string | null): string {
  const { x, y } = parseFocalPosition(focalValue);
  const sx = snapToFive(x);
  const sy = snapToFive(y);
  return `focal-pin focal-x-${sx} focal-y-${sy}`;
}

export function formatFileSize(bytes?: number | null): string {
  const num = Number(bytes) || 0;
  if (num <= 0) return '—';
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

// Locked WIJNA Hero Slide Themes (Design Locked — Not Editable by Admin)
export interface LockedSlideTheme {
  panelBg: string;
  headlineColor: string;
  btnText: string;
  patternVariant: 1 | 2 | 3 | 4;
  themeLabel: string;
}

export const LOCKED_SLIDE_THEMES: Record<string, LockedSlideTheme> = {
  '01': {
    panelBg: 'bg-[#1D7F92]',
    headlineColor: 'text-[#FDE047]',
    btnText: 'text-[#1D7F92]',
    patternVariant: 1,
    themeLabel: 'WIJNA Teal Editorial',
  },
  '02': {
    panelBg: 'bg-[#3C5D24]',
    headlineColor: 'text-[#FDE047]',
    btnText: 'text-[#3C5D24]',
    patternVariant: 2,
    themeLabel: 'WIJNA Olive Harmony',
  },
  '03': {
    panelBg: 'bg-[#480B2A]',
    headlineColor: 'text-[#FDE047]',
    btnText: 'text-[#480B2A]',
    patternVariant: 3,
    themeLabel: 'WIJNA Deep Plum',
  },
  '04': {
    panelBg: 'bg-[#165B68]',
    headlineColor: 'text-[#FDE047]',
    btnText: 'text-[#165B68]',
    patternVariant: 4,
    themeLabel: 'WIJNA Deep Maritime',
  },
  '05': {
    panelBg: 'bg-[#2C461A]',
    headlineColor: 'text-[#FDE047]',
    btnText: 'text-[#2C461A]',
    patternVariant: 2,
    themeLabel: 'WIJNA Forest Canopy',
  },
};

export function getLockedSlideTheme(slideNumberOrIndex: string | number): LockedSlideTheme {
  if (typeof slideNumberOrIndex === 'number') {
    const key = String((slideNumberOrIndex % 5) + 1).padStart(2, '0');
    return LOCKED_SLIDE_THEMES[key] || LOCKED_SLIDE_THEMES['01'];
  }
  const cleanNum = parseInt(String(slideNumberOrIndex), 10);
  if (Number.isFinite(cleanNum) && cleanNum >= 1) {
    const key = String(((cleanNum - 1) % 5) + 1).padStart(2, '0');
    return LOCKED_SLIDE_THEMES[key] || LOCKED_SLIDE_THEMES['01'];
  }
  return LOCKED_SLIDE_THEMES[slideNumberOrIndex] || LOCKED_SLIDE_THEMES['01'];
}
