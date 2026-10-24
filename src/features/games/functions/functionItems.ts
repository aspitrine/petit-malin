import type { Difficulty } from '@/features/exercises/domain/types';
import type { WordChoiceItem } from '@/features/exercises/domain/wordChoice';

const SUBJECT = 'sujet';
const DIRECT = 'COD';
const INDIRECT = 'COI';
const ATTRIBUTE = 'attribut du sujet';
const ADVERBIAL = 'complément circonstanciel';

const FUNCTIONS: Record<Difficulty, readonly string[]> = {
  1: [SUBJECT, DIRECT],
  2: [DIRECT, INDIRECT, SUBJECT],
  3: [ATTRIBUTE, DIRECT, SUBJECT],
  4: ['CC de lieu', 'CC de temps', 'CC de manière'],
  5: [SUBJECT, DIRECT, INDIRECT, ATTRIBUTE, ADVERBIAL],
};

export interface FunctionItem extends WordChoiceItem {
  readonly group: string;
}

const level =
  (difficulty: Difficulty) =>
  (...rows: readonly (readonly [sentence: string, group: string, answer: string])[]): FunctionItem[] =>
    rows.map(([caption, group, answer]) => ({
      level: difficulty,
      caption,
      group,
      answer,
      choices: FUNCTIONS[difficulty],
    }));

/** Subject and direct object, then indirect object, subject complement, adverbials, everything mixed. */
export const FUNCTION_ITEMS: readonly FunctionItem[] = [
  ...level(1)(
    ['Le chat attrape la souris.', 'Le chat', SUBJECT],
    ['Léa lit un livre.', 'un livre', DIRECT],
    ['Les oiseaux construisent un nid.', 'Les oiseaux', SUBJECT],
    ['Papa prépare le dîner.', 'le dîner', DIRECT],
    ['Ma sœur dessine un cheval.', 'Ma sœur', SUBJECT],
    ['Tom ouvre la porte.', 'la porte', DIRECT],
    ['Le vent pousse les nuages.', 'Le vent', SUBJECT],
    ['Nous regardons un film.', 'un film', DIRECT],
    ["Dans le pré, les vaches mangent de l'herbe.", 'les vaches', SUBJECT],
    ['Elle cueille des fleurs.', 'des fleurs', DIRECT],
    ['Le facteur apporte une lettre.', 'Le facteur', SUBJECT],
    ['Les enfants construisent une cabane.', 'une cabane', DIRECT],
  ),
  ...level(2)(
    ['Je parle à mon voisin.', 'à mon voisin', INDIRECT],
    ['Elle écrit une lettre.', 'une lettre', DIRECT],
    ['Il pense à ses vacances.', 'à ses vacances', INDIRECT],
    ['Tom obéit à ses parents.', 'à ses parents', INDIRECT],
    ['Nous mangeons une glace.', 'une glace', DIRECT],
    ['Léa se souvient de son anniversaire.', 'de son anniversaire', INDIRECT],
    ['Le chien rapporte la balle.', 'la balle', DIRECT],
    ['Je téléphone à ma grand-mère.', 'à ma grand-mère', INDIRECT],
    ["Il a besoin d'aide.", "d'aide", INDIRECT],
    ['Maman achète du pain.', 'du pain', DIRECT],
    ['Les élèves écoutent la maîtresse.', 'la maîtresse', DIRECT],
    ["Elle rêve d'un long voyage.", "d'un long voyage", INDIRECT],
  ),
  ...level(3)(
    ['Le ciel est bleu.', 'bleu', ATTRIBUTE],
    ['Ma sœur semble fatiguée.', 'fatiguée', ATTRIBUTE],
    ['Le chat guette une souris.', 'une souris', DIRECT],
    ['Ce gâteau paraît délicieux.', 'délicieux', ATTRIBUTE],
    ['Mon frère deviendra pilote.', 'pilote', ATTRIBUTE],
    ['Les enfants restent calmes.', 'calmes', ATTRIBUTE],
    ['Le soleil chauffe la plage.', 'la plage', DIRECT],
    ['Ces fleurs sont magnifiques.', 'magnifiques', ATTRIBUTE],
    ['Ma sœur prend son vélo.', 'son vélo', DIRECT],
    ['Le boulanger cuit le pain.', 'le pain', DIRECT],
    ['Le vieux pont est solide.', 'Le vieux pont', SUBJECT],
    ['Les nuages sont gris.', 'Les nuages', SUBJECT],
  ),
  ...level(4)(
    ['Nous partons demain.', 'demain', 'CC de temps'],
    ['Le chat dort sur le canapé.', 'sur le canapé', 'CC de lieu'],
    ['Elle parle doucement.', 'doucement', 'CC de manière'],
    ['Ce matin, il a plu.', 'Ce matin', 'CC de temps'],
    ['Les enfants jouent dans la cour.', 'dans la cour', 'CC de lieu'],
    ['Il court avec rapidité.', 'avec rapidité', 'CC de manière'],
    ['En hiver, les ours dorment.', 'En hiver', 'CC de temps'],
    ["À la campagne, l'air est pur.", 'À la campagne', 'CC de lieu'],
    ['Tom range ses jouets en silence.', 'en silence', 'CC de manière'],
    ['Je lis le soir.', 'le soir', 'CC de temps'],
    ["Les poissons nagent sous l'eau.", "sous l'eau", 'CC de lieu'],
    ['Elle écrit avec soin.', 'avec soin', 'CC de manière'],
  ),
  ...level(5)(
    ['Au printemps, les arbres fleurissent.', 'Au printemps', ADVERBIAL],
    ['Mon oncle offre un vélo à Léo.', 'à Léo', INDIRECT],
    ['Mon oncle est très grand.', 'très grand', ATTRIBUTE],
    ['Hier soir, nous avons regardé les étoiles.', 'les étoiles', DIRECT],
    ['Dans la forêt vit un vieux hibou.', 'un vieux hibou', SUBJECT],
    ['Le chien de Tom aboie souvent.', 'Le chien de Tom', SUBJECT],
    ['Elle parle de son voyage.', 'de son voyage', INDIRECT],
    ['Cette tarte semble bonne.', 'bonne', ATTRIBUTE],
    ['Le jardinier arrose les fleurs le matin.', 'le matin', ADVERBIAL],
    ['Les pompiers éteignent le feu.', 'le feu', DIRECT],
    ['Sur la branche chante un merle.', 'un merle', SUBJECT],
    ['Je pense souvent à mes cousins.', 'à mes cousins', INDIRECT],
  ),
];
