import type { Difficulty } from '@/features/exercises/domain/types';

import { COURSES, section, type CourseSection } from './gameCourses';

export interface GameHelp {
  readonly title: string;
  readonly rule: string;
  /** Empty when it would give away the current answer (see `hideSpoilers`). */
  readonly example: string;
  readonly tip: string;
  /** The full lesson behind the game: every rule, each with concrete examples. */
  readonly course?: readonly CourseSection[];
}

const lesson = (title: string, rule: string, example: string, tip: string): GameHelp => ({ title, rule, example, tip });

/** Independent examples explain a method without depending on the current exercise's answer. */
const HELP: Readonly<Record<string, GameHelp | undefined>> = {
  dance: lesson(
    'Une danse, un programme',
    'Un programme donne des gestes dans un ordre précis. Un motif est un petit groupe de gestes que l’on peut répéter.',
    'Sauter, tourner, répété 2 fois : sauter, tourner, sauter, tourner.',
    'Lance le modèle sur la piste. Choisis les gestes dans l’ordre, puis le nombre de répétitions et teste ta danse.',
  ),
  factory: lesson(
    'Trier avec une règle',
    'Une règle sépare les colis en deux groupes : ceux qui la respectent et les autres.',
    'Avec « rouge », les colis rouges vont d’un côté, tous les autres de l’autre.',
    'Observe les colis modèles dans les caisses. Choisis une règle qui les trie de la même façon, puis teste-la.',
  ),
  bridges: lesson(
    'Traverser avec des planches',
    'Le castor marche sur les planches. Il peut ramasser une planche qui touche sa souche et la reposer plus loin, si elle a la bonne longueur.',
    'Une planche de 2 cases ne peut relier que deux souches éloignées de 2 cases.',
    'Touche une planche pour la ramasser, puis les pointillés pour la poser. Touche une souche pour y marcher.',
  ),
  'read-program': lesson(
    'Lire un programme',
    'Un programme se lit dans l’ordre, bloc après bloc. Chaque flèche fait avancer le robot d’une case.',
    '« 3 fois → » veut dire : →, →, →.',
    'Pose ton doigt sur le robot et fais-le avancer case par case en suivant les blocs.',
  ),
  events: lesson(
    'Les événements',
    'Construis des règles « Quand… alors… ». Un toucher ou une action déclenche une règle ; les autres animaux attendent.',
    'Une action peut déclencher une autre règle. Toucher un animal et le voir sauter sont deux événements différents.',
    'Ajoute une règle, choisis son déclencheur et sa réaction. Touche un animal pour essayer. Puis teste toutes les missions, même celles où personne ne doit réagir.',
  ),
  pixels: lesson(
    'Une image en nombres',
    'Chaque ligne de l’image est codée par des nombres : d’abord les cases blanches, puis les cases colorées, et ainsi de suite.',
    '« 1, 3, 1 » : une case blanche, trois colorées, une blanche.',
    'Si la ligne commence par une case colorée, le premier nombre est 0.',
  ),
  gardener: lesson(
    'Avancer jusqu’au bout',
    'Le bloc « jusqu’au bout » répète « avance » tant que la case suivante est libre. Il s’arrête devant une haie ou au bord du jardin.',
    'Un couloir de 5 cases : un seul bloc « jusqu’au bout » suffit, au lieu de 5 flèches.',
    'Repère les haies qui arrêtent le robot : elles l’aident à tourner au bon endroit. Pour t’arrêter pile sur la fleur, une simple flèche suffit parfois.',
  ),
  procedures: lesson(
    'Les sous-programmes',
    'P1 est un petit programme que l’on écrit une seule fois. Chaque bloc P1 du programme principal le rejoue en entier.',
    'Un escalier : P1 = → ↑. Le programme P1, P1, P1 monte trois marches.',
    'Cherche le motif qui se répète sur le chemin. Touche la ligne P1 pour l’écrire, puis la ligne Programme pour appeler P1.',
  ),
  'color-rules': lesson(
    'Si… sinon',
    'Avant chaque pas, le robot regarde la couleur de sa case. Si elle est rouge, il suit la flèche du « si ». Sinon, il suit celle du « sinon ».',
    'Si rouge ↓, sinon → : sur une case sans couleur il va à droite, sur une case rouge il descend.',
    'Avance pas à pas et regarde la couleur de la case avant chaque pas.',
  ),
  'binary-cards': lesson(
    'Compter en binaire',
    'Chaque carte a deux fois plus de points que celle à sa droite : 1, 2, 4, 8, 16. Une carte visible vaut 1, une carte cachée vaut 0.',
    '10110 : les cartes 16, 4 et 2 sont visibles, donc 16 + 4 + 2 = 22.',
    'Pour faire un nombre, prends la plus grande carte possible, puis complète avec les plus petites.',
  ),
  'secret-messages': lesson(
    'Le code de César',
    'Chaque lettre avance du même nombre de places dans l’alphabet. Ce nombre est la clé. Après Z, on revient à A.',
    'Avec la clé 2 : A devient C, B devient D, et CHAT devient EJCV.',
    'Pour décoder, recule chaque lettre du nombre de la clé.',
  ),
  'sorting-network': lesson(
    'Le réseau de tri',
    'Les nombres avancent de gauche à droite sur des fils. À chaque barre, les deux nombres se comparent : le plus petit va en haut.',
    'Une barre entre 7 (en haut) et 3 (en bas) : 3 monte, 7 descend.',
    'Suis les barres une par une, dans l’ordre, en notant où se trouve chaque nombre.',
  ),
  'turtle-loops': lesson(
    'Les boucles',
    '« Répète 4 fois » rejoue tout ce qui est décalé en dessous. Une boucle peut contenir une autre boucle.',
    'Répète 4 fois : avance 2, tourne à droite. La tortue dessine un carré de côté 2.',
    'Trace le chemin avec ton doigt : fais d’abord un tour de boucle, puis compte combien de fois il faut le refaire.',
  ),
  variables: lesson(
    'Les variables',
    'Une variable est une boîte avec un nom. « billes ← 5 » met 5 dans la boîte. « billes ← billes + 2 » ajoute 2 à ce qu’elle contient.',
    'billes ← 3, puis billes ← billes + 4 : la boîte contient 7.',
    'Note la valeur à côté de chaque ligne, dans l’ordre. Dans une boucle, refais les lignes décalées autant de fois que demandé.',
  ),
  'parity-magic': lesson(
    'La parité',
    'Le magicien ajoute une ligne et une colonne pour que chaque ligne et chaque colonne aient un nombre pair de cases colorées. Les ordinateurs utilisent ce truc pour détecter une erreur.',
    'Si la ligne 2 et la colonne C sont impaires, la carte retournée est en C2.',
    'Compte les cases colorées de chaque ligne, puis de chaque colonne. Cherche celles qui sont impaires.',
  ),
  'muddy-city': lesson(
    'Le chemin le moins cher',
    'Chaque rue demande un nombre de pavés. On cherche le chemin, ou l’ensemble de rues, qui relie avec le moins de pavés.',
    'Pour tout relier, choisis d’abord les rues les moins chères, sauf celles qui font une boucle inutile.',
    'Compare plusieurs chemins en additionnant leurs pavés avant de répondre.',
  ),
  crane: lesson(
    'Programmer une grue',
    'La grue prend la caisse du dessus, se déplace, puis la pose sur la pile en dessous d’elle. Elle ne tient qu’une caisse à la fois.',
    'Prends, →, pose : la caisse du dessus de la première pile passe sur la deuxième.',
    'Dessine les piles après chaque ligne du programme pour ne pas te perdre.',
  ),
  'debug-robot': lesson(
    'Réparer un programme',
    'Le robot suit les flèches une par une. Une seule flèche est fausse : il faut la remplacer.',
    'Si le robot doit aller à droite mais reçoit une flèche vers le haut, il quitte le bon chemin.',
    'Teste le trajet. Repère le premier endroit où il s’écarte, touche la flèche à réparer et choisis sa remplaçante.',
  ),
  'train-sort': lesson(
    'Ranger du plus petit au plus grand',
    'Dans un ordre croissant, chaque nombre est plus petit que celui qui vient après.',
    '6, 14, 23 : on compare d’abord les dizaines, puis les unités si les dizaines sont égales.',
    'Fais glisser chaque wagon à sa place. Les autres s’écartent. Quand tout est rangé, touche Valider.',
  ),
  treasure: lesson(
    'Chercher grâce aux indices',
    'Après chaque essai, l’indice indique si le numéro du trésor est plus petit ou plus grand. Élimine les maisons impossibles.',
    'Si l’indice dit « plus grand que 8 », les maisons 8 et toutes celles avant sont éliminées.',
    'Essaie une maison vers le milieu des possibilités restantes pour en éliminer beaucoup à la fois.',
  ),
  sequences: lesson(
    'Trouver ce qui se répète',
    'Une suite suit une règle : un motif se répète, ou les nombres avancent toujours de la même façon.',
    'Rond, carré, rond, carré… Le motif est « rond, carré ».',
    'Regarde toute la suite avant de choisir ce qui vient ensuite.',
  ),
  'odd-one-out': lesson(
    'Chercher le point commun',
    'Les objets d’un groupe partagent une propriété. L’intrus est celui qui ne la partage pas.',
    'Trois fruits et un camion : le camion est l’intrus.',
    'Compare leur forme, leur couleur ou leur famille, puis touche l’intrus.',
  ),
  parking: lesson(
    'Libérer la sortie',
    'Chaque véhicule glisse seulement dans son sens : en longueur, jamais de côté. Les véhicules ne peuvent pas se traverser.',
    'Avance un camion pour dégager la voie de la voiture rouge.',
    'Fais glisser les véhicules ou utilise les flèches après en avoir choisi un. Libère la sortie à droite.',
  ),
  robot: lesson(
    'Programmer un trajet',
    'Chaque flèche fait avancer le robot d’une case dans la direction montrée. Les flèches sont lues dans l’ordre.',
    'Droite, droite, bas : deux cases à droite, puis une vers le bas.',
    'Prépare le chemin jusqu’au drapeau en évitant les obstacles, puis lance le robot.',
  ),
  shapes: lesson(
    'Reconnaître les formes',
    'Une forme se reconnaît à ses côtés et à ses coins, même si on la tourne ou change sa couleur.',
    'Un triangle a 3 côtés. Un carré a 4 côtés égaux et 4 angles droits.',
    'Observe les contours, puis touche la forme demandée.',
  ),
  mirror: lesson(
    'La symétrie, comme un miroir',
    'Deux parties symétriques se superposeraient si on pliait la feuille le long de l’axe.',
    'Une case à deux cases de l’axe a son reflet à deux cases de l’autre côté.',
    'Compte les cases depuis l’axe et colorie le reflet à la même hauteur.',
  ),
  counting: lesson(
    'Compter sans en oublier',
    'Compte chaque objet une seule fois. Le dernier nombre dit donne la quantité totale.',
    'Un, deux, trois, quatre : il y a 4 objets.',
    'Suis un chemin avec tes yeux, de gauche à droite, puis choisis la quantité.',
  ),
  arithmetic: lesson(
    'Ajouter ou enlever',
    'Additionner, c’est réunir des quantités. Soustraire, c’est enlever une quantité ou chercher ce qui manque.',
    '5 + 2 = 7. Avec 7 objets, si on en enlève 2, il en reste 5.',
    'Regarde le signe : + pour ajouter, − pour enlever.',
  ),
  multiplication: lesson(
    'Des groupes de même taille',
    'Multiplier, c’est additionner plusieurs fois la même quantité. Diviser, c’est partager en parts égales.',
    '3 paquets de 4 : 4 + 4 + 4 = 12, donc 3 × 4 = 12. 12 partagés en 3 donnent 4 chacun.',
    'Repère le nombre de groupes et le nombre d’objets dans chaque groupe.',
  ),
  'place-value': lesson(
    'La place des chiffres',
    'De droite à gauche : unités, dizaines, centaines, milliers. Chaque rang vaut dix fois le précédent.',
    '2 346 = 2 milliers + 3 centaines + 4 dizaines + 6 unités.',
    '10 unités font 1 dizaine. Regarde le rang demandé, pas seulement le chiffre.',
  ),
  'number-order': lesson(
    'Comparer des nombres',
    'Compare d’abord le nombre de chiffres, puis les chiffres de gauche à droite. Le premier différent décide.',
    '248 < 261 car 4 dizaines sont moins que 6 dizaines.',
    'Lis la consigne : croissant va du plus petit au plus grand ; décroissant fait l’inverse. Touche les étiquettes dans cet ordre.',
  ),
  'number-line': lesson(
    'Lire une droite graduée',
    'Sur une droite graduée, des écarts égaux représentent toujours la même quantité.',
    'De 0 à 20 en deux intervalles : chaque saut vaut 10.',
    'Trouve la valeur d’un saut, puis compte les sauts jusqu’à la flèche.',
  ),
  fractions: lesson(
    'Partager en parts égales',
    'Une fraction décrit des parts égales d’un tout. Le nombre du bas compte toutes les parts ; celui du haut compte celles prises.',
    '3/4 : le tout est partagé en 4 parts égales et on en prend 3.',
    'Compte toutes les parts, puis les parts colorées.',
  ),
  'word-problems': lesson(
    'Comprendre un petit problème',
    'Cherche ce que l’on veut savoir, puis les informations utiles. Réunir, enlever, faire des groupes ou partager aide à choisir le calcul.',
    'Il y a 4 billes, puis on en reçoit 3 : 4 + 3 = 7 billes.',
    'Imagine l’histoire et vérifie que ta réponse répond bien à la question.',
  ),
  clock: lesson(
    'Lire une horloge',
    'La petite aiguille indique les heures. La grande indique les minutes : un nombre vaut 5 minutes.',
    'Grande aiguille sur 6 : 30 minutes. Petite aiguille entre 2 et 3 : il est 2 h 30.',
    'Lis les heures, puis les minutes. À 30 minutes, la petite aiguille a déjà avancé entre deux nombres.',
  ),
  money: lesson(
    'Compter la monnaie',
    'Additionne la valeur des pièces et billets, pas leur nombre. 1 euro vaut 100 centimes.',
    'Pour payer 3 € avec 5 €, on rend 2 €.',
    'Compte les euros, puis les centimes. Pour rendre la monnaie, complète jusqu’à la somme donnée.',
  ),
  calendar: lesson(
    'Se repérer dans le calendrier',
    'Une semaine a 7 jours. Une année a 12 mois. Les mois n’ont pas tous le même nombre de jours.',
    'Après dimanche vient lundi. Après décembre vient janvier, dans l’année suivante.',
    'Pour avancer de plusieurs jours ou mois, compte les passages un par un.',
  ),
  conversions: lesson(
    'Changer d’unité',
    'La quantité reste la même quand on change d’unité. Vers une unité plus petite, le nombre augmente ; vers une plus grande, il diminue.',
    '2 m = 200 cm. 3 kg = 3 000 g. 1 L = 100 cL.',
    'Trouve le lien entre les deux unités avant de multiplier ou de diviser.',
  ),
  durations: lesson(
    'Calculer une durée',
    '1 heure vaut 60 minutes et 1 minute vaut 60 secondes. Une durée mesure le temps entre deux moments.',
    'De 9 h 40 à 10 h 15 : 20 min jusqu’à 10 h, puis 15 min, soit 35 min.',
    'Avance jusqu’à l’heure suivante, puis ajoute ce qui reste.',
  ),
  'perimeter-area': lesson(
    'Le tour ou la surface ?',
    'Le périmètre mesure le tour d’une figure. L’aire mesure la surface à l’intérieur.',
    'Rectangle de 5 cm sur 2 cm : périmètre = 5 + 2 + 5 + 2 = 14 cm ; aire = 5 × 2 = 10 cm².',
    'Pour le tour, additionne les côtés. Pour la surface quadrillée, compte les carreaux.',
  ),
  'mental-math': lesson(
    'Calculer avec des repères',
    'Décompose les nombres pour faire des calculs faciles. Les doubles, les moitiés et les compléments à 10 sont de bons repères.',
    '8 + 5 = 8 + 2 + 3 = 13. Le double de 6 est 12 ; la moitié de 12 est 6.',
    'Cherche un passage par 10 ou un calcul que tu connais déjà.',
  ),
  'big-numbers': lesson(
    'Lire les grands nombres',
    'Sépare les chiffres en groupes de trois depuis la droite : unités, milliers, millions, milliards.',
    '4 025 100 se lit « quatre millions vingt-cinq mille cent ».',
    'Lis chaque groupe, puis son nom. Les zéros gardent la place des rangs absents.',
  ),
  'fractions-plus': lesson(
    'Comprendre les fractions',
    'Le nombre du bas partage l’unité en parts égales ; celui du haut compte les parts. Avec le même dénominateur, les parts ont la même taille.',
    '2/7 + 3/7 = 5/7. Et 1/2 = 2/4 : ces fractions représentent la même quantité.',
    'Pour comparer ou additionner, cherche d’abord des parts de même taille. Sur une droite, compte les intervalles.',
  ),
  decimals: lesson(
    'Les chiffres après la virgule',
    'Après les unités viennent les dixièmes, puis les centièmes. 10 dixièmes font une unité ; 10 centièmes font un dixième.',
    '2,35 = 2 unités + 3 dixièmes + 5 centièmes. 2,5 = 2,50.',
    'Pour comparer, aligne les virgules et complète avec des zéros si besoin.',
  ),
  division: lesson(
    'Partager et vérifier',
    'Diviser, c’est chercher combien de groupes on peut faire ou combien chacun reçoit. Le reste doit être plus petit que le diviseur.',
    '23 ÷ 5 : 4 groupes et un reste de 3, car 5 × 4 + 3 = 23.',
    'Vérifie avec « diviseur × quotient + reste ». Relis la question : demande-t-elle les groupes ou ce qui reste ?',
  ),
  'mental-math-plus': lesson(
    'Choisir un raccourci',
    'Un calcul peut être décomposé en opérations plus faciles.',
    '×5 = ×10 puis ÷2. ×25 = ×100 puis ÷4. ×9 = ×10 moins une fois le nombre.',
    'Choisis une méthode que tu peux expliquer, puis vérifie l’ordre de grandeur.',
  ),
  proportionality: lesson(
    'Multiplier les deux quantités',
    'Deux quantités sont proportionnelles quand on passe de l’une à l’autre en multipliant toujours par le même nombre.',
    '2 cahiers coûtent 6 €. 1 cahier coûte 3 €, donc 5 cahiers coûtent 15 €.',
    'Passe par 1 si cela aide. Pour 25 %, prends un quart ; pour 50 %, prends la moitié.',
  ),
  syllables: lesson(
    'Écouter les morceaux du mot',
    'Une syllabe est un morceau que l’on prononce en une fois. Ici, on compte les syllabes que l’on entend.',
    '« Lapin » se dit la-pin : 2 syllabes.',
    'Écoute le mot et frappe doucement dans tes mains pour chaque morceau.',
  ),
  'initial-sound': lesson(
    'Écouter le premier son',
    'Le premier son est ce que l’on entend au tout début du mot. Un son peut s’écrire avec plusieurs lettres.',
    '« Chapeau » commence par le son « ch », écrit avec c et h.',
    'Écoute le son demandé, puis prononce le début de chaque mot.',
  ),
  'syllable-reading': lesson(
    'Assembler les sons',
    'Pour lire une syllabe, fais le son des lettres et attache-les sans faire de pause.',
    'Le son « m » suivi du son « a » donne « ma ». « ch » ensemble fait un seul son.',
    'Regarde les lettres dans l’ordre et prononce leur son, plutôt que leur nom.',
  ),
  reading: lesson(
    'Lire un mot entier',
    'On assemble les sons dans l’ordre pour reconnaître le mot. Plusieurs lettres peuvent former un seul son.',
    'Dans « chou », « ch » fait un son et « ou » en fait un autre.',
    'Observe l’image, puis lis chaque proposition jusqu’à la dernière lettre.',
  ),
  spelling: lesson(
    'Écrire avec les lettres',
    'Les lettres d’un mot ont un ordre précis. Certains sons s’écrivent avec plusieurs lettres ; certaines lettres ne s’entendent pas.',
    'Dans « chat », on écrit c-h-a-t, même si le t final ne s’entend pas.',
    'Touche les lettres dans l’ordre, puis relis le mot construit.',
  ),
  dictation: lesson(
    'Écouter, puis écrire',
    'Écoute le mot en entier, découpe-le en syllabes, puis cherche les lettres qui écrivent ses sons.',
    '« Maison » : mai-son ; le son « on » s’écrit avec deux lettres.',
    'Réécoute avec le haut-parleur. Assemble les lettres et vérifie aussi les lettres muettes.',
  ),
  homophones: lesson(
    'Même son, sens différent',
    'Les homophones se prononcent pareil mais n’ont pas le même rôle. Remplacer le mot aide à choisir son écriture.',
    '« Il a faim » devient « il avait faim » : a sans accent. « Il va à Paris » ne se remplace pas par avait.',
    'Lis toute la phrase avant de choisir.',
  ),
  'sentence-dictation': lesson(
    'Écrire une phrase entendue',
    'Une phrase commence par une majuscule et se termine par un signe de ponctuation. Les mots doivent être placés dans l’ordre entendu.',
    '« Les petits chats jouent. » : les et chats sont au pluriel, jouent s’accorde avec les chats.',
    'Réécoute, place les étiquettes, puis relis la phrase et vérifie les accords.',
  ),
  'homophones-plus': lesson(
    'Choisir grâce au sens',
    'Des mots se prononcent pareil mais ont des sens ou des rôles différents. Une transformation de la phrase aide à choisir.',
    '« Ce vélo » peut devenir « un vélo ». Dans « il se lave », se accompagne le verbe.',
    'Lis les mots autour du trou et essaie un remplacement.',
  ),
  'past-participle': lesson(
    'Accorder le participe passé',
    'Avec être, le participe passé s’accorde avec le sujet. Avec avoir, il s’accorde avec le COD seulement si celui-ci est placé avant.',
    '« Elles sont parties. » « Elle a rangé les robes. » « Les robes qu’elle a rangées. »',
    'Repère l’auxiliaire, puis le sujet ou le COD avant de choisir la terminaison.',
  ),
  'tricky-plurals': lesson(
    'Les pluriels particuliers',
    'La plupart des noms prennent s. Ceux en -eau prennent x. Beaucoup de noms en -al deviennent -aux, avec des exceptions.',
    'Un château → des châteaux ; un animal → des animaux ; un bal → des bals.',
    'Repère la fin du nom et pense aux exceptions que tu connais.',
  ),
  'word-classes': lesson(
    'La nature des mots',
    'Le nom désigne une personne, un animal ou une chose. Le verbe exprime une action ou un état. L’adjectif précise le nom.',
    '« Le petit chien court. » : chien est un nom, petit un adjectif, court un verbe.',
    'Pour repérer le verbe, change le temps de la phrase. Le mot qui change est souvent le verbe.',
  ),
  agreement: lesson(
    'Les mots s’accordent',
    'Dans le groupe du nom, le déterminant, le nom et l’adjectif s’accordent en genre et en nombre. Le verbe s’accorde avec son sujet.',
    '« La petite fleur pousse. » → « Les petites fleurs poussent. »',
    'Repère le nom ou le sujet : féminin ou masculin ? Un seul ou plusieurs ?',
  ),
  'sentence-order': lesson(
    'Construire une phrase',
    'Une phrase doit avoir un sens. Elle commence par une majuscule et se termine par un signe de ponctuation.',
    '« Le renard traverse la forêt. » : on sait qui fait quoi.',
    'Place les étiquettes dans l’ordre, puis lis toute la phrase pour vérifier son sens.',
  ),
  'word-classes-plus': lesson(
    'D’autres classes de mots',
    'L’adverbe précise un verbe, un adjectif ou un autre adverbe. La préposition introduit un groupe. La conjonction relie des mots ou des propositions.',
    '« Il court vite dans le jardin et il rit. » : vite est un adverbe, dans une préposition, et une conjonction.',
    'Regarde le rôle du mot dans la phrase, pas seulement sa forme.',
  ),
  functions: lesson(
    'Le rôle des groupes de mots',
    'Le sujet répond à « qui est-ce qui ? ». Le COD complète le verbe sans préposition. Le COI le complète avec une préposition, comme à ou de.',
    '« Zoé donne un livre à son frère. » : Zoé est sujet, un livre est COD, à son frère est COI.',
    'Repère d’abord le verbe, puis pose les questions à partir de lui.',
  ),
  'sentence-kinds': lesson(
    'Reconnaître les phrases',
    'Une phrase peut raconter, poser une question, donner un ordre ou exprimer une émotion. Elle peut être affirmative ou négative.',
    '« Viens ici. » donne un ordre. « Viens-tu ? » pose une question.',
    'Lis le sens de toute la phrase : le signe final seul ne suffit pas toujours.',
  ),
  conjugation: lesson(
    'Un verbe change de forme',
    'La forme du verbe dépend du sujet et du temps : maintenant, plus tard ou avant.',
    '« Je suis », « tu es », « nous sommes » sont trois formes du verbe être au présent.',
    'Trouve le sujet, puis le temps demandé avant de choisir le verbe.',
  ),
  'conjugation-plus': lesson(
    'Conjuguer les verbes',
    'Le sujet indique la personne ; le temps indique quand se déroule l’action. Certains verbes changent aussi de radical.',
    'Au présent : je prends, nous prenons, ils prennent.',
    'Lis le temps demandé. Remplace le sujet par je, tu, il, nous, vous ou ils si cela aide.',
  ),
  'word-meaning': lesson(
    'Les liens entre les mots',
    'Les synonymes ont des sens proches. Les contraires ont des sens opposés. Les mots d’une même famille partagent un sens et souvent un radical.',
    'Joli et beau sont synonymes. Chaud et froid sont contraires. Jardin et jardinier sont de la même famille.',
    'Cherche le lien demandé, puis essaie le mot dans la phrase.',
  ),
  dictionary: lesson(
    'Ranger dans l’ordre alphabétique',
    'Compare la première lettre. Si elle est identique, compare la suivante, et continue jusqu’à la première différence.',
    'Balle vient avant bateau : après « ba », l vient avant t.',
    'Si un mot est le début exact d’un autre, le plus court vient d’abord : chat avant chaton.',
  ),
  affixes: lesson(
    'Construire un mot',
    'Un préfixe se place avant le radical ; un suffixe après. Ils changent le sens du mot ou sa classe.',
    'Re-lire : lire encore. Jardin-ier : la personne qui s’occupe du jardin.',
    'Cherche d’abord le mot de base, puis ce que le morceau ajouté change.',
  ),
  figurative: lesson(
    'Comprendre les mots en contexte',
    'Au sens propre, les mots ont leur sens habituel. Au sens figuré, ils forment une image. Le contexte aide à comprendre.',
    '« Dévorer un livre » signifie le lire avec passion, pas le manger.',
    'Lis la phrase entière et imagine la situation avant de choisir.',
  ),
  angles: lesson(
    'Comparer les angles',
    'Un angle mesure une ouverture, pas la longueur des côtés. Un angle droit fait 90° ; un aigu est plus petit, un obtus plus grand et inférieur à 180°.',
    'Le coin d’une feuille est un angle droit, même si on tourne la feuille.',
    'Compare l’ouverture avec le coin d’une feuille. Ignore la longueur des traits.',
  ),
  solids: lesson(
    'Reconnaître un solide',
    'Un solide occupe de l’espace. Sur un polyèdre, une face est une surface plane, une arête relie deux faces et un sommet est un coin.',
    'Un cube a 6 faces carrées, 12 arêtes et 8 sommets.',
    'Pense aussi aux parties cachées. Un patron doit pouvoir se plier sans que deux faces se superposent.',
  ),
  coordinates: lesson(
    'Se repérer sur un quadrillage',
    'Un point se repère avec deux coordonnées : d’abord sa position horizontale, puis sa position verticale.',
    'Pour (3 ; 2), avance jusqu’à 3 sur l’axe horizontal, puis monte jusqu’à 2.',
    'Lis les noms et les graduations des deux axes dans le bon ordre.',
  ),
  'read-and-find': lesson(
    'Lire pour trouver',
    'Chaque mot de la phrase donne un indice. Une bonne réponse respecte tous les indices, pas seulement un.',
    '« Il a des piquants et se roule en boule » : la tortue n’a pas de piquants, c’est le hérisson.',
    'Relis la phrase ou le texte, puis vérifie ta réponse avec chaque indice.',
  ),
  comprehension: lesson(
    'Comprendre ce qui n’est pas écrit',
    'Un texte ne dit pas tout : les gestes, les lieux et les détails permettent de deviner le reste.',
    '« Il croisa les bras et claqua la porte » : le texte ne dit pas « en colère », mais les gestes le montrent.',
    'Cherche les indices dans le texte et justifie ta réponse avec une phrase du texte.',
  ),
  timeline: lesson(
    'Avant, après',
    'Une frise range les événements dans l’ordre du temps : ce qui arrive d’abord est à gauche.',
    'La graine, puis la pousse, puis la fleur. La bougie a existé avant l’ampoule électrique.',
    'Cherche d’abord le plus ancien, puis le suivant, jusqu’au plus récent.',
  ),
  'water-states': lesson(
    'Solide, liquide, gaz',
    'L’eau peut être solide (glace), liquide ou gazeuse (vapeur). La chaleur et le froid la font changer d’état.',
    'La glace fond à 0 °C : c’est la fusion. L’eau bout à 100 °C et devient vapeur.',
    'Demande-toi si l’eau est chauffée ou refroidie, et dans quel état elle était au départ.',
  ),
  'food-chains': lesson(
    'Qui mange qui ?',
    'Les herbivores mangent des plantes, les carnivores des animaux, les omnivores les deux. Une chaîne alimentaire commence toujours par une plante.',
    'herbe → lapin → renard : la flèche veut dire « est mangé par ».',
    'Place d’abord la plante, puis celui qui la mange, puis son prédateur.',
  ),
  history: lesson(
    'La frise de l’histoire',
    'On découpe l’histoire en cinq périodes : Préhistoire, Antiquité, Moyen Âge, Temps modernes, Époque contemporaine.',
    'Les châteaux forts et les chevaliers : le Moyen Âge. 1789, la Révolution : début de l’Époque contemporaine.',
    'Pour le siècle, ajoute 1 aux centaines : 1789 → 17 + 1 = XVIIIe siècle.',
  ),
  'solar-system': lesson(
    'Le Soleil et ses planètes',
    'Huit planètes tournent autour du Soleil, une étoile. La Terre tourne sur elle-même en 24 heures et autour du Soleil en un an.',
    'Mercure, Vénus, la Terre, Mars, Jupiter, Saturne, Uranus, Neptune.',
    'Pour retenir l’ordre : « Me Voici Toute Mouillée, J’ai Suivi Un Nuage ».',
  ),
  english: lesson(
    'Des mots en anglais',
    'Beaucoup de mots anglais ressemblent au français, d’autres sont très différents.',
    'Un chat se dit « cat », une pomme « apple », une maison « house ».',
    'Dis le mot à voix haute, puis cherche l’image ou le mot qui lui correspond.',
  ),
  'picture-book': lesson(
    'Nommer ce que l’on voit',
    'Chaque image a un nom. En l’écoutant, on apprend des mots nouveaux.',
    'Le chat, la pomme, le vélo : on montre chaque image en disant son nom.',
    'Écoute bien le mot, regarde toutes les images, puis touche la bonne. Tu peux réécouter avec le haut-parleur.',
  ),
  glance: lesson(
    'Voir sans compter',
    'Jusqu’à 3, et même un peu plus, on peut savoir combien il y a d’objets d’un seul coup d’œil, comme les points d’un dé.',
    'Deux yeux, trois roues de tricycle : on le voit tout de suite.',
    'Les images disparaissent vite. Si tu n’as pas eu le temps, touche « Regarder encore ».',
  ),
  beads: lesson(
    'Un collier qui se répète',
    'Un collier suit un motif : quelques perles qui reviennent toujours dans le même ordre.',
    'Bleu, jaune, bleu, jaune… le motif est « bleu, jaune ».',
    'Dis les couleurs à voix haute en montrant chaque perle : tu entendras ce qui revient.',
  ),
  rhymes: lesson(
    'Des mots qui chantent pareil',
    'Deux mots riment quand ils finissent par le même son.',
    'Bateau et gâteau finissent par « eau » : ils riment.',
    'Dis les deux mots à voix haute et écoute bien la fin.',
  ),
  opposites: lesson(
    'Le contraire',
    'Le contraire d’un mot dit tout l’inverse : ce qui est grand devient petit.',
    'Le contraire de « ouvert », c’est « fermé ».',
    'Regarde l’image du haut, écoute le mot contraire, puis montre le dessin qui va avec.',
  ),
  'baby-animals': lesson(
    'Les animaux et leurs petits',
    'Chaque animal a un cri et ses petits portent souvent un nom à eux.',
    'Le canard fait « coin coin » et son petit s’appelle le caneton.',
    'Imite le cri avec ta voix : cela aide à trouver l’animal.',
  ),
  'market-basket': lesson(
    'Autant que sur la liste',
    'Pour faire les courses, on met dans le panier exactement le nombre demandé : ni plus, ni moins.',
    'Sur la liste, 2 citrons : on en prend un, puis un autre, et on s’arrête.',
    'Touche un fruit puis le panier. Compte à voix haute à chaque fruit posé. Touche un fruit du panier pour le reprendre.',
  ),
  'big-sort': lesson(
    'Ranger ce qui va ensemble',
    'Trier, c’est mettre ensemble les objets qui se ressemblent : même couleur, même forme ou même famille.',
    'Les chaussettes avec les chaussettes, les cuillères avec les cuillères.',
    'Regarde l’image de chaque boîte. Touche un objet puis sa boîte.',
  ),
  'size-order': lesson(
    'Du plus petit au plus grand',
    'Ranger par taille, c’est chercher d’abord le plus petit, puis le plus petit de ceux qui restent, et ainsi de suite.',
    'Une souris, un chien, un éléphant : du plus petit au plus grand.',
    'Touche une image puis une case. La première case est pour le plus petit.',
  ),
  'shape-puzzle': lesson(
    'Chaque forme a son trou',
    'Une pièce entre dans le trou qui a exactement sa forme : les coins, les pointes et les arrondis doivent correspondre.',
    'Un rond n’entre pas dans un trou carré : il n’a pas de coins.',
    'Touche une pièce, puis le trou qui a la même forme.',
  ),
  memory: lesson(
    'Se souvenir des cartes',
    'Chaque image est cachée deux fois. Quand on retourne deux cartes pareilles, on garde la paire.',
    'Si tu as vu un chien en haut à gauche, retiens bien sa place.',
    'Retourne une carte, puis cherche sa jumelle. Les cartes différentes se recachent toutes seules.',
  ),
  shadows: lesson(
    'Reconnaître une ombre',
    'Une ombre garde la forme de l’objet, mais pas ses couleurs.',
    'Une ombre avec deux grandes oreilles toutes droites peut être celle d’un lapin.',
    'Regarde le bord de l’ombre : les oreilles, la queue, les pattes, les roues.',
  ),
  'where-is-cat': lesson(
    'Les mots pour dire où',
    'Sur, sous, dans, devant, derrière, à côté : ces petits mots disent où se trouve quelque chose.',
    'Le livre est sur l’étagère, les chaussons sont sous le lit.',
    'Joue avec un doudou et une boîte à la maison : mets-le dedans, derrière, dessus…',
  ),
  'my-day': lesson(
    'Le temps qui passe',
    'Une journée suit toujours le même ordre : le matin, la journée, puis le soir et la nuit.',
    'On se brosse les dents après avoir mangé, puis on va se coucher.',
    'Raconte ce qui se passe sur les images, puis demande-toi « et après ? ».',
  ),
  'weather-clothes': lesson(
    'S’habiller selon le temps',
    'On choisit ses vêtements selon la météo : protéger du soleil, de la pluie ou du froid.',
    'Quand il y a du vent froid, on ferme bien son manteau.',
    'Regarde le temps qu’il fait sur l’image, puis choisis ce qui protège l’ours.',
  ),
  'capital-letters': lesson(
    'Les lettres capitales',
    'Les capitales sont les grandes lettres des prénoms et des affiches. Chaque lettre a sa forme et son nom.',
    'Le « O » est tout rond, le « X » croise deux traits.',
    'Regarde les traits droits, les ronds et les ponts de chaque lettre. Certaines se ressemblent : E et F, M et N.',
  ),
  'as-many': lesson(
    'Autant que',
    'Deux groupes ont autant d’objets quand on peut faire des paires sans qu’il en reste.',
    '3 assiettes et 3 fourchettes : chaque assiette a sa fourchette, il y en a autant.',
    'Associe chaque objet du modèle avec un objet de la boîte, avec ton doigt.',
  ),
};

