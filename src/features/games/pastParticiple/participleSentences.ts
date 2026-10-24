import type { Difficulty } from '@/features/exercises/domain/types';

export interface ParticipleSentence {
  readonly level: Difficulty;
  /** Contains a single `___` where the participle goes. */
  readonly sentence: string;
  readonly infinitive: string;
  /** Masculine singular participle: "allé", "pris". */
  readonly participle: string;
  readonly answer: string;
}

const level =
  (difficulty: Difficulty) =>
  (items: readonly (readonly [string, string, string, string])[]): ParticipleSentence[] =>
    items.map(([sentence, infinitive, participle, answer]) => ({
      level: difficulty,
      sentence,
      infinitive,
      participle,
      answer,
    }));

/** "être" first, then "avoir" without agreement, then a direct object placed before the verb. */
export const PARTICIPLE_SENTENCES: readonly ParticipleSentence[] = [
  ...level(1)([
    ['Léa est ___ à la plage.', 'aller', 'allé', 'allée'],
    ['Mon frère est ___ tard.', 'rentrer', 'rentré', 'rentré'],
    ['La neige est ___ cette nuit.', 'tomber', 'tombé', 'tombée'],
    ['Le train est ___ à midi.', 'partir', 'parti', 'parti'],
    ['Ma tante est ___ hier.', 'arriver', 'arrivé', 'arrivée'],
    ['Le chat est ___ sur le toit.', 'monter', 'monté', 'monté'],
    ['Ma grand-mère est ___ en Bretagne.', 'naître', 'né', 'née'],
    ['Julie est ___ dans sa chambre.', 'rester', 'resté', 'restée'],
    ['Le bateau est ___ du port.', 'sortir', 'sorti', 'sorti'],
    ['La voiture est ___ devant la maison.', 'passer', 'passé', 'passée'],
  ]),
  ...level(2)([
    ['Les filles sont ___ au cinéma.', 'aller', 'allé', 'allées'],
    ['Mes cousins sont ___ ce matin.', 'arriver', 'arrivé', 'arrivés'],
    ['Les feuilles sont ___ en automne.', 'tomber', 'tombé', 'tombées'],
    ['Les élèves sont ___ en récréation.', 'sortir', 'sorti', 'sortis'],
    ['Nos voisines sont ___ en vacances.', 'partir', 'parti', 'parties'],
    ['Les oiseaux sont ___ dans le nid.', 'rentrer', 'rentré', 'rentrés'],
    ['Mes sœurs sont ___ à la maison.', 'rester', 'resté', 'restées'],
    ["Les chats sont ___ sur l'armoire.", 'monter', 'monté', 'montés'],
    ['Les poussins sont ___ ce matin.', 'naître', 'né', 'nés'],
    ['Les lettres sont ___ hier.', 'arriver', 'arrivé', 'arrivées'],
  ]),
  ...level(3)([
    ['Les filles ont ___ une chanson.', 'chanter', 'chanté', 'chanté'],
    ['Ma sœur a ___ sa chambre.', 'ranger', 'rangé', 'rangé'],
    ['Nous avons ___ des crêpes.', 'manger', 'mangé', 'mangé'],
    ['Elles ont ___ la porte.', 'fermer', 'fermé', 'fermé'],
    ['Les enfants ont ___ un château de sable.', 'construire', 'construit', 'construit'],
    ['Julie a ___ une lettre.', 'écrire', 'écrit', 'écrit'],
    ['Mes amies ont ___ un film.', 'regarder', 'regardé', 'regardé'],
    ['Maman a ___ la tarte.', 'couper', 'coupé', 'coupé'],
    ['Les élèves ont ___ leurs devoirs.', 'finir', 'fini', 'fini'],
    ['Léa a ___ ses clés.', 'perdre', 'perdu', 'perdu'],
  ]),
  ...level(4)([
    ["Les fleurs que j'ai ___ sont belles.", 'cueillir', 'cueilli', 'cueillies'],
    ['La pomme que tu as ___ était sucrée.', 'manger', 'mangé', 'mangée'],
    ['Les livres que Paul a ___ sont sur la table.', 'lire', 'lu', 'lus'],
    ["La lettre que j'ai ___ est partie.", 'écrire', 'écrit', 'écrite'],
    ['Les gâteaux que maman a ___ sont délicieux.', 'préparer', 'préparé', 'préparés'],
    ['Les photos que nous avons ___ sont réussies.', 'prendre', 'pris', 'prises'],
    ['La chanson que vous avez ___ me plaît.', 'chanter', 'chanté', 'chantée'],
    ["Les billes que j'ai ___ étaient sous le lit.", 'trouver', 'trouvé', 'trouvées'],
    ['Le dessin que Léo a ___ est joli.', 'faire', 'fait', 'fait'],
    ["Les robes qu'elle a ___ sont neuves.", 'mettre', 'mis', 'mises'],
  ]),
  ...level(5)([
    ['Mes clés ? Je les ai ___.', 'perdre', 'perdu', 'perdues'],
    ["Cette histoire, je l'ai ___ hier.", 'lire', 'lu', 'lue'],
    ['Tes amis ? Je les ai ___ au parc.', 'voir', 'vu', 'vus'],
    ["La porte, Tom l'a ___.", 'ouvrir', 'ouvert', 'ouverte'],
    ['Ces chaussures, je les ai ___ samedi.', 'acheter', 'acheté', 'achetées'],
    ['Mes sœurs sont ___ au marché.', 'aller', 'allé', 'allées'],
    ['Elles ont ___ toute la journée.', 'jouer', 'joué', 'joué'],
    ["Les tartes qu'il a ___ sont froides.", 'cuire', 'cuit', 'cuites'],
    ["Ta lettre, je l'ai ___ ce matin.", 'recevoir', 'reçu', 'reçue'],
    ['Les enfants ont ___ leurs cadeaux.', 'ouvrir', 'ouvert', 'ouvert'],
  ]),
];
