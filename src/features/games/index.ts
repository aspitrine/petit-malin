import type { GameDefinition } from '@/features/catalog/domain/types';
import {
  baseTen,
  clock,
  fraction,
  graphemes,
  groups,
  money,
  picture,
  shape,
  symbol,
  text,
} from '@/shared/visual/visual';

import { agreementGenerator } from './agreement/agreementGame';
import { arithmeticGenerator } from './arithmetic/arithmeticGame';
import { bigNumbersGenerator } from './bigNumbers/bigNumbersGame';
import { calendarGenerator } from './calendar/calendarGame';
import { clockGenerator } from './clock/clockGame';
import { conjugationGenerator } from './conjugation/conjugationGame';
import { conversionsGenerator } from './conversions/conversionsGame';
import { countingGenerator } from './counting/countingGame';
import { decimalsGenerator } from './decimals/decimalsGame';
import { dictationGenerator } from './dictation/dictationGame';
import { dictionaryGenerator } from './dictionary/dictionaryGame';
import { divisionGenerator } from './division/divisionGame';
import { durationsGenerator } from './durations/durationsGame';
import { fractionsGenerator } from './fractions/fractionsGame';
import { homophonesGenerator } from './homophones/homophonesGame';
import { initialSoundGenerator } from './initialSound/initialSoundGame';
import { mentalMathGenerator } from './mentalMath/mentalMathGame';
import { mentalMathPlusGenerator } from './mentalMathPlus/mentalMathPlusGame';
import { mirrorGenerator } from './mirror/mirrorGame';
import { moneyGenerator } from './money/moneyGame';
import { multiplicationGenerator } from './multiplication/multiplicationGame';
import { numberLineGenerator } from './numberLine/numberLineGame';
import { numberOrderGenerator } from './numberOrder/numberOrderGame';
import { oddOneOutGenerator } from './oddOneOut/oddOneOutGame';
import { parkingGenerator } from './parking/parkingGame';
import { perimeterAreaGenerator } from './perimeterArea/perimeterAreaGame';
import { placeValueGenerator } from './placeValue/placeValueGame';
import { proportionalityGenerator } from './proportionality/proportionalityGame';
import { readingGenerator } from './reading/readingGame';
import { robotPathGenerator } from './robotPath/robotPathGame';
import { sentenceDictationGenerator } from './sentenceDictation/sentenceDictationGame';
import { sentenceOrderGenerator } from './sentenceOrder/sentenceOrderGame';
import { sequenceGenerator } from './sequence/sequenceGame';
import { shapesGenerator } from './shapes/shapesGame';
import { spellingGenerator } from './spelling/spellingGame';
import { syllableGenerator } from './syllable/syllableGame';
import { syllableReadingGenerator, toGraphemes } from './syllableReading/syllableReadingGame';
import { wordClassesGenerator } from './wordClasses/wordClassesGame';
import { wordMeaningGenerator } from './wordMeaning/wordMeaningGame';
import { wordProblemsGenerator } from './wordProblems/wordProblemsGame';

