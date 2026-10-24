import { at } from '@/shared/lib/collections';

/** One part of a lesson: its rules, then concrete examples (hidden when they give away the current answer). */
export interface CourseSection {
  readonly heading: string;
  readonly rules: readonly string[];
  readonly examples: readonly string[];
}

export const section = (
  heading: string,
  rules: readonly string[],
  examples: readonly string[] = [],
): CourseSection => ({
  heading,
  rules,
  examples,
});

const NOUN_PLURALS: readonly CourseSection[] = [
  section(
    'La règle générale',
    ['Au pluriel, on ajoute un s au nom.', 'Les noms qui finissent déjà par s, x ou z ne changent pas.'],
    ['un livre → des livres', 'une souris → des souris', 'un nez → des nez'],
  ),
  section(
    'Les noms en -eau, -au, -eu',
    ['Ils prennent un x.', 'Exceptions à retenir : bleu, pneu, landau, sarrau prennent un s.'],
    ['un manteau → des manteaux', 'un tuyau → des tuyaux', 'un cheveu → des cheveux', 'un pneu → des pneus'],
  ),
  section(
    'Les noms en -al',
    ['La plupart deviennent -aux.', 'Exceptions en -als : bal, carnaval, chacal, festival, récital, régal.'],
    ['un journal → des journaux', 'un animal → des animaux', 'un festival → des festivals'],
  ),
  section(
    'Les noms en -ou',
    ['Ils prennent un s.', 'Sept exceptions prennent un x : bijou, caillou, chou, genou, hibou, joujou, pou.'],
    ['un trou → des trous', 'un clou → des clous', 'un kangourou → des kangourous'],
  ),
  section(
    'Les noms en -ail',
    ['Ils prennent un s.', 'Exceptions en -aux : bail, corail, émail, soupirail, travail, vantail, vitrail.'],
    ['un rail → des rails', 'un éventail → des éventails'],
  ),
  section(
    'Des pluriels très irréguliers',
    ['Quelques noms changent complètement au pluriel.'],
    ['un œil → des yeux', 'un ciel → des cieux', 'monsieur → messieurs', 'madame → mesdames'],
  ),
];

const COMPOUND_PLURALS = section(
  'Les noms composés',
  [
    'Seuls les noms et les adjectifs peuvent prendre la marque du pluriel.',
    'Le verbe, l’adverbe et la préposition ne changent jamais.',
    'Nom + nom ou nom + adjectif : les deux mots s’accordent.',
    'Verbe + nom : le verbe reste invariable, le nom s’accorde si le sens le demande.',
  ],
  [
    'un chou-fleur → des choux-fleurs',
    'un coffre-fort → des coffres-forts',
    'un tire-bouchon → des tire-bouchons',
    'un arc-en-ciel → des arcs-en-ciel',
  ],
);

const ADJECTIVES = section(
  'Le féminin et le pluriel des adjectifs',
  [
    'L’adjectif prend le genre et le nombre du nom qu’il accompagne.',
    'Au féminin, on ajoute souvent un e. S’il finit déjà par e, il ne change pas.',
    'Terminaisons qui changent : -er → -ère, -eux → -euse, -f → -ve, -el → -elle, -en → -enne, -on → -onne.',
    'Au pluriel, on ajoute un s (un x pour -eau, -aux pour la plupart des -al).',
  ],
  [
    'un ballon rond → une balle ronde',
    'un garçon sage → une fille sage',
    'cher → chère ; joyeux → joyeuse ; vif → vive ; cruel → cruelle',
    'Formes à part : blanc → blanche, doux → douce, vieux → vieille, beau → belle, nouveau → nouvelle',
    'un beau jour → de beaux jours ; un ami loyal → des amis loyaux',
  ],
);

const SUBJECT_VERB = section(
  'L’accord du verbe avec son sujet',
  [
    'Le verbe s’accorde avec son sujet. Pour le trouver, pose la question « qui est-ce qui ? » devant le verbe.',
    'Plusieurs sujets réunis par « et » font un pluriel : le verbe est au pluriel.',
    'Le sujet peut être loin du verbe, ou placé après lui : cherche-le quand même.',
    'Avec « qui », le verbe s’accorde avec le mot que « qui » remplace.',
  ],
  [
    'Les enfants du voisin jouent dehors. (Qui est-ce qui joue ? les enfants)',
    'Le chat et le chien dorment.',
    'Dans la forêt vivent des loups.',
    'C’est moi qui suis le plus grand.',
  ],
);

