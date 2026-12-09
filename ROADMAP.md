# Feuille de route : jeux de la petite section au CM2

Objectif : couvrir les notions du cycle 2 (CE1, CE2) puis du cycle 3 (CM1, CM2), programmes 2024.
Les jeux d’entraînement ont 5 niveaux de difficulté ; le parking a un parcours de 75 grilles fixes à débloquer une par une.
La classe visée est indiquée pour le futur filtre par classe.

Cocher une case quand le jeu est livré (générateur + test + enregistré dans `src/features/games/index.ts`,
ligne dans le tableau du README) et que `npm run check` passe.

## Socle technique

- [x] Catégories `grammar` (Grammaire), `conjugation` (Conjugaison), `vocabulary` (Vocabulaire)
- [x] Catégorie `measures` (Mesures)
- [x] Catégorie `geometry` (Géométrie, y déplacer « Les formes »)
- [x] Catégorie `world` (Le monde)
- [x] Catégorie `code` (Programmation) : y déplacer Le robot, Le garage des robots, La danse des robots, L’usine à colis
- [x] Type d'exercice `code` : programme principal + sous-programme P1, blocs « jusqu’au bout »
- [x] Visuels `board`, `program`, `binary`, `turtle`, `graph`, `network`, `stacks`
- [x] Feature `src/features/grammar` : banque de phrases, de verbes (conjugueur), de mots par nature
- [x] Visuel `clock` (horloge à aiguilles dessinée en code)
- [x] Visuel `baseTen` (cubes, barres de 10, plaques de 100, cubes de 1 000, matériel Montessori)
- [x] Visuel `numberLine` (droite graduée avec flèche)
- [x] Visuel `fraction` (disque ou barre partagés, parts colorées)
- [x] Visuel `coins` (pièces et billets en euros, dessinés en code)
- [x] Type d'exercice `order` : remettre des tuiles en ordre (mots, nombres, images), généralise `spelling`
- [x] Type d'exercice `grid` : colorier des cases (symétrie, aires, reproduction sur quadrillage)
- [x] Champ `grades` sur `GameDefinition` + filtre par classe (accueil : GS → CM2)

## Maternelle : petite et moyenne section (3–4 ans)

Programme de l'école maternelle 2021 : langage oral, premiers outils pour structurer sa pensée, explorer le monde.
Sessions de 3 manches, consignes lues à voix haute, pas de correction affichée : l'enfant réessaie.

### Lot 1 : écouter, regarder, reconnaître

- [x] **L'imagier parlant** (PS) : vocabulaire du quotidien
- [x] **D'un coup d'œil** (PS–MS) : subitisation, petites quantités
- [x] **Les colliers de perles** (PS–MS) : algorithmes de couleurs
- [x] **Les rimes** (MS) : conscience phonologique
- [x] **Le contraire** (MS) : vocabulaire, notions opposées
- [x] **Les animaux et leurs petits** (PS–MS) : cris, noms des petits

### Lot 2 : manipuler et trier

- [x] **Le panier du marché** (PS–MS) : constituer une collection de N objets
- [x] **Le grand tri** (PS–MS) : classer par couleur, forme, famille
- [x] **Du plus petit au plus grand** (MS) : sériation
- [x] **Le puzzle d'encastrement** (PS) : reconnaître les formes

### Lot 3 : mémoire, espace, temps

- [x] **Le memory** (PS–MS) : mémoire de travail
- [x] **Les ombres** (PS–MS) : discrimination visuelle
- [x] **Où est le chat ?** (MS) : vocabulaire spatial
- [x] **Ma journée** (MS) : chronologie, matin et soir
- [x] **Habille l'ours** (PS–MS) : météo et vêtements
- [x] **Les lettres capitales** (MS) : reconnaître et nommer les lettres
- [x] **Autant que** (MS) : comparer des collections

## CE1 / CE2

### Nombres et calcul

- [x] **Calcul éclair** (CE1–CE2) : compléments à 10, doubles et moitiés, compléments à 100, ×10 et ×100
- [x] **Les centaines** (CE1–CE2) : unités, dizaines, centaines, milliers ; décomposer 347 = 300 + 40 + 7
- [x] **Plus grand, plus petit** (CE1–CE2) : comparer puis ranger des nombres jusqu'à 10 000
- [x] **La droite graduée** (CE1–CE2) : placer un nombre, graduations de 1, 10, 100
- [x] **Les parts de gâteau** (CE1–CE2) : ½, ⅓, ¼ ; fraction d'une quantité
- [x] **Petits problèmes** (CE1–CE2) : énoncés lus à voix haute, une puis deux étapes

### Mesures

- [x] **Quelle heure est-il ?** (CE1–CE2) : heure pile → demi → quart → 5 min → durées
- [x] **La tirelire** (CE1–CE2) : compter pièces et billets, faire une somme, rendre la monnaie
- [x] **Le calendrier** (CE1) : jours, mois, saisons, hier / demain

### Géométrie

- [x] **Le miroir** (CE1–CE2) : compléter une figure par symétrie sur quadrillage (type `grid`)

### Grammaire

- [x] **Nom, verbe ou adjectif ?** (CE1–CE2) : nature d'un mot dans une phrase, puis déterminant, pronom
- [x] **Le bon accord** (CE1–CE2) : singulier / pluriel, masculin / féminin, accord dans le groupe nominal, sujet-verbe
- [x] **La phrase en désordre** (CE1–CE2) : remettre les mots en ordre, majuscule et point (type `order`)

### Conjugaison

- [x] **La machine à conjuguer** (CE1–CE2) : présent (être, avoir, -er), futur, imparfait, passé composé

### Écriture et orthographe

