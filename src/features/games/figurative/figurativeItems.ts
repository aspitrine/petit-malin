import type { Difficulty } from '@/features/exercises/domain/types';
import type { WordChoiceItem } from '@/features/exercises/domain/wordChoice';

type Row = readonly [caption: string, answer: string, ...traps: string[]];

const items =
  (level: Difficulty) =>
  (...rows: readonly Row[]): WordChoiceItem[] =>
    rows.map(([caption, answer, ...traps]) => ({ level, caption, answer, choices: [answer, ...traps] }));

const PROPER = 'sens propre';
const FIGURATIVE = 'sens figuré';
const sense = (caption: string, answer: string): Row => [caption, answer, answer === PROPER ? FIGURATIVE : PROPER];

const REGISTERS = ['familier', 'courant', 'soutenu'];
const register = (word: string, answer: string): Row => [
  word,
  answer,
  ...REGISTERS.filter((other) => other !== answer),
];

/** Three words of the field, the odd one out is the answer. */
const field = (name: string, odd: string, ...words: string[]): Row => [`Le champ lexical : ${name}`, odd, ...words];

export const FIGURATIVE_INSTRUCTIONS: Record<Difficulty, string> = {
  1: 'Que veut dire cette expression ?',
  2: 'Que veut dire cette expression ?',
  3: 'Ce mot est-il employé au sens propre ou au sens figuré ?',
  4: 'Ce mot est-il familier, courant ou soutenu ?',
  5: "Trouve l'intrus.",
};

/** Expressions, then proper and figurative sense, language registers, lexical fields. */
export const FIGURATIVE_ITEMS: readonly WordChoiceItem[] = [
  ...items(1)(
    ['Avoir un chat dans la gorge', 'avoir la voix enrouée', 'avoir avalé un chat', 'avoir très faim'],
    ['Avoir la tête dans les nuages', 'être distrait', 'voler en avion', 'avoir très froid'],
    ['Tomber dans les pommes', "s'évanouir", 'ramasser des pommes', 'glisser sur une pomme'],
    ['Poser un lapin', 'ne pas venir au rendez-vous', 'offrir un lapin', 'attraper un lapin'],
    ['Avoir un poil dans la main', 'être paresseux', 'avoir les mains sales', 'être très poilu'],
    ['Coûter les yeux de la tête', 'coûter très cher', 'faire mal aux yeux', 'être gratuit'],
    ['Donner sa langue au chat', 'ne pas trouver la réponse', 'nourrir son chat', 'parler à son chat'],
    ['Avoir une faim de loup', 'avoir très faim', 'avoir peur des loups', 'chasser le loup'],
    ['Avoir le cœur sur la main', 'être généreux', 'avoir mal à la main', 'être malade'],
  ),
  ...items(2)(
    ['Casser les pieds', "ennuyer quelqu'un", 'se blesser au pied', 'marcher très fort'],
    ['Mettre la main à la pâte', 'aider, participer', 'faire un gâteau', 'se salir les mains'],
    ['Prendre ses jambes à son cou', "s'enfuir en courant", 'faire de la gymnastique', 'se faire mal au cou'],
    [
      'Avoir les yeux plus gros que le ventre',
      "se servir plus que ce qu'on peut manger",
      'avoir de gros yeux',
      'avoir mal au ventre',
    ],
    ['Être muet comme une carpe', 'ne rien dire', 'nager très vite', 'parler aux poissons'],
    ['Se faire rouler dans la farine', 'se faire tromper', 'préparer un gâteau', 'tomber dans la cuisine'],
    ['Être dans la lune', 'rêver, ne pas écouter', 'être astronaute', 'dormir la nuit'],
    ['Mettre les pieds dans le plat', 'dire une chose gênante', 'marcher dans son assiette', 'faire la cuisine'],
    ['Avoir la main verte', 'savoir faire pousser les plantes', 'avoir peint ses mains', 'être malade'],
  ),
  ...items(3)(
    sense('Le boulanger cuit le pain dans le four.', PROPER),
    sense("Ce spectacle est un vrai four : personne n'a applaudi.", FIGURATIVE),
    sense("Léo a une mémoire d'éléphant.", FIGURATIVE),
    sense("L'éléphant boit avec sa trompe.", PROPER),
    sense('Il pleut des cordes.', FIGURATIVE),
    sense('Papa attache le bateau avec une corde.', PROPER),
    sense('Julie a le cœur gros depuis le départ de son ami.', FIGURATIVE),
    sense('Le médecin écoute le cœur du malade.', PROPER),
    sense('Tom dévore les livres.', FIGURATIVE),
    sense('Le lion dévore sa proie.', PROPER),
    sense('Mamie coupe le fil avec ses ciseaux.', PROPER),
    sense('Ce sac pèse une tonne !', FIGURATIVE),
  ),
  ...items(4)(
    register('un bouquin', 'familier'),
    register('une bagnole', 'familier'),
    register('bouffer', 'familier'),
    register('le fric', 'familier'),
    register('des godasses', 'familier'),
    register('une baraque', 'familier'),
    register('un livre', 'courant'),
    register('manger', 'courant'),
    register('une voiture', 'courant'),
    register('une demeure', 'soutenu'),
    register('un ouvrage', 'soutenu'),
    register('se restaurer', 'soutenu'),
  ),
  ...items(5)(
    field('la mer', 'sapin', 'vague', 'plage', 'marée'),
    field("l'école", 'tracteur', 'cartable', 'maîtresse', 'récréation'),
    field("l'hiver", 'maillot de bain', 'neige', 'écharpe', 'gel'),
    field('la cuisine', 'oreiller', 'casserole', 'recette', 'four'),
    field('la forêt', 'dauphin', 'arbre', 'champignon', 'écureuil'),
    field('le sport', 'confiture', 'ballon', 'match', 'arbitre'),
    field('la musique', 'fourchette', 'guitare', 'note', 'chanson'),
    field('la santé', 'râteau', 'hôpital', 'ordonnance', 'médecin'),
    field("l'espace", 'carotte', 'fusée', 'planète', 'astronaute'),
    field('le jardin', 'avion', 'râteau', 'graine', 'arrosoir'),
  ),
];
