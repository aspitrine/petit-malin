import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, OrderExercise } from '@/features/exercises/domain/types';
import { pick, scramble, type RandomSource } from '@/shared/lib/random';

type Sequence = readonly string[];

/** Life, days and seasons first, then how things changed through history (oldest first). */
export const TIMELINES: Record<Difficulty, readonly Sequence[]> = {
  1: [
    ['matin', 'midi', 'soir'],
    ['bébé', 'enfant', 'adulte'],
    ['graine', 'pousse', 'fleur'],
    ['œuf', 'poussin', 'poule'],
    ['petit-déjeuner', 'déjeuner', 'dîner'],
    ['hier', 'aujourd’hui', 'demain'],
    ['se réveiller', 's’habiller', 'partir à l’école'],
    ['chaton', 'jeune chat', 'vieux chat'],
    ['nuage', 'pluie', 'flaque'],
  ],
  2: [
    ['œuf', 'chenille', 'chrysalide', 'papillon'],
    ['bébé', 'enfant', 'adulte', 'personne âgée'],
    ['graine', 'pousse', 'fleur', 'fruit'],
    ['œuf', 'têtard', 'petite grenouille', 'grenouille'],
    ['printemps', 'été', 'automne', 'hiver'],
    ['matin', 'midi', 'après-midi', 'soir'],
    ['semer', 'arroser', 'pousser', 'récolter'],
    ['janvier', 'avril', 'juillet', 'octobre'],
    ['pâte', 'cuisson', 'gâteau', 'goûter'],
  ],
  3: [
    ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
    ['bébé', 'enfant', 'adolescent', 'adulte', 'personne âgée'],
    ['matin', 'midi', 'après-midi', 'soir', 'nuit'],
    ['graine', 'germe', 'plante', 'fleur', 'fruit'],
    ['CP', 'CE1', 'CE2', 'CM1', 'CM2'],
    ['mars', 'mai', 'juillet', 'septembre', 'novembre'],
    ['œuf', 'têtard', 'têtard à pattes', 'petite grenouille', 'grenouille'],
    ['labourer', 'semer', 'arroser', 'récolter', 'manger'],
    ['naissance', 'premiers pas', 'école', 'premier travail', 'retraite'],
  ],
  4: [
    ['à pied', 'à cheval', 'en train à vapeur', 'en avion'],
    ['feu', 'bougie', 'lampe à pétrole', 'ampoule électrique'],
    ['messager à cheval', 'lettre par la poste', 'téléphone fixe', 'téléphone portable'],
    ['feu de camp', 'four à bois', 'cuisinière à gaz', 'four à micro-ondes'],
    ['hommes préhistoriques', 'Gaulois', 'chevaliers', 'rois de Versailles'],
    ['papyrus', 'livre imprimé', 'journal', 'tablette numérique'],
    ['grotte', 'hutte', 'château fort', 'gratte-ciel'],
    ['dinosaures', 'mammouths', 'Romains', 'voitures'],
    ['flûte en os', 'gramophone', 'radio', 'smartphone'],
  ],
  5: [
    ['dinosaures', 'hommes préhistoriques', 'Gaulois', 'chevaliers', 'avions'],
    ['grotte de Lascaux', 'pyramides', 'châteaux forts', 'Versailles', 'tour Eiffel'],
    ['feu', 'bougie', 'lampe à pétrole', 'ampoule', 'lampe LED'],
    ['à pied', 'à cheval', 'diligence', 'train à vapeur', 'avion'],
    ['messager', 'lettre', 'télégraphe', 'téléphone', 'internet'],
    ['tablette d’argile', 'parchemin', 'livre imprimé', 'machine à écrire', 'ordinateur'],
    ['Vercingétorix', 'Charlemagne', 'Louis XIV', 'Napoléon', 'Neil Armstrong'],
    ['char à bœufs', 'carrosse', 'bicyclette', 'voiture', 'fusée'],
    ['silex taillé', 'épée en fer', 'armure de chevalier', 'machine à vapeur', 'robot'],
  ],
};

const INSTRUCTIONS: Record<Difficulty, string> = {
  1: 'Range dans l’ordre où cela arrive.',
  2: 'Range dans l’ordre où cela arrive.',
  3: 'Range dans l’ordre où cela arrive.',
  4: 'Range du plus ancien au plus récent.',
  5: 'Range du plus ancien au plus récent.',
};

export const timelineGenerator: ExerciseGenerator<OrderExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): OrderExercise {
    const sequence = pick(random, TIMELINES[difficulty]);
    return {
      kind: 'order',
      instruction: INSTRUCTIONS[difficulty],
      prompt: [],
      solution: sequence,
      tiles: scramble(random, sequence),
      separator: '→',
      subject: sequence.join(' '),
    };
  },
};
