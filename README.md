# Petit Malin

Application éducative React Native (Expo) de la grande section au CM2 (voir [ROADMAP.md](ROADMAP.md)), inspirée de la pédagogie Montessori :
logique (dont l'algorithmique), maths, sons, lecture et écriture.

## Jeux

Chaque jeu a 5 niveaux. Un niveau s'ouvre avec 2 étoiles au niveau précédent.

| Catégorie   | Jeu                        | Niveau 1 → 5                                                                                                         |
| ----------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Logique     | Les suites                 | motif AB → AABCC / ABCBA / ABCDE                                                                                     |
| Logique     | L'intrus                   | 2 → 6 objets de la même famille                                                                                      |
| Logique     | Le parking (Rush Hour)     | 75 grilles publiées en 6×6 : 3–5 → 6–8 → 9–12 → 13–17 → 18–24 coups                                                  |
| Logique     | Le robot                   | grille 3×3 sans obstacle → 6×6 avec 7 obstacles                                                                      |
| Géométrie   | Les formes                 | 3 formes, 2 choix → 6 formes, 6 choix                                                                                |
| Géométrie   | Le miroir                  | axe vertical sur 4×4 → 6×5 → 8×6 → axe horizontal → figure loin de l'axe, les deux axes                              |
| Maths       | Compter                    | 1–5 → 12–20 objets                                                                                                   |
| Maths       | Additions et soustractions | additions ≤ 5 avec objets → ± jusqu'à 100 en chiffres                                                                |
| Maths       | Multiplier et partager     | paniers d'objets (×) → partage (÷) → tables de 2 à 10                                                                |
| Maths       | Les centaines              | dizaines et unités en matériel → centaines → chiffre de… → décomposition → milliers                                  |
| Maths       | Plus grand, plus petit     | 3 nombres < 100 → chiffres échangés (34/43) → < 1 000 → zéros (305/350) → < 10 000                                   |
| Mesures     | Quelle heure est-il ?      | heures pile → et demie → quarts → 5 min → dans 15, 30, 45 min ou 1 h                                                 |
| Maths       | Calcul éclair              | compléments à 10 → doubles / moitiés → compléments à 100 → ×10, ×100, ÷10                                            |
| Maths       | Les grands nombres         | lire en lettres jusqu'à 99 999 → classes → millions → milliers en tout → milliards, arrondir au million              |
| Maths       | Les nombres décimaux       | 37/10 → 3,7 → chiffre des centièmes → le plus grand (3,5 > 3,45) → ranger → additions, complément à 1                |
| Maths       | La division                | tables à l'envers → reste → dividende à 3 chiffres → ordre de grandeur → problèmes (boîtes pleines, voitures, reste) |
| Maths       | Calcul éclair+             | ÷10, ÷100 → ×5, ×25 → ×11, ×9 → multiples → divisible par 3, 4, 9                                                    |
| Maths       | La proportionnalité        | recette ×2…×5 → prix d'un → 4 → 6 personnes → tableau → 50 %, 25 %, 10 %                                             |
| Sons        | Compter les syllabes       | mots de 1–2 syllabes → jusqu'à 4 (jamais de mot à e muet final)                                                      |
| Sons        | Le premier son             | 2 → 6 images                                                                                                         |
| Lecture     | Lire les syllabes          | m + a → b/d, é → al, par → chou, mon → tra, pli, première syllabe d'un mot                                           |
| Lecture     | Lire un mot                | mots courts, 2 choix → mots longs, mêmes premiers sons                                                               |
| Écriture    | Écrire un mot              | mots de 3–4 lettres → 9+ lettres avec lettres pièges                                                                 |
| Écriture    | La dictée                  | idem, mais le mot est seulement entendu                                                                              |
| Écriture    | a ou à ?                   | a/à → et/est → son/sont, on/ont → ces/ses, ou/où → mélange CE2                                                       |
| Grammaire   | Nom, verbe ou adjectif ?   | nom / verbe → + adjectif → + déterminant → + pronom → autres temps                                                   |
| Grammaire   | Le bon accord              | singulier/pluriel → pluriels en -x → genre → groupe nominal → sujet-verbe                                            |
| Grammaire   | La phrase en désordre      | 5 mots → + adjectif → point à placer, pluriels → pronoms → autres temps + verbe piège                                |
| Conjugaison | La machine à conjuguer     | être, avoir → -er, aller, faire → futur → imparfait → passé composé                                                  |
| Vocabulaire | Le sens des mots           | contraires → verbes contraires → synonymes → familles → préfixes                                                     |
| Vocabulaire | Le dictionnaire            | 4 lettres → 3 puis 4 mots → 2e lettre → même première lettre                                                         |
| Maths       | La droite graduée          | 0–10 → 0–20 → dizaines jusqu'à 100 → fenêtre 40–50 → 0–1 000                                                         |
| Maths       | Les parts de gâteau        | ½, ⅓, ¼ sur un disque → toute fraction → dessin à choisir → fraction d'une quantité → comparer                       |
| Maths       | Petits problèmes           | gagner → perdre → comparer → groupes (×, ÷) → deux étapes                                                            |
| Mesures     | La tirelire                | pièces de 1 €, 2 €, billet de 5 € → billets → centimes → euros et centimes → rendre la monnaie                       |
| Mesures     | Le calendrier              | jour d'avant / d'après → hier, demain → mois → saisons → durées                                                      |
| Mesures     | Convertir                  | m, km, cm → kg, L, cL, mL, t → 2 m 35 cm → tout le tableau (dam, hm, dm) → décimaux (250 cm = 2,5 m)                 |
| Mesures     | Les durées                 | h, min, s → 150 min = 2 h 30 → heure de fin → durée d'un trajet → heure de départ                                    |
| Mesures     | Périmètre et aire          | aire en carreaux → périmètre en côtés → aire du rectangle → périmètre → côté manquant                                |
| Écriture    | La dictée de phrases       | phrase entendue, mots à remettre → verbe piège → adjectif piège                                                      |

Principes pédagogiques :

- **Consigne lue à voix haute** (`expo-speech`, fr-FR) + bouton haut-parleur pour la répéter.
- **Droit à l'erreur** : 2 essais par question, puis la solution est montrée.
- **Toujours au moins 1 étoile** en terminant une partie ; la meilleure note est gardée par niveau.
- **Jamais deux fois le même mot** : dans une partie (sujet mémorisé par la session) ni d'un niveau à l'autre
  (chaque mot appartient à un seul niveau, `partitionByLevel`).
- **Lecture des syllabes** : méthode combinatoire explicite (consonnes « qui chantent » l, m, r, s, f, v, n d'abord,
  puis occlusives, syllabes inversées et fermées, sons complexes, groupes consonantiques), code couleur
  Montessori (voyelles rouges, consonnes bleues), distracteurs pédagogiques (« pa »/« ap », « ba »/« da »).
- **Mouvement** : le robot marche case par case, les personnages respirent, la bonne réponse saute
  (désactivé si « réduire les animations » est actif).
- **Espace parents** : niveau, parties jouées et étoiles par jeu.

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

## Design

- Aucun emoji : formes vectorielles (react-native-svg), icônes Phosphor duotone, polices Fredoka (titres) et Andika (lecture).
- Codes Montessori : formes géométriques bleues, voyelles rouges et consonnes bleues, plateau de lettres en bois.
- Illustrations : sprites 3D « jouets en bois peint », modélisés en Python et rendus par Blender (Cycles),
  fond transparent, même lumière et même cadrage pour tout le jeu. Voir [Illustrations](#illustrations).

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
