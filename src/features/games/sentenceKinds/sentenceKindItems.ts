import type { Difficulty } from '@/features/exercises/domain/types';
import type { WordChoiceItem } from '@/features/exercises/domain/wordChoice';

type Row = readonly [caption: string, answer: string, ...traps: string[]];

const level =
  (difficulty: Difficulty, choices?: readonly string[]) =>
  (...rows: readonly Row[]): WordChoiceItem[] =>
    rows.map(([caption, answer, ...traps]) => ({
      level: difficulty,
      caption,
      answer,
      choices: choices ?? [answer, ...traps],
    }));

export const SENTENCE_KIND_INSTRUCTIONS: Record<Difficulty, string> = {
  1: 'De quel type est cette phrase ?',
  2: 'Cette phrase est-elle affirmative ou négative ?',
  3: 'Mets la phrase à la forme négative.',
  4: 'Est-ce une phrase simple ou une phrase complexe ?',
  5: 'Combien y a-t-il de propositions ?',
};

/** Types, forms, writing the negative, simple and complex sentences, counting clauses (one per conjugated verb). */
export const SENTENCE_KIND_ITEMS: readonly WordChoiceItem[] = [
  ...level(1, ['déclarative', 'interrogative', 'exclamative', 'impérative'])(
    ["Il fait beau aujourd'hui.", 'déclarative'],
    ['Quelle belle journée !', 'exclamative'],
    ['Ferme la porte.', 'impérative'],
    ['Est-ce que tu viens ?', 'interrogative'],
    ['Range ta chambre.', 'impérative'],
    ['Où est mon cartable ?', 'interrogative'],
    ['Le chat dort sur le lit.', 'déclarative'],
    ['Comme tu as grandi !', 'exclamative'],
    ['Viens manger.', 'impérative'],
    ['As-tu faim ?', 'interrogative'],
    ['Nous partons en vacances.', 'déclarative'],
    ['Quel bruit !', 'exclamative'],
  ),
  ...level(2, ['affirmative', 'négative'])(
    ["Je n'aime pas les épinards.", 'négative'],
    ['Il ne pleut plus.', 'négative'],
    ['Elle aime la musique.', 'affirmative'],
    ['Nous ne sortons jamais le soir.', 'négative'],
    ["Tom n'a rien mangé.", 'négative'],
    ["Personne n'est venu.", 'négative'],
    ['Les oiseaux chantent.', 'affirmative'],
    ['Je vois mes amis.', 'affirmative'],
    ['Tu as gagné la course.', 'affirmative'],
    ['Il est là.', 'affirmative'],
    ['Mon chien aime courir.', 'affirmative'],
    ['Elle reste toujours calme.', 'affirmative'],
  ),
  ...level(3)(
    ['Je joue.', 'Je ne joue pas.', 'Je joue pas.', 'Je pas joue.'],
    ['Elle chante.', 'Elle ne chante pas.', 'Elle chante pas.', 'Elle ne pas chante.'],
    [
      'Nous aimons le froid.',
      "Nous n'aimons pas le froid.",
      'Nous aimons pas le froid.',
      'Nous ne aimons pas le froid.',
    ],
    ['Il a faim.', "Il n'a pas faim.", 'Il a pas faim.', 'Il ne a pas faim.'],
    ['Tu viens.', 'Tu ne viens pas.', 'Tu viens pas.', 'Tu ne pas viens.'],
    ['Le chat dort.', 'Le chat ne dort pas.', 'Le chat dort pas.', 'Le chat ne pas dort.'],
    ['Ils écoutent.', "Ils n'écoutent pas.", 'Ils écoutent pas.', 'Ils ne écoutent pas.'],
    ["Je vois quelqu'un.", 'Je ne vois personne.', 'Je vois personne.', "Je ne vois quelqu'un."],
    ['Il pleut encore.', 'Il ne pleut plus.', 'Il pleut plus.', 'Il ne pleut encore.'],
    ['Elle mange tout.', 'Elle ne mange rien.', 'Elle mange rien.', 'Elle ne mange tout.'],
    ['Nous sortons toujours.', 'Nous ne sortons jamais.', 'Nous sortons jamais.', 'Nous ne sortons toujours.'],
    ['Tu es sage.', "Tu n'es pas sage.", 'Tu es pas sage.', 'Tu ne es pas sage.'],
  ),
  ...level(4, ['phrase simple', 'phrase complexe'])(
    ['Le chien aboie.', 'phrase simple'],
    ['Le chien aboie quand le facteur arrive.', 'phrase complexe'],
    ['Je mange et je bois.', 'phrase complexe'],
    ["Les enfants jouent dans la cour de l'école.", 'phrase simple'],
    ['Il pleut, nous restons à la maison.', 'phrase complexe'],
    ['Ma grand-mère prépare une délicieuse tarte aux pommes.', 'phrase simple'],
    ["Je crois qu'il va neiger.", 'phrase complexe'],
    ['Le soir, nous regardons les étoiles.', 'phrase simple'],
    ["Elle chante pendant qu'il joue du piano.", 'phrase complexe'],
    ['Mon petit frère dort.', 'phrase simple'],
    ['Tom court, saute et tombe.', 'phrase complexe'],
    ['Après le repas, toute la famille se promène.', 'phrase simple'],
  ),
  ...level(5, ['1', '2', '3'])(
    ['Le bébé dort.', '1'],
    ['Le chat dort et le chien joue.', '2'],
    ['Je pense que tu as raison.', '2'],
    ["Il arrive, pose son sac et s'assoit.", '3'],
    ['Nous partirons quand il fera beau.', '2'],
    ['Les élèves de la classe de CM2 visitent le musée.', '1'],
    ['Elle rit, il chante, ils dansent.', '3'],
    ['Quand la cloche sonne, les enfants sortent.', '2'],
    ['Mon voisin, qui est boulanger, se lève tôt.', '2'],
    ['Léa lit, Tom dessine et Paul écrit.', '3'],
    ['Dans le grand jardin de mamie poussent des tomates.', '1'],
    ["Je sais qu'il viendra si tu l'invites.", '3'],
  ),
];