const HOMOPHONES: readonly CourseSection[] = [
  section(
    'a ou à',
    [
      '« a » est le verbe avoir : on peut le remplacer par « avait ».',
      '« à » est une préposition : on ne peut pas le remplacer par « avait ».',
    ],
    ['Léo a faim. (Léo avait faim)', 'Il va à la piscine.'],
  ),
  section(
    'et ou est',
    [
      '« est » est le verbe être : on peut dire « était ».',
      '« et » relie deux mots ou deux idées : on peut dire « et puis ».',
    ],
    ['Le ciel est bleu. (le ciel était bleu)', 'Du pain et du beurre.'],
  ),
  section(
    'son ou sont',
    ['« sont » est le verbe être : on peut dire « étaient ».', '« son » est un déterminant : on peut dire « mon ».'],
    ['Elles sont prêtes.', 'Il range son cartable. (mon cartable)'],
  ),
  section(
    'on ou ont',
    ['« ont » est le verbe avoir : on peut dire « avaient ».', '« on » est un pronom sujet : on peut dire « il ».'],
    ['Ils ont un chien.', 'On joue au ballon. (il joue)'],
  ),
  section(
    'ou ou où',
    [
      '« ou » sans accent veut dire « ou bien » : il propose un choix.',
      '« où » avec accent parle du lieu ou du moment.',
    ],
    ['Du thé ou du lait ?', 'Où as-tu caché le trésor ?'],
  ),
  section(
    'ces ou ses',
    [
      '« ses » : ce sont les siens, on peut dire « les siens ».',
      '« ces » montre quelque chose : on peut dire « ces … -là ».',
    ],
    ['Paul prête ses feutres.', 'Regarde ces nuages-là !'],
  ),
];

const HOMOPHONES_PLUS: readonly CourseSection[] = [
  section(
    'ce ou se',
    [
      '« se » est devant un verbe : on peut dire « me » en changeant de personne.',
      '« ce » est devant un nom ou « qui », « que » : on peut dire « cet », « cette ».',
    ],
    ['Il se lave. (je me lave)', 'Ce vélo est neuf.'],
  ),
  section(
    'c’est ou s’est',
    [
      '« s’est » est suivi d’un participe passé : on peut dire « je me suis ».',
      '« c’est » veut dire « cela est » : on peut dire « c’était ».',
    ],
    ['Elle s’est blessée. (je me suis blessé)', 'C’est mon frère. (c’était mon frère)'],
  ),
  section(
    'la, là ou l’a',
    [
      '« l’a » vient de « l’avait ».',
      '« là » indique un lieu : on peut dire « ici ».',
      '« la » est un déterminant ou un pronom devant le verbe.',
    ],
    ['Le gâteau, il l’a mangé. (il l’avait mangé)', 'Pose-le là. (pose-le ici)', 'Je vois la mer.'],
  ),
  section(
    'leur ou leurs',
    [
      'Devant un verbe, « leur » est un pronom : il ne prend jamais de s.',
      'Devant un nom, « leur » s’accorde : « leurs » si le nom est au pluriel.',
    ],
    ['Je leur parle.', 'Ils prennent leur goûter et leurs jouets.'],
  ),
  section(
    'quel ou qu’elle',
    ['« qu’elle » peut se remplacer par « qu’il ».', '« quel » s’accorde avec le nom : quel, quelle, quels, quelles.'],
    ['Je crois qu’elle viendra. (qu’il viendra)', 'Quelle belle journée !'],
  ),
  section(
    '-é ou -er',
    [
      'Remplace par un verbe du 3e groupe comme « prendre » ou « pris ».',
      'Si « prendre » convient : -er (infinitif). Si « pris » convient : -é (participe passé).',
    ],
    ['Il va jouer. (il va prendre)', 'Il a joué. (il a pris)'],
  ),
];

const WORD_CLASSES: readonly CourseSection[] = [
  section(
    'Le nom et le déterminant',
    [
      'Le nom désigne une personne, un animal, une chose ou une idée. Le nom propre prend une majuscule.',
      'Le déterminant se place devant le nom : articles (le, la, les, un, une, des), possessifs (mon, ton, son…), démonstratifs (ce, cet, cette, ces).',
    ],
    ['une pomme, la joie, Paris', 'ces livres, notre maison'],
  ),
  section(
    'L’adjectif',
    ['Il précise le nom : sa couleur, sa taille, son caractère… Il s’accorde avec lui.'],
    ['un chat noir, une grande maison'],
  ),
  section(
    'Le verbe',
    [
      'Il dit ce que fait le sujet ou ce qu’il est. Il se conjugue : il change avec le temps (hier, aujourd’hui, demain).',
    ],
    ['Hier je mangeais, aujourd’hui je mange, demain je mangerai.'],
  ),
  section(
    'Le pronom',
    ['Il remplace un nom pour éviter de le répéter : je, tu, il, elle, nous, vous, ils, elles, le, la, lui, leur…'],
    ['Lucie chante. Elle chante bien.'],
  ),
  section(
    'Les mots invariables',
    [
      'L’adverbe précise un verbe ou un adjectif (souvent, très, vite, bien, doucement…). Beaucoup finissent par -ment.',
      'La préposition introduit un complément : à, de, dans, sur, sous, avec, pour, sans, par, chez.',
      'La conjonction de coordination relie deux mots ou deux phrases : mais, ou, et, donc, or, ni, car.',
    ],
    ['Il court très vite.', 'Je vais chez ma tante avec mon frère.', 'Il pleut, mais je sors.'],
  ),
];

