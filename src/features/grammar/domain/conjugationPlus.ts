import { literals } from '@/shared/lib/collections';

import { AVOIR, ETRE, FAIRE, type Forms, type Person } from './conjugation';

/** CM tenses, on top of the CE ones. */
export const TENSES_PLUS = literals(
  'present',
  'simplePast',
  'pluperfect',
  'futurePerfect',
  'conditional',
  'imperative',
);
export type TensePlus = (typeof TENSES_PLUS)[number];

export const TENSE_PLUS_NAMES: Record<TensePlus, string> = {
  present: 'présent',
  simplePast: 'passé simple',
  pluperfect: 'plus-que-parfait',
  futurePerfect: 'futur antérieur',
  conditional: 'conditionnel présent',
  imperative: 'impératif présent',
};

/** The imperative has three persons only. */
export const IMPERATIVE_PERSONS = literals('tu', 'nous', 'vous');
export type ImperativePerson = (typeof IMPERATIVE_PERSONS)[number];

/** In CM, the simple past is learnt at the third persons. */
export const SIMPLE_PAST_PERSONS = literals('il', 'ils');
export type SimplePastPerson = (typeof SIMPLE_PAST_PERSONS)[number];

export type VerbGroup = 1 | 2 | 3;

export interface VerbPlus {
  readonly infinitive: string;
  readonly group: VerbGroup;
  readonly complement: string;
  readonly present: Forms;
  readonly simplePast: Record<SimplePastPerson, string>;
  /** "chanter" → "chanter", "venir" → "viendr": the future and the conditional are built on it. */
  readonly futureStem: string;
  /** Compound tenses use "avoir": verbs conjugated with "être" are left out. */
  readonly participle: string;
  /** "être", "avoir", "pouvoir" have no everyday imperative here. */
  readonly hasImperative: boolean;
}

const forms = (je: string, tu: string, il: string, nous: string, vous: string, ils: string): Forms => ({
  je,
  tu,
  il,
  nous,
  vous,
  ils,
});

const IMPERFECT_ENDINGS = forms('ais', 'ais', 'ait', 'ions', 'iez', 'aient');
const FUTURE_AVOIR = AVOIR.future;
const IMPERFECT_AVOIR = AVOIR.imperfect;

/** 1st group: "chanter". No "-ger", "-cer", "-yer" nor stem changes. */
function firstGroup(infinitive: string, complement: string): VerbPlus {
  const stem = infinitive.slice(0, -2);
  return {
    infinitive,
    group: 1,
    complement,
    present: forms(`${stem}e`, `${stem}es`, `${stem}e`, `${stem}ons`, `${stem}ez`, `${stem}ent`),
    simplePast: { il: `${stem}a`, ils: `${stem}èrent` },
    futureStem: infinitive,
    participle: `${stem}é`,
    hasImperative: true,
  };
}

/** 2nd group: "finir, nous finissons". */
function secondGroup(infinitive: string, complement: string): VerbPlus {
  const stem = infinitive.slice(0, -2);
  return {
    infinitive,
    group: 2,
    complement,
    present: forms(`${stem}is`, `${stem}is`, `${stem}it`, `${stem}issons`, `${stem}issez`, `${stem}issent`),
    simplePast: { il: `${stem}it`, ils: `${stem}irent` },
    futureStem: infinitive,
    participle: `${stem}i`,
    hasImperative: true,
  };
}

const thirdGroup = (
  infinitive: string,
  complement: string,
  present: Forms,
  simplePast: readonly [string, string],
  futureStem: string,
  participle: string,
  hasImperative = true,
): VerbPlus => ({
  infinitive,
  group: 3,
  complement,
  present,
  simplePast: { il: simplePast[0], ils: simplePast[1] },
  futureStem,
  participle,
  hasImperative,
});

export const VERBS_PLUS: readonly VerbPlus[] = [
  firstGroup('chanter', 'une chanson'),
  firstGroup('jouer', 'aux cartes'),
  firstGroup('regarder', 'le ciel'),
  firstGroup('dessiner', 'un château'),
  firstGroup('écouter', 'la radio'),
  firstGroup('fermer', 'la fenêtre'),
  secondGroup('finir', 'le puzzle'),
  secondGroup('choisir', 'un livre'),
  secondGroup('remplir', 'la bouteille'),
  secondGroup('réussir', "l'exercice"),
  secondGroup('saisir', 'la corde'),
  thirdGroup(
    'prendre',
    'le train',
    forms('prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'),
    ['prit', 'prirent'],
    'prendr',
    'pris',
  ),
  thirdGroup(
    'voir',
    'la mer',
    forms('vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'),
    ['vit', 'virent'],
    'verr',
    'vu',
  ),
  thirdGroup('faire', 'un gâteau', FAIRE.present, ['fit', 'firent'], 'fer', 'fait'),
  thirdGroup(
    'dire',
    'la vérité',
    forms('dis', 'dis', 'dit', 'disons', 'dites', 'disent'),
    ['dit', 'dirent'],
    'dir',
    'dit',
  ),
  thirdGroup(
    'mettre',
    'un manteau',
    forms('mets', 'mets', 'met', 'mettons', 'mettez', 'mettent'),
    ['mit', 'mirent'],
    'mettr',
    'mis',
  ),
  thirdGroup(
    'lire',
    'une histoire',
    forms('lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent'),
    ['lut', 'lurent'],
    'lir',
    'lu',
  ),
  thirdGroup(
    'écrire',
    'une lettre',
    forms('écris', 'écris', 'écrit', 'écrivons', 'écrivez', 'écrivent'),
    ['écrivit', 'écrivirent'],
    'écrir',
    'écrit',
  ),
  thirdGroup(
    'pouvoir',
    'venir',
    forms('peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'),
    ['put', 'purent'],
    'pourr',
    'pu',
    false,
  ),
  thirdGroup('être', "à l'heure", ETRE.present, ['fut', 'furent'], 'ser', 'été', false),
  thirdGroup('avoir', 'de la chance', AVOIR.present, ['eut', 'eurent'], 'aur', 'eu', false),
];

/** The imperative is the present without its subject; the 1st group loses the "s" of "tu chantes". */
export function imperative(verb: VerbPlus, person: ImperativePerson): string {
  const form = verb.present[person];
  return person === 'tu' && verb.group === 1 ? form.slice(0, -1) : form;
}

/** The conjugated verb without its subject. */
export function conjugatePlus(verb: VerbPlus, tense: Exclude<TensePlus, 'imperative'>, person: Person): string {
  switch (tense) {
    case 'present':
      return verb.present[person];
    case 'simplePast':
      return person === 'ils' ? verb.simplePast.ils : verb.simplePast.il;
    case 'pluperfect':
      return `${IMPERFECT_AVOIR[person]} ${verb.participle}`;
    case 'futurePerfect':
      return `${FUTURE_AVOIR[person]} ${verb.participle}`;
    case 'conditional':
      return `${verb.futureStem}${IMPERFECT_ENDINGS[person]}`;
  }
}
