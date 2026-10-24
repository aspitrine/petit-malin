import type { Difficulty } from '@/features/exercises/domain/types';
import type { WordChoiceItem } from '@/features/exercises/domain/wordChoice';
import { picture, type PictureId } from '@/shared/visual/visual';

type Row = readonly [caption: string, answer: string, ...traps: string[]];

const level =
  (difficulty: Difficulty, choices?: readonly string[]) =>
  (...rows: readonly Row[]): WordChoiceItem[] =>
    rows.map(([caption, answer, ...traps]) => ({
      level: difficulty,
      caption,
      answer,
      choices: choices ?? [answer, ...traps],
    }));

const STATES = ['solide', 'liquide', 'gazeux'];
const CHANGES = ['la fusion', 'la solidification', 'l’évaporation', 'la condensation'];

const withPicture = (item: WordChoiceItem, id: PictureId): WordChoiceItem => ({ ...item, prompt: [picture(id)] });

export const WATER_INSTRUCTIONS: Record<Difficulty, string> = {
  1: 'Dans quel état est l’eau ?',
  2: 'Que devient l’eau ?',
  3: 'Comment s’appelle ce changement d’état ?',
  4: 'Choisis la bonne réponse.',
  5: 'Le cycle de l’eau : que se passe-t-il ?',
};

/** States, what heat and cold do, the names of the changes, temperatures, the water cycle. */
export const WATER_ITEMS: readonly WordChoiceItem[] = [
  ...[
    ...level(1, STATES)(
      ['un glaçon', 'solide'],
      ['l’eau du robinet', 'liquide'],
      ['la vapeur au-dessus d’une casserole', 'gazeux'],
      ['la neige', 'solide'],
      ['une goutte de pluie', 'liquide'],
      ['la vapeur qui sort de la bouilloire', 'gazeux'],
      ['la glace de la patinoire', 'solide'],
      ['l’eau de la mer', 'liquide'],
      ['la vapeur d’eau dans l’air', 'gazeux'],
      ['la grêle', 'solide'],
      ['l’eau d’une flaque', 'liquide'],
      ['la vapeur de la douche chaude', 'gazeux'],
    ),
  ].map((item) =>
    item.caption === 'la neige'
      ? withPicture(item, 'snowflake')
      : item.caption === 'une goutte de pluie'
        ? withPicture(item, 'rain')
        : item,
  ),
  ...level(2, ['elle devient liquide', 'elle devient solide', 'elle devient gazeuse'])(
    ['On sort un glaçon du congélateur.', 'elle devient liquide'],
    ['On met de l’eau au congélateur.', 'elle devient solide'],
    ['On fait bouillir de l’eau dans une casserole.', 'elle devient gazeuse'],
    ['Le soleil chauffe une flaque.', 'elle devient gazeuse'],
    ['La neige fond au printemps.', 'elle devient liquide'],
    ['Il gèle cette nuit sur la mare.', 'elle devient solide'],
    ['Le linge mouillé sèche au soleil.', 'elle devient gazeuse'],
    ['On laisse une glace au soleil.', 'elle devient liquide'],
    ['On met une bouteille d’eau dehors en plein hiver, par -10 °C.', 'elle devient solide'],
    ['Le chocolat chaud fume dans la tasse.', 'elle devient gazeuse'],
    ['Les glaçons du verre fondent.', 'elle devient liquide'],
    ['L’eau des bacs à glaçons durcit au froid.', 'elle devient solide'],
  ),
  ...level(3, CHANGES)(
    ['La glace devient de l’eau liquide.', 'la fusion'],
    ['L’eau liquide devient de la glace.', 'la solidification'],
    ['L’eau liquide devient de la vapeur.', 'l’évaporation'],
    ['La vapeur devient de l’eau liquide.', 'la condensation'],
    ['De la buée apparaît sur le miroir de la salle de bain.', 'la condensation'],
    ['Le bonhomme de neige fond.', 'la fusion'],
    ['La flaque disparaît au soleil.', 'l’évaporation'],
    ['L’eau de la mare gèle en hiver.', 'la solidification'],
    ['Des gouttes se forment sur une bouteille sortie du frigo.', 'la condensation'],
    ['Le glaçon fond dans le verre.', 'la fusion'],
    ['Le linge sèche sur le fil.', 'l’évaporation'],
    ['On fabrique des glaçons au congélateur.', 'la solidification'],
  ),
  ...level(4)(
    ['À quelle température l’eau gèle-t-elle ?', '0 °C', '10 °C', '100 °C'],
    ['À quelle température l’eau bout-elle ?', '100 °C', '0 °C', '50 °C'],
    ['Quand la glace fond, la quantité d’eau…', 'reste la même', 'diminue', 'augmente'],
    ['Pour faire fondre la glace, il faut…', 'la chauffer', 'la refroidir', 'la secouer'],
    ['Pour que l’eau devienne solide, il faut…', 'la refroidir', 'la chauffer', 'la remuer'],
    ['Un liquide prend la forme…', 'de son récipient', 'd’un cube', 'd’une boule'],
    ['Un solide comme un glaçon…', 'garde sa forme', 'coule', 'remplit le verre'],
    ['La vapeur d’eau est…', 'invisible', 'blanche', 'bleue'],
    ['Le linge sèche plus vite quand…', 'il fait chaud et venteux', 'il fait froid', 'il pleut'],
    ['Une flaque s’évapore plus vite…', 'au soleil', 'à l’ombre', 'la nuit'],
  ),
  ...level(5)(
    ['Le soleil chauffe l’eau de la mer.', 'l’eau s’évapore', 'l’eau gèle', 'l’eau tombe'],
    [
      'La vapeur d’eau monte et se refroidit en altitude.',
      'elle forme des nuages',
      'elle devient de la neige au sol',
      'elle disparaît pour toujours',
    ],
    ['Les gouttes des nuages deviennent trop lourdes.', 'il pleut', 'l’eau s’évapore', 'le soleil se lève'],
    [
      'L’eau de pluie tombe sur la montagne.',
      'elle ruisselle vers les rivières',
      'elle monte au ciel',
      'elle devient du sable',
    ],
    [
      'Les rivières coulent longtemps.',
      'elles rejoignent la mer',
      'elles remontent la montagne',
      'elles gèlent toujours',
    ],
    ['Il fait très froid dans les nuages.', 'il neige', 'il fait chaud', 'la mer bout'],
    [
      'Une partie de la pluie entre dans le sol.',
      'elle forme des nappes souterraines',
      'elle devient du gaz',
      'elle disparaît',
    ],
    [
      'Au printemps, la neige des montagnes…',
      'fond et remplit les rivières',
      'monte dans les nuages',
      'reste toujours là',
    ],
    [
      'Les plantes boivent l’eau du sol…',
      'et en rejettent par leurs feuilles',
      'et la gardent pour toujours',
      'et la changent en sable',
    ],
    ['L’eau de la Terre…', 'circule sans cesse', 'se perd peu à peu', 'reste toujours au même endroit'],
  ),
];
