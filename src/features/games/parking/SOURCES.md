# Grilles du parking

Les 75 positions de départ de `parkingPuzzles.ts` sont reproduites à l'identique depuis la base
de Michael Fogleman (2018), et non depuis les cartes commerciales ThinkFun.

- Présentation et format : https://www.michaelfogleman.com/rush/
- Base complète : https://www.michaelfogleman.com/static/rush/rush.txt.gz
- Code et licence MIT : https://github.com/fogleman/rush
- Notice conservée dans [Fogleman-LICENSE.txt](Fogleman-LICENSE.txt).
- Téléchargement du 23 octobre 2026, SHA-256 du fichier compressé :
  `844e00940a9dc8f8a68a332f447d1cccbbc239cf42e04ea49cbda4bb2e5fdf44`.

Une ligne source contient le nombre minimal de coups, les 36 cases du plateau, puis le nombre
de positions accessibles. Un coup déplace un véhicule d'une ou plusieurs cases sur son axe.
La voiture rouge (`A`) atteint le bord droit de la troisième ligne pour gagner, comme dans l'app.

## Sélection reproductible

1. Garder les grilles sans mur (`x`), avec au plus 12 véhicules et 5 000 positions accessibles.
2. Grouper par nombre minimal de coups. Dans chaque groupe, trier par le SHA-256 de
   `petit-malin:` suivi des 36 caractères de la grille.
3. Pour chacune des plages 3–5, 6–8, 9–12, 13–17 et 18–24, prélever 15 grilles en parcourant
   cycliquement les nombres de coups croissants, en prenant chaque fois la prochaine grille
   du groupe. Trier ensuite ces 15 grilles par nombre de coups puis par chaîne de plateau.

Chaque grille appartient à un seul niveau. Les grilles sont embarquées : aucune connexion
ni recherche de solution n'est nécessaire pour commencer une manche.

## Vérification

`parkingGame.test.ts` vérifie les 75 positions exactes, leurs véhicules, l'absence de
chevauchement, une solution légale de longueur minimale identique à la source et l'utilité
de chaque obstacle : retirer n'importe quel véhicule autre que la voiture rouge doit
raccourcir la solution. Les tests jouent aussi une session de cinq grilles distinctes par niveau.
