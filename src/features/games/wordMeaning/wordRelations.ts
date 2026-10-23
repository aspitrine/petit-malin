import type { Difficulty } from '@/features/exercises/domain/types';

export type Relation = 'opposite' | 'synonym' | 'family';

export interface WordRelation {
  readonly relation: Relation;
  readonly word: string;
  readonly answer: string;
  /** Wrong answers, the most instructive first (a synonym when the contrary is asked, a homophone…). */
  readonly traps: readonly string[];
}

const relations = (
  relation: Relation,
  items: readonly (readonly [string, string, readonly string[]])[],
): WordRelation[] => items.map(([word, answer, traps]) => ({ relation, word, answer, traps }));

/** One notion per level, from everyday contraries to prefixes (CE1 → CE2). */
export const WORD_RELATIONS: Record<Difficulty, readonly WordRelation[]> = {
  1: relations('opposite', [
    ['grand', 'petit', ['énorme', 'rouge', 'joli']],
    ['chaud', 'froid', ['brûlant', 'mouillé', 'gros']],
    ['rapide', 'lent', ['pressé', 'rond', 'triste']],
    ['propre', 'sale', ['lavé', 'doux', 'petit']],
    ['plein', 'vide', ['rempli', 'lourd', 'vert']],
    ['gentil', 'méchant', ['aimable', 'grand', 'mouillé']],
    ['jeune', 'vieux', ['petit', 'gai', 'rond']],
    ['lourd', 'léger', ['pesant', 'rouge', 'sale']],
    ['gai', 'triste', ['joyeux', 'chaud', 'long']],
    ['mouillé', 'sec', ['trempé', 'gentil', 'haut']],
    ['haut', 'bas', ['grand', 'large', 'doux']],
    ['fort', 'faible', ['costaud', 'propre', 'bleu']],
  ]),
  2: relations('opposite', [
    ['ouvrir', 'fermer', ['pousser', 'manger', 'dormir']],
    ['monter', 'descendre', ['grimper', 'courir', 'voler']],
    ['allumer', 'éteindre', ['brûler', 'tourner', 'laver']],
    ['entrer', 'sortir', ['rentrer', 'venir', 'sauter']],
    ['gagner', 'perdre', ['réussir', 'jouer', 'chercher']],
    ['rire', 'pleurer', ['sourire', 'parler', 'crier']],
    ['remplir', 'vider', ['verser', 'porter', 'mélanger']],
    ['acheter', 'vendre', ['payer', 'prendre', 'compter']],
    ['avant', 'après', ['devant', 'pendant', 'loin']],
    ['dedans', 'dehors', ['dessous', 'ici', 'partout']],
    ['jour', 'nuit', ['matin', 'soleil', 'semaine']],
    ['toujours', 'jamais', ['souvent', 'encore', 'demain']],
  ]),
  3: relations('synonym', [
    ['content', 'heureux', ['triste', 'fâché', 'fatigué']],
    ['commencer', 'débuter', ['finir', 'attendre', 'continuer']],
    ['peur', 'frayeur', ['colère', 'joie', 'courage']],
    ['beau', 'joli', ['laid', 'sale', 'lent']],
    ['crier', 'hurler', ['chuchoter', 'chanter', 'dormir']],
    ['regarder', 'observer', ['écouter', 'fermer', 'oublier']],
    ['bâtir', 'construire', ['casser', 'dormir', 'peindre']],
    ['malin', 'rusé', ['bête', 'lent', 'triste']],
    ['calme', 'tranquille', ['bruyant', 'pressé', 'sale']],
    ['bateau', 'navire', ['voiture', 'avion', 'port']],
  ]),
  4: relations('family', [
    ['dent', 'dentiste', ['danse', 'dinde', 'porte']],
    ['jardin', 'jardinier', ['jambe', 'journal', 'gare']],
    ['lait', 'laitier', ['laid', 'laine', 'lampe']],
    ['fleur', 'fleuriste', ['flèche', 'flaque', 'feuille']],
    ['chant', 'chanteur', ['champ', 'chat', 'chaise']],
    ['boulanger', 'boulangerie', ['boule', 'ballon', 'bouteille']],
    ['dessin', 'dessiner', ['dessous', 'dessert', 'désert']],
    ['terre', 'terrier', ['tête', 'tarte', 'tortue']],
    ['long', 'longueur', ['loup', 'lune', 'louche']],
    ['mer', 'marin', ['mère', 'maire', 'mur']],
    ['froid', 'refroidir', ['fraise', 'frère', 'front']],
  ]),
  5: relations('opposite', [
    ['possible', 'impossible', ['inpossible', 'dépossible', 'malpossible']],
    ['heureux', 'malheureux', ['inheureux', 'déheureux', 'imheureux']],
    ['coller', 'décoller', ['recoller', 'incoller', 'malcoller']],
    ['content', 'mécontent', ['incontent', 'décontent', 'malcontent']],
    ['poli', 'impoli', ['inpoli', 'mépoli', 'enpoli']],
    ['visible', 'invisible', ['imvisible', 'dévisible', 'malvisible']],
    ['plier', 'déplier', ['replier', 'implier', 'malplier']],
    ['habiller', 'déshabiller', ['rhabiller', 'inhabiller', 'malhabiller']],
    ['patient', 'impatient', ['inpatient', 'dépatient', 'malpatient']],
    ['connu', 'inconnu', ['imconnu', 'déconnu', 'malconnu']],
    ['lisible', 'illisible', ['inlisible', 'délisible', 'mallisible']],
    ['faire', 'défaire', ['refaire', 'malfaire', 'infaire']],
    ['juste', 'injuste', ['imjuste', 'déjuste', 'maljuste']],
  ]),
};
