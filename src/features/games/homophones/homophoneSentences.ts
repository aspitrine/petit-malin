import { literals } from '@/shared/lib/collections';

/** Words that sound the same; the child picks one by meaning. */
export const HOMOPHONE_PAIRS = {
  a: literals('a', 'à'),
  et: literals('et', 'est'),
  son: literals('son', 'sont'),
  on: literals('on', 'ont'),
  ces: literals('ces', 'ses'),
  ou: literals('ou', 'où'),
};

export type PairId = keyof typeof HOMOPHONE_PAIRS;

export interface HomophoneSentence {
  readonly pair: PairId;
  /** Contains a single `___`, never at the start (the capital letter would give the answer away). */
  readonly sentence: string;
  readonly answer: string;
}

const sentences = (pair: PairId, items: readonly (readonly [string, string])[]): HomophoneSentence[] =>
  items.map(([sentence, answer]) => ({ pair, sentence, answer }));

export const HOMOPHONE_SENTENCES: readonly HomophoneSentence[] = [
  ...sentences('a', [
    ['Papa ___ un vélo rouge.', 'a'],
    ["Je vais ___ l'école.", 'à'],
    ['Léa ___ perdu sa clé.', 'a'],
    ['Nous jouons ___ la balle.', 'à'],
    ['Le chat ___ faim.', 'a'],
    ['Il habite ___ Paris.', 'à'],
    ['Tom ___ sept ans.', 'a'],
    ["C'est l'heure d'aller ___ la piscine.", 'à'],
    ['Ma sœur ___ un chien.', 'a'],
    ['Le bus arrive ___ huit heures.', 'à'],
    ['Elle ___ mangé une pomme.', 'a'],
    ["J'ai donné un cadeau ___ maman.", 'à'],
    ['Mon frère ___ une voiture bleue.', 'a'],
    ['Il pense ___ ses vacances.', 'à'],
  ]),
  ...sentences('et', [
    ['Le ciel ___ bleu.', 'est'],
    ["J'ai un chat ___ un chien.", 'et'],
    ['La soupe ___ chaude.', 'est'],
    ['Paul ___ Léa jouent ensemble.', 'et'],
    ['Mon père ___ grand.', 'est'],
    ['Je mange une pomme ___ une poire.', 'et'],
    ['Le chien ___ dans le jardin.', 'est'],
    ['Il fait froid ___ il pleut.', 'et'],
    ['Ma maison ___ jaune.', 'est'],
    ['Le lapin ___ la tortue font la course.', 'et'],
    ['Le gâteau ___ délicieux.', 'est'],
    ['Nous chantons ___ nous dansons.', 'et'],
    ['Elle ___ en retard.', 'est'],
  ]),
  ...sentences('son', [
    ["Les enfants ___ à l'école.", 'sont'],
    ['Tom range ___ cartable.', 'son'],
    ['Mes amis ___ gentils.', 'sont'],
    ['Le chien mange ___ os.', 'son'],
    ['Les fleurs ___ jolies.', 'sont'],
    ['Léa prend ___ vélo.', 'son'],
    ['Les oiseaux ___ dans le nid.', 'sont'],
    ['Il a perdu ___ ballon.', 'son'],
    ['Où ___ mes chaussures ?', 'sont'],
    ['Papa lave ___ camion.', 'son'],
    ['Mes cousins ___ en vacances.', 'sont'],
    ['Le roi porte ___ manteau.', 'son'],
  ]),
  ...sentences('on', [
    ['Les enfants ___ faim.', 'ont'],
    ['Le dimanche, ___ va à la plage.', 'on'],
    ['Mes parents ___ une grande voiture.', 'ont'],
    ['Ce soir, ___ mange des crêpes.', 'on'],
    ['Les chats ___ des moustaches.', 'ont'],
    ['À la récré, ___ joue au ballon.', 'on'],
    ['Ils ___ fini leurs devoirs.', 'ont'],
    ['Demain, ___ ira au zoo.', 'on'],
    ['Les élèves ___ un nouveau livre.', 'ont'],
    ['Chez nous, ___ aime beaucoup les gâteaux.', 'on'],
    ['Mes amis ___ gagné le match.', 'ont'],
    ['Quand il pleut, ___ reste à la maison.', 'on'],
  ]),
  ...sentences('ces', [
    ['Maman range ___ lunettes dans son sac.', 'ses'],
    ['Regarde ___ beaux nuages !', 'ces'],
    ['Je voudrais ___ bonbons-là.', 'ces'],
    ['Léa met ___ bottes pour sortir.', 'ses'],
    ['Tu vois ___ oiseaux là-bas ?', 'ces'],
    ['Le garçon cherche ___ chaussettes sous son lit.', 'ses'],
    ["J'aime beaucoup ___ fleurs-là.", 'ces'],
    ['Papi a perdu ___ clés.', 'ses'],
    ['Qui a laissé ___ jouets ici ?', 'ces'],
    ['Tom fête ___ huit ans.', 'ses'],
    ['Combien coûtent ___ ballons-là ?', 'ces'],
    ['La poule couve ___ œufs.', 'ses'],
  ]),
  ...sentences('ou', [
    ['Veux-tu du lait ___ du jus ?', 'ou'],
    ['Dis-moi ___ tu habites.', 'où'],
    ['Il viendra lundi ___ mardi.', 'ou'],
    ['Je ne sais pas ___ est le chat.', 'où'],
    ['Tu préfères le rouge ___ le bleu ?', 'ou'],
    ["La maison ___ j'habite est grande.", 'où'],
    ['On joue aux cartes ___ aux dames ?', 'ou'],
    ["Je cherche l'endroit ___ j'ai caché mon trésor.", 'où'],
    ["C'est un chat ___ un chien ?", 'ou'],
    ['Le parc ___ nous jouons est près de chez moi.', 'où'],
    ['Prends une pomme ___ une banane.', 'ou'],
    ['Montre-moi ___ tu as mal.', 'où'],
  ]),
];
