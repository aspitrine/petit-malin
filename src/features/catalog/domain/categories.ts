import type { Category } from './types';

/** Colours and icons are presentation concerns: see ui/theme. */
export const CATEGORIES: readonly Category[] = [
  { id: 'logic', title: 'Logique' },
  { id: 'code', title: 'Programmation' },
  { id: 'numbers', title: 'Maths' },
  { id: 'measures', title: 'Mesures' },
  { id: 'geometry', title: 'Géométrie' },
  { id: 'sounds', title: 'Sons' },
  { id: 'reading', title: 'Lecture' },
  { id: 'writing', title: 'Écriture' },
  { id: 'grammar', title: 'Grammaire' },
  { id: 'conjugation', title: 'Conjugaison' },
  { id: 'vocabulary', title: 'Vocabulaire' },
  { id: 'world', title: 'Le monde' },
];
