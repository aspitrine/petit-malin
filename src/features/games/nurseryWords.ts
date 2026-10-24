import type { ChoiceOption } from '@/features/exercises/domain/types';
import { picture, type PictureId } from '@/shared/visual/visual';

/** A picture as a toddler names it: the noun and whether it takes "le" or "la". */
export interface Named {
  readonly picture: PictureId;
  readonly noun: string;
  readonly feminine: boolean;
  readonly plural: boolean;
}

const named = (id: PictureId, noun: string, feminine = false, plural = false): Named => ({
  picture: id,
  noun,
  feminine,
  plural,
});

/** Everyday pictures of the nursery games, from the most familiar. */
export const NAMED: readonly Named[] = [
  named('cat', 'chat'),
  named('dog', 'chien'),
  named('apple', 'pomme', true),
  named('car', 'voiture', true),
  named('balloon', 'ballon'),
  named('house', 'maison', true),
  named('sun', 'soleil'),
  named('moon', 'lune', true),
  named('banana', 'banane', true),
  named('fish', 'poisson'),
  named('bike', 'vélo'),
  named('bed', 'lit'),
  named('cow', 'vache', true),
  named('rabbit', 'lapin'),
  named('hen', 'poule', true),
  named('bus', 'bus'),
  named('flower', 'fleur', true),
  named('cake', 'gâteau'),
  named('boat', 'bateau'),
  named('plane', 'avion'),
  named('horse', 'cheval'),
  named('pig', 'cochon'),
  named('sheep', 'mouton'),
  named('mouse', 'souris', true),
  named('strawberry', 'fraise', true),
  named('carrot', 'carotte', true),
  named('umbrella', 'parapluie'),
  named('key', 'clé', true),
  named('bowl', 'bol'),
  named('train', 'train'),
  named('tractor', 'tracteur'),
  named('frog', 'grenouille', true),
  named('bear', 'ours'),
  named('elephant', 'éléphant'),
  named('butterfly', 'papillon'),
  named('turtle', 'tortue', true),
  named('snail', 'escargot'),
  named('owl', 'hibou'),
  named('crocodile', 'crocodile'),
  named('rocket', 'fusée', true),
  named('helicopter', 'hélicoptère'),
  named('backpack', 'cartable'),
  named('cloud', 'nuage'),
  named('rainbow', 'arc-en-ciel'),
  named('fir-tree', 'sapin'),
  named('ladybug', 'coccinelle', true),
  named('hedgehog', 'hérisson'),
  named('squirrel', 'écureuil'),
  named('kangaroo', 'kangourou'),
  named('monkey', 'singe'),
  named('pineapple', 'ananas'),
  named('cherries', 'cerises', true, true),
  named('slide', 'toboggan'),
  named('television', 'télévision', true),
  named('grapes', 'raisin'),
  named('robot', 'robot'),
  named('apricot', 'abricot'),
  named('wolf', 'loup'),
  named('pear', 'poire', true),
  named('orange', 'orange', true),
  named('dinosaur', 'dinosaure'),
];

const startsWithVowel = (noun: string): boolean => /^[aeéèêiîoôuh]/i.test(noun);

/** "le chat", "la pomme", "l'avion"; "les cerises" for a plural noun. */
export function theNoun(item: Named): string {
  if (item.plural) return `les ${item.noun}`;
  if (startsWithVowel(item.noun)) return `l'${item.noun}`;
  return `${item.feminine ? 'la' : 'le'} ${item.noun}`;
}

export function namedOf(id: PictureId): Named {
  return NAMED.find((item) => item.picture === id) ?? named(id, id);
}

export const pictureOption = (item: Named): ChoiceOption => ({
  id: item.picture,
  display: picture(item.picture),
  accessibilityLabel: item.noun,
});