const FUNCTIONS: readonly CourseSection[] = [
  section(
    'Le sujet et le verbe',
    [
      'Le sujet fait l’action ou est décrit. On le trouve avec « qui est-ce qui ? » ou « qu’est-ce qui ? » devant le verbe.',
    ],
    ['Le vent souffle. (Qu’est-ce qui souffle ? le vent)'],
  ),
  section(
    'Le complément d’objet',
    [
      'Le COD complète le verbe sans préposition : verbe + « qui ? » ou « quoi ? ».',
      'Le COI complète le verbe après une préposition (à, de) : verbe + « à qui ? », « de quoi ? ».',
      'On ne peut ni le supprimer ni le déplacer sans changer le sens.',
    ],
    ['Lina lit un livre. (lit quoi ? un livre : COD)', 'Il parle à son père. (parle à qui ? COI)'],
  ),
  section(
    'Le complément circonstanciel',
    ['Il dit où, quand, comment ou pourquoi. On peut souvent le déplacer ou le supprimer.'],
    ['Le soir, nous jouons dans le jardin. (quand ? le soir ; où ? dans le jardin)'],
  ),
  section(
    'L’attribut du sujet',
    ['Il dit comment est le sujet, après un verbe d’état : être, paraître, sembler, devenir, rester, avoir l’air.'],
    ['Le ciel devient gris.'],
  ),
  section(
    'Le complément du nom',
    ['Il précise un nom, souvent après « de » ou « à ».'],
    ['une tasse de thé, un moulin à vent'],
  ),
];

const SENTENCE_KINDS: readonly CourseSection[] = [
  section(
    'Les quatre types de phrases',
    [
      'Déclarative : elle raconte ou informe. Elle finit par un point.',
      'Interrogative : elle pose une question. Elle finit par un point d’interrogation.',
      'Exclamative : elle exprime une émotion. Elle finit par un point d’exclamation.',
      'Injonctive : elle donne un ordre ou un conseil, souvent avec un verbe à l’impératif.',
    ],
    ['Le train arrive.', 'Le train arrive-t-il ?', 'Quel beau train !', 'Monte dans le train.'],
  ),
  section(
    'Poser une question',
    ['Trois façons : l’intonation, « est-ce que », ou le sujet placé après le verbe avec un trait d’union.'],
    ['Tu viens ? / Est-ce que tu viens ? / Viens-tu ?'],
  ),
  section(
    'La forme négative',
    ['La négation encadre le verbe : ne… pas, ne… plus, ne… jamais, ne… rien, ne… personne.'],
    ['Je mange. → Je ne mange pas.', 'Il voit quelqu’un. → Il ne voit personne.'],
  ),
];

const CONJUGATION: readonly CourseSection[] = [
  section('Les trois groupes', [
    '1er groupe : infinitif en -er (sauf aller).',
    '2e groupe : infinitif en -ir, avec « nous …issons » (finir, grandir).',
    '3e groupe : tous les autres (prendre, voir, venir, aller…).',
  ]),
  section(
    'Le présent',
    [
      '1er groupe : -e, -es, -e, -ons, -ez, -ent.',
      '2e groupe : -is, -is, -it, -issons, -issez, -issent.',
      'Être : suis, es, est, sommes, êtes, sont. Avoir : ai, as, a, avons, avez, ont.',
    ],
    [
      'je danse, nous dansons, ils dansent',
      'je bâtis, nous bâtissons',
      'je vais, tu vas, il va, nous allons, vous allez, ils vont',
    ],
  ),
  section(
    'L’imparfait',
    ['Radical de « nous » au présent + -ais, -ais, -ait, -ions, -iez, -aient.', 'Être : j’étais.'],
    ['nous parlons → je parlais', 'nous finissons → il finissait'],
  ),
  section(
    'Le futur',
    [
      'Infinitif + -ai, -as, -a, -ons, -ez, -ont (sans le e final de -re).',
      'Irréguliers : je serai, j’aurai, j’irai, je ferai, je viendrai, je pourrai, je verrai.',
    ],
    ['parler → je parlerai', 'dire → nous dirons'],
  ),
  section(
    'Le passé composé',
    [
      'Avoir ou être au présent + participe passé.',
      'Avec être (aller, venir, partir, arriver, tomber, rester, naître, mourir…), le participe s’accorde avec le sujet.',
    ],
    ['j’ai sauté, nous avons couru', 'elle est sortie, ils sont venus'],
  ),
];

