import type { Difficulty } from '@/features/exercises/domain/types';
import { spokenSentence, type WordChoiceItem } from '@/features/exercises/domain/wordChoice';

const family =
  (level: Difficulty, choices: readonly string[]) =>
  (items: readonly (readonly [string, string])[]): WordChoiceItem[] =>
    items.map(([caption, answer]) => ({ level, caption, answer, choices, spoken: spokenSentence(caption, answer) }));

/** "-er", "-é" and "-ez" sound the same: the sentence tells which one. */
const verbEnding = (items: readonly (readonly [string, string, 'er' | 'é'])[]): WordChoiceItem[] =>
  items.map(([caption, stem, ending]) => ({
    level: 5,
    caption,
    answer: `${stem}${ending}`,
    spoken: spokenSentence(caption, `${stem}${ending}`),
    choices: [`${stem}er`, `${stem}é`, `${stem}ez`],
  }));

/**
 * The blank is never at the start of the sentence: the capital letter would give the answer away.
 * They all sound the same: the completed sentence is read aloud.
 */
export const HOMOPHONE_PLUS_SENTENCES: readonly WordChoiceItem[] = [
  ...family(1, ['ce', 'se'])([
    ['Il ___ lave les mains.', 'se'],
    ['Regarde ___ beau château !', 'ce'],
    ['Elle ___ brosse les dents.', 'se'],
    ["J'aime beaucoup ___ livre.", 'ce'],
    ["Les enfants ___ cachent derrière l'arbre.", 'se'],
    ['Tu as vu ___ film ?', 'ce'],
    ['Le chat ___ couche au soleil.', 'se'],
    ['Qui a fait ___ dessin ?', 'ce'],
    ['Mon frère ___ réveille tôt.', 'se'],
    ["Je n'aime pas ___ bruit.", 'ce'],
    ['Ils ___ disputent souvent.', 'se'],
    ['Prends ___ crayon bleu.', 'ce'],
  ]),
  ...family(2, ["c'est", "s'est"])([
    ['Demain, ___ mercredi.', "c'est"],
    ['Il ___ trompé de chemin.', "s'est"],
    ['Regarde, ___ un écureuil !', "c'est"],
    ['Elle ___ endormie tout de suite.', "s'est"],
    ["Je crois que ___ l'heure.", "c'est"],
    ['Le vase ___ cassé en tombant.', "s'est"],
    ["Ce gâteau, ___ ma mamie qui l'a fait.", "c'est"],
    ['Mon chien ___ caché sous le lit.', "s'est"],
    ['Mais oui, ___ facile !', "c'est"],
    ['La porte ___ ouverte toute seule.', "s'est"],
    ['Viens vite, ___ prêt !', "c'est"],
    ['Paul ___ fait mal au genou.', "s'est"],
  ]),
  ...family(3, ['la', 'là', "l'a"])([
    ["Mets ___ tasse dans l'évier.", 'la'],
    ['Le chat est ___, sous le lit.', 'là'],
    ['Ma robe ? Maman ___ lavée.', "l'a"],
    ['Je vois ___ mer.', 'la'],
    ['Pose ton sac ___.', 'là'],
    ['Son vélo ? Il ___ réparé hier.', "l'a"],
    ['Ferme ___ fenêtre.', 'la'],
    ['Qui est ___ ?', 'là'],
    ['Cette histoire, Léo ___ lue deux fois.', "l'a"],
    ['Tu prends ___ clé.', 'la'],
    ["Reste ___, j'arrive !", 'là'],
    ['Le gâteau ? Lisa ___ mangé.', "l'a"],
  ]),
  ...family(4, ['leur', 'leurs'])([
    ['Les enfants rangent ___ jouets.', 'leurs'],
    ['Je ___ donne du pain.', 'leur'],
    ['Mes voisins promènent ___ chien.', 'leur'],
    ['Les élèves écoutent ___ maîtresse.', 'leur'],
    ['Elles cherchent ___ chaussures.', 'leurs'],
    ['Le maître ___ explique la leçon.', 'leur'],
    ['Les filles mettent ___ manteaux.', 'leurs'],
    ['Les poules protègent ___ poussins.', 'leurs'],
    ['Je ___ prête mes crayons.', 'leur'],
    ['Mes cousins lavent ___ voiture.', 'leur'],
  ]),
  ...family(4, ['quel', 'quelle', "qu'elle"])([
    ['À ___ heure part le train ?', 'quelle'],
    ['Je me demande ___ jour nous sommes.', 'quel'],
    ['Il faut ___ range sa chambre.', "qu'elle"],
    ['Tu préfères ___ couleur ?', 'quelle'],
    ['Je pense ___ viendra demain.', "qu'elle"],
    ['Dans ___ livre as-tu lu ça ?', 'quel'],
    ['Papa veut ___ mange sa soupe.', "qu'elle"],
    ['Sur ___ chaise es-tu assis ?', 'quelle'],
    ['On sait ___ est gentille.', "qu'elle"],
    ['À ___ âge as-tu marché ?', 'quel'],
  ]),
  ...verbEnding([
    ['Je vais ___ une pomme.', 'mang', 'er'],
    ['Elle a ___ la porte.', 'ferm', 'é'],
    ['Il faut ___ la vaisselle.', 'lav', 'er'],
    ['Nous avons ___ au parc.', 'jou', 'é'],
    ['Tu dois ___ ta chambre.', 'rang', 'er'],
    ['Léo a ___ un beau cheval.', 'dessin', 'é'],
    ["J'aime ___ dans la piscine.", 'nag', 'er'],
    ['Le bébé a ___ toute la nuit.', 'pleur', 'é'],
    ['Vous allez ___ un film.', 'regard', 'er'],
    ['On a ___ le bus.', 'rat', 'é'],
    ['Elle veut ___ le chat.', 'caress', 'er'],
    ['Les enfants ont ___ une chanson.', 'chant', 'é'],
  ]),
];
