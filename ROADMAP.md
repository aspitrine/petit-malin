# Feuille de route : jeux du CE1 au CM2

Objectif : couvrir les notions du cycle 2 (CE1, CE2) puis du cycle 3 (CM1, CM2), programmes 2024.
Chaque jeu a 5 niveaux ; la classe visée est indiquée pour le futur filtre par classe.

Cocher une case quand le jeu est livré (générateur + test + enregistré dans `src/features/games/index.ts`,
ligne dans le tableau du README) et que `npm run check` passe.

## Socle technique

- [x] Catégories `grammar` (Grammaire), `conjugation` (Conjugaison), `vocabulary` (Vocabulaire)
- [x] Catégorie `measures` (Mesures)
- [x] Catégorie `geometry` (Géométrie, y déplacer « Les formes »)
- [ ] Catégorie `world` (Le monde)
- [x] Feature `src/features/grammar` : banque de phrases, de verbes (conjugueur), de mots par nature
- [x] Visuel `clock` (horloge à aiguilles dessinée en code)
- [x] Visuel `baseTen` (cubes, barres de 10, plaques de 100, cubes de 1 000, matériel Montessori)
- [x] Visuel `numberLine` (droite graduée avec flèche)
- [x] Visuel `fraction` (disque ou barre partagés, parts colorées)
- [x] Visuel `coins` (pièces et billets en euros, dessinés en code)
- [x] Type d'exercice `order` : remettre des tuiles en ordre (mots, nombres, images), généralise `spelling`
- [x] Type d'exercice `grid` : colorier des cases (symétrie, aires, reproduction sur quadrillage)
- [ ] Champ `grades` sur `GameDefinition` + filtre par classe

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

- [ ] **Lis et trouve** (CE1–CE2) : phrase → bonne image ; court texte → question qui / où / quand

### Le monde

- [ ] **La frise du temps** (CE1–CE2) : ranger des images dans l'ordre chronologique (type `order`)
- [ ] **Les états de l'eau** (CE2) : solide, liquide, gaz (illustrations Blender à créer)
- [ ] **Qui mange quoi ?** (CE2) : régimes alimentaires, chaînes alimentaires (illustrations Blender à créer)

## CM1 / CM2

### Nombres et calcul

- [x] **Les grands nombres** (CM1–CM2) : lire, écrire, décomposer jusqu'au milliard
- [ ] **Les fractions** (CM1–CM2) : comparer, placer sur une droite, fractions décimales, somme de fractions
- [x] **Les nombres décimaux** (CM1–CM2) : lire, comparer, ranger, placer, passer de la fraction décimale à l'écriture à virgule
- [x] **Calcul éclair+** (CM1–CM2) : ×5, ×25, ×11, ÷10, ÷100, multiples et diviseurs, critères de divisibilité
- [x] **La division** (CM1–CM2) : quotient et reste, estimation de l'ordre de grandeur
- [x] **La proportionnalité** (CM1–CM2) : recettes, tableaux, pourcentages simples (50 %, 25 %, 10 %)

### Mesures

- [x] **Convertir** (CM1–CM2) : longueurs, masses, contenances (km, m, cm, mm ; kg, g ; L, cL, mL)
- [x] **Les durées** (CM1–CM2) : h, min, s ; calcul d'horaires
- [x] **Périmètre et aire** (CM1–CM2) : compter sur quadrillage (visuel `squares`) puis formules du rectangle et du carré

### Géométrie

- [ ] **Les angles** (CM1–CM2) : aigu, droit, obtus ; comparer
- [ ] **Les solides** (CM1–CM2) : faces, arêtes, sommets, patrons
- [ ] **Bataille navale** (CM1–CM2) : repérage par coordonnées sur quadrillage

### Grammaire

- [ ] **Les fonctions** (CM1–CM2) : sujet, COD, COI, attribut du sujet, compléments circonstanciels
- [ ] **Les classes de mots** (CM1–CM2) : adverbe, préposition, conjonction de coordination
- [ ] **Les phrases** (CM1–CM2) : types et formes (négative, exclamative), phrase simple / complexe

### Conjugaison

- [ ] **La machine à conjuguer+** (CM1–CM2) : passé simple, plus-que-parfait, futur antérieur, conditionnel, impératif ; 2ᵉ et 3ᵉ groupes

### Écriture et orthographe

- [ ] **Les homophones+** (CM1–CM2) : ce/se, c'est/s'est, la/là/l'a, leur/leurs, quel/qu'elle, -é/-er
- [ ] **Le participe passé** (CM1–CM2) : accord avec être, puis avec avoir (COD placé avant)
- [ ] **Les pluriels rusés** (CM1) : -al → -aux, -ou → -oux, mots composés

### Vocabulaire

- [ ] **Préfixes et suffixes** (CM1–CM2) : former des mots, deviner le sens
- [ ] **Sens propre, sens figuré** (CM1–CM2) : expressions, niveaux de langue, champ lexical

### Lecture

- [ ] **Comprendre un texte** (CM1–CM2) : textes courts, questions d'inférence

### Le monde

- [ ] **La grande frise** (CM1–CM2) : de la préhistoire à l'époque contemporaine
- [ ] **Le système solaire** (CM1–CM2) : planètes, jour / nuit, saisons
- [ ] **English words** (CE1–CM2) : vocabulaire anglais avec les images existantes
