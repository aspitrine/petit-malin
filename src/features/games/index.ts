import type { GameDefinition } from '@/features/catalog/domain/types';
import {
  angle,
  baseTen,
  binary,
  network,
  squares,
  stacks,
  coordinates,
  clock,
  drawing,
  fraction,
  graphemes,
  groups,
  hole,
  money,
  picture,
  scaled,
  scene,
  shape,
  silhouette,
  solid,
  symbol,
  text,
} from '@/shared/visual/visual';

import { affixesGenerator } from './affixes/affixesGame';
import { agreementGenerator } from './agreement/agreementGame';
import { anglesGenerator } from './angles/anglesGame';
import { arithmeticGenerator } from './arithmetic/arithmeticGame';
import { asManyGenerator } from './asMany/asManyGame';
import { babyAnimalsGenerator } from './babyAnimals/babyAnimalsGame';
import { battleshipGenerator } from './battleship/battleshipGame';
import { beadsGenerator } from './beads/beadsGame';
import { bigNumbersGenerator } from './bigNumbers/bigNumbersGame';
import { bigSortGenerator } from './bigSort/bigSortGame';
import { binaryCardsGenerator } from './binaryCards/binaryCardsGame';
import { bridgesGenerator } from './bridges/bridgesGame';
import { calendarGenerator } from './calendar/calendarGame';
import { capitalLettersGenerator } from './capitalLetters/capitalLettersGame';
import { clockGenerator } from './clock/clockGame';
import { colorRulesGenerator } from './colorRules/colorRulesGame';
import { comprehensionGenerator } from './comprehension/comprehensionGame';
import { conjugationGenerator } from './conjugation/conjugationGame';
import { conjugationPlusGenerator } from './conjugationPlus/conjugationPlusGame';
import { conversionsGenerator } from './conversions/conversionsGame';
import { countingGenerator } from './counting/countingGame';
import { craneGenerator } from './crane/craneGame';
import { danceGenerator } from './dance/danceGame';
import { debugRobotGenerator } from './debugRobot/debugRobotGame';
import { decimalsGenerator } from './decimals/decimalsGame';
import { dictationGenerator } from './dictation/dictationGame';
import { dictionaryGenerator } from './dictionary/dictionaryGame';
import { divisionGenerator } from './division/divisionGame';
import { durationsGenerator } from './durations/durationsGame';
import { englishGenerator } from './english/englishGame';
import { eventsGenerator } from './events/eventsGame';
import { factoryGenerator } from './factory/factoryGame';
import { figurativeGenerator } from './figurative/figurativeGame';
import { foodChainsGenerator } from './foodChains/foodChainsGame';
import { fractionsGenerator } from './fractions/fractionsGame';
import { fractionsPlusGenerator } from './fractionsPlus/fractionsPlusGame';
import { functionsGenerator } from './functions/functionsGame';
import { gardenerGenerator } from './gardener/gardenerGame';
import { glanceGenerator } from './glance/glanceGame';
import { historyGenerator } from './history/historyGame';
import { homophonesGenerator } from './homophones/homophonesGame';
import { homophonesPlusGenerator } from './homophonesPlus/homophonesPlusGame';
import { initialSoundGenerator } from './initialSound/initialSoundGame';
import { marketBasketGenerator } from './marketBasket/marketBasketGame';
import { memoryGenerator } from './memory/memoryGame';
import { mentalMathGenerator } from './mentalMath/mentalMathGame';
import { mentalMathPlusGenerator } from './mentalMathPlus/mentalMathPlusGame';
import { mirrorGenerator } from './mirror/mirrorGame';
import { moneyGenerator } from './money/moneyGame';
import { muddyCityGenerator } from './muddyCity/muddyCityGame';
import { multiplicationGenerator } from './multiplication/multiplicationGame';
import { myDayGenerator } from './myDay/myDayGame';
import { numberLineGenerator } from './numberLine/numberLineGame';
import { numberOrderGenerator } from './numberOrder/numberOrderGame';
import { oddOneOutGenerator } from './oddOneOut/oddOneOutGame';
import { oppositesGenerator } from './opposites/oppositesGame';
import { parityMagicGenerator } from './parityMagic/parityMagicGame';
import { parkingGenerator, PARKING_LEVELS } from './parking/parkingGame';
import { pastParticipleGenerator } from './pastParticiple/pastParticipleGame';
import { perimeterAreaGenerator } from './perimeterArea/perimeterAreaGame';
import { pictureBookGenerator } from './pictureBook/pictureBookGame';
import { pixelsGenerator } from './pixels/pixelsGame';
import { placeValueGenerator } from './placeValue/placeValueGame';
import { proceduresGenerator } from './procedures/proceduresGame';
import { proportionalityGenerator } from './proportionality/proportionalityGame';
import { readAndFindGenerator } from './readAndFind/readAndFindGame';
import { readingGenerator } from './reading/readingGame';
import { readProgramGenerator } from './readProgram/readProgramGame';
import { rhymesGenerator } from './rhymes/rhymesGame';
import { robotPathGenerator } from './robotPath/robotPathGame';
import { secretMessagesGenerator } from './secretMessages/secretMessagesGame';
import { sentenceDictationGenerator } from './sentenceDictation/sentenceDictationGame';
import { sentenceKindsGenerator } from './sentenceKinds/sentenceKindsGame';
import { sentenceOrderGenerator } from './sentenceOrder/sentenceOrderGame';
import { sequenceGenerator } from './sequence/sequenceGame';
import { shadowsGenerator } from './shadows/shadowsGame';
import { shapePuzzleGenerator } from './shapePuzzle/shapePuzzleGame';
import { shapesGenerator } from './shapes/shapesGame';
import { sizeOrderGenerator } from './sizeOrder/sizeOrderGame';
import { solarSystemGenerator } from './solarSystem/solarSystemGame';
import { solidsGenerator } from './solids/solidsGame';
import { sortingNetworkGenerator } from './sortingNetwork/sortingNetworkGame';
import { spellingGenerator } from './spelling/spellingGame';
import { syllableGenerator } from './syllable/syllableGame';
import { syllableReadingGenerator, toGraphemes } from './syllableReading/syllableReadingGame';
import { timelineGenerator } from './timeline/timelineGame';
import { trainSortGenerator } from './trainSort/trainSortGame';
import { treasureGenerator } from './treasure/treasureGame';
import { trickyPluralsGenerator } from './trickyPlurals/trickyPluralsGame';
import { turtleLoopsGenerator } from './turtleLoops/turtleLoopsGame';
import { variablesGenerator } from './variables/variablesGame';
import { waterStatesGenerator } from './waterStates/waterStatesGame';
import { weatherClothesGenerator } from './weatherClothes/weatherClothesGame';
import { whereIsCatGenerator } from './whereIsCat/whereIsCatGame';
import { wordClassesGenerator } from './wordClasses/wordClassesGame';
import { wordClassesPlusGenerator } from './wordClassesPlus/wordClassesPlusGame';
import { wordMeaningGenerator } from './wordMeaning/wordMeaningGame';
import { wordProblemsGenerator } from './wordProblems/wordProblemsGame';