const CONJUGATION_PLUS: readonly CourseSection[] = [
  section(
    'Le passé simple (il, ils)',
    [
      '-er : il -a, ils -èrent. Beaucoup de -ir et -re : il -it, ils -irent. D’autres : il -ut, ils -urent.',
      'Être : il fut. Avoir : il eut.',
    ],
    ['il marcha, ils marchèrent', 'il prit, ils prirent', 'il voulut, ils voulurent'],
  ),
  section(
    'Les temps composés',
    [
      'Plus-que-parfait : avoir ou être à l’imparfait + participe passé.',
      'Futur antérieur : avoir ou être au futur + participe passé.',
    ],
    ['j’avais lu, elle était partie', 'j’aurai lu, elle sera partie'],
  ),
  section(
    'Le conditionnel présent',
    [
      'Radical du futur + terminaisons de l’imparfait : -ais, -ais, -ait, -ions, -iez, -aient.',
      'Avec « je », ne confonds pas : -rai (futur, c’est sûr) et -rais (conditionnel, si…).',
    ],
    ['je jouerai demain / je jouerais si j’avais le temps', 'nous pourrions, ils seraient'],
  ),
  section(
    'L’impératif',
    [
      'Trois personnes, sans sujet : tu, nous, vous.',
      'Verbes en -er : pas de s à « tu ».',
      'Être : sois, soyons, soyez. Avoir : aie, ayons, ayez. Aller : va, allons, allez.',
    ],
    ['Range ta chambre ! Rangeons, rangez.', 'Finis ton assiette.'],
  ),
];

const PAST_PARTICIPLE: readonly CourseSection[] = [
  section(
    'Trouver la fin du participe',
    [
      '1er groupe : -é. 2e groupe : -i. 3e groupe : -i, -u, -s ou -t.',
      'Pour entendre la lettre muette, mets le participe au féminin.',
    ],
    ['chanté, fini, venu', 'prise → pris ; faite → fait ; mise → mis'],
  ),
  section(
    'Avec l’auxiliaire être',
    ['Le participe passé s’accorde avec le sujet, comme un adjectif.'],
    ['Les filles sont arrivées.', 'Le chat est monté.'],
  ),
  section(
    'Avec l’auxiliaire avoir',
    [
      'Le participe ne s’accorde jamais avec le sujet.',
      'Il s’accorde avec le COD seulement si celui-ci est placé avant le verbe.',
    ],
    ['Elles ont mangé des fraises.', 'Les fraises qu’elles ont mangées étaient sucrées.'],
  ),
];

const SPELLING: readonly CourseSection[] = [
  section(
    'Des sons, plusieurs écritures',
    [
      'Devant m, b, p, on écrit m au lieu de n.',
      'c fait « s » devant e, i, y ; devant a, o, u il faut ç.',
      'g fait « j » devant e, i, y ; devant a, o, u il faut ge. Pour entendre « g » devant e ou i : gu.',
      'Un s entre deux voyelles chante « z » ; pour le son « s », on double : ss.',
    ],
    ['une ombre, une lampe', 'un garçon, une leçon', 'un pigeon, une guitare', 'une rose, une tasse'],
  ),
  section(
    'Les lettres muettes',
    ['Pour trouver la lettre muette de la fin, cherche un mot de la même famille ou le féminin.'],
    ['un camp → camper', 'gros → grosse', 'le sport → sportif'],
  ),
];

const FRACTIONS: readonly CourseSection[] = [
  section(
    'Lire une fraction',
    [
      'Le nombre du bas (dénominateur) dit en combien de parts égales on coupe. Celui du haut (numérateur) dit combien de parts on prend.',
    ],
    ['3/4 : on coupe en 4 parts égales, on en prend 3.'],
  ),
  section(
    'Fraction d’une quantité',
    ['Pour prendre 1/4 d’une quantité, on la partage en 4. Pour 3/4, on prend 3 de ces parts.'],
    ['1/3 de 15 = 15 ÷ 3 = 5 ; 2/3 de 15 = 10'],
  ),
  section(
    'Comparer des fractions',
    [
      'Même dénominateur : la plus grande a le plus grand numérateur.',
      'Même numérateur : la plus grande a le plus petit dénominateur (les parts sont plus grosses).',
      'Si le numérateur est plus petit que le dénominateur, la fraction est plus petite que 1.',
    ],
    ['2/7 < 5/7', '1/3 > 1/8', '4/5 < 1 < 6/5'],
  ),
  section(
    'Fractions égales et additions',
    [
      'On obtient une fraction égale en multipliant le haut et le bas par le même nombre.',
      'Pour ajouter deux fractions de même dénominateur, on ajoute les numérateurs.',
    ],
    ['1/2 = 2/4 = 5/10', '2/9 + 4/9 = 6/9'],
  ),
];

const DECIMALS: readonly CourseSection[] = [
  section(
    'Lire un nombre décimal',
    ['Avant la virgule : la partie entière. Après : les dixièmes, puis les centièmes, puis les millièmes.'],
    ['4,27 = 4 unités, 2 dixièmes, 7 centièmes = 4 + 2/10 + 7/100'],
  ),
  section(
    'Comparer',
    [
      'Compare d’abord les parties entières, puis les dixièmes, puis les centièmes.',
      'Un nombre plus long n’est pas forcément plus grand. Un zéro à la fin ne change rien.',
    ],
    ['3,5 > 3,48 (5 dixièmes > 4 dixièmes)', '2,40 = 2,4'],
  ),
  section(
    'Calculer',
    [
      'Pour additionner ou soustraire en colonnes, aligne les virgules.',
      'Multiplier par 10 décale chaque chiffre d’un rang vers la gauche.',
    ],
    ['12,5 + 3,25 = 15,75', '0,37 × 10 = 3,7'],
  ),
];

