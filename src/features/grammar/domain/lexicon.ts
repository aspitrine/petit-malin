export type Gender = 'masculine' | 'feminine';
export type GrammaticalNumber = 'singular' | 'plural';

export interface Noun {
  readonly singular: string;
  readonly plural: string;
  readonly gender: Gender;
}

export interface Adjective {
  readonly masculine: string;
  readonly feminine: string;
  readonly masculinePlural: string;
  readonly femininePlural: string;
  /** "un petit chat", but "un chat noir". */
  readonly beforeNoun: boolean;
}

const noun = (singular: string, gender: Gender, plural = `${singular}s`): Noun => ({ singular, plural, gender });

export const nounForm = (word: Noun, number: GrammaticalNumber): string =>
  number === 'singular' ? word.singular : word.plural;

/** Nouns starting with a consonant (no elision: "le chat", "la poule"), plural in "-s". */
export const NOUNS: readonly Noun[] = [
  noun('chat', 'masculine'),
  noun('chien', 'masculine'),
  noun('lapin', 'masculine'),
  noun('cheval', 'masculine', 'chevaux'),
  noun('vélo', 'masculine'),
  noun('livre', 'masculine'),
  noun('ballon', 'masculine'),
  noun('crayon', 'masculine'),
  noun('jardin', 'masculine'),
  noun('camion', 'masculine'),
  noun('poisson', 'masculine'),
  noun('robot', 'masculine'),
  noun('mouton', 'masculine'),
  noun('poule', 'feminine'),
  noun('fleur', 'feminine'),
  noun('maison', 'feminine'),
  noun('pomme', 'feminine'),
  noun('voiture', 'feminine'),
  noun('robe', 'feminine'),
  noun('tortue', 'feminine'),
  noun('souris', 'feminine', 'souris'),
  noun('table', 'feminine'),
  noun('fusée', 'feminine'),
  noun('vache', 'feminine'),
  noun('chaise', 'feminine'),
  noun('balle', 'feminine'),
];

const adjective = (
  masculine: string,
  feminine: string,
  beforeNoun = false,
  masculinePlural = `${masculine}s`,
  femininePlural = `${feminine}s`,
): Adjective => ({ masculine, feminine, masculinePlural, femininePlural, beforeNoun });

/** Adjectives whose four forms are all different, so each agreement is visible. */
export const ADJECTIVES: readonly Adjective[] = [
  adjective('petit', 'petite', true),
  adjective('grand', 'grande', true),
  adjective('joli', 'jolie', true),
  adjective('vert', 'verte'),
  adjective('noir', 'noire'),
  adjective('blanc', 'blanche'),
  adjective('rond', 'ronde'),
  adjective('lourd', 'lourde'),
  adjective('content', 'contente'),
  adjective('méchant', 'méchante'),
  adjective('amusant', 'amusante'),
  adjective('bleu', 'bleue'),
  adjective('long', 'longue', false),
  adjective('léger', 'légère'),
  adjective('sportif', 'sportive'),
];

export function adjectiveForm(word: Adjective, gender: Gender, number: GrammaticalNumber): string {
  if (gender === 'masculine') return number === 'singular' ? word.masculine : word.masculinePlural;
  return number === 'singular' ? word.feminine : word.femininePlural;
}

/** All forms of an adjective, without duplicates. */
export const adjectiveForms = (word: Adjective): string[] => [
  ...new Set([word.masculine, word.feminine, word.masculinePlural, word.femininePlural]),
];

export function definiteArticle(gender: Gender, number: GrammaticalNumber): string {
  if (number === 'plural') return 'les';
  return gender === 'masculine' ? 'le' : 'la';
}

export function indefiniteArticle(gender: Gender, number: GrammaticalNumber): string {
  if (number === 'plural') return 'des';
  return gender === 'masculine' ? 'un' : 'une';
}
