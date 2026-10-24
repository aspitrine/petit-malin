import type { Difficulty } from '@/features/exercises/domain/types';
import type { WordChoiceItem } from '@/features/exercises/domain/wordChoice';
import { BLANK } from '@/shared/lib/text';

/** "un cheval, des ___": only the singular is read aloud, the plural would be heard ("des chevaux"). */
const pluralOf = (level: Difficulty, singular: string, answer: string, choices: readonly string[]): WordChoiceItem => ({
  level,
  caption: `${singular}, des ${BLANK}`,
  answer,
  choices,
  spoken: `${singular}.`,
});

const noun = (singular: string): string => singular.replace(/^une? /u, '');

/** "-al" and "-ail" words: "-aux" or a plain "-s". */
const aux =
  (level: Difficulty, plural: 'aux' | 's') =>
  (...singulars: string[]): WordChoiceItem[] =>
    singulars.map((singular) => {
      const word = noun(singular);
      const withAux = word.replace(/(al|ail)$/u, 'aux');
      return pluralOf(level, singular, plural === 'aux' ? withAux : `${word}s`, [withAux, `${word}s`]);
    });

/** "-eau", "-au", "-eu", "-ou" words: "-x" or "-s". */
const xOrS =
  (level: Difficulty, plural: 'x' | 's') =>
  (...singulars: string[]): WordChoiceItem[] =>
    singulars.map((singular) => {
      const word = noun(singular);
      return pluralOf(level, singular, `${word}${plural}`, [`${word}x`, `${word}s`]);
    });

const compound = (singular: string, plural: string, ...traps: string[]): WordChoiceItem =>
  pluralOf(5, singular, plural, [plural, ...traps]);

/**
 * Each level mixes a rule and its exceptions, so the ending must be thought about every time:
 * -al (chevaux, bals), -eau/-eu (bateaux, pneus), -ou (bijoux, trous), -ail (travaux, détails), compound words.
 */
export const PLURAL_WORDS: readonly WordChoiceItem[] = [
  ...aux(1, 'aux')('un cheval', 'un journal', 'un animal', 'un hôpital', 'un canal', 'un signal', 'un métal'),
  ...aux(1, 's')('un bal', 'un carnaval', 'un chacal', 'un festival', 'un récital', 'un régal'),
  ...xOrS(2, 'x')('un bateau', 'un gâteau', 'un oiseau', 'un cheveu', 'un jeu', 'un feu', 'un tuyau'),
  ...xOrS(2, 's')('un pneu', 'un bleu', 'un landau', 'un émeu', 'un sarrau'),
  ...xOrS(3, 'x')('un bijou', 'un caillou', 'un chou', 'un genou', 'un hibou', 'un joujou', 'un pou'),
  ...xOrS(3, 's')('un trou', 'un clou', 'un cou', 'un verrou', 'un kangourou', 'un bisou', 'un matou'),
  ...aux(4, 'aux')('un travail', 'un vitrail', 'un corail', 'un émail', 'un bail', 'un soupirail'),
  ...aux(4, 's')('un détail', 'un éventail', 'un rail', 'un portail', 'un chandail', 'un gouvernail'),
  compound('un chou-fleur', 'choux-fleurs', 'chou-fleurs', 'choux-fleur'),
  compound('un grand-père', 'grands-pères', 'grand-pères', 'grands-père'),
  compound('un arc-en-ciel', 'arcs-en-ciel', 'arc-en-ciels', 'arcs-en-ciels'),
  compound("un chef-d'œuvre", "chefs-d'œuvre", "chef-d'œuvres", "chefs-d'œuvres"),
  compound('une pomme de terre', 'pommes de terre', 'pomme de terres', 'pommes de terres'),
  compound('un coffre-fort', 'coffres-forts', 'coffre-forts', 'coffres-fort'),
  compound('un oiseau-mouche', 'oiseaux-mouches', 'oiseau-mouches', 'oiseaux-mouche'),
  compound('une chauve-souris', 'chauves-souris', 'chauve-souris', 'chauve-sourisses'),
  compound('un tire-bouchon', 'tire-bouchons', 'tires-bouchons', 'tire-bouchon'),
  compound('un rouge-gorge', 'rouges-gorges', 'rouge-gorges', 'rouges-gorge'),
  compound('un wagon-lit', 'wagons-lits', 'wagon-lits', 'wagons-lit'),
  compound('un timbre-poste', 'timbres-poste', 'timbre-postes', 'timbres-postes'),
];
