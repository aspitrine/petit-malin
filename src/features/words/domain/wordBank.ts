import type { ChoiceOption } from '@/features/exercises/domain/types';
import { picture, type PictureId } from '@/shared/visual/visual';

export interface Word {
  /** Lower-case French spelling. */
  readonly text: string;
  readonly picture: PictureId;
  /** Spoken syllables in everyday speech (a final mute "e" is not a syllable: "ba-nane"). */
  readonly syllables: readonly string[];
  /** First sound heard, written as children learn it ("ch", "a", "é"…). */
  readonly initialSound: string;
}

export const WORDS: readonly Word[] = [
  { text: 'chat', picture: 'cat', syllables: ['chat'], initialSound: 'ch' },
  { text: 'chien', picture: 'dog', syllables: ['chien'], initialSound: 'ch' },
  { text: 'cheval', picture: 'horse', syllables: ['che', 'val'], initialSound: 'ch' },
  { text: 'lapin', picture: 'rabbit', syllables: ['la', 'pin'], initialSound: 'l' },
  { text: 'lune', picture: 'moon', syllables: ['lune'], initialSound: 'l' },
  { text: 'loup', picture: 'wolf', syllables: ['loup'], initialSound: 'l' },
  { text: 'vache', picture: 'cow', syllables: ['vache'], initialSound: 'v' },
  { text: 'vélo', picture: 'bike', syllables: ['vé', 'lo'], initialSound: 'v' },
  { text: 'voiture', picture: 'car', syllables: ['voi', 'ture'], initialSound: 'v' },
  { text: 'souris', picture: 'mouse', syllables: ['sou', 'ris'], initialSound: 's' },
  { text: 'soleil', picture: 'sun', syllables: ['so', 'leil'], initialSound: 's' },
  { text: 'sapin', picture: 'fir-tree', syllables: ['sa', 'pin'], initialSound: 's' },
  { text: 'poule', picture: 'hen', syllables: ['poule'], initialSound: 'p' },
  { text: 'pomme', picture: 'apple', syllables: ['pomme'], initialSound: 'p' },
  { text: 'papillon', picture: 'butterfly', syllables: ['pa', 'pi', 'llon'], initialSound: 'p' },
  { text: 'pizza', picture: 'pizza', syllables: ['piz', 'za'], initialSound: 'p' },
  { text: 'mouton', picture: 'sheep', syllables: ['mou', 'ton'], initialSound: 'm' },
  { text: 'maison', picture: 'house', syllables: ['mai', 'son'], initialSound: 'm' },
  { text: 'tortue', picture: 'turtle', syllables: ['tor', 'tue'], initialSound: 't' },
  { text: 'tomate', picture: 'tomato', syllables: ['to', 'mate'], initialSound: 't' },
  { text: 'banane', picture: 'banana', syllables: ['ba', 'nane'], initialSound: 'b' },
  { text: 'bateau', picture: 'boat', syllables: ['ba', 'teau'], initialSound: 'b' },
  { text: 'ballon', picture: 'balloon', syllables: ['bal', 'lon'], initialSound: 'b' },
  { text: 'bus', picture: 'bus', syllables: ['bus'], initialSound: 'b' },
  { text: 'robot', picture: 'robot', syllables: ['ro', 'bot'], initialSound: 'r' },
  { text: 'fusée', picture: 'rocket', syllables: ['fu', 'sée'], initialSound: 'f' },
  { text: 'fraise', picture: 'strawberry', syllables: ['fraise'], initialSound: 'f' },
  { text: 'fleur', picture: 'flower', syllables: ['fleur'], initialSound: 'f' },
  { text: 'carotte', picture: 'carrot', syllables: ['ca', 'rotte'], initialSound: 'c' },
  { text: 'crocodile', picture: 'crocodile', syllables: ['cro', 'co', 'dile'], initialSound: 'c' },
  { text: 'coccinelle', picture: 'ladybug', syllables: ['coc', 'ci', 'nelle'], initialSound: 'c' },
  { text: 'éléphant', picture: 'elephant', syllables: ['é', 'lé', 'phant'], initialSound: 'é' },
  { text: 'hélicoptère', picture: 'helicopter', syllables: ['hé', 'li', 'cop', 'tère'], initialSound: 'é' },
  { text: 'ananas', picture: 'pineapple', syllables: ['a', 'na', 'nas'], initialSound: 'a' },
  { text: 'avion', picture: 'plane', syllables: ['a', 'vion'], initialSound: 'a' },
  { text: 'orange', picture: 'orange', syllables: ['o', 'range'], initialSound: 'o' },
  { text: 'ours', picture: 'bear', syllables: ['ours'], initialSound: 'ou' },
  { text: 'dinosaure', picture: 'dinosaur', syllables: ['di', 'no', 'saure'], initialSound: 'd' },
  { text: 'gâteau', picture: 'cake', syllables: ['gâ', 'teau'], initialSound: 'g' },
  { text: 'cochon', picture: 'pig', syllables: ['co', 'chon'], initialSound: 'c' },
  { text: 'poisson', picture: 'fish', syllables: ['pois', 'son'], initialSound: 'p' },
  { text: 'hibou', picture: 'owl', syllables: ['hi', 'bou'], initialSound: 'i' },
  { text: 'raisin', picture: 'grapes', syllables: ['rai', 'sin'], initialSound: 'r' },
  { text: 'tracteur', picture: 'tractor', syllables: ['trac', 'teur'], initialSound: 't' },
  { text: 'train', picture: 'train', syllables: ['train'], initialSound: 't' },
  { text: 'flocon', picture: 'snowflake', syllables: ['flo', 'con'], initialSound: 'f' },
  { text: 'éclair', picture: 'lightning', syllables: ['é', 'clair'], initialSound: 'é' },
  { text: 'pluie', picture: 'rain', syllables: ['pluie'], initialSound: 'p' },
  { text: 'caillou', picture: 'rock', syllables: ['cail', 'lou'], initialSound: 'c' },
  { text: 'panier', picture: 'basket', syllables: ['pa', 'nier'], initialSound: 'p' },
  { text: 'escargot', picture: 'snail', syllables: ['es', 'car', 'got'], initialSound: 'es' },
  { text: 'kangourou', picture: 'kangaroo', syllables: ['kan', 'gou', 'rou'], initialSound: 'k' },
  { text: 'chocolat', picture: 'chocolate', syllables: ['cho', 'co', 'lat'], initialSound: 'ch' },
  { text: 'parapluie', picture: 'umbrella', syllables: ['pa', 'ra', 'pluie'], initialSound: 'p' },
  { text: 'ordinateur', picture: 'computer', syllables: ['or', 'di', 'na', 'teur'], initialSound: 'o' },
  { text: 'télévision', picture: 'television', syllables: ['té', 'lé', 'vi', 'sion'], initialSound: 't' },
  { text: 'caméléon', picture: 'chameleon', syllables: ['ca', 'mé', 'lé', 'on'], initialSound: 'c' },
  { text: 'lit', picture: 'bed', syllables: ['lit'], initialSound: 'l' },
  { text: 'sac', picture: 'backpack', syllables: ['sac'], initialSound: 's' },
  { text: 'clé', picture: 'key', syllables: ['clé'], initialSound: 'c' },
  { text: 'bol', picture: 'bowl', syllables: ['bol'], initialSound: 'b' },
  { text: 'noix', picture: 'walnut', syllables: ['noix'], initialSound: 'n' },
  { text: 'hérisson', picture: 'hedgehog', syllables: ['hé', 'ris', 'son'], initialSound: 'é' },
  { text: 'écureuil', picture: 'squirrel', syllables: ['é', 'cu', 'reuil'], initialSound: 'é' },
  { text: 'ouistiti', picture: 'monkey', syllables: ['ouis', 'ti', 'ti'], initialSound: 'ou' },
  { text: 'abricot', picture: 'apricot', syllables: ['a', 'bri', 'cot'], initialSound: 'a' },
  { text: 'brocoli', picture: 'broccoli', syllables: ['bro', 'co', 'li'], initialSound: 'b' },
  { text: 'toboggan', picture: 'slide', syllables: ['to', 'bog', 'gan'], initialSound: 't' },
  { text: 'pyjama', picture: 'pyjamas', syllables: ['py', 'ja', 'ma'], initialSound: 'p' },
  { text: 'accordéon', picture: 'accordion', syllables: ['ac', 'cor', 'dé', 'on'], initialSound: 'a' },
  { text: 'aspirateur', picture: 'vacuum', syllables: ['as', 'pi', 'ra', 'teur'], initialSound: 'a' },
  { text: 'harmonica', picture: 'harmonica', syllables: ['har', 'mo', 'ni', 'ca'], initialSound: 'a' },
  { text: 'macaroni', picture: 'macaroni', syllables: ['ma', 'ca', 'ro', 'ni'], initialSound: 'm' },
  { text: 'aquarium', picture: 'aquarium', syllables: ['a', 'qua', 'ri', 'um'], initialSound: 'a' },
];

/**
 * A final mute "e" (or "es") after a consonant ("banane", "lunettes") is often voiced when children clap a word
 * ("ba-na-ne"), so its syllable count is ambiguous: such words are kept out of syllable counting.
 */
export function endsWithMuteE(word: Word): boolean {
  return /[^aeiouyàâéèêëîïôûüœ]es?$/.test(word.text);
}

export function wordOption(word: Word): ChoiceOption {
  return { id: word.text, display: picture(word.picture), accessibilityLabel: word.text };
}
