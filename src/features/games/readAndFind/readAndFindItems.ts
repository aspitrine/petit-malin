import type { Difficulty } from '@/features/exercises/domain/types';
import type { WordChoiceItem } from '@/features/exercises/domain/wordChoice';
import type { PictureId } from '@/shared/visual/visual';

/** A riddle and the pictures offered (the answer first). */
export type Riddle = readonly [riddle: string, answer: PictureId, ...traps: PictureId[]];

export const RIDDLES: Record<1 | 2, readonly Riddle[]> = {
  1: [
    ['Il a de longues oreilles et il adore les carottes.', 'rabbit', 'cat', 'mouse', 'horse'],
    ['Elle donne du lait et mange de l’herbe dans le pré.', 'cow', 'sheep', 'horse', 'pig'],
    ['Il vole la nuit et fait « hou hou ».', 'owl', 'hen', 'butterfly', 'ladybug'],
    ['Il avance tout doucement avec sa maison sur le dos.', 'snail', 'turtle', 'ladybug', 'frog'],
    ['On l’ouvre quand il pleut pour rester au sec.', 'umbrella', 'basket', 'balloon', 'key'],
    ['On se couche dedans pour dormir.', 'bed', 'slide', 'bowl', 'house'],
    ['Elle sert à ouvrir la porte.', 'key', 'basket', 'backpack', 'bowl'],
    ['Il brille dans le ciel pendant la journée.', 'sun', 'moon', 'cloud', 'rainbow'],
    ['On le porte sur le dos pour aller à l’école.', 'backpack', 'basket', 'balloon', 'bed'],
    ['Elle décolle pour aller dans l’espace.', 'rocket', 'plane', 'helicopter', 'balloon'],
  ],
  2: [
    ['On la voit la nuit, parfois ronde, parfois en croissant.', 'moon', 'sun', 'cloud', 'snowflake'],
    ['Il a plusieurs couleurs et apparaît quand le soleil revient après la pluie.', 'rainbow', 'rain', 'sun', 'cloud'],
    ['Elle a une carapace et peut vivre plus de cent ans.', 'turtle', 'snail', 'hedgehog', 'frog'],
    ['Il est couvert de piquants et se roule en boule.', 'hedgehog', 'turtle', 'squirrel', 'mouse'],
    ['Il saute d’arbre en arbre et cache des noisettes pour l’hiver.', 'squirrel', 'monkey', 'mouse', 'owl'],
    ['Il saute très loin et porte son petit dans une poche.', 'kangaroo', 'rabbit', 'frog', 'monkey'],
    ['Il change de couleur pour se cacher dans les branches.', 'chameleon', 'frog', 'crocodile', 'ladybug'],
    ['Il vole grâce à une grande hélice posée sur son toit.', 'helicopter', 'plane', 'rocket', 'balloon'],
    ['Le fermier le conduit pour labourer son champ.', 'tractor', 'bus', 'car', 'train'],
    ['On le passe sur le tapis pour enlever la poussière.', 'vacuum', 'computer', 'television', 'bowl'],
  ],
};

type Row = readonly [text: string, question: string, answer: string, ...traps: string[]];

export interface ReadingItem extends WordChoiceItem {
  readonly question: string;
}

/** A short text, a question; the text is not read aloud: reading it is the exercise. */
export const reading =
  (level: Difficulty) =>
  (...rows: readonly Row[]): ReadingItem[] =>
    rows.map(([caption, question, answer, ...traps]) => ({
      level,
      caption,
      question,
      answer,
      choices: [answer, ...traps],
      spoken: '',
    }));