/** Shorter, focused reminders when a level introduces a new notion. */
const LEVEL_HELP: Readonly<Record<string, Partial<Record<Difficulty, GameHelp>> | undefined>> = {
  agreement: {
    1: lesson(
      'Un ou plusieurs ?',
      'Au singulier, on parle d’un seul être ou objet. Au pluriel, on en parle de plusieurs : le nom prend souvent un s.',
      'Un ballon → des ballons. Le chien → les chiens.',
      'Le déterminant donne un indice : un, une, le, la sont singuliers ; des, les sont pluriels.',
    ),
    2: lesson(
      'Des pluriels particuliers',
      'Les noms en -eau prennent x. Ceux en -eu prennent souvent x, mais pas tous. Beaucoup de noms en -al deviennent -aux.',
      'Des bateaux, des jeux, mais des pneus. Des chevaux, mais des bals.',
      'En -ou, retiens les sept noms en -oux : bijoux, cailloux, choux, genoux, hiboux, joujoux, poux.',
    ),
    3: lesson(
      'Accorder l’adjectif',
      'L’adjectif s’accorde avec le nom qu’il précise. Au féminin, on ajoute souvent e, mais certaines formes changent davantage.',
      'Un petit chat → une petite chatte. Un chien blanc → une chienne blanche.',
      'Trouve le nom décrit par l’adjectif et regarde s’il est masculin ou féminin.',
    ),
    4: lesson(
      'Accorder tout le groupe du nom',
      'Le déterminant, le nom et l’adjectif vont ensemble. L’adjectif suit le genre et le nombre du nom.',
      'Le grand arbre → les grands arbres. Une fleur rouge → des fleurs rouges.',
      'Vérifie deux choses : masculin ou féminin, puis singulier ou pluriel.',
    ),
    5: lesson(
      'Le verbe suit son sujet',
      'La terminaison du verbe dépend de son sujet. Un groupe de plusieurs personnes se remplace souvent par ils ou elles.',
      'Le garçon joue → il joue. Tom et Léa jouent → ils jouent.',
      'Pose « qui est-ce qui ? » devant le verbe, puis remplace le sujet par un pronom.',
    ),
  },
  'fractions-plus': {
    2: lesson(
      'Comparer une fraction à 1',
      'Si le nombre du haut est égal à celui du bas, la fraction vaut 1. Plus petit : moins d’une unité. Plus grand : plus d’une unité.',
      '3/5 < 1 ; 5/5 = 1 ; 7/5 > 1.',
      'Compare le numérateur au dénominateur sans effectuer de division.',
    ),
    3: lesson(
      'Placer une fraction',
      'Le dénominateur indique en combien de parts égales chaque unité est partagée. Le numérateur compte les sauts depuis zéro.',
      'Avec des quarts, 6 sauts donnent 6/4 : une unité et deux quarts.',
      'Compte les intervalles, pas les traits. Repère aussi les unités entières.',
    ),
    4: lesson(
      'Fractions et nombres décimaux',
      'Une fraction décimale a pour dénominateur 10, 100 ou 1 000. Elle peut s’écrire avec une virgule.',
      '7/10 = 0,7 ; 23/100 = 0,23 ; 125/100 = 1,25.',
      'Dixièmes : un rang après la virgule. Centièmes : deux rangs. Les zéros gardent les places manquantes.',
    ),
  },
  division: {
    3: lesson(
      'Décomposer une division',
      'Tu peux partager séparément des quantités faciles à diviser, puis réunir les résultats.',
      '156 ÷ 3 = (150 ÷ 3) + (6 ÷ 3) = 50 + 2 = 52.',
      'Vérifie en multipliant le quotient par le diviseur : tu dois retrouver le nombre de départ.',
    ),
    4: lesson(
      'Estimer une division',
      'Estimer, c’est chercher une valeur proche du résultat avec un calcul simple.',
      'Pour 638 ÷ 8, pense à 640 ÷ 8 = 80 : le résultat est proche de 80.',
      'Choisis un nombre voisin facile à diviser. Vérifie si le résultat doit être de quelques dizaines, centaines ou milliers.',
    ),
  },
  'tricky-plurals': {
    2: lesson(
      'Les noms en -eau, -au, -eu',
      'Les noms en -eau prennent x. Ceux en -au et -eu prennent souvent x, avec des exceptions en s.',
      'Des châteaux, des tuyaux, des cheveux ; mais des landaus, des pneus, des bleus.',
      'Repère la fin du nom et vérifie s’il fait partie des exceptions.',
    ),
    3: lesson(
      'Les noms en -ou',
      'Les noms en -ou prennent s, sauf sept noms qui prennent x : bijou, caillou, chou, genou, hibou, joujou et pou.',
      'Un clou → des clous. Un bijou → des bijoux.',
      'Récite les sept exceptions avant de choisir s ou x.',
    ),
    4: lesson(
      'Les noms en -ail',
      'La plupart des noms en -ail prennent s. Quelques-uns deviennent -aux : bail, corail, émail, soupirail, travail, vantail et vitrail.',
      'Un portail → des portails. Un travail → des travaux.',
      'Ne confonds pas la règle des noms en -ail avec celle des noms en -al.',
    ),
    5: lesson(
      'Les noms composés',
      'Le pluriel dépend des mots qui composent le nom et de leur sens. Les noms et adjectifs peuvent varier ; les verbes et prépositions restent inchangés.',
      'Des coffres-forts ; des pommes de terre ; des tire-bouchons.',
      'Repère les morceaux du mot. Pour les cas particuliers, mémorise le pluriel du mot entier.',
    ),
  },
  figurative: {
    4: lesson(
      'Les niveaux de langue',
      'On adapte ses mots à la situation. Le langage familier s’utilise entre proches ; le courant dans la vie habituelle ; le soutenu dans un contexte plus soigné.',
      'Bouffer : familier. Manger : courant. Se restaurer : soutenu.',
      'Demande-toi dans quelle situation tu utiliserais ce mot.',
    ),
    5: lesson(
      'Le champ lexical',
      'Un champ lexical réunit des mots liés au même thème. Ils ne sont pas forcément de la même famille.',
      'Mer, vague, bateau et plage appartiennent au thème de la mer.',
      'Cherche le mot qui n’a pas de lien avec le thème annoncé : c’est l’intrus.',
    ),
  },
  conjugation: {
    2: lesson(
      'Le présent',
      'Le présent raconte ce qui se passe maintenant. Pour les verbes réguliers en -er : -e, -es, -e, -ons, -ez, -ent.',
      'Je danse, tu danses, il danse, nous dansons, vous dansez, ils dansent.',
      'Aller et faire sont irréguliers : je vais, nous allons ; je fais, nous faisons.',
    ),
    3: lesson(
      'Le futur',
      'Le futur raconte ce qui arrivera plus tard. Les terminaisons sont -ai, -as, -a, -ons, -ez, -ont.',
      'Demain, je jouerai et nous jouerons. Certains radicaux changent : je serai, j’aurai, j’irai.',
      'Pense à « demain », puis repère la personne du sujet.',
    ),
    4: lesson(
      'L’imparfait',
      'L’imparfait décrit le passé ou une habitude passée. Les terminaisons sont -ais, -ais, -ait, -ions, -iez, -aient.',
      'Avant, je chantais et nous chantions. Être : j’étais, nous étions.',
      'Pense à « autrefois » et regarde le sujet pour choisir la terminaison.',
    ),
    5: lesson(
      'Le passé composé',
      'Le passé composé se construit avec avoir ou être au présent, suivi du participe passé.',
      'J’ai joué, nous avons fini, elle est partie.',
      'Cherche les deux morceaux du verbe. Avec être, accorde le participe passé avec le sujet.',
    ),
  },
  'conjugation-plus': {
    2: lesson(
      'Le passé simple',
      'Le passé simple raconte des actions terminées dans un récit. Au 1er groupe : il chanta, ils chantèrent.',
      'Il finit, ils finirent ; il prit, ils prirent ; il fut, ils furent.',
      'Repère le sujet et le groupe du verbe. Ne confonds pas les formes avec celles du présent.',
    ),
    3: lesson(
      'Deux temps composés',
      'Le plus-que-parfait utilise avoir ou être à l’imparfait. Le futur antérieur utilise l’auxiliaire au futur. On ajoute le participe passé.',
      'J’avais fini avant son arrivée. J’aurai fini avant son retour.',
      'Choisis d’abord le bon temps de l’auxiliaire, puis vérifie la personne.',
    ),
    4: lesson(
      'Le conditionnel présent',
      'Le conditionnel exprime notamment un souhait ou une possibilité. Il utilise le radical du futur et les terminaisons de l’imparfait.',
      'Je voudrais, tu pourrais, nous chanterions.',
      'Terminaisons : -ais, -ais, -ait, -ions, -iez, -aient. Je chanterais n’est pas le futur je chanterai.',
    ),
    5: lesson(
      'L’impératif',
      'L’impératif donne un ordre ou un conseil. Le sujet n’est pas écrit. Il existe avec tu, nous et vous.',
      'Chante ! Chantons ! Chantez ! Fais attention !',
      'Au 1er groupe, pas de s à la forme tu dans ces phrases : regarde !',
    ),
  },
  homophones: {
    2: lesson(
      'Et ou est ?',
      'Et relie des mots : on peut le remplacer par « et puis ». Est est le verbe être : on peut le remplacer par « était ».',
      '« Il est calme et souriant » → « Il était calme et puis souriant ».',
      'Essaie les remplacements dans la phrase avant de choisir.',
    ),
    3: lesson(
      'Son/sont, on/ont',
      'Son accompagne un nom et peut devenir mon. Sont peut devenir étaient. On peut devenir il. Ont peut devenir avaient.',
      '« On voit son chien. » « Ils sont prêts et ont un sac. »',
      'Lis la phrase et essaie mon, étaient, il ou avaient.',
    ),
    4: lesson(
      'Ces/ses, ou/où',
      'Ces montre ; ses indique à qui cela appartient. Ou propose un choix ; où indique un lieu ou un moment.',
      'Ces chaussures-ci ; ses chaussures à lui. Thé ou lait ? Où vas-tu ?',
      'Ou sans accent peut être remplacé par « ou bien ».',
    ),
    5: lesson(
      'Choisir le bon homophone',
      'Son → mon ; sont → étaient ; on → il ; ont → avaient. Ces montre, ses indique la possession. Ou propose un choix, où situe.',
      '« Ils ont leurs sacs. » peut devenir « Ils avaient leurs sacs. »',
      'Lis toute la phrase et essaie un remplacement qui garde le sens.',
    ),
  },
  'homophones-plus': {
    2: lesson(
      'C’est ou s’est ?',
      'C’est peut souvent devenir « cela est ». S’est accompagne un verbe pronominal au passé composé.',
      '« C’est joli. » → « Cela est joli. » « Il s’est levé. » → « Je me suis levé. »',
      'Cherche si le mot présente quelque chose ou fait partie du verbe.',
    ),
    3: lesson(
      'La, là ou l’a ?',
      'La accompagne un nom ou remplace un nom féminin. Là indique un lieu. L’a contient le verbe avoir et peut devenir l’avait.',
      'La clé est là. Il l’a trouvée → il l’avait trouvée.',
      'Essaie le remplacement par l’avait, puis vérifie si la phrase parle d’un lieu.',
    ),
    4: lesson(
      'Leur/leurs, quel/qu’elle',
      'Devant un nom : leur au singulier, leurs au pluriel. Devant un verbe, leur ne prend pas s. Quel s’accorde avec le nom ; qu’elle = que + elle.',
      'Leurs livres ; je leur parle. Quelle chance ! Je crois qu’elle vient.',
      'Regarde le mot qui suit et cherche de qui ou de quoi on parle.',
    ),
    5: lesson(
      'Terminaison -er ou -é ?',
      'Un infinitif en -er peut être remplacé par vendre. Un participe passé en -é peut être remplacé par vendu.',
      'Il va marcher → il va vendre. Il a marché → il a vendu.',
      'Fais le remplacement dans la phrase entière, puis choisis la terminaison.',
    ),
  },
  functions: {
    3: lesson(
      'L’attribut du sujet',
      'L’attribut donne une caractéristique du sujet après un verbe comme être, sembler, devenir ou rester. Le COD complète un verbe d’action.',
      '« Le ciel devient sombre. » : sombre décrit le ciel, c’est son attribut.',
      'Demande-toi si le groupe décrit le sujet ou complète l’action.',
    ),
    4: lesson(
      'Les compléments circonstanciels',
      'Ils précisent les circonstances : où ? pour le lieu, quand ? pour le temps, comment ? pour la manière.',
      '« Demain, il lira au jardin en silence. » : temps, lieu, manière.',
      'Pose la bonne question. Ces groupes peuvent souvent être déplacés ou supprimés.',
    ),
    5: lesson(
      'Retrouver la fonction',
      'Sujet : qui est-ce qui ? COD : verbe + qui/quoi ? COI : verbe + à/de qui/quoi ? Attribut : décrit le sujet. CC : où/quand/comment ?',
      '« Demain, Lina donnera un gâteau à Sam. » : CC, sujet, COD, COI.',
      'Pars du verbe et observe les liens entre les groupes.',
    ),
  },
  'sentence-kinds': {
    2: lesson(
      'Affirmative ou négative ?',
      'La négation se construit avec ne ou n’, et un autre mot comme pas, plus, jamais, rien ou personne.',
      '« Il vient. » est affirmative. « Il ne vient plus. » est négative.',
      'Cherche les mots de négation dans toute la phrase.',
    ),
    3: lesson(
      'Écrire la négation',
      'À l’écrit, garde les deux parties de la négation. Devant une voyelle, ne devient n’.',
      'Il écoute → il n’écoute pas. Elle sort toujours → elle ne sort jamais.',
      'Choisis pas, plus, jamais, rien ou personne selon le sens.',
    ),
    4: lesson(
      'Simple ou complexe ?',
      'Dans ces exercices, une phrase simple a un seul verbe conjugué ; une phrase complexe en a plusieurs.',
      '« Je lis un livre. » : simple. « Je lis et tu dessines. » : complexe.',
      'Compte les verbes conjugués. Un infinitif ne compte pas comme un verbe conjugué.',
    ),
    5: lesson(
      'Compter les propositions',
      'Dans ces phrases, chaque proposition se construit autour d’un verbe conjugué.',
      '« Il entre, pose son sac et sourit. » : 3 verbes conjugués, donc 3 propositions.',
      'Un temps composé compte pour un seul verbe : « a chanté » ne fait pas deux propositions.',
    ),
  },
  'mental-math-plus': {
    1: lesson(
      'Diviser par 10 ou 100',
      'Diviser par 10 rend chaque chiffre dix fois plus petit ; diviser par 100 le rend cent fois plus petit.',
      '47 ÷ 10 = 4,7. 325 ÷ 100 = 3,25.',
      'Vérifie le rang des chiffres : unités, dixièmes, centièmes. Le résultat doit être plus petit.',
    ),
    3: lesson(
      'Multiplier par 9 ou 11',
      'Pour ×9, fais ×10 puis enlève une fois le nombre. Pour ×11, fais ×10 puis ajoute une fois le nombre.',
      '24 × 9 = 240 − 24 = 216. 24 × 11 = 240 + 24 = 264.',
      'Utilise une addition ou une soustraction facile plutôt qu’un raccourci de chiffres.',
    ),
    4: lesson(
      'Reconnaître un multiple',
      'Un multiple est le résultat d’une multiplication par un nombre entier.',
      'Les multiples de 6 commencent par 0, 6, 12, 18, 24…',
      'Cherche si le nombre apparaît dans la table demandée.',
    ),
    5: lesson(
      'Les critères de divisibilité',
      'Un nombre est divisible par 3 ou 9 si la somme de ses chiffres l’est. Pour 4, regarde ses deux derniers chiffres.',
      '342 : 3 + 4 + 2 = 9, donc divisible par 3 et 9. 216 est divisible par 4 car 16 l’est.',
      'Divisible signifie que la division donne un reste de zéro.',
    ),
  },
};

export function getGameHelp(gameId: string, level: Difficulty): GameHelp | undefined {
  const help = LEVEL_HELP[gameId]?.[level] ?? HELP[gameId];
  const course = COURSES[gameId];
  return help && course ? { ...help, course } : help;
}

const SENTENCE_END = /(?<=[.!?])\s+/;

/** Removes the examples (and sentences of the tip) that would show the answer of the current question. */
export function hideSpoilers(help: GameHelp, spoils: (text: string) => boolean): GameHelp {
  const clean = (text: string) =>
    text
      .split(SENTENCE_END)
      .filter((sentence) => !spoils(sentence))
      .join(' ');
  const hidden: GameHelp = { title: help.title, rule: help.rule, example: clean(help.example), tip: clean(help.tip) };
  return help.course
    ? {
        ...hidden,
        course: help.course.map((part) =>
          section(
            part.heading,
            part.rules,
            part.examples.filter((example) => !spoils(example)),
          ),
        ),
      }
    : hidden;
}
