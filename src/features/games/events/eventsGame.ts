import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, EventEffect, EventRule, EventsExercise } from '@/features/exercises/domain/types';
import { at } from '@/shared/lib/collections';
import { sample, shuffle } from '@/shared/lib/random';
import type { EventAction, PictureId } from '@/shared/visual/visual';

const ANIMALS: readonly PictureId[] = ['cat', 'dog', 'frog', 'hen', 'cow', 'rabbit', 'sheep', 'owl'];
const ACTIONS: readonly EventAction[] = ['saute', 'tourne', 'chante', 'danse', 'dort', 'court'];
const ACTORS: Record<Difficulty, number> = { 1: 2, 2: 3, 3: 3, 4: 3, 5: 4 };

export const eventsGenerator: ExerciseGenerator<EventsExercise> = {
  generate(difficulty, random) {
    const actors = sample(random, ANIMALS, ACTORS[difficulty]);
    const actions = sample(random, ACTIONS, difficulty >= 3 ? 3 : 2);
    const first = at(actors, 0);
    const second = at(actors, 1);
    const effect = (index: number, action: number): EventEffect => ({
      actor: at(actors, index),
      action: at(actions, action),
    });
    let solution: EventRule[];
    let targets: readonly (readonly EventEffect[])[];
    switch (difficulty) {
      case 1:
        solution = [{ trigger: { actor: first, action: null }, effect: effect(1, 0) }];
        targets = [[effect(1, 0)], []];
        break;
      case 2:
      case 3: {
        const a = difficulty === 2 ? effect(0, 0) : effect(1, 0);
        const b = difficulty === 2 ? effect(1, 1) : effect(0, 1);
        solution = [
          { trigger: { actor: first, action: null }, effect: a },
          { trigger: { actor: second, action: null }, effect: b },
        ];
        targets = [[a], [b], []];
        break;
      }
      case 4:
      case 5: {
        const chain = actors.slice(1).map((actor, index): EventEffect => ({ actor, action: at(actions, index) }));
        solution = chain.map((output, index) => ({
          trigger: index === 0 ? { actor: first, action: null } : at(chain, index - 1),
          effect: output,
        }));
        targets = actors.map((_, index) => (index === 0 ? chain : []));
        break;
      }
    }
    return {
      kind: 'events',
      instruction: 'Programme les réactions des animaux. Ton programme doit réussir toutes les missions.',
      actors: shuffle(random, actors),
      actions: shuffle(random, actions),
      maxRules: solution.length,
      goals: actors.map((touch, index) => ({ touch, effects: at(targets, index) })),
      solution: shuffle(random, solution),
      subject: JSON.stringify({ solution, targets }),
    };
  },
};