const DIVISION: readonly CourseSection[] = [
  section(
    'Les mots de la division',
    ['Dividende ÷ diviseur = quotient, avec parfois un reste.', 'Le reste est toujours plus petit que le diviseur.'],
    ['17 ÷ 5 : quotient 3, reste 2, car 5 × 3 + 2 = 17'],
  ),
  section(
    'Diviser avec les tables',
    ['Pour diviser, cherche dans la table du diviseur le plus grand résultat qui ne dépasse pas le dividende.'],
    ['30 ÷ 4 : 4 × 7 = 28, reste 2'],
  ),
  section(
    'Divisible par…',
    [
      'Par 2 : le nombre finit par 0, 2, 4, 6 ou 8.',
      'Par 5 : il finit par 0 ou 5. Par 10 : il finit par 0.',
      'Par 3 : la somme de ses chiffres est dans la table de 3.',
    ],
    ['246 est divisible par 2 et par 3 (2 + 4 + 6 = 12)'],
  ),
];

const MULTIPLICATION: readonly CourseSection[] = [
  section(
    'Comprendre',
    ['3 × 4, c’est 3 fois 4 ou 4 fois 3 : 4 + 4 + 4. On peut changer l’ordre, le résultat ne change pas.'],
    ['3 paquets de 4 bonbons = 12 bonbons'],
  ),
  section(
    'Les astuces des tables',
    [
      '× 2 : le double. × 4 : le double du double. × 5 : la moitié de × 10.',
      '× 9 : × 10, puis enlève une fois le nombre.',
      'Si tu oublies, pars d’un résultat connu et ajoute ou enlève une fois.',
    ],
    ['6 × 4 = double de 12 = 24', '7 × 9 = 70 − 7 = 63', '8 × 6 = 8 × 5 + 8 = 48'],
  ),
  section(
    'Multiplier par 10, 100',
    ['× 10 : chaque chiffre avance d’un rang ; pour un entier, on écrit un 0 à droite.'],
    ['34 × 10 = 340 ; 34 × 100 = 3 400'],
  ),
];

const PLACE_VALUE: readonly CourseSection[] = [
  section(
    'Chaque chiffre a sa place',
    [
      'De droite à gauche : unités, dizaines, centaines, puis milliers, puis millions. Chaque rang vaut 10 fois le précédent.',
    ],
    ['Dans 3 582, le 5 vaut 5 centaines, soit 500.'],
  ),
  section(
    'Chiffre ou nombre de…',
    [
      'Le chiffre des centaines est un seul chiffre. Le nombre de centaines compte toutes les centaines, en lisant jusqu’à ce rang.',
    ],
    ['Dans 4 618 : chiffre des centaines 6, nombre de centaines 46.'],
  ),
  section(
    'Lire les grands nombres',
    ['On sépare les chiffres par tranches de trois en partant de la droite : millions, milliers, unités.'],
    ['2 405 310 : deux millions quatre cent cinq mille trois cent dix'],
  ),
  section(
    'Comparer et ranger',
    ['Le nombre qui a le plus de chiffres est le plus grand. À nombre de chiffres égal, compare de gauche à droite.'],
    ['9 999 < 10 000 ; 5 432 > 5 423'],
  ),
];

const MEASURES: readonly CourseSection[] = [
  section(
    'Les longueurs',
    [
      'km, hm, dam, m, dm, cm, mm : chaque unité vaut 10 fois la suivante.',
      '1 km = 1 000 m ; 1 m = 100 cm ; 1 cm = 10 mm.',
    ],
    ['3 m = 300 cm ; 2 km 50 m = 2 050 m'],
  ),
  section('Les masses', ['1 kg = 1 000 g ; 1 t = 1 000 kg.'], ['un demi-kilo = 500 g']),
  section(
    'Les contenances',
    ['1 L = 10 dL = 100 cL = 1 000 mL.'],
    ['une bouteille de 75 cL contient trois quarts de litre'],
  ),
  section(
    'Convertir',
    [
      'Vers une unité plus petite, le nombre devient plus grand (on multiplie). Vers une plus grande, il devient plus petit (on divise).',
    ],
    ['4 m → 400 cm ; 6 000 g → 6 kg'],
  ),
];

