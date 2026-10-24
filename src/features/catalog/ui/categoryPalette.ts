import type { CategoryId } from '../domain/types';

/** One colour family per category, used on cards, headers and game screens. */
export interface CategoryPalette {
  readonly strong: string;
  readonly dark: string;
  readonly soft: string;
}

export const categoryPalette: Record<CategoryId, CategoryPalette> = {
  logic: { strong: '#FF8A5B', dark: '#D9663A', soft: '#FFE8DD' },
  code: { strong: '#4F63B8', dark: '#35468F', soft: '#E3E7F6' },
  numbers: { strong: '#6A6FE0', dark: '#4C50C0', soft: '#E6E7FB' },
  measures: { strong: '#E0533D', dark: '#B83A26', soft: '#FCE2DC' },
  geometry: { strong: '#3B6FD4', dark: '#2850A6', soft: '#DFE8FA' },
  sounds: { strong: '#B062D6', dark: '#8E43B4', soft: '#F3E3FA' },
  reading: { strong: '#2FA5E8', dark: '#1B84C2', soft: '#DCF0FC' },
  writing: { strong: '#F5B321', dark: '#C98D0B', soft: '#FFF2D3' },
  grammar: { strong: '#E85D8A', dark: '#C23E6B', soft: '#FCE1EA' },
  conjugation: { strong: '#7CB342', dark: '#5A8F23', soft: '#EAF5DC' },
  vocabulary: { strong: '#B9845A', dark: '#946240', soft: '#F5E7DA' },
  world: { strong: '#1FA88F', dark: '#13836F', soft: '#DBF4EE' },
};
