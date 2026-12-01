import { NavFontFamily, NavFontSize, NavFontWeight, NavigationMenuItem } from '../types/cms';

export const NAV_FONT_FAMILIES: { value: NavFontFamily; label: string; tailwindClass: string }[] = [
  { value: 'plus-jakarta', label: 'Plus Jakarta Sans (Default WIJNA)', tailwindClass: 'font-sans' },
  { value: 'newsreader', label: 'Newsreader (Editorial Serif)', tailwindClass: 'font-serif' },
  { value: 'dm-sans', label: 'DM Sans (Clean Geometric)', tailwindClass: 'font-dm-sans' },
  { value: 'outfit', label: 'Outfit (Modern Sans)', tailwindClass: 'font-outfit' },
  { value: 'lora', label: 'Lora (Classic Serif)', tailwindClass: 'font-lora' },
];

export const NAV_FONT_SIZES: { value: NavFontSize; label: string; tailwindClass: string }[] = [
  { value: '12px', label: '12px (Kecil / Submenu)', tailwindClass: 'text-xs' },
  { value: '13px', label: '13px (Kompak)', tailwindClass: 'text-[13px]' },
  { value: '14px', label: '14px (Default Menu Utama)', tailwindClass: 'text-sm' },
  { value: '15px', label: '15px (Sedang)', tailwindClass: 'text-[15px]' },
  { value: '16px', label: '16px (Besar)', tailwindClass: 'text-base' },
  { value: '18px', label: '18px (Ekstra Besar)', tailwindClass: 'text-lg' },
];

export const NAV_FONT_WEIGHTS: { value: NavFontWeight; label: string; tailwindClass: string }[] = [
  { value: 'normal', label: 'Normal (400)', tailwindClass: 'font-normal' },
  { value: 'medium', label: 'Medium (500)', tailwindClass: 'font-medium' },
  { value: 'semibold', label: 'Semi Bold (600)', tailwindClass: 'font-semibold' },
  { value: 'bold', label: 'Bold (700 — Default WIJNA)', tailwindClass: 'font-bold' },
  { value: 'extrabold', label: 'Extra Bold (800)', tailwindClass: 'font-extrabold' },
];

export function getNavFontFamilyClass(family?: NavFontFamily): string {
  const found = NAV_FONT_FAMILIES.find((f) => f.value === family);
  return found ? found.tailwindClass : 'font-sans';
}

export function getNavFontSizeClass(size?: NavFontSize): string {
  const found = NAV_FONT_SIZES.find((s) => s.value === size);
  return found ? found.tailwindClass : 'text-sm';
}

export function getNavFontWeightClass(weight?: NavFontWeight): string {
  const found = NAV_FONT_WEIGHTS.find((w) => w.value === weight);
  return found ? found.tailwindClass : 'font-bold';
}

export function getNavTypographyClasses(
  item: Pick<NavigationMenuItem, 'font_family' | 'font_size' | 'font_weight'>
): string {
  return `${getNavFontFamilyClass(item.font_family)} ${getNavFontSizeClass(item.font_size)} ${getNavFontWeightClass(item.font_weight)}`;
}

export function getNavFontFamilyLabel(family?: NavFontFamily): string {
  switch (family) {
    case 'newsreader':
      return 'Newsreader';
    case 'dm-sans':
      return 'DM Sans';
    case 'outfit':
      return 'Outfit';
    case 'lora':
      return 'Lora';
    default:
      return 'Plus Jakarta Sans';
  }
}

export function getNavFontWeightLabel(weight?: NavFontWeight): string {
  switch (weight) {
    case 'normal':
      return 'Normal';
    case 'medium':
      return 'Medium';
    case 'semibold':
      return 'Semi Bold';
    case 'extrabold':
      return 'Extra Bold';
    default:
      return 'Bold';
  }
}
