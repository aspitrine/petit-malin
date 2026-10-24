import type { Difficulty } from '@/features/exercises/domain/types';
import { spokenSentence, type WordChoiceItem } from '@/features/exercises/domain/wordChoice';
import { picture, type PictureId } from '@/shared/visual/visual';

const DIETS_2 = ['herbivore', 'carnivore'];
const DIETS_3 = ['herbivore', 'carnivore', 'omnivore'];

/** "Le lapin" with its picture: herbivore, carnivore or omnivore? */
const diet =
  (level: Difficulty, choices: readonly string[]) =>
  (...rows: readonly (readonly [PictureId, string, string])[]): WordChoiceItem[] =>
    rows.map(([id, name, answer]) => ({ level, caption: name, answer, choices, prompt: [picture(id)] }));

type Row = readonly [caption: string, answer: string, ...traps: string[]];

/** Arrows are not read aloud: "herbe, lapin, …". */
const level =
  (difficulty: Difficulty) =>
  (...rows: readonly Row[]): WordChoiceItem[] =>
    rows.map(([caption, answer, ...traps]) => ({
      level: difficulty,
      caption,
      answer,
      choices: [answer, ...traps],
      spoken: spokenSentence(caption).replaceAll(' →', ','),
    }));

export const FOOD_INSTRUCTIONS: Record<Difficulty, string> = {
  1: 'Que mange cet animal : des plantes ou des animaux ?',
  2: 'Cet animal est-il herbivore, carnivore ou omnivore ?',
  3: 'Que mange cet animal ?',
  4: 'Dans cette chaîne alimentaire, qui manque ?',
  5: 'Quelle chaîne alimentaire est juste ? La flèche veut dire « est mangé par ».',
};

/** Diets, then what each animal eats, then food chains (the arrow reads "is eaten by"). */
export const FOOD_ITEMS: readonly WordChoiceItem[] = [
  ...diet(1, DIETS_2)(
    ['cow', 'la vache', 'herbivore'],
    ['rabbit', 'le lapin', 'herbivore'],
    ['wolf', 'le loup', 'carnivore'],
    ['sheep', 'le mouton', 'herbivore'],
    ['crocodile', 'le crocodile', 'carnivore'],
    ['owl', 'la chouette', 'carnivore'],
    ['horse', 'le cheval', 'herbivore'],
    ['frog', 'la grenouille', 'carnivore'],
    ['elephant', 'l’éléphant', 'herbivore'],
    ['chameleon', 'le caméléon', 'carnivore'],
  ),
  ...diet(2, DIETS_3)(
    ['bear', 'l’ours', 'omnivore'],
    ['pig', 'le cochon', 'omnivore'],
    ['hen', 'la poule', 'omnivore'],
    ['mouse', 'la souris', 'omnivore'],
    ['kangaroo', 'le kangourou', 'herbivore'],
    ['snail', 'l’escargot', 'herbivore'],
    ['ladybug', 'la coccinelle', 'carnivore'],
    ['hedgehog', 'le hérisson', 'carnivore'],
    ['butterfly', 'le papillon', 'herbivore'],
    ['cat', 'le chat', 'carnivore'],
  ),
  ...level(3)(
    ['La vache mange…', 'de l’herbe', 'des souris', 'des insectes'],
    ['La chouette mange…', 'des souris', 'des feuilles', 'des fruits'],
    ['La coccinelle mange…', 'des pucerons', 'des carottes', 'des poissons'],
    ['Le papillon mange…', 'le nectar des fleurs', 'des mouches', 'des graines de blé'],
    ['L’escargot mange…', 'des feuilles de salade', 'des vers de terre', 'des poissons'],
    ['Le hérisson mange…', 'des insectes et des vers', 'de l’herbe', 'des glands'],
    ['L’écureuil mange…', 'des noisettes', 'des lapins', 'des poissons'],
    ['La grenouille mange…', 'des mouches', 'des feuilles', 'des noisettes'],
    ['Le lapin mange…', 'des carottes et de l’herbe', 'des souris', 'des insectes'],
    ['Le requin mange…', 'des poissons', 'des algues', 'des fleurs'],
  ),
  ...level(4)(
    ['herbe → lapin → ___', 'renard', 'carotte', 'vache'],
    ['salade → ___ → hérisson', 'limace', 'loup', 'pomme'],
    ['graines → ___ → chouette', 'souris', 'requin', 'herbe'],
    ['___ → chenille → mésange', 'feuille', 'chat', 'renard'],
    ['algues → petit poisson → ___', 'gros poisson', 'herbe', 'lapin'],
    ['herbe → ___ → loup', 'mouton', 'carotte', 'requin'],
    ['___ → puceron → coccinelle', 'rosier', 'renard', 'souris'],
    ['blé → ___ → buse', 'mulot', 'vache', 'algue'],
    ['plancton → ___ → baleine', 'krill', 'herbe', 'loup'],
    ['gland → écureuil → ___', 'martre', 'puceron', 'blé'],
  ),
  ...level(5)(
    ['une chaîne de la prairie', 'herbe → lapin → renard', 'renard → lapin → herbe', 'lapin → herbe → renard'],
    ['une chaîne du jardin', 'salade → limace → hérisson', 'hérisson → limace → salade', 'limace → salade → hérisson'],
    [
      'une chaîne de la mer',
      'algues → crevette → poisson',
      'poisson → crevette → algues',
      'crevette → algues → poisson',
    ],
    [
      'une chaîne de la forêt',
      'feuille → chenille → mésange',
      'mésange → chenille → feuille',
      'chenille → feuille → mésange',
    ],
    ['une chaîne du champ', 'blé → mulot → buse', 'buse → mulot → blé', 'mulot → blé → buse'],
    ['une chaîne de la mare', 'algues → têtard → poisson', 'poisson → têtard → algues', 'têtard → algues → poisson'],
    [
      'une chaîne de la rose',
      'rosier → puceron → coccinelle',
      'coccinelle → puceron → rosier',
      'puceron → rosier → coccinelle',
    ],
    ['une chaîne de la savane', 'herbe → zèbre → lion', 'lion → zèbre → herbe', 'zèbre → herbe → lion'],
    [
      'une chaîne de la banquise',
      'poisson → phoque → ours blanc',
      'ours blanc → phoque → poisson',
      'phoque → poisson → ours blanc',
    ],
    ['une chaîne de l’océan', 'plancton → krill → baleine', 'baleine → krill → plancton', 'krill → plancton → baleine'],
  ),
];
