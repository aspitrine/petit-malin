# Petit Malin

Application éducative React Native (Expo) de la petite section de maternelle au CM2 (voir [ROADMAP.md](ROADMAP.md)), inspirée de la pédagogie Montessori :
logique (dont l'algorithmique), maths, sons, lecture et écriture.

## Jeux

Les jeux sont affichés par âge d’entrée croissant (`minAge`), selon leur premier niveau ; les niveaux avancés visent des enfants plus âgés.
Les jeux d’entraînement ont 5 niveaux de difficulté. Un niveau s’ouvre avec 2 étoiles au niveau précédent.
Le parking propose un parcours de 75 grilles fixes, de difficulté croissante : une seule grille par niveau,
sans limite de temps ni d’essais. Réussir une grille débloque la suivante, et les niveaux terminés restent rejouables.
La progression est sauvegardée par grille ; les anciens scores des sessions aléatoires ne valident pas ces nouveaux niveaux.

Le bouton de profil en haut à droite regroupe les profils enfants et l’espace parents. Chaque enfant garde sa
classe présélectionnée et sa progression (étoiles, niveaux ouverts, parcours du parking). Le profil « Enfant 1 »
récupère la progression existante ; les nouveaux profils commencent sans progression.

« Quand je touche… » est un atelier de programmation : l’enfant compose ses règles « Quand… alors… »,
les essaie sur les animaux et valide plusieurs missions, y compris celles sans réaction. Les cinq difficultés
introduisent les réactions indépendantes, les interactions entre animaux et les chaînes d’événements.
Les essais sont illimités et les boucles sans fin sont signalées.

| Catégorie     | Jeu                         | Niveau 1 → 5                                                                                                                                                 |
| ------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Vocabulaire   | L'imagier parlant           | 2 → 6 images, mots du quotidien puis mots plus rares                                                                                                         |
| Nombres       | D'un coup d'œil             | 1–3 objets affichés 2,5 s → jusqu'à 6 objets affichés 1 s                                                                                                    |
| Nombres       | Le panier du marché         | 1–2 fruits dessinés → nombre écrit → deux fruits à la fois                                                                                                   |
| Nombres       | Autant que                  | collections jusqu'à 3, écarts nets → jusqu'à 8, quantités voisines                                                                                           |
| Logique       | Les colliers de perles      | AB → AAB / ABB → ABC → AABB → couleur et forme                                                                                                               |
| Logique       | Le grand tri                | 2 couleurs → 2 formes → 2 familles → 3 boîtes                                                                                                                |
| Logique       | Du plus petit au plus grand | 3 tailles guidées par les ombres → 5 tailles proches                                                                                                         |
| Logique       | Le memory                   | 2 → 6 paires                                                                                                                                                 |
| Logique       | Les ombres                  | familles différentes → objets qui se ressemblent                                                                                                             |
| Géométrie     | Le puzzle d'encastrement    | 2 → 6 formes                                                                                                                                                 |
| Géométrie     | Où est le chat ?            | sur / sous → à côté → dans, devant, derrière → tout mélangé                                                                                                  |
| Sons          | Les rimes                   | 2 → 4 images                                                                                                                                                 |
| Lecture       | Les lettres capitales       | même lettre (voyelles) → lettre entendue → lettres qui se ressemblent                                                                                        |
| Vocabulaire   | Le contraire                | grand / petit → jour / nuit, beaucoup / un seul → chaud / froid → sur / sous → devant / derrière                                                             |
| Le monde      | Les animaux et leurs petits | cris des animaux de la ferme → noms des petits                                                                                                               |
| Le monde      | Ma journée                  | quel moment vient ensuite ? 1 → 3 moments montrés                                                                                                            |
| Le monde      | Habille l'ours              | soleil, pluie ou neige : 2 → 3 vêtements                                                                                                                     |
| Logique       | Les suites                  | motif AB → AABCC / ABCBA / ABCDE                                                                                                                             |
| Logique       | L'intrus                    | 2 → 6 objets de la même famille                                                                                                                              |
| Logique       | Le parking (Rush Hour)      | 75 grilles publiées en 6×6 : 3–5 → 6–8 → 9–12 → 13–17 → 18–24 coups                                                                                          |
| Programmation | Le robot                    | grille 3×3 sans obstacle → 6×6 avec 7 obstacles                                                                                                              |
| Programmation | La danse des robots         | 2 gestes → motif de 2, 3 puis 4 gestes répété 2 ou 3 fois                                                                                                    |
| Programmation | L’usine à colis             | forme ou couleur → critères mélangés → négation → deux machines → conditions ET                                                                              |
| Logique       | Les ponts des castors       | 4 îlots, deux planches → une planche à récupérer → deux longueurs, jusqu’à 8 îlots                                                                           |
| Programmation | Le garage des robots        | une flèche à corriger, grille 3×3 → 6×6 avec obstacles                                                                                                       |
| Logique       | Le petit train du tri       | 3 → 5 wagons à réordonner par glisser-déposer, puis bouton Valider                                                                                           |
| Logique       | Le trésor des maisons       | 5 → 15 maisons, indices plus grand / plus petit, budget d’essais                                                                                             |
| Programmation | Le robot qui lit            | 2 flèches sur 4×3 → 6 flèches → blocs « 3 fois → » ; dire où arrive le robot (A, B ou C)                                                                     |
| Programmation | Quand je touche…            | 2 puis 3 scripts « quand on touche » → qui a-t-on touché ? → événements en chaîne, avec leurre                                                               |
| Programmation | Le dessin en pixels         | une ligne de 5 → images 3×3, 4×4 → retrouver le code d’une image → 5×5                                                                                       |
| Programmation | Le robot jardinier          | « jusqu’au bout » : 1 → 4 glissades arrêtées par les rochers, puis une flèche finale                                                                         |
| Programmation | Les sous-programmes         | P1 de 2 flèches appelé 2 fois → motif de 4 appelé 3 fois, avec une flèche avant                                                                              |
| Programmation | Le robot des couleurs       | si rouge… sinon… : où arrive le robot → quel programme mène à l’étoile → deux couleurs                                                                       |
| Programmation | Les cartes à points         | 3 → 5 cartes binaires à compter → retourner les bonnes cartes → lire 10110                                                                                   |
| Programmation | Les messages secrets        | décoder avec la clé 1 → clés 2–5 → coder un mot → trouver la clé                                                                                             |
| Programmation | Le réseau de tri            | 3 fils, 2 comparateurs → 5 fils, 6 comparateurs ; ordre de sortie                                                                                            |
| Programmation | La tortue dessine           | parcours variés (L, U, carré, rectangle, escalier) → rectangle → escalier → boucles imbriquées → retrouver le programme                                      |
| Programmation | La boîte à billes           | affectation → + et − → boucle → deux variables → si… sinon dans une boucle                                                                                   |
| Programmation | Le tour de magie            | ligne impaire 3×3 → colonne impaire → carte retournée 4×4 → 6×6                                                                                              |
| Programmation | La ville boueuse            | chemin le plus court (4 et 5 maisons) → relier toutes les maisons au moindre coût, 4 → 6 maisons                                                             |
| Programmation | La grue à caisses           | prends, →, pose → deux caisses → boucle → boucle + déplacements → retrouver le programme                                                                     |
| Géométrie     | Les formes                  | 3 formes, 2 choix → 6 formes, 6 choix                                                                                                                        |
| Géométrie     | Le miroir                   | axe vertical sur 4×4 → 6×5 → 8×6 → axe horizontal → figure loin de l'axe, les deux axes                                                                      |
| Géométrie     | Les angles                  | droit ou pas → aigu, droit, obtus → le plus grand (bras courts piège) → trouver l'angle droit → angles proches de 90°                                        |
| Géométrie     | Les solides                 | nommer → compter les faces → arêtes, sommets → reconnaître par ses faces → patrons du cube                                                                   |
| Géométrie     | Bataille navale             | case coloriée 4×4 → 6×6 → trouver la grille → cases d'un bateau → touché ou à l'eau                                                                          |
| Maths         | Compter                     | 1–5 → 12–20 objets                                                                                                                                           |
| Maths         | Additions et soustractions  | additions ≤ 5 avec objets → ± jusqu'à 100 en chiffres                                                                                                        |
| Maths         | Multiplier et partager      | paniers d'objets (×) → partage (÷) → tables de 2 à 10                                                                                                        |
| Maths         | Les centaines               | dizaines et unités en matériel → centaines → chiffre de… → décomposition → milliers                                                                          |
| Maths         | Plus grand, plus petit      | 3 nombres < 100 → chiffres échangés (34/43) → < 1 000 → zéros (305/350) → < 10 000                                                                           |
| Mesures       | Quelle heure est-il ?       | heures pile → et demie → quarts → 5 min → dans 15, 30, 45 min ou 1 h                                                                                         |
| Maths         | Calcul éclair               | compléments à 10 → doubles / moitiés → compléments à 100 → ×10, ×100, ÷10                                                                                    |
| Maths         | Les grands nombres          | lire en lettres jusqu'à 99 999 → classes → millions → milliers en tout → milliards, arrondir au million                                                      |
| Maths         | Les nombres décimaux        | 37/10 → 3,7 → chiffre des centièmes → le plus grand (3,5 > 3,45) → ranger → additions, complément à 1                                                        |
| Maths         | Les fractions               | la plus grande (même dénominateur) → plus petite, égale ou plus grande que 1 → droite graduée 0–2 → fractions décimales ↔ virgule → sommes, fractions égales |
| Maths         | La division                 | tables à l'envers → reste → dividende à 3 chiffres → ordre de grandeur → problèmes (boîtes pleines, voitures, reste)                                         |
| Maths         | Calcul éclair+              | ÷10, ÷100 → ×5, ×25 → ×11, ×9 → multiples → divisible par 3, 4, 9                                                                                            |
| Maths         | La proportionnalité         | recette ×2…×5 → prix d'un → 4 → 6 personnes → tableau → 50 %, 25 %, 10 %                                                                                     |
| Sons          | Compter les syllabes        | mots de 1–2 syllabes → jusqu'à 4 (jamais de mot à e muet final)                                                                                              |
| Sons          | Le premier son              | 2 → 6 images                                                                                                                                                 |
| Lecture       | Lire les syllabes           | m + a → b/d, é → al, par → chou, mon → tra, pli, première syllabe d'un mot                                                                                   |
| Lecture       | Lire un mot                 | mots courts, 2 choix → mots longs, mêmes premiers sons                                                                                                       |
| Lecture       | Lis et trouve               | devinette → image → devinette plus fine → texte : qui ? → où, quand ? → pourquoi ?                                                                           |
| Lecture       | Comprendre un texte         | informations écrites → sens d'un mot → sentiments → lieu, époque, cause → implicite (qui parle, la suite, la morale)                                         |
| Écriture      | Écrire un mot               | mots de 3–4 lettres → 9+ lettres avec lettres pièges                                                                                                         |
| Écriture      | La dictée                   | idem, mais le mot est seulement entendu                                                                                                                      |
| Écriture      | a ou à ?                    | a/à → et/est → son/sont, on/ont → ces/ses, ou/où → mélange CE2                                                                                               |
| Grammaire     | Nom, verbe ou adjectif ?    | nom / verbe → + adjectif → + déterminant → + pronom → autres temps                                                                                           |
| Grammaire     | Le bon accord               | singulier/pluriel → pluriels en -x → genre → groupe nominal → sujet-verbe                                                                                    |
| Grammaire     | La phrase en désordre       | 5 mots → + adjectif → point à placer, pluriels → pronoms → autres temps + verbe piège                                                                        |
| Conjugaison   | La machine à conjuguer      | être, avoir → -er, aller, faire → futur → imparfait → passé composé                                                                                          |
| Conjugaison   | La machine à conjuguer+     | 2e et 3e groupes au présent → passé simple (il, ils) → plus-que-parfait, futur antérieur → conditionnel (piège : futur) → impératif                          |
| Vocabulaire   | Le sens des mots            | contraires → verbes contraires → synonymes → familles → préfixes                                                                                             |
| Vocabulaire   | Le dictionnaire             | 4 lettres → 3 puis 4 mots → 2e lettre → même première lettre                                                                                                 |
| Vocabulaire   | Préfixes et suffixes        | contraires (im-, il-, ir-, dé-, mal-) → re-, pré-, sur- → métiers (-iste, -ier, -eur) → -able, -ment → deviner le sens                                       |
| Vocabulaire   | Sens propre, sens figuré    | expressions → expressions → propre ou figuré → familier, courant, soutenu → intrus d'un champ lexical                                                        |
| Grammaire     | Les classes de mots         | adverbe / adjectif → préposition → conjonction de coordination → mélange → même mot, classes différentes (bas, fort, devant)                                 |
| Grammaire     | Les fonctions               | sujet / COD → COI → attribut du sujet → CC de lieu, temps, manière → tout mélangé, sujets inversés                                                           |
| Grammaire     | Les phrases                 | types → affirmative / négative → écrire la négation → simple ou complexe → nombre de propositions                                                            |
| Maths         | La droite graduée           | 0–10 → 0–20 → dizaines jusqu'à 100 → fenêtre 40–50 → 0–1 000                                                                                                 |
| Maths         | Les parts de gâteau         | ½, ⅓, ¼ sur un disque → toute fraction → dessin à choisir → fraction d'une quantité → comparer                                                               |
| Maths         | Petits problèmes            | gagner → perdre → comparer → groupes (×, ÷) → deux étapes                                                                                                    |
| Mesures       | La tirelire                 | pièces de 1 €, 2 €, billet de 5 € → billets → centimes → euros et centimes → rendre la monnaie                                                               |
| Mesures       | Le calendrier               | jour d'avant / d'après → hier, demain → mois → saisons → durées                                                                                              |
| Mesures       | Convertir                   | m, km, cm → kg, L, cL, mL, t → 2 m 35 cm → tout le tableau (dam, hm, dm) → décimaux (250 cm = 2,5 m)                                                         |
| Mesures       | Les durées                  | h, min, s → 150 min = 2 h 30 → heure de fin → durée d'un trajet → heure de départ                                                                            |
| Mesures       | Périmètre et aire           | aire en carreaux → périmètre en côtés → aire du rectangle → périmètre → côté manquant                                                                        |
| Écriture      | La dictée de phrases        | phrase entendue, mots à remettre → verbe piège → adjectif piège                                                                                              |
| Écriture      | Les homophones+             | ce/se → c'est/s'est → la/là/l'a → leur/leurs, quel/qu'elle → -er/-é/-ez                                                                                      |
| Écriture      | Le participe passé          | être au singulier → être au pluriel → avoir sans accord → COD avant (que) → COD pronom (les, l')                                                             |
| Écriture      | Les pluriels rusés          | chevaux / bals → bateaux / pneus → bijoux / trous → travaux / détails → noms composés (chaque niveau mêle règle et exceptions)                               |
| Le monde      | La frise du temps           | 3 étapes (matin, midi, soir) → 4 → 5 → objets d'autrefois (4) → histoire (5)                                                                                 |
| Le monde      | Les états de l'eau          | solide, liquide, gazeux → chauffer, refroidir → fusion, évaporation… → températures → cycle de l'eau                                                         |
| Le monde      | Qui mange quoi ?            | herbivore / carnivore → omnivore → ce que mange l'animal → maillon manquant → chaîne juste                                                                   |
| Le monde      | La grande frise             | les 5 périodes → dates clés → qu'est-ce qui vient avant → périodes plus fines → siècles                                                                      |
| Le monde      | Le système solaire          | Soleil, Terre, Lune → ordre des planètes → jour et nuit → année, saisons, Lune → records des planètes                                                        |
| Le monde      | English words               | animaux → nourriture → transports, météo → objets → mot anglais → image                                                                                      |

Principes pédagogiques :

- **Consigne lue à voix haute** (`expo-speech`, fr-FR) + bouton haut-parleur pour la répéter.
- **Droit à l'erreur** : 2 essais par question ; réussite, nouvel essai, correction et fin de partie se présentent dans une modale, sans déplacer le plateau.
- **Toujours au moins 1 étoile** en terminant une partie ; la meilleure note est gardée par niveau.
- **Jamais deux fois le même mot** : dans une partie (sujet mémorisé par la session) ni d'un niveau à l'autre
  (chaque mot appartient à un seul niveau, `partitionByLevel`).
- **Lecture des syllabes** : méthode combinatoire explicite (consonnes « qui chantent » l, m, r, s, f, v, n d'abord,
  puis occlusives, syllabes inversées et fermées, sons complexes, groupes consonantiques), code couleur
  Montessori (voyelles rouges, consonnes bleues), distracteurs pédagogiques (« pa »/« ap », « ba »/« da »).
- **Mouvement** : le robot marche case par case, les personnages respirent, la bonne réponse saute
  (désactivé si « réduire les animations » est actif).
- **Espace parents** : niveau, parties jouées et étoiles par jeu.
- **Aide** : le bouton « ? » ouvre une fiche courte (règle, exemple, astuce), adaptée au jeu et au niveau.
  « Voir un exercice corrigé » lance un véritable exercice différent de la manche en cours, avec sa correction
  animée et rejouable. Les exemples utilisent les générateurs et plateaux existants sans toucher à la session.
  La partie reste en place pendant la lecture. Les fiches sont dans `catalog/domain/gameHelp.ts` ;
  un test vérifie que chaque jeu du catalogue en possède une à tous les niveaux.

## Démarrage

```bash
npm install
npm start          # Expo (i = iOS, a = Android, w = web)
npm test           # Vitest
npm run test:coverage
npm run check      # typecheck + oxlint + oxfmt --check + tests : à lancer après chaque changement
```

Lint : **oxlint** (type-aware), formatage : **oxfmt**. TypeScript strict, sans `any`, sans `as`, sans `!` :
les règles complètes sont dans [AGENTS.md](AGENTS.md).

## Version web (PWA hors ligne)

En ligne sur https://petit-malin.quentinlogie.fr (Coolify, déploiement automatique à chaque push sur `main`
via le `Dockerfile` : `npm run build:web` puis nginx).

- `npm run build:web` : export Expo web dans `dist/`, puis Workbox (`workbox-config.cjs`) génère `dist/sw.js`
  qui précharge tout le build (JS, images, polices).
- `public/index.html` : manifest, balises Apple (« Sur l'écran d'accueil » sur iPad) et enregistrement du
  service worker (désactivé sur `localhost`).
- Après une première ouverture en ligne, l'app fonctionne entièrement hors ligne. Une nouvelle version se
  télécharge en arrière-plan et s'applique quand l'app passe en arrière-plan ou au lancement suivant.

## Design

- Aucun emoji : formes vectorielles (react-native-svg), icônes Phosphor duotone, polices Fredoka (titres) et Andika (lecture).
- Codes Montessori : formes géométriques bleues, voyelles rouges et consonnes bleues, plateau de lettres en bois.
- Illustrations : dessins vectoriels animés en code (react-native-svg), trait encre, aplats et ombres plates.
  Le parking et les jeux de logique gardent leurs sprites Blender. Voir [Illustrations](#illustrations).

## Architecture

Organisation **par feature** ; dans chaque feature, couches de Clean Architecture
(`domain` → `application` → `infrastructure` / `ui`), dépendances orientées vers le domaine :

```
src/
├── app/            # Routes Expo Router, uniquement du câblage
├── core/           # Composition root : AppDependencies, DependenciesProvider, dépendances natives
├── features/
│   ├── catalog/    # Catégories, définitions des jeux, GameCatalog, écrans Accueil et Catégorie
│   ├── exercises/  # Types d'exercices (choice | path | spelling), grille, évaluation, renderers
│   ├── games/      # Un dossier par jeu (générateur + tests), DEFAULT_GAMES
│   ├── progress/   # Étoiles par niveau, déblocage des niveaux, ProgressService, repositories, espace parents
│   ├── session/    # Machine à états d'une partie, useGameSession, écran de jeu
│   ├── speech/     # Port SpeechService + adaptateur expo-speech
│   └── words/      # Banque de mots (syllabes, premier son, image)
├── shared/         # Sans connaissance des features
│   ├── lib/        # collections (at, literals), PRNG seedable
│   ├── test/       # Helpers d'assertion
│   ├── ui/         # Thème et composants du design system
│   └── visual/     # Vocabulaire visuel (image, forme, texte, symbole, groupes) et ses renderers
└── test/           # Harnais de test de l'app (dépendances de test, rendu avec provider)
```

### SOLID

- **S** : chaque générateur ne fait qu'un jeu ; la session ne fait qu'enchaîner les manches ; la persistance est isolée dans un repository.
- **O** : ajouter un jeu = écrire un `ExerciseGenerator` et l'ajouter à `DEFAULT_GAMES`. Ajouter un type d'exercice = un cas dans `evaluate.ts` et dans `ExerciseView.tsx` (`switch` exhaustifs : TypeScript signale tout oubli).
- **L** : tous les générateurs sont interchangeables derrière `ExerciseGenerator`. La dictée **décore** le générateur d'écriture.
- **I** : ports minimaux (`KeyValueStorage`, `SpeechEngine`), pas de dépendance à toute l'API d'AsyncStorage ou d'expo-speech.
- **D** : l'UI reçoit ses services via `DependenciesProvider` ; seul `core/nativeDependencies.ts` connaît les implémentations concrètes.

### Tests

Vitest + Testing Library. Vitest ne sait pas lire le paquet `react-native` (syntaxe Flow), donc les composants sont rendus
via un alias `react-native` → `react-native-web` dans jsdom (voir `vitest.config.mts`).

- Domaine : tests de propriétés sur chaque jeu × niveau × 40 graines (exercice bien formé **et** soluble).
- Application : toutes les transitions de la machine à états, sauvegardes concurrentes, échecs de stockage.
- UI : composants, hooks (démontage, erreurs), parcours complet d'une partie.
- Seuils de couverture imposés : 95 % lignes/fonctions, 90 % branches. Les routes `src/app` (câblage seul) en sont exclues.

## Ajouter un jeu

1. Créer `src/features/games/monJeu/monJeuGame.ts` qui exporte un `ExerciseGenerator`.
2. L'ajouter à `DEFAULT_GAMES` dans `src/features/games/index.ts`.
3. Écrire `monJeuGame.test.ts`. Le test générique `allGames.test.ts` vérifie automatiquement qu'il produit des exercices solubles.
4. `npm run check`.

## Illustrations

Les images de `PICTURES` sont dessinées en code dans `src/shared/visual/vector/` (toile 100×100) :
chaque image est une liste de calques, chaque calque peut avoir un mouvement en boucle
(`swing`, `blink`, `spin`, `pulse`, `hop`, `flap`) qui s'arrête si « réduire les animations » est actif.
`kit.tsx` fournit les briques communes (`Shape`, `Shaded`, `Line`, `eyes`, `ground`…) ; la même fonction
de dessin produit l'ombre chinoise des jeux de silhouettes. Ajouter une image : l'ajouter à `PICTURES`,
la dessiner dans la famille voisine, l'enregistrer dans `vector/index.ts` (le test échoue sinon).
La page `/gallery` compare dessin, ombre et ancien rendu Blender.

Les sprites Blender restent utilisés en secours et pour le parking et les jeux de logique.
Pipeline reproductible dans `tools/illustrations` (Blender ≥ 5, `brew install --cask blender`) :

- `toybox.py` : palette, matériau, éclairage, caméra orthographique 3/4 auto-cadrée, primitives (`Blob`, `tube`, `extrude`…).
- `models/` : un constructeur par image (`animals`, `food`, `vehicles`, `nature`, `objects`).
- `contact_sheet.py` : planche de toutes les images pour la relecture.

```bash
npm run illustrations:render                  # toutes les images → assets/illustrations/*.png (512 px)
npm run illustrations:render -- --only cat,dog
npm run illustrations:manifest                # régénère src/shared/visual/illustrations/manifest.ts
```

Ajouter une image : l'ajouter à `PICTURES` (`src/shared/visual/visual.ts`), écrire son constructeur `@model('id')`,
rendre, régénérer le manifeste. Le test `manifest.test.ts` échoue tant qu'une image n'a pas de sprite.

Le parking utilise les modèles de `models/parking_vehicles.py` : voitures à deux cases et camions à trois cases,
chacun en sept couleurs. Les rendus transparents sont vus de dessus, cadrés en 2:1 et 3:1 ; l'interface
les tourne selon l'axe du véhicule. Les roues, vitres, rétroviseurs, phares et caisses des camions sont modélisés en 3D.

Les six jeux de logique utilisent les modèles de `models/logic.py` : castor, souche, planche, colis,
robot réparateur, wagon, coffre fermé/ouvert et six poses du danseur. Les gestes de danse ont aussi des
symboles distincts et des étapes numérotées ; le premier niveau introduit seulement les séquences.
Le bouton du modèle se trouve sur la piste de danse ; seule la correction dévoile le motif attendu.
L’usine montre toute la file de colis et un rail qui se sépare vers deux caisses. Chaque colis avance jusqu’à l’aiguillage puis prend la branche dictée par la règle. Les caisses gardent quelques exemples modèles et les colis livrés, sans réglage de direction séparé.
Les zones en pointillés entre les îlots posent ou retirent une planche ; les îlots reliés permettent de traverser.
Les lectures de programmes proposent pause, reprise et pas à pas, dans une zone de hauteur fixe. Les transitions de sprites respectent
le réglage « réduire les animations » ; les timers du déroulement restent indépendants du rendu.

Les règles et solveurs sont dans `exercises/domain/logic`, les interfaces dans `exercises/ui/logic`.
Les tests couvrent les solutions, les réponses incorrectes, le rejeu des corrections, l’annulation des timers
et cinq manches distinctes par jeu et par niveau.