/** Who, then where and when, then why. */
export const READING_ITEMS: readonly ReadingItem[] = [
  ...reading(3)(
    ['Léo donne un os à son chien Rex. Rex remue la queue.', 'Qui remue la queue ?', 'Rex', 'Léo', 'le chat'],
    ['Maman lit une histoire à Lina. Lina s’endort.', 'Qui s’endort ?', 'Lina', 'Maman', 'Papa'],
    ['Tom lance le ballon. Sami l’attrape.', 'Qui attrape le ballon ?', 'Sami', 'Tom', 'le chien'],
    ['Le boulanger prépare le pain. Mamie l’achète.', 'Qui achète le pain ?', 'Mamie', 'le boulanger', 'Tom'],
    ['Zoé arrose les fleurs. Son frère cueille des fraises.', 'Qui cueille des fraises ?', 'son frère', 'Zoé', 'Maman'],
    ['Le chat poursuit la souris. La souris se cache.', 'Qui se cache ?', 'la souris', 'le chat', 'le chien'],
    ['Papa conduit la voiture. Emma chante derrière.', 'Qui conduit ?', 'Papa', 'Emma', 'Maman'],
    [
      'La maîtresse écrit au tableau. Les élèves recopient.',
      'Qui écrit au tableau ?',
      'la maîtresse',
      'les élèves',
      'le directeur',
    ],
  ),
  ...reading(4)(
    ['Ce matin, Lou part à la piscine avec son père.', 'Quand Lou part-elle ?', 'ce matin', 'ce soir', 'demain'],
    [
      'Après le goûter, les enfants jouent dans le jardin.',
      'Où jouent les enfants ?',
      'dans le jardin',
      'dans la cuisine',
      'à l’école',
    ],
    [
      'Samedi, Hugo ira chez sa grand-mère, à la campagne.',
      'Où ira Hugo ?',
      'à la campagne',
      'à la mer',
      'à la montagne',
    ],
    [
      'Le chat dort sous la table pendant que la famille dîne.',
      'Où dort le chat ?',
      'sous la table',
      'sur le lit',
      'dans le jardin',
    ],
    ['En hiver, nous faisons du ski à la montagne.', 'Quand fait-on du ski ?', 'en hiver', 'en été', 'au printemps'],
    [
      'Hier soir, Nina a vu une étoile filante depuis sa fenêtre.',
      'Quand Nina a-t-elle vu l’étoile ?',
      'hier soir',
      'ce matin',
      'demain soir',
    ],
    [
      'À la récréation, Malo joue aux billes près du préau.',
      'Où joue Malo ?',
      'près du préau',
      'dans la classe',
      'à la cantine',
    ],
    [
      'Pendant les vacances, la famille campe au bord d’un lac.',
      'Où campe la famille ?',
      'au bord d’un lac',
      'au bord de la mer',
      'dans une ville',
    ],
  ),
  ...reading(5)(
    [
      'Jade met son manteau, son bonnet et ses gants avant de sortir.',
      'Pourquoi Jade s’habille-t-elle ainsi ?',
      'il fait froid',
      'il fait chaud',
      'elle va nager',
    ],
    [
      'Paul a oublié son parapluie. Il rentre trempé.',
      'Pourquoi Paul est-il trempé ?',
      'il a plu',
      'il a pris un bain',
      'il a couru',
    ],
    [
      'Le bébé pleure. Maman lui donne son biberon et il se calme.',
      'Pourquoi le bébé pleurait-il ?',
      'il avait faim',
      'il avait froid',
      'il voulait jouer',
    ],
    [
      'Les feuilles tombent et deviennent jaunes et rouges.',
      'Quelle est la saison ?',
      'l’automne',
      'l’été',
      'le printemps',
    ],
    [
      'Léa souffle les bougies sous les applaudissements.',
      'Que fête Léa ?',
      'son anniversaire',
      'Noël',
      'la fin de l’école',
    ],
    [
      'Le chien gratte à la porte et prend sa laisse dans la gueule.',
      'Que veut le chien ?',
      'sortir se promener',
      'manger',
      'dormir',
    ],
    [
      'Tom regarde par la fenêtre : tout est blanc dehors.',
      'Qu’est-il tombé ?',
      'de la neige',
      'de la pluie',
      'des feuilles',
    ],
    ['Sami sourit en montrant sa médaille d’or.', 'Comment se sent Sami ?', 'fier', 'triste', 'en colère'],
  ),
];
