import type { Difficulty } from '@/features/exercises/domain/types';
import type { WordChoiceItem } from '@/features/exercises/domain/wordChoice';

type Row = readonly [caption: string, answer: string, ...traps: string[]];

const level =
  (difficulty: Difficulty) =>
  (...rows: readonly Row[]): WordChoiceItem[] =>
    rows.map(([caption, answer, ...traps]) => ({ level: difficulty, caption, answer, choices: [answer, ...traps] }));

/** The eight planets, from the closest to the Sun. */
export const PLANETS = ['Mercure', 'Vénus', 'la Terre', 'Mars', 'Jupiter', 'Saturne', 'Uranus', 'Neptune'];

const RANKS = ['1re', '2e', '3e', '4e', '5e', '6e', '7e', '8e'];

/** "Quelle est la 3e planète en partant du Soleil ?": the neighbours are the traps. */
function rankRow(planet: string, index: number): Row {
  const traps = PLANETS.filter((other) => other !== planet)
    .sort((x, y) => Math.abs(PLANETS.indexOf(x) - index) - Math.abs(PLANETS.indexOf(y) - index))
    .slice(0, 3);
  return [`Quelle est la ${RANKS[index] ?? ''} planète en partant du Soleil ?`, planet, ...traps];
}
const rank = PLANETS.map(rankRow);

/** Sun, Moon and planets, the order of the planets, day and night, years and seasons, records. */
export const SOLAR_ITEMS: readonly WordChoiceItem[] = [
  ...level(1)(
    ['Le Soleil est…', 'une étoile', 'une planète', 'un satellite'],
    ['La Terre est…', 'une planète', 'une étoile', 'un satellite'],
    ['La Lune est…', 'le satellite de la Terre', 'une étoile', 'une planète'],
    ['Combien y a-t-il de planètes dans le système solaire ?', '8', '5', '12'],
    ['Autour de quoi tournent les planètes ?', 'autour du Soleil', 'autour de la Lune', 'autour de la Terre'],
    ['Qu’est-ce qui produit sa propre lumière ?', 'le Soleil', 'la Lune', 'la Terre'],
    ['La Lune brille la nuit car…', 'elle renvoie la lumière du Soleil', 'elle fabrique sa lumière', 'elle est en feu'],
    ['Sur quelle planète vivons-nous ?', 'la Terre', 'Mars', 'Vénus'],
    ['Les étoiles que l’on voit la nuit sont…', 'des soleils très lointains', 'des planètes', 'des morceaux de Lune'],
  ),
  ...level(2)(...rank, ['Quelle planète est la plus loin du Soleil ?', 'Neptune', 'Mercure', 'Saturne', 'Jupiter']),
  ...level(3)(
    [
      'Pourquoi y a-t-il le jour et la nuit ?',
      'la Terre tourne sur elle-même',
      'le Soleil s’éteint',
      'la Lune cache le Soleil',
    ],
    ['En combien de temps la Terre fait-elle un tour sur elle-même ?', '24 heures', '1 an', '1 mois'],
    [
      'Quand il fait jour en France…',
      'il fait nuit de l’autre côté de la Terre',
      'il fait jour partout',
      'il fait nuit sur la Lune',
    ],
    ['Le Soleil semble se lever…', 'à l’est', 'à l’ouest', 'au nord'],
    ['Le Soleil semble se coucher…', 'à l’ouest', 'à l’est', 'au sud'],
    ['À midi, le Soleil est…', 'au plus haut dans le ciel', 'caché sous la Terre', 'en train de se lever'],
    [
      'Le Soleil bouge-t-il vraiment dans le ciel ?',
      'non, c’est la Terre qui tourne',
      'oui, il fait le tour de la Terre',
      'oui, il saute',
    ],
    [
      'La nuit, la moitié de la Terre où l’on se trouve…',
      'ne reçoit pas la lumière du Soleil',
      'est plus près de la Lune',
      's’arrête de tourner',
    ],
    ['Combien de fois la Terre tourne-t-elle sur elle-même en une semaine ?', '7', '1', '24'],
  ),
  ...level(4)(
    ['En combien de temps la Terre fait-elle le tour du Soleil ?', '1 an', '1 jour', '1 mois'],
    ['Combien de jours dure une année ?', '365 jours', '30 jours', '24 jours'],
    ['En combien de temps la Lune fait-elle le tour de la Terre ?', 'environ 1 mois', '1 jour', '1 an'],
    [
      'Pourquoi y a-t-il des saisons ?',
      'la Terre est penchée en tournant autour du Soleil',
      'la Terre s’éloigne du Soleil en hiver',
      'le Soleil chauffe moins en hiver',
    ],
    [
      'En été, en France, les journées sont…',
      'plus longues que les nuits',
      'plus courtes que les nuits',
      'toujours de 12 heures',
    ],
    ['En hiver, le Soleil monte…', 'moins haut dans le ciel', 'plus haut dans le ciel', 'toujours à la même hauteur'],
    ['Combien y a-t-il de saisons ?', '4', '2', '12'],
    ['Quand c’est l’été en France, en Australie c’est…', 'l’hiver', 'l’été aussi', 'le printemps'],
    ['Que change la Lune au fil du mois ?', 'sa forme éclairée', 'sa taille réelle', 'sa couleur'],
  ),
  ...level(5)(
    ['Quelle est la plus grosse planète ?', 'Jupiter', 'la Terre', 'Mercure'],
    ['Quelle planète est entourée de grands anneaux ?', 'Saturne', 'Mars', 'Vénus'],
    ['Quelle planète est surnommée la planète rouge ?', 'Mars', 'Jupiter', 'Neptune'],
    ['Quelle planète est la plus proche du Soleil ?', 'Mercure', 'la Terre', 'Saturne'],
    ['Sur quelle planète trouve-t-on de l’eau liquide et de la vie ?', 'la Terre', 'Mars', 'Jupiter'],
    ['Quelle est la planète la plus chaude ?', 'Vénus', 'Neptune', 'Mars'],
    ['Qui a marché le premier sur la Lune, en 1969 ?', 'Neil Armstrong', 'Christophe Colomb', 'Thomas Pesquet'],
    ['Comment s’appelle la galaxie où se trouve le système solaire ?', 'la Voie lactée', 'la Grande Ourse', 'la Lune'],
    ['Jupiter et Saturne sont des planètes…', 'gazeuses', 'en glace', 'en métal'],
  ),
];