- [x] **a ou à ?** (CE1–CE2) : a/à, et/est, son/sont, on/ont, ces/ses, ou/où
- [x] **La dictée de phrases** (CE2) : phrase entendue, mots à remettre avec les accords (type `order`)

### Vocabulaire

- [x] **Le sens des mots** (CE1–CE2) : contraires, synonymes, familles de mots, préfixes
- [x] **Le dictionnaire** (CE1–CE2) : lettre suivante, ordre alphabétique sur la 1ʳᵉ, 2ᵉ, 3ᵉ lettre

### Lecture

- [x] **Lis et trouve** (CE1–CE2) : phrase → bonne image ; court texte → question qui / où / quand

### Le monde

- [x] **La frise du temps** (CE1–CE2) : ranger des images dans l'ordre chronologique (type `order`)
- [x] **Les états de l'eau** (CE2) : solide, liquide, gaz (dessins vectoriels et images existantes)
- [x] **Qui mange quoi ?** (CE2) : régimes alimentaires, chaînes alimentaires (dessins vectoriels et images existantes)

## CM1 / CM2

### Nombres et calcul

- [x] **Les grands nombres** (CM1–CM2) : lire, écrire, décomposer jusqu'au milliard
- [x] **Les fractions** (CM1–CM2) : comparer, placer sur une droite, fractions décimales, somme de fractions
- [x] **Les nombres décimaux** (CM1–CM2) : lire, comparer, ranger, placer, passer de la fraction décimale à l'écriture à virgule
- [x] **Calcul éclair+** (CM1–CM2) : ×5, ×25, ×11, ÷10, ÷100, multiples et diviseurs, critères de divisibilité
- [x] **La division** (CM1–CM2) : quotient et reste, estimation de l'ordre de grandeur
- [x] **La proportionnalité** (CM1–CM2) : recettes, tableaux, pourcentages simples (50 %, 25 %, 10 %)

### Mesures

- [x] **Convertir** (CM1–CM2) : longueurs, masses, contenances (km, m, cm, mm ; kg, g ; L, cL, mL)
- [x] **Les durées** (CM1–CM2) : h, min, s ; calcul d'horaires
- [x] **Périmètre et aire** (CM1–CM2) : compter sur quadrillage (visuel `squares`) puis formules du rectangle et du carré

### Géométrie

- [x] **Les angles** (CM1–CM2) : aigu, droit, obtus ; comparer
- [x] **Les solides** (CM1–CM2) : faces, arêtes, sommets, patrons
- [x] **Bataille navale** (CM1–CM2) : repérage par coordonnées sur quadrillage

### Grammaire

- [x] **Les fonctions** (CM1–CM2) : sujet, COD, COI, attribut du sujet, compléments circonstanciels
- [x] **Les classes de mots** (CM1–CM2) : adverbe, préposition, conjonction de coordination
- [x] **Les phrases** (CM1–CM2) : types et formes (négative, exclamative), phrase simple / complexe

### Conjugaison

- [x] **La machine à conjuguer+** (CM1–CM2) : passé simple, plus-que-parfait, futur antérieur, conditionnel, impératif ; 2ᵉ et 3ᵉ groupes

### Écriture et orthographe

- [x] **Les homophones+** (CM1–CM2) : ce/se, c'est/s'est, la/là/l'a, leur/leurs, quel/qu'elle, -é/-er
- [x] **Le participe passé** (CM1–CM2) : accord avec être, puis avec avoir (COD placé avant)
- [x] **Les pluriels rusés** (CM1) : -al → -aux, -ou → -oux, mots composés

### Vocabulaire

- [x] **Préfixes et suffixes** (CM1–CM2) : former des mots, deviner le sens
- [x] **Sens propre, sens figuré** (CM1–CM2) : expressions, niveaux de langue, champ lexical

### Lecture

- [x] **Comprendre un texte** (CM1–CM2) : textes courts, questions d'inférence

### Le monde

- [x] **La grande frise** (CM1–CM2) : de la préhistoire à l'époque contemporaine
- [x] **Le système solaire** (CM1–CM2) : planètes, jour / nuit, saisons
- [x] **English words** (CE1–CM2) : vocabulaire anglais avec les images existantes

## Programmation (GS → CM2)

Programme officiel : coder des déplacements, lire puis écrire un algorithme simple (cycle 2), programmer un robot
(cycle 3). Inspirations : Lightbot, Cargo-Bot, ScratchJr, Code.org, CS Unplugged.

### Structures d'un programme

- [x] **Le robot qui lit** (CP–CE1) : exécuter un programme dans sa tête
- [x] **Quand je touche…** (CP–CE1) : programmation événementielle
- [x] **Le robot jardinier** (CE2–CM1) : boucle « tant que la route est libre »
- [x] **Les sous-programmes** (CE2–CM2) : procédure P1, décomposition
- [x] **Le robot des couleurs** (CE2–CM2) : conditions si… sinon
- [x] **La tortue dessine** (CM1–CM2) : boucles imbriquées
- [x] **La boîte à billes** (CM1–CM2) : variables, affectation, trace d'exécution
- [x] **La grue à caisses** (CM2) : état, boucles, lire un programme à l'envers

### Informatique débranchée

- [x] **Les cartes à points** (CE2–CM2) : nombres binaires
- [x] **Le dessin en pixels** (CE1–CM1) : représenter une image, compression
- [x] **Le tour de magie** (CM1–CM2) : parité, détection d'erreur
- [x] **Les messages secrets** (CE2–CM2) : chiffre de César, clé
- [x] **La ville boueuse** (CM1–CM2) : graphes, plus court chemin, arbre couvrant minimal
- [x] **Le réseau de tri** (CE2–CM2) : tri en parallèle, comparaisons
