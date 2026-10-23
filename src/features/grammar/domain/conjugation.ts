import { literals } from '@/shared/lib/collections';

/** Grammatical person, in the order children recite a conjugation. */
export const PERSONS = literals('je', 'tu', 'il', 'nous', 'vous', 'ils');
export type Person = (typeof PERSONS)[number];

export const TENSES = literals('present', 'future', 'imperfect', 'compoundPast');
export type Tense = (typeof TENSES)[number];

export const TENSE_NAMES: Record<Tense, string> = {
  present: 'présent',
  future: 'futur',
  imperfect: 'imparfait',
  compoundPast: 'passé composé',
};

export type Forms = Record<Person, string>;

/**
 * A verb and a complement that makes sense with every subject ("chanter" + "une chanson").
 * Regular verbs of the 1st group only give their infinitive; irregular verbs list their forms.
 */
export interface Verb {
  readonly infinitive: string;
  readonly complement: string;
  readonly irregular?: IrregularForms;
}

export interface IrregularForms {
  readonly present: Forms;
  readonly future: Forms;
  readonly imperfect: Forms;
  /** Past participle; the compound past uses "avoir" as auxiliary. */
  readonly participle: string;
}

const forms = (je: string, tu: string, il: string, nous: string, vous: string, ils: string): Forms => ({
  je,
  tu,
  il,
  nous,
  vous,
  ils,
});

export const ETRE: IrregularForms = {
  present: forms('suis', 'es', 'est', 'sommes', 'êtes', 'sont'),
  future: forms('serai', 'seras', 'sera', 'serons', 'serez', 'seront'),
  imperfect: forms('étais', 'étais', 'était', 'étions', 'étiez', 'étaient'),
  participle: 'été',
};

export const AVOIR: IrregularForms = {
  present: forms('ai', 'as', 'a', 'avons', 'avez', 'ont'),
  future: forms('aurai', 'auras', 'aura', 'aurons', 'aurez', 'auront'),
  imperfect: forms('avais', 'avais', 'avait', 'avions', 'aviez', 'avaient'),
  participle: 'eu',
};

export const ALLER: IrregularForms = {
  present: forms('vais', 'vas', 'va', 'allons', 'allez', 'vont'),
  future: forms('irai', 'iras', 'ira', 'irons', 'irez', 'iront'),
  imperfect: forms('allais', 'allais', 'allait', 'allions', 'alliez', 'allaient'),
  participle: 'allé',
};

export const FAIRE: IrregularForms = {
  present: forms('fais', 'fais', 'fait', 'faisons', 'faites', 'font'),
  future: forms('ferai', 'feras', 'fera', 'ferons', 'ferez', 'feront'),
  imperfect: forms('faisais', 'faisais', 'faisait', 'faisions', 'faisiez', 'faisaient'),
  participle: 'fait',
};

const ENDINGS: Record<'present' | 'future' | 'imperfect', Forms> = {
  present: forms('e', 'es', 'e', 'ons', 'ez', 'ent'),
  future: forms('ai', 'as', 'a', 'ons', 'ez', 'ont'),
  imperfect: forms('ais', 'ais', 'ait', 'ions', 'iez', 'aient'),
};

const withEndings = (prefix: string, endings: Forms): Forms =>
  forms(
    prefix + endings.je,
    prefix + endings.tu,
    prefix + endings.il,
    prefix + endings.nous,
    prefix + endings.vous,
    prefix + endings.ils,
  );

/**
 * Regular 1st-group verbs only: no "-ger"/"-cer" (nous mangeons), "-ier" (nous criions)
 * nor stem changes (appeler, acheter). The bank below sticks to that.
 */
function regularForms(infinitive: string): IrregularForms {
  const stem = infinitive.slice(0, -2);
  return {
    present: withEndings(stem, ENDINGS.present),
    future: withEndings(infinitive, ENDINGS.future),
    imperfect: withEndings(stem, ENDINGS.imperfect),
    participle: `${stem}é`,
  };
}

const formsOf = (verb: Verb): IrregularForms => verb.irregular ?? regularForms(verb.infinitive);

/** The conjugated verb without its subject ("chantons", "ai chanté"). */
export function conjugate(verb: Verb, tense: Tense, person: Person): string {
  const all = formsOf(verb);
  switch (tense) {
    case 'present':
    case 'future':
    case 'imperfect':
      return all[tense][person];
    case 'compoundPast':
      return `${AVOIR.present[person]} ${all.participle}`;
  }
}

/** Pronouns a person can be written with ("il", "elle" or "on" for the 3rd person singular). */
export const PRONOUNS: Record<Person, readonly string[]> = {
  je: ['je'],
  tu: ['tu'],
  il: ['il', 'elle', 'on'],
  nous: ['nous'],
  vous: ['vous'],
  ils: ['ils', 'elles'],
};

const startsWithVowel = (word: string): boolean => /^[aeiouyéèêâîôû]/u.test(word);

/** "je" loses its vowel before a vowel: "j'ai", "j'aime". */
export function elided(pronoun: string, verbForm: string): string {
  return pronoun === 'je' && startsWithVowel(verbForm) ? "j'" : pronoun;
}

/** Joins a pronoun and a verb form, with elision ("j'ai", "tu as"). */
export function withPronoun(pronoun: string, verbForm: string): string {
  const subject = elided(pronoun, verbForm);
  return subject.endsWith("'") ? `${subject}${verbForm}` : `${subject} ${verbForm}`;
}

export const IRREGULAR_VERBS: readonly Verb[] = [
  { infinitive: 'être', complement: 'à la maison', irregular: ETRE },
  { infinitive: 'être', complement: 'en retard', irregular: ETRE },
  { infinitive: 'être', complement: 'dans le jardin', irregular: ETRE },
  { infinitive: 'avoir', complement: 'un vélo', irregular: AVOIR },
  { infinitive: 'avoir', complement: 'faim', irregular: AVOIR },
  { infinitive: 'avoir', complement: 'un chat', irregular: AVOIR },
  { infinitive: 'aller', complement: "à l'école", irregular: ALLER },
  { infinitive: 'aller', complement: 'à la plage', irregular: ALLER },
  { infinitive: 'faire', complement: 'un gâteau', irregular: FAIRE },
  { infinitive: 'faire', complement: 'du vélo', irregular: FAIRE },
];

export const REGULAR_VERBS: readonly Verb[] = [
  { infinitive: 'chanter', complement: 'une chanson' },
  { infinitive: 'jouer', complement: 'au ballon' },
  { infinitive: 'regarder', complement: 'les étoiles' },
  { infinitive: 'danser', complement: 'dans le salon' },
  { infinitive: 'parler', complement: 'au téléphone' },
  { infinitive: 'dessiner', complement: 'un cheval' },
  { infinitive: 'écouter', complement: 'une histoire' },
  { infinitive: 'aimer', complement: 'le chocolat' },
  { infinitive: 'porter', complement: 'un sac' },
  { infinitive: 'laver', complement: 'la voiture' },
  { infinitive: 'préparer', complement: 'le goûter' },
  { infinitive: 'chercher', complement: 'la clé' },
  { infinitive: 'trouver', complement: 'un trésor' },
  { infinitive: 'aider', complement: 'les voisins' },
  { infinitive: 'fermer', complement: 'la porte' },
  { infinitive: 'cuisiner', complement: 'des crêpes' },
  { infinitive: 'garder', complement: 'le secret' },
  { infinitive: 'visiter', complement: 'le musée' },
];