const TIME: readonly CourseSection[] = [
  section(
    'Lire l’heure',
    [
      'La petite aiguille montre les heures, la grande les minutes.',
      'Chaque chiffre du cadran compte pour 5 minutes pour la grande aiguille.',
      'et quart = 15 min ; et demie = 30 min ; moins le quart = 15 min avant l’heure suivante.',
    ],
    ['Grande aiguille sur le 4 : 20 minutes.', '8 h 45 = 9 h moins le quart'],
  ),
  section(
    'Le matin et l’après-midi',
    ['Une journée dure 24 heures. L’après-midi, on ajoute 12 : 3 h de l’après-midi = 15 h.'],
    ['20 h = 8 h du soir'],
  ),
  section(
    'Les durées',
    [
      '1 h = 60 min ; 1 min = 60 s ; 1 jour = 24 h.',
      'Pour calculer une durée, avance par bonds jusqu’à l’heure pile, puis jusqu’à l’arrivée.',
    ],
    ['De 9 h 40 à 11 h 10 : 20 min + 1 h + 10 min = 1 h 30 min'],
  ),
];

const AREA: readonly CourseSection[] = [
  section(
    'Le périmètre',
    [
      'C’est la longueur du tour de la figure : on additionne tous les côtés.',
      'Carré : 4 × côté. Rectangle : 2 × (longueur + largeur).',
    ],
    ['Rectangle de 5 cm sur 2 cm : 5 + 2 + 5 + 2 = 14 cm'],
  ),
  section(
    'L’aire',
    [
      'C’est la surface à l’intérieur : on compte les carreaux, ou on calcule longueur × largeur pour un rectangle.',
      'Elle se mesure en cm², m²…',
    ],
    ['Rectangle de 4 carreaux sur 3 : 12 carreaux'],
  ),
  section(
    'Attention',
    ['Deux figures peuvent avoir la même aire mais pas le même périmètre.'],
    ['Un carré de 4 × 4 et un rectangle de 8 × 2 ont tous deux une aire de 16.'],
  ),
];

const MENTAL_MATH: readonly CourseSection[] = [
  section(
    'Additionner et soustraire',
    [
      'Ajouter 9 : ajoute 10 puis enlève 1. Ajouter 19 : ajoute 20 puis enlève 1.',
      'Pour soustraire, tu peux compléter : de combien faut-il avancer ?',
    ],
    ['47 + 9 = 57 − 1 = 56', '82 − 78 : de 78 à 82, il y a 4'],
  ),
  section(
    'Doubles et moitiés',
    ['Double : décompose en dizaines et unités. Moitié : partage chaque morceau.'],
    ['double de 36 = 60 + 12 = 72', 'moitié de 58 = 25 + 4 = 29'],
  ),
  section(
    'Multiplier vite',
    ['× 5 : × 10 puis moitié. × 25 : × 100 puis quart. × 11 : × 10 puis ajoute le nombre.'],
    ['24 × 5 = 240 ÷ 2 = 120', '13 × 11 = 130 + 13 = 143'],
  ),
];

const PROPORTIONALITY: readonly CourseSection[] = [
  section(
    'Reconnaître la proportionnalité',
    ['Deux grandeurs sont proportionnelles si on passe de l’une à l’autre en multipliant toujours par le même nombre.'],
    ['1 cahier coûte 2 €, 3 cahiers 6 €, 5 cahiers 10 € : on multiplie toujours par 2.'],
  ),
  section(
    'Trois méthodes',
    [
      'Le coefficient : trouve le nombre par lequel on multiplie.',
      'Le passage à l’unité : calcule d’abord pour 1.',
      'Les additions : le prix de 2 + 3 objets est le prix de 2 plus le prix de 3.',
    ],
    ['4 billes coûtent 8 c, donc 1 bille coûte 2 c et 7 billes coûtent 14 c.'],
  ),
  section('Les pourcentages simples', ['50 % = la moitié ; 25 % = le quart ; 10 % = le dixième.'], ['10 % de 80 = 8']),
];

const MONEY: readonly CourseSection[] = [
  section(
    'Les euros et les centimes',
    [
      '1 € = 100 centimes. Il existe des pièces de 1, 2, 5, 10, 20, 50 c, 1 € et 2 €, et des billets de 5, 10, 20, 50 €.',
    ],
    ['2 € 50 c = 250 c'],
  ),
  section(
    'Rendre la monnaie',
    ['Pars du prix et complète jusqu’à la somme donnée, avec les plus grosses pièces possibles.'],
    ['Prix 6 €, on paie avec 10 € : 6 → 10, on rend 4 €.'],
  ),
];

const CALENDAR: readonly CourseSection[] = [
  section(
    'Le calendrier',
    [
      '1 semaine = 7 jours ; 1 an = 12 mois = 365 jours (366 les années bissextiles).',
      'Mois de 31 jours : janvier, mars, mai, juillet, août, octobre, décembre. Février a 28 ou 29 jours. Les autres en ont 30.',
    ],
    ['Astuce des poings : les bosses des jointures sont les mois de 31 jours.'],
  ),
  section('Les saisons', [
    'Printemps vers le 21 mars, été vers le 21 juin, automne vers le 22 septembre, hiver vers le 21 décembre.',
  ]),
];

const NUMBER_LINE: readonly CourseSection[] = [
  section(
    'Trouver le pas',
    [
      'Entre deux nombres écrits, compte les intervalles (les espaces, pas les traits), puis divise l’écart par ce nombre.',
    ],
    ['De 0 à 50 en 5 intervalles : chaque saut vaut 10.'],
  ),
  section('Placer un nombre', ['Pars du nombre écrit le plus proche, puis avance ou recule de saut en saut.']),
];