export const DEFAULT_GAMES: readonly GameDefinition[] = [
  {
    id: 'sequences',
    title: 'Les suites',
    description: 'Continue la suite logique.',
    cover: shape('triangle', 'green'),
    category: 'logic',
    generator: sequenceGenerator,
  },
  {
    id: 'odd-one-out',
    title: "L'intrus",
    description: "Trouve l'objet qui n'est pas comme les autres.",
    cover: picture('pear'),
    category: 'logic',
    generator: oddOneOutGenerator,
  },
  {
    id: 'parking',
    title: 'Le parking',
    description: 'Fais glisser les voitures pour libérer la voiture rouge.',
    cover: picture('car'),
    category: 'logic',
    generator: parkingGenerator,
  },
  {
    id: 'robot',
    title: 'Le robot',
    description: 'Programme le robot avec des flèches.',
    cover: picture('robot'),
    category: 'logic',
    generator: robotPathGenerator,
  },
  {
    id: 'shapes',
    title: 'Les formes',
    description: 'Reconnais les formes géométriques.',
    cover: shape('diamond', 'blue'),
    category: 'geometry',
    generator: shapesGenerator,
  },
  {
    id: 'mirror',
    title: 'Le miroir',
    description: 'Complète la figure par symétrie.',
    cover: shape('heart', 'red'),
    category: 'geometry',
    generator: mirrorGenerator,
  },
  {
    id: 'counting',
    title: 'Compter',
    description: 'Compte les objets.',
    cover: picture('apple'),
    category: 'numbers',
    generator: countingGenerator,
  },
  {
    id: 'arithmetic',
    title: 'Additions et soustractions',
    description: 'Ajoute et enlève des objets.',
    cover: symbol('plus'),
    category: 'numbers',
    generator: arithmeticGenerator,
  },
  {
    id: 'multiplication',
    title: 'Multiplier et partager',
    description: 'Fais des paquets et partage équitablement.',
    cover: groups('strawberry', 2, 2),
    category: 'numbers',
    generator: multiplicationGenerator,
  },
  {
    id: 'place-value',
    title: 'Les centaines',
    description: 'Unités, dizaines, centaines et milliers.',
    cover: baseTen({ thousands: 0, hundreds: 1, tens: 2, units: 3 }),
    category: 'numbers',
    generator: placeValueGenerator,
  },
  {
    id: 'number-order',
    title: 'Plus grand, plus petit',
    description: "Range les nombres dans l'ordre.",
    cover: text('3 < 7'),
    category: 'numbers',
    generator: numberOrderGenerator,
  },
  {
    id: 'number-line',
    title: 'La droite graduée',
    description: 'Trouve le nombre montré par la flèche.',
    cover: text('0…10'),
    category: 'numbers',
    generator: numberLineGenerator,
  },
  {
    id: 'fractions',
    title: 'Les parts de gâteau',
    description: 'Demis, tiers, quarts : découvre les fractions.',
    cover: fraction('disc', 4, 1),
    category: 'numbers',
    generator: fractionsGenerator,
  },
  {
    id: 'word-problems',
    title: 'Petits problèmes',
    description: "Lis l'histoire et trouve la réponse.",
    cover: text('?'),
    category: 'numbers',
    generator: wordProblemsGenerator,
  },
  {
    id: 'clock',
    title: 'Quelle heure est-il ?',
    description: "Lis l'heure sur l'horloge.",
    cover: clock(10, 10),
    category: 'measures',
    generator: clockGenerator,
  },
  {
    id: 'money',
    title: 'La tirelire',
    description: 'Compte les pièces et les billets, rends la monnaie.',
    cover: money([200]),
    category: 'measures',
    generator: moneyGenerator,
  },
  {
    id: 'calendar',
    title: 'Le calendrier',
    description: 'Les jours, les mois et les saisons.',
    cover: text('lundi'),
    category: 'measures',
    generator: calendarGenerator,
  },
  {
    id: 'conversions',
    title: 'Convertir',
    description: "Mètres, grammes, litres : change d'unité.",
    cover: text('km'),
    category: 'measures',
    generator: conversionsGenerator,
  },
  {
    id: 'durations',
    title: 'Les durées',
    description: 'Heures, minutes, secondes et horaires.',
    cover: text('1 h 30'),
    category: 'measures',
    generator: durationsGenerator,
  },
  {
    id: 'perimeter-area',
    title: 'Périmètre et aire',
    description: 'Compte les carreaux, puis calcule.',
    cover: text('cm²'),
    category: 'measures',
    generator: perimeterAreaGenerator,
  },
  {
    id: 'mental-math',
    title: 'Calcul éclair',
    description: 'Compléments, doubles, moitiés : calcule de tête.',
    cover: text('7+3'),
    category: 'numbers',
    generator: mentalMathGenerator,
  },
  {
    id: 'big-numbers',
    title: 'Les grands nombres',
    description: "Lis et décompose les nombres jusqu'au milliard.",
    cover: text('1 000 000'),
    category: 'numbers',
    generator: bigNumbersGenerator,
  },
  {
    id: 'decimals',
    title: 'Les nombres décimaux',
    description: 'Virgule, dixièmes et centièmes.',
    cover: text('3,5'),
    category: 'numbers',
    generator: decimalsGenerator,
  },
  {
    id: 'division',
    title: 'La division',
    description: 'Quotient, reste et ordre de grandeur.',
    cover: text('42÷6'),
    category: 'numbers',
    generator: divisionGenerator,
  },
  {
    id: 'mental-math-plus',
    title: 'Calcul éclair+',
    description: '×5, ×25, ×11, ÷100, multiples et critères de divisibilité.',
    cover: text('×25'),
    category: 'numbers',
    generator: mentalMathPlusGenerator,
  },
  {
    id: 'proportionality',
    title: 'La proportionnalité',
    description: 'Recettes, prix, tableaux et pourcentages.',
    cover: text('×3'),
    category: 'numbers',
    generator: proportionalityGenerator,
  },
  {
    id: 'syllables',
    title: 'Compter les syllabes',
    description: 'Tape dans tes mains pour chaque syllabe.',
    cover: picture('butterfly'),
    category: 'sounds',
    generator: syllableGenerator,
  },
  {
    id: 'initial-sound',
    title: 'Le premier son',
    description: 'Trouve le mot qui commence par le son.',
    cover: text('Ch'),
    category: 'sounds',
    generator: initialSoundGenerator,
  },
  {
    id: 'syllable-reading',
    title: 'Lire les syllabes',
    description: 'Assemble les sons pour lire des syllabes.',
    cover: graphemes(toGraphemes('ma')),
    category: 'reading',
    generator: syllableReadingGenerator,
  },
  {
    id: 'reading',
    title: 'Lire un mot',
    description: "Associe l'image au bon mot.",
    cover: picture('house'),
    category: 'reading',
    generator: readingGenerator,
  },
  {
    id: 'spelling',
    title: 'Écrire un mot',
    description: 'Remets les lettres dans le bon ordre.',
    cover: text('Aa'),
    category: 'writing',
    generator: spellingGenerator,
  },
  {
    id: 'dictation',
    title: 'La dictée',
    description: 'Écoute le mot et écris-le.',
    cover: picture('owl'),
    category: 'writing',
    generator: dictationGenerator,
  },
  {
    id: 'homophones',
    title: 'a ou à ?',
    description: 'Choisis le bon mot : a/à, et/est, son/sont…',
    cover: text('a/à'),
    category: 'writing',
    generator: homophonesGenerator,
  },
  {
    id: 'sentence-dictation',
    title: 'La dictée de phrases',
    description: 'Écoute la phrase et écris-la avec les étiquettes.',
    cover: text('« … »'),
    category: 'writing',
    generator: sentenceDictationGenerator,
  },
  {
    id: 'word-classes',
    title: 'Nom, verbe ou adjectif ?',
    description: 'Trouve la nature des mots de la phrase.',
    cover: text('nom'),
    category: 'grammar',
    generator: wordClassesGenerator,
  },
  {
    id: 'agreement',
    title: 'Le bon accord',
    description: 'Accorde les noms, les adjectifs et les verbes.',
    cover: text('-s'),
    category: 'grammar',
    generator: agreementGenerator,
  },
  {
    id: 'sentence-order',
    title: 'La phrase en désordre',
    description: 'Remets les mots dans le bon ordre.',
    cover: text('Le…'),
    category: 'grammar',
    generator: sentenceOrderGenerator,
  },
  {
    id: 'conjugation',
    title: 'La machine à conjuguer',
    description: "Conjugue les verbes au présent, au futur, à l'imparfait…",
    cover: text('je suis'),
    category: 'conjugation',
    generator: conjugationGenerator,
  },
  {
    id: 'word-meaning',
    title: 'Le sens des mots',
    description: 'Contraires, synonymes et familles de mots.',
    cover: text('chaud/froid'),
    category: 'vocabulary',
    generator: wordMeaningGenerator,
  },
  {
    id: 'dictionary',
    title: 'Le dictionnaire',
    description: "Range les lettres et les mots dans l'ordre alphabétique.",
    cover: text('a b c'),
    category: 'vocabulary',
    generator: dictionaryGenerator,
  },
];
