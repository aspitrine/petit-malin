import type { Difficulty } from '@/features/exercises/domain/types';
import type { WordChoiceItem } from '@/features/exercises/domain/wordChoice';

/** The classes offered at each level: the new one, and those it is mistaken for. */
const CLASSES: Record<Difficulty, readonly string[]> = {
  1: ['adjectif', 'adverbe', 'verbe'],
  2: ['préposition', 'adverbe', 'déterminant'],
  3: ['conjonction', 'préposition', 'adverbe'],
  4: ['adverbe', 'préposition', 'conjonction', 'adjectif'],
  5: ['adverbe', 'préposition', 'adjectif', 'nom'],
};

export interface WordClassItem extends WordChoiceItem {
  readonly word: string;
}

const level =
  (difficulty: Difficulty) =>
  (...rows: readonly (readonly [sentence: string, word: string, answer: string])[]): WordClassItem[] =>
    rows.map(([caption, word, answer]) => ({
      level: difficulty,
      caption,
      word,
      answer,
      choices: CLASSES[difficulty],
    }));

/** Adverbs, prepositions, coordinating conjunctions, then words whose class depends on the sentence. */
export const WORD_CLASS_ITEMS: readonly WordClassItem[] = [
  ...level(1)(
    ['Le chat marche lentement.', 'lentement', 'adverbe'],
    ['Le chat est lent.', 'lent', 'adjectif'],
    ['Elle chante très bien.', 'très', 'adverbe'],
    ['Il fait toujours ses devoirs.', 'toujours', 'adverbe'],
    ["J'ai un gros chien.", 'gros', 'adjectif'],
    ['Nous partons demain.', 'demain', 'adverbe'],
    ['La soupe est chaude.', 'chaude', 'adjectif'],
    ['Tu parles trop vite.', 'vite', 'adverbe'],
    ['Mon frère range sa chambre.', 'range', 'verbe'],
    ['Cette robe est jolie.', 'jolie', 'adjectif'],
    ['Elle danse joyeusement.', 'joyeusement', 'adverbe'],
    ['Les oiseaux chantent le matin.', 'chantent', 'verbe'],
  ),
  ...level(2)(
    ['Le chat dort sous la table.', 'sous', 'préposition'],
    ['Je vais souvent à la piscine.', 'souvent', 'adverbe'],
    ['Il joue avec son frère.', 'avec', 'préposition'],
    ["Le livre est sur l'étagère.", 'sur', 'préposition'],
    ['Elle boit son lait.', 'son', 'déterminant'],
    ["Je rentre après l'école.", 'après', 'préposition'],
    ['Il habite chez sa tante.', 'chez', 'préposition'],
    ['Le chien court dans le jardin.', 'dans', 'préposition'],
    ['Il parle doucement.', 'doucement', 'adverbe'],
    ['Elle a mangé une pomme.', 'une', 'déterminant'],
    ['Le train arrive bientôt.', 'bientôt', 'adverbe'],
    ['Nous lisons ces histoires.', 'ces', 'déterminant'],
  ),
  ...level(3)(
    ['Il pleut mais je sors.', 'mais', 'conjonction'],
    ['Veux-tu du lait ou du jus ?', 'ou', 'conjonction'],
    ['Léa et Tom jouent aux billes.', 'et', 'conjonction'],
    ['Il pleut, donc je prends mon parapluie.', 'donc', 'conjonction'],
    ['Je reste à la maison car je suis malade.', 'car', 'conjonction'],
    ['Je ne veux ni thé ni café.', 'ni', 'conjonction'],
    ['Il fait froid, pourtant il sort sans manteau.', 'pourtant', 'adverbe'],
    ['Elle range sa chambre avant le dîner.', 'avant', 'préposition'],
    ['Tom est petit, cependant il est fort.', 'cependant', 'adverbe'],
    ['Je suis fatigué, alors je me couche.', 'alors', 'adverbe'],
    ['Il mange pendant le film.', 'pendant', 'préposition'],
    ['Le chien dort près de la porte.', 'près de', 'préposition'],
  ),
  ...level(4)(
    ['Nous marchons ensemble vers la forêt.', 'ensemble', 'adverbe'],
    ['Le gâteau est bon mais trop sucré.', 'trop', 'adverbe'],
    ["Je mange une pomme car j'ai faim.", 'car', 'conjonction'],
    ['Il cache le trésor derrière le mur.', 'derrière', 'préposition'],
    ['Cette histoire est vraiment drôle.', 'drôle', 'adjectif'],
    ['Elle répond calmement à la question.', 'calmement', 'adverbe'],
    ['Le chat saute par la fenêtre.', 'par', 'préposition'],
    ['Il est tard, donc nous rentrons.', 'donc', 'conjonction'],
    ['Mes voisins sont gentils.', 'gentils', 'adjectif'],
    ['Il travaille beaucoup.', 'beaucoup', 'adverbe'],
    ['Elle part sans son sac.', 'sans', 'préposition'],
    ['Tu préfères le rouge ou le bleu ?', 'ou', 'conjonction'],
  ),
  ...level(5)(
    ['Il parle bas.', 'bas', 'adverbe'],
    ['Ce mur est bas.', 'bas', 'adjectif'],
    ['Elle tape fort sur le tambour.', 'fort', 'adverbe'],
    ['Mon père est fort.', 'fort', 'adjectif'],
    ['Les soldats gardent le fort.', 'fort', 'nom'],
    ['Passe devant moi.', 'devant', 'préposition'],
    ['Le devant de la maison est fleuri.', 'devant', 'nom'],
    ['Je suis arrivé avant toi.', 'avant', 'préposition'],
    ['Elle chante juste.', 'juste', 'adverbe'],
    ['Ce calcul est juste.', 'juste', 'adjectif'],
    ['Je mange après le bain.', 'après', 'préposition'],
    ['Le dîner est prêt, viens vite !', 'vite', 'adverbe'],
  ),
];