const GEOMETRY: readonly CourseSection[] = [
  section('Les angles', [
    'Droit : comme le coin d’une feuille, on le vérifie avec l’équerre (90°).',
    'Aigu : plus petit qu’un angle droit. Obtus : plus grand.',
    'La longueur des côtés ne change pas l’angle.',
  ]),
  section('Les figures', [
    'Carré : 4 côtés égaux et 4 angles droits. Rectangle : 4 angles droits, côtés opposés égaux.',
    'Losange : 4 côtés égaux. Triangle rectangle : un angle droit.',
    'Cercle : tous ses points sont à la même distance du centre (le rayon).',
  ]),
  section('Les solides', [
    'Une face est une surface plate, une arête est un bord, un sommet est un coin.',
    'Cube : 6 faces carrées, 12 arêtes, 8 sommets. Pavé droit : 6 faces rectangulaires, 12 arêtes, 8 sommets.',
    'Pyramide à base carrée : 5 faces, 8 arêtes, 5 sommets.',
    'Cylindre, cône et boule ont des surfaces courbes : ils roulent.',
  ]),
  section('Le patron du cube', [
    'C’est le cube déplié : 6 carrés reliés. Plié, aucun carré ne doit se superposer à un autre.',
    'Quatre carrés en ligne font le tour du cube ; il reste un carré de chaque côté de cette bande.',
  ]),
];

const SYMMETRY: readonly CourseSection[] = [
  section('La symétrie axiale', [
    'La figure symétrique est le reflet dans un miroir posé sur l’axe : en pliant, les deux moitiés se superposent.',
    'Chaque point et son symétrique sont à la même distance de l’axe, sur une ligne perpendiculaire à l’axe.',
    'Sur quadrillage, compte les carreaux entre le point et l’axe, puis reporte-les de l’autre côté.',
  ]),
];

const COORDINATES: readonly CourseSection[] = [
  section(
    'Repérer une case',
    ['On donne d’abord la lettre de la colonne (en haut), puis le numéro de la ligne (à gauche).'],
    ['D2 : colonne D, ligne 2.'],
  ),
];

const VOCABULARY: readonly CourseSection[] = [
  section(
    'Synonymes et contraires',
    ['Un synonyme a presque le même sens. Un antonyme (contraire) a le sens opposé.'],
    ['content / joyeux ; rapide / lent'],
  ),
  section(
    'Les mots à plusieurs sens',
    ['Un même mot peut avoir plusieurs sens : la phrase aide à choisir le bon.'],
    ['la souris de l’ordinateur / la souris grise'],
  ),
  section(
    'Les familles de mots',
    ['Les mots d’une même famille partagent un radical.'],
    ['terre, terrain, enterrer, souterrain'],
  ),
];

const DICTIONARY: readonly CourseSection[] = [
  section(
    'L’ordre alphabétique',
    ['On compare la première lettre. Si elle est la même, on compare la deuxième, puis la troisième…'],
    [
      'bateau avant bille (a avant i) ; balai avant ballon : les trois premières lettres sont pareilles, puis a vient avant l',
    ],
  ),
  section('Lire un article', [
    'Après le mot, une abréviation indique sa nature : n. m. (nom masculin), n. f., v. (verbe), adj. (adjectif). Les sens sont numérotés.',
  ]),
];

const AFFIXES: readonly CourseSection[] = [
  section(
    'Le préfixe, au début du mot',
    [
      'in-, im-, il-, ir-, dé-, dés-, mal- : le contraire.',
      're-, ré- : à nouveau. pré- : avant. sur- : au-dessus ou trop. sous- : en dessous.',
    ],
    ['possible → impossible ; faire → refaire ; poli → impoli'],
  ),
  section(
    'Le suffixe, à la fin du mot',
    [
      '-eur, -euse, -ier, -ière : la personne qui fait (souvent un métier).',
      '-ette, -et, -on : petit. -ment : forme un adverbe. -able, -ible : qu’on peut…',
      '-age, -tion, -ure : l’action.',
    ],
    ['boulanger, chanteuse ; maisonnette ; lavable ; arrosage'],
  ),
];

const FIGURATIVE: readonly CourseSection[] = [
  section(
    'Sens propre, sens figuré',
    ['Au sens propre, le mot garde son premier sens, concret. Au sens figuré, il crée une image.'],
    ['Une vague de la mer (propre) / une vague de froid (figuré)'],
  ),
  section(
    'Les niveaux de langue',
    ['Familier entre amis, courant à l’école, soutenu dans les livres ou les discours.'],
    ['une bagnole / une voiture / une automobile'],
  ),
  section(
    'Le champ lexical',
    ['Ce sont tous les mots qui parlent d’un même thème.'],
    ['La mer : vague, plage, marée, bateau, sel'],
  ),
];