export const DEFAULT_GAMES: readonly GameDefinition[] = [
  {
    id: 'picture-book',
    minAge: 3,
    title: "L'imagier parlant",
    description: 'Écoute le mot et montre la bonne image.',
    cover: picture('cat'),
    category: 'vocabulary',
    generator: pictureBookGenerator,
  },
  {
    id: 'glance',
    minAge: 3,
    title: "D'un coup d'œil",
    description: 'Combien y en a-t-il ? Regarde vite, sans compter.',
    cover: picture('ladybug', 3),
    category: 'numbers',
    generator: glanceGenerator,
  },
  {
    id: 'beads',
    minAge: 3,
    title: 'Les colliers de perles',
    description: 'Continue le collier : quelle perle vient ensuite ?',
    cover: shape('circle', 'pink'),
    category: 'logic',
    generator: beadsGenerator,
  },
  {
    id: 'rhymes',
    minAge: 4,
    title: 'Les rimes',
    description: 'Trouve le mot qui finit pareil.',
    cover: picture('sheep'),
    category: 'sounds',
    generator: rhymesGenerator,
  },
  {
    id: 'opposites',
    minAge: 4,
    title: 'Le contraire',
    description: 'Grand ou petit, jour ou nuit : montre le contraire.',
    cover: scaled('elephant', 1),
    category: 'vocabulary',
    generator: oppositesGenerator,
  },
  {
    id: 'baby-animals',
    minAge: 3,
    title: 'Les animaux et leurs petits',
    description: 'Qui fait « meuh » ? Le poussin est le petit de qui ?',
    cover: picture('hen'),
    category: 'world',
    generator: babyAnimalsGenerator,
  },
  {
    id: 'market-basket',
    minAge: 3,
    title: 'Le panier du marché',
    description: 'Mets dans le panier le bon nombre de fruits.',
    cover: picture('basket'),
    category: 'numbers',
    generator: marketBasketGenerator,
  },
  {
    id: 'big-sort',
    minAge: 3,
    title: 'Le grand tri',
    description: 'Range chaque objet dans la bonne boîte.',
    cover: shape('square', 'yellow'),
    category: 'logic',
    generator: bigSortGenerator,
  },
  {
    id: 'size-order',
    minAge: 4,
    title: 'Du plus petit au plus grand',
    description: 'Range les images par taille.',
    cover: picture('bear'),
    category: 'logic',
    generator: sizeOrderGenerator,
  },
  {
    id: 'shape-puzzle',
    minAge: 3,
    title: "Le puzzle d'encastrement",
    description: 'Mets chaque forme dans son trou.',
    cover: hole('star'),
    category: 'geometry',
    generator: shapePuzzleGenerator,
  },
  {
    id: 'memory',
    minAge: 3,
    title: 'Le memory',
    description: 'Retourne les cartes et trouve les paires.',
    cover: picture('owl'),
    category: 'logic',
    generator: memoryGenerator,
  },
  {
    id: 'shadows',
    minAge: 3,
    title: 'Les ombres',
    description: 'À qui est cette ombre ?',
    cover: silhouette('rabbit'),
    category: 'logic',
    generator: shadowsGenerator,
  },
  {
    id: 'where-is-cat',
    minAge: 4,
    title: 'Où est le chat ?',
    description: 'Sur, sous, dans, devant, derrière : montre la bonne image.',
    cover: scene('cat', 'under'),
    category: 'geometry',
    generator: whereIsCatGenerator,
  },
  {
    id: 'my-day',
    minAge: 4,
    title: 'Ma journée',
    description: "Le matin, le soir : qu'est-ce qui vient ensuite ?",
    cover: picture('moon'),
    category: 'world',
    generator: myDayGenerator,
  },
  {
    id: 'weather-clothes',
    minAge: 3,
    title: "Habille l'ours",
    description: "Soleil, pluie ou neige : que met l'ours pour sortir ?",
    cover: drawing('bonnet'),
    category: 'world',
    generator: weatherClothesGenerator,
  },
  {
    id: 'capital-letters',
    minAge: 4,
    title: 'Les lettres capitales',
    description: 'Trouve la même lettre, puis la lettre que tu entends.',
    cover: text('A'),
    category: 'reading',
    generator: capitalLettersGenerator,
  },
  {
    id: 'as-many',
    minAge: 4,
    title: 'Autant que',
    description: 'Trouve la boîte où il y en a autant.',
    cover: picture('balloon', 3),
    category: 'numbers',
    generator: asManyGenerator,
  },
  {
    id: 'dance',
    minAge: 7,
    title: 'La danse des robots',
    description: 'Programme une danse et découvre les répétitions.',
    cover: drawing('dancer'),
    category: 'code',
    generator: danceGenerator,
  },
  {
    id: 'factory',
    minAge: 7,
    title: 'L’usine à colis',
    description: 'Règle les machines pour trier les colis.',
    cover: drawing('parcel'),
    category: 'code',
    generator: factoryGenerator,
  },
  {
    id: 'bridges',
    minAge: 8,
    title: 'Les ponts des castors',
    description: 'Déplace les planches pour traverser la rivière.',
    cover: drawing('beaver'),
    category: 'logic',
    generator: bridgesGenerator,
  },
  {
    id: 'debug-robot',
    minAge: 8,
    title: 'Le garage des robots',
    description: 'Trouve et répare la flèche qui ne va pas.',
    cover: drawing('robot'),
    category: 'code',
    generator: debugRobotGenerator,
  },
  {
    id: 'train-sort',
    minAge: 7,
    title: 'Le petit train du tri',
    description: 'Fais glisser les wagons du plus petit au plus grand.',
    cover: drawing('train'),
    category: 'logic',
    generator: trainSortGenerator,
  },
  {
    id: 'treasure',
    minAge: 7,
    title: 'Le trésor des maisons',
    description: 'Suis les indices pour trouver le coffre caché.',
    cover: drawing('chest'),
    category: 'logic',
    generator: treasureGenerator,
  },
  {
    id: 'sequences',
    minAge: 5,
    title: 'Les suites',
    description: 'Continue la suite logique.',
    cover: shape('triangle', 'green'),
    category: 'logic',
    generator: sequenceGenerator,
  },
  {
    id: 'odd-one-out',
    minAge: 5,
    title: "L'intrus",
    description: "Trouve l'objet qui n'est pas comme les autres.",
    cover: picture('pear'),
    category: 'logic',
    generator: oddOneOutGenerator,
  },
  {
    id: 'parking',
    minAge: 7,
    title: 'Le parking',
    description: 'Fais glisser les voitures pour libérer la voiture rouge.',
    cover: drawing('car'),
    category: 'logic',
    generator: parkingGenerator,
    fixedLevels: PARKING_LEVELS,
  },
  {
    id: 'robot',
    minAge: 7,
    title: 'Le robot',
    description: 'Programme le robot avec des flèches.',
    cover: picture('robot'),
    category: 'code',
    generator: robotPathGenerator,
  },
  {
    id: 'read-program',
    minAge: 6,
    title: 'Le robot qui lit',
    description: 'Lis le programme et devine où va le robot.',
    cover: drawing('robot'),
    category: 'code',
    generator: readProgramGenerator,
  },
  {
    id: 'events',
    minAge: 6,
    title: 'Quand je touche…',
    description: 'Programme et teste les réactions des animaux.',
    cover: picture('cat'),
    category: 'code',
    generator: eventsGenerator,
  },
  {
    id: 'pixels',
    minAge: 7,
    title: 'Le dessin en pixels',
    description: 'Décode une image écrite avec des nombres.',
    cover: squares(3, 3, [
      { col: 0, row: 0 },
      { col: 1, row: 1 },
      { col: 2, row: 2 },
    ]),
    category: 'code',
    generator: pixelsGenerator,
  },
  {
    id: 'gardener',
    minAge: 8,
    title: 'Le robot jardinier',
    description: 'Avance « jusqu’au bout » pour aller loin avec peu de blocs.',
    cover: drawing('flower'),
    category: 'code',
    generator: gardenerGenerator,
  },
  {
    id: 'procedures',
    minAge: 8,
    title: 'Les sous-programmes',
    description: 'Range le motif dans P1 et appelle-le plusieurs fois.',
    cover: text('P1'),
    category: 'code',
    generator: proceduresGenerator,
  },
  {
    id: 'color-rules',
    minAge: 8,
    title: 'Le robot des couleurs',
    description: 'Si la case est rouge… sinon… : suis les conditions.',
    cover: shape('diamond', 'red'),
    category: 'code',
    generator: colorRulesGenerator,
  },
  {
    id: 'binary-cards',
    minAge: 8,
    title: 'Les cartes à points',
    description: 'Compte en binaire avec des cartes 1, 2, 4, 8, 16.',
    cover: binary([true, false, true]),
    category: 'code',
    generator: binaryCardsGenerator,
  },
  {
    id: 'secret-messages',
    minAge: 8,
    title: 'Les messages secrets',
    description: 'Code et décode des mots avec une clé.',
    cover: picture('key'),
    category: 'code',
    generator: secretMessagesGenerator,
  },
  {
    id: 'sorting-network',
    minAge: 8,
    title: 'Le réseau de tri',
    description: 'Suis les nombres : à chaque barre, le plus petit monte.',
    cover: network(
      [3, 1, 2],
      [
        { top: 0, bottom: 1 },
        { top: 1, bottom: 2 },
      ],
    ),
    category: 'code',
    generator: sortingNetworkGenerator,
  },
  {
    id: 'turtle-loops',
    minAge: 9,
    title: 'La tortue dessine',
    description: 'Des boucles dans des boucles pour dessiner.',
    cover: picture('turtle'),
    category: 'code',
    generator: turtleLoopsGenerator,
  },
  {
    id: 'variables',
    minAge: 9,
    title: 'La boîte à billes',
    description: 'Suis la valeur d’une variable ligne après ligne.',
    cover: text('x ← 3'),
    category: 'code',
    generator: variablesGenerator,
  },
  {
    id: 'parity-magic',
    minAge: 9,
    title: 'Le tour de magie',
    description: 'Retrouve la carte retournée grâce à la parité.',
    cover: coordinates(3, 3, [
      { col: 0, row: 0, mark: 'cell' },
      { col: 1, row: 0, mark: 'cell' },
      { col: 1, row: 2, mark: 'cell' },
    ]),
    category: 'code',
    generator: parityMagicGenerator,
  },
  {
    id: 'muddy-city',
    minAge: 9,
    title: 'La ville boueuse',
    description: 'Pave le moins de rues possible pour tout relier.',
    cover: picture('house'),
    category: 'code',
    generator: muddyCityGenerator,
  },
  {
    id: 'crane',
    minAge: 10,
    title: 'La grue à caisses',
    description: 'Programme une grue qui déplace des caisses.',
    cover: stacks([['red', 'blue'], ['yellow'], []], 0),
    category: 'code',
    generator: craneGenerator,
  },
  {
    id: 'shapes',
    minAge: 5,
    title: 'Les formes',
    description: 'Reconnais les formes géométriques.',
    cover: shape('diamond', 'blue'),
    category: 'geometry',
    generator: shapesGenerator,
  },
  {
    id: 'mirror',
    minAge: 7,
    title: 'Le miroir',
    description: 'Complète la figure par symétrie.',
    cover: shape('heart', 'red'),
    category: 'geometry',
    generator: mirrorGenerator,
  },
  {
    id: 'angles',
    minAge: 9,
    title: 'Les angles',
    description: 'Angles droits, aigus et obtus.',
    cover: angle(60, 15),
    category: 'geometry',
    generator: anglesGenerator,
  },
  {
    id: 'solids',
    minAge: 9,
    title: 'Les solides',
    description: 'Faces, arêtes, sommets et patrons.',
    cover: solid('cube'),
    category: 'geometry',
    generator: solidsGenerator,
  },
  {
    id: 'coordinates',
    minAge: 9,
    title: 'Bataille navale',
    description: 'Repère les cases avec une lettre et un nombre.',
    cover: coordinates(3, 3, [{ col: 1, row: 1, mark: 'boat' }]),
    category: 'geometry',
    generator: battleshipGenerator,
  },
  {
    id: 'counting',
    minAge: 5,
    title: 'Compter',
    description: 'Compte les objets.',
    cover: picture('apple'),
    category: 'numbers',
    generator: countingGenerator,
  },
  {
    id: 'arithmetic',
    minAge: 6,
    title: 'Additions et soustractions',
    description: 'Ajoute et enlève des objets.',
    cover: symbol('plus'),
    category: 'numbers',
    generator: arithmeticGenerator,
  },
  {
    id: 'multiplication',
    minAge: 7,
    title: 'Multiplier et partager',
    description: 'Fais des paquets et partage équitablement.',
    cover: groups('strawberry', 2, 2),
    category: 'numbers',
    generator: multiplicationGenerator,
  },
  {
    id: 'place-value',
    minAge: 7,
    title: 'Les centaines',
    description: 'Unités, dizaines, centaines et milliers.',
    cover: baseTen({ thousands: 0, hundreds: 1, tens: 2, units: 3 }),
    category: 'numbers',
    generator: placeValueGenerator,
  },
  {
    id: 'number-order',
    minAge: 7,
    title: 'Plus grand, plus petit',
    description: "Range les nombres dans l'ordre.",
    cover: text('3 < 7'),
    category: 'numbers',
    generator: numberOrderGenerator,
  },
  {
    id: 'number-line',
    minAge: 7,
    title: 'La droite graduée',
    description: 'Trouve le nombre montré par la flèche.',
    cover: text('0…10'),
    category: 'numbers',
    generator: numberLineGenerator,
  },
  {
    id: 'fractions',
    minAge: 7,
    title: 'Les parts de gâteau',
    description: 'Demis, tiers, quarts : découvre les fractions.',
    cover: fraction('disc', 4, 1),
    category: 'numbers',
    generator: fractionsGenerator,
  },
  {
    id: 'word-problems',
    minAge: 7,
    title: 'Petits problèmes',
    description: "Lis l'histoire et trouve la réponse.",
    cover: text('?'),
    category: 'numbers',
    generator: wordProblemsGenerator,
  },
  {
    id: 'clock',
    minAge: 7,
    title: 'Quelle heure est-il ?',
    description: "Lis l'heure sur l'horloge.",
    cover: clock(10, 10),
    category: 'measures',
    generator: clockGenerator,
  },
  {
    id: 'money',
    minAge: 7,
    title: 'La tirelire',
    description: 'Compte les pièces et les billets, rends la monnaie.',
    cover: money([200]),
    category: 'measures',
    generator: moneyGenerator,
  },
  {
    id: 'calendar',
    minAge: 7,
    title: 'Le calendrier',
    description: 'Les jours, les mois et les saisons.',
    cover: text('lundi'),
    category: 'measures',
    generator: calendarGenerator,
  },
  {
    id: 'conversions',
    minAge: 9,
    title: 'Convertir',
    description: "Mètres, grammes, litres : change d'unité.",
    cover: text('km'),
    category: 'measures',
    generator: conversionsGenerator,
  },
  {
    id: 'durations',
    minAge: 9,
    title: 'Les durées',
    description: 'Heures, minutes, secondes et horaires.',
    cover: text('1 h 30'),
    category: 'measures',
    generator: durationsGenerator,
  },
  {
    id: 'perimeter-area',
    minAge: 9,
    title: 'Périmètre et aire',
    description: 'Compte les carreaux, puis calcule.',
    cover: text('cm²'),
    category: 'measures',
    generator: perimeterAreaGenerator,
  },
  {
    id: 'mental-math',
    minAge: 7,
    title: 'Calcul éclair',
    description: 'Compléments, doubles, moitiés : calcule de tête.',
    cover: text('7+3'),
    category: 'numbers',
    generator: mentalMathGenerator,
  },
  {
    id: 'big-numbers',
    minAge: 9,
    title: 'Les grands nombres',
    description: "Lis et décompose les nombres jusqu'au milliard.",
    cover: text('1 000 000'),
    category: 'numbers',
    generator: bigNumbersGenerator,
  },
  {
    id: 'fractions-plus',
    minAge: 9,
    title: 'Les fractions',
    description: 'Comparer, placer, fractions décimales et sommes.',
    cover: text('3/4'),
    category: 'numbers',
    generator: fractionsPlusGenerator,
  },
  {
    id: 'decimals',
    minAge: 9,
    title: 'Les nombres décimaux',
    description: 'Virgule, dixièmes et centièmes.',
    cover: text('3,5'),
    category: 'numbers',
    generator: decimalsGenerator,
  },
  {
    id: 'division',
    minAge: 9,
    title: 'La division',
    description: 'Quotient, reste et ordre de grandeur.',
    cover: text('42÷6'),
    category: 'numbers',
    generator: divisionGenerator,
  },
  {
    id: 'mental-math-plus',
    minAge: 9,
    title: 'Calcul éclair+',
    description: '×5, ×25, ×11, ÷100, multiples et critères de divisibilité.',
    cover: text('×25'),
    category: 'numbers',
    generator: mentalMathPlusGenerator,
  },
  {
    id: 'proportionality',
    minAge: 9,
    title: 'La proportionnalité',
    description: 'Recettes, prix, tableaux et pourcentages.',
    cover: text('×3'),
    category: 'numbers',
    generator: proportionalityGenerator,
  },
  {
    id: 'syllables',
    minAge: 5,
    title: 'Compter les syllabes',
    description: 'Tape dans tes mains pour chaque syllabe.',
    cover: picture('butterfly'),
    category: 'sounds',
    generator: syllableGenerator,
  },
  {
    id: 'initial-sound',
    minAge: 5,
    title: 'Le premier son',
    description: 'Trouve le mot qui commence par le son.',
    cover: text('Ch'),
    category: 'sounds',
    generator: initialSoundGenerator,
  },
  {
    id: 'syllable-reading',
    minAge: 6,
    title: 'Lire les syllabes',
    description: 'Assemble les sons pour lire des syllabes.',
    cover: graphemes(toGraphemes('ma')),
    category: 'reading',
    generator: syllableReadingGenerator,
  },
  {
    id: 'reading',
    minAge: 6,
    title: 'Lire un mot',
    description: "Associe l'image au bon mot.",
    cover: picture('house'),
    category: 'reading',
    generator: readingGenerator,
  },
  {
    id: 'read-and-find',
    minAge: 7,
    title: 'Lis et trouve',
    description: 'Lis la devinette ou le petit texte, puis réponds.',
    cover: picture('rabbit'),
    category: 'reading',
    generator: readAndFindGenerator,
  },
  {
    id: 'comprehension',
    minAge: 9,
    title: 'Comprendre un texte',
    description: 'Lis attentivement et trouve ce que le texte ne dit pas tout haut.',
    cover: text('Il était…'),
    category: 'reading',
    generator: comprehensionGenerator,
  },
  {
    id: 'spelling',
    minAge: 6,
    title: 'Écrire un mot',
    description: 'Remets les lettres dans le bon ordre.',
    cover: text('Aa'),
    category: 'writing',
    generator: spellingGenerator,
  },
  {
    id: 'dictation',
    minAge: 6,
    title: 'La dictée',
    description: 'Écoute le mot et écris-le.',
    cover: picture('owl'),
    category: 'writing',
    generator: dictationGenerator,
  },
  {
    id: 'homophones',
    minAge: 7,
    title: 'a ou à ?',
    description: 'Choisis le bon mot : a/à, et/est, son/sont…',
    cover: text('a/à'),
    category: 'writing',
    generator: homophonesGenerator,
  },
  {
    id: 'sentence-dictation',
    minAge: 8,
    title: 'La dictée de phrases',
    description: 'Écoute la phrase et écris-la avec les étiquettes.',
    cover: text('« … »'),
    category: 'writing',
    generator: sentenceDictationGenerator,
  },
  {
    id: 'homophones-plus',
    minAge: 9,
    title: 'Les homophones+',
    description: "ce/se, c'est/s'est, la/là/l'a, leur/leurs…",
    cover: text('ce/se'),
    category: 'writing',
    generator: homophonesPlusGenerator,
  },
  {
    id: 'past-participle',
    minAge: 9,
    title: 'Le participe passé',
    description: 'Accorde le participe passé avec être et avec avoir.',
    cover: text('-ée'),
    category: 'writing',
    generator: pastParticipleGenerator,
  },
  {
    id: 'tricky-plurals',
    minAge: 9,
    title: 'Les pluriels rusés',
    description: 'Chevaux, bijoux, choux-fleurs : les pluriels pièges.',
    cover: text('-aux'),
    category: 'writing',
    generator: trickyPluralsGenerator,
  },
  {
    id: 'word-classes',
    minAge: 7,
    title: 'Nom, verbe ou adjectif ?',
    description: 'Trouve la nature des mots de la phrase.',
    cover: text('nom'),
    category: 'grammar',
    generator: wordClassesGenerator,
  },
  {
    id: 'agreement',
    minAge: 7,
    title: 'Le bon accord',
    description: 'Accorde les noms, les adjectifs et les verbes.',
    cover: text('-s'),
    category: 'grammar',
    generator: agreementGenerator,
  },
  {
    id: 'sentence-order',
    minAge: 7,
    title: 'La phrase en désordre',
    description: 'Remets les mots dans le bon ordre.',
    cover: text('Le…'),
    category: 'grammar',
    generator: sentenceOrderGenerator,
  },
  {
    id: 'word-classes-plus',
    minAge: 9,
    title: 'Les classes de mots',
    description: 'Adverbes, prépositions et conjonctions.',
    cover: text('mais'),
    category: 'grammar',
    generator: wordClassesPlusGenerator,
  },
  {
    id: 'functions',
    minAge: 9,
    title: 'Les fonctions',
    description: 'Sujet, COD, COI, attribut et compléments circonstanciels.',
    cover: text('COD'),
    category: 'grammar',
    generator: functionsGenerator,
  },
  {
    id: 'sentence-kinds',
    minAge: 9,
    title: 'Les phrases',
    description: 'Types, forme négative, phrases simples et complexes.',
    cover: text('?!'),
    category: 'grammar',
    generator: sentenceKindsGenerator,
  },
  {
    id: 'conjugation',
    minAge: 7,
    title: 'La machine à conjuguer',
    description: "Conjugue les verbes au présent, au futur, à l'imparfait…",
    cover: text('je suis'),
    category: 'conjugation',
    generator: conjugationGenerator,
  },
  {
    id: 'conjugation-plus',
    minAge: 9,
    title: 'La machine à conjuguer+',
    description: 'Passé simple, plus-que-parfait, conditionnel, impératif.',
    cover: text('il fut'),
    category: 'conjugation',
    generator: conjugationPlusGenerator,
  },
  {
    id: 'word-meaning',
    minAge: 7,
    title: 'Le sens des mots',
    description: 'Contraires, synonymes et familles de mots.',
    cover: text('chaud/froid'),
    category: 'vocabulary',
    generator: wordMeaningGenerator,
  },
  {
    id: 'dictionary',
    minAge: 7,
    title: 'Le dictionnaire',
    description: "Range les lettres et les mots dans l'ordre alphabétique.",
    cover: text('a b c'),
    category: 'vocabulary',
    generator: dictionaryGenerator,
  },
  {
    id: 'affixes',
    minAge: 9,
    title: 'Préfixes et suffixes',
    description: 'Forme des mots et devine leur sens.',
    cover: text('re-'),
    category: 'vocabulary',
    generator: affixesGenerator,
  },
  {
    id: 'figurative',
    minAge: 9,
    title: 'Sens propre, sens figuré',
    description: 'Expressions, niveaux de langue et champs lexicaux.',
    cover: text('au figuré'),
    category: 'vocabulary',
    generator: figurativeGenerator,
  },
  {
    id: 'timeline',
    minAge: 7,
    title: 'La frise du temps',
    description: 'Range les étapes et les objets dans l’ordre du temps.',
    cover: text('avant → après'),
    category: 'world',
    generator: timelineGenerator,
  },
  {
    id: 'water-states',
    minAge: 8,
    title: 'Les états de l’eau',
    description: 'Solide, liquide, gaz et le cycle de l’eau.',
    cover: picture('snowflake'),
    category: 'world',
    generator: waterStatesGenerator,
  },
  {
    id: 'food-chains',
    minAge: 8,
    title: 'Qui mange quoi ?',
    description: 'Herbivores, carnivores et chaînes alimentaires.',
    cover: picture('rabbit'),
    category: 'world',
    generator: foodChainsGenerator,
  },
  {
    id: 'history',
    minAge: 9,
    title: 'La grande frise',
    description: 'De la Préhistoire à nos jours.',
    cover: text('1789'),
    category: 'world',
    generator: historyGenerator,
  },
  {
    id: 'solar-system',
    minAge: 9,
    title: 'Le système solaire',
    description: 'Planètes, jour et nuit, saisons.',
    cover: picture('sun'),
    category: 'world',
    generator: solarSystemGenerator,
  },
  {
    id: 'english',
    minAge: 7,
    title: 'English words',
    description: 'Apprends des mots en anglais.',
    cover: text('Hello'),
    category: 'world',
    grades: ['CE1', 'CE2', 'CM1', 'CM2'],
    generator: englishGenerator,
  },
];
