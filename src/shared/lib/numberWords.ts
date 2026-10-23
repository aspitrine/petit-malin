import { at } from './collections';

const UNITS = [
  'zéro',
  'un',
  'deux',
  'trois',
  'quatre',
  'cinq',
  'six',
  'sept',
  'huit',
  'neuf',
  'dix',
  'onze',
  'douze',
  'treize',
  'quatorze',
  'quinze',
  'seize',
];

const TENS: Record<number, string> = { 2: 'vingt', 3: 'trente', 4: 'quarante', 5: 'cinquante', 6: 'soixante' };

function belowHundred(value: number): string[] {
  if (value < 17) return [at(UNITS, value)];
  if (value < 20) return ['dix', at(UNITS, value - 10)];
  const tens = Math.floor(value / 10);
  const unit = value % 10;
  // 70–79 and 90–99 count on from "soixante" and "quatre-vingt": soixante-douze, quatre-vingt-dix-sept.
  if (tens === 7) return unit === 1 ? ['soixante', 'et', 'onze'] : ['soixante', ...belowHundred(10 + unit)];
  if (tens === 8 || tens === 9) {
    if (value === 80) return ['quatre', 'vingts'];
    return ['quatre', 'vingt', ...belowHundred(value - 80)];
  }
  const word = TENS[tens] ?? '';
  if (unit === 0) return [word];
  return unit === 1 ? [word, 'et', 'un'] : [word, at(UNITS, unit)];
}

/**
 * A group of three digits. "Cents" and "vingts" take an s when they end the number or come before
 * "millions" / "milliards" (nouns), not before "mille" (invariable): deux-cents, deux-cent-mille, deux-cents-millions.
 */
function belowThousand(value: number, plural: boolean): string[] {
  const hundreds = Math.floor(value / 100);
  const rest = value % 100;
  const parts: string[] = [];
  if (hundreds === 1) parts.push('cent');
  if (hundreds > 1) parts.push(at(UNITS, hundreds), rest === 0 && plural ? 'cents' : 'cent');
  if (rest > 0) parts.push(...belowHundred(rest));
  if (!plural && parts[parts.length - 1] === 'vingts') parts.splice(-1, 1, 'vingt');
  return parts;
}

const LARGE = [
  { size: 1_000_000_000, singular: 'milliard', plural: 'milliards' },
  { size: 1_000_000, singular: 'million', plural: 'millions' },
];

/** French words for a whole number, in the 1990 reformed spelling taught at school (hyphens everywhere). */
export function numberInWords(value: number): string {
  if (value === 0) return at(UNITS, 0);
  const parts: string[] = [];
  let rest = value;
  for (const { size, singular, plural } of LARGE) {
    const count = Math.floor(rest / size);
    if (count > 0) parts.push(...belowThousand(count, true), count > 1 ? plural : singular);
    rest %= size;
  }
  const thousands = Math.floor(rest / 1000);
  if (thousands > 1) parts.push(...belowThousand(thousands, false));
  if (thousands > 0) parts.push('mille');
  if (rest % 1000 > 0) parts.push(...belowThousand(rest % 1000, true));
  return parts.join('-');
}