const SENTENCE: readonly CourseSection[] = [
  section(
    'Écrire une phrase',
    [
      'Une phrase commence par une majuscule et finit par un point.',
      'Elle a du sens : on y trouve en général un sujet, un verbe et souvent un complément.',
    ],
    ['Le chat boit du lait.'],
  ),
];

const SCIENCES: Readonly<Record<string, readonly CourseSection[]>> = {
  'water-states': [
    section('Les trois états de l’eau', ['Solide : la glace. Liquide : l’eau. Gaz : la vapeur d’eau, invisible.']),
    section(
      'Les changements d’état',
      [
        'Fusion : la glace fond à 0 °C. Solidification : l’eau gèle à 0 °C.',
        'Évaporation et ébullition (100 °C) : le liquide devient vapeur.',
        'Condensation : la vapeur redevient liquide au contact du froid.',
      ],
      ['La buée sur une vitre froide, c’est de la condensation.'],
    ),
  ],
  'food-chains': [
    section(
      'La chaîne alimentaire',
      [
        'Elle commence toujours par une plante : un producteur, qui fabrique sa nourriture avec la lumière.',
        'Herbivores : mangent des plantes. Carnivores : mangent d’autres animaux. Omnivores : mangent les deux.',
        'La flèche se lit « est mangé par ».',
      ],
      ['herbe → lapin → renard'],
    ),
  ],
  'solar-system': [
    section(
      'Les planètes',
      [
        'Huit planètes tournent autour du Soleil. De la plus proche à la plus lointaine : Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus, Neptune.',
      ],
      ['Phrase pour s’en souvenir : « Me Voici Toute Mignonne, Je Suis Une Nébuleuse. »'],
    ),
    section('Jour, nuit et saisons', [
      'La Terre tourne sur elle-même en 24 heures : c’est le jour et la nuit.',
      'Elle fait le tour du Soleil en 365 jours environ : c’est une année.',
      'Son axe est penché : c’est ce qui fait les saisons.',
    ]),
  ],
  history: [
    section('Les grandes périodes', [
      'Préhistoire : jusqu’à l’invention de l’écriture, vers 3300 avant J.-C.',
      'Antiquité : jusqu’à la chute de Rome, en 476.',
      'Moyen Âge : jusqu’à la découverte de l’Amérique, en 1492.',
      'Temps modernes : jusqu’à la Révolution française, en 1789.',
      'Époque contemporaine : depuis 1789.',
    ]),
    section(
      'Trouver le siècle',
      ['Prends le nombre de centaines de l’année et ajoute 1. Une année ronde (1900) appartient au siècle qui finit.'],
      ['1515 : 15 centaines + 1 = XVIe siècle', '1900 : XIXe siècle'],
    ),
  ],
};

/** Full lessons, shared by every level of a game. */
export const COURSES: Readonly<Record<string, readonly CourseSection[] | undefined>> = {
  agreement: [at(NOUN_PLURALS, 0), ADJECTIVES, SUBJECT_VERB],
  'tricky-plurals': [...NOUN_PLURALS, COMPOUND_PLURALS],
  homophones: HOMOPHONES,
  'homophones-plus': [...HOMOPHONES_PLUS, ...HOMOPHONES],
  'past-participle': PAST_PARTICIPLE,
  'word-classes': WORD_CLASSES,
  'word-classes-plus': WORD_CLASSES,
  functions: FUNCTIONS,
  'sentence-kinds': SENTENCE_KINDS,
  'sentence-order': SENTENCE,
  'sentence-dictation': [...SENTENCE, ...SPELLING],
  conjugation: CONJUGATION,
  'conjugation-plus': [...CONJUGATION_PLUS, ...CONJUGATION.slice(1)],
  spelling: SPELLING,
  dictation: SPELLING,
  'word-meaning': VOCABULARY,
  dictionary: DICTIONARY,
  affixes: [...AFFIXES, at(VOCABULARY, 2)],
  figurative: FIGURATIVE,
  fractions: FRACTIONS,
  'fractions-plus': FRACTIONS,
  decimals: DECIMALS,
  division: [...DIVISION, at(MULTIPLICATION, 1)],
  multiplication: MULTIPLICATION,
  'place-value': PLACE_VALUE,
  'big-numbers': PLACE_VALUE,
  'number-order': PLACE_VALUE.slice(0, 1).concat(PLACE_VALUE.slice(3)),
  'number-line': NUMBER_LINE,
  conversions: MEASURES,
  clock: TIME.slice(0, 2),
  durations: TIME,
  'perimeter-area': AREA,
  'mental-math': MENTAL_MATH.slice(0, 2),
  'mental-math-plus': MENTAL_MATH,
  proportionality: PROPORTIONALITY,
  money: MONEY,
  calendar: CALENDAR,
  angles: GEOMETRY.slice(0, 1),
  shapes: GEOMETRY.slice(1, 2),
  solids: GEOMETRY.slice(2),
  mirror: SYMMETRY,
  coordinates: COORDINATES,
  timeline: SCIENCES['history'],
  ...SCIENCES,
};
