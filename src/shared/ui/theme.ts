import type { Tint } from '@/shared/visual/visual';

/** Warm paper tones inspired by Montessori wooden material. */
export const colors = {
  background: '#FBF6EE',
  surface: '#FFFFFF',
  surfaceSunken: '#F4ECDF',
  line: '#EADFCF',
  ink: '#2E2A45',
  inkSoft: '#5D5874',
  muted: '#9A94AE',
  primary: '#5B5BD6',
  primaryDark: '#3E3EB0',
  success: '#2FA36B',
  successSoft: '#DDF4E8',
  warning: '#E89A1C',
  warningSoft: '#FDF0D7',
  danger: '#E2554B',
  dangerSoft: '#FCE3E0',
  star: '#FFC233',
  starEmpty: '#E7DDCB',
  /** Montessori moveable alphabet: vowels in red, consonants in blue. */
  vowel: '#D9453B',
  consonant: '#2F5FD0',
};

/** Fill / shade pairs used to give vector shapes some volume. */
export const tintPalette: Record<Tint, { fill: string; shade: string }> = {
  red: { fill: '#F2584D', shade: '#C53C33' },
  blue: { fill: '#3D7BEA', shade: '#2A5BBF' },
  green: { fill: '#3CC37A', shade: '#279A5C' },
  yellow: { fill: '#FFC93C', shade: '#E0A512' },
  purple: { fill: '#9B6BE8', shade: '#7547C4' },
  orange: { fill: '#FF9840', shade: '#D9741F' },
  pink: { fill: '#FF7EB3', shade: '#E05791' },
};

export const fonts = {
  /** Rounded, friendly display face for titles and UI. */
  display: 'Fredoka_700Bold',
  displayMedium: 'Fredoka_600SemiBold',
  body: 'Fredoka_500Medium',
  /** Andika is designed for beginning readers (single-storey a and g, clear letterforms). */
  reading: 'Andika_700Bold',
  readingRegular: 'Andika_400Regular',
};

export const fontSize = { caption: 15, body: 18, lead: 21, title: 28, hero: 40 };

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };

export const radius = { sm: 10, md: 18, lg: 26, pill: 999 };

/** Children need large hit areas (Apple HIG minimum is 44pt; we go well beyond). */
export const MIN_TOUCH_SIZE = 64;

export const shadows = {
  card: '0px 6px 0px rgba(46, 42, 69, 0.08), 0px 12px 24px rgba(46, 42, 69, 0.08)',
  soft: '0px 4px 12px rgba(46, 42, 69, 0.10)',
};
