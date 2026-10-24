import { animateExample } from '@/features/exercises/domain/exampleAnimation';
import type { Difficulty, Exercise } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import type { GameDefinition } from '../domain/types';

/** A real exercise from this game's generator, independent of the active session and its random source. */
export function getGameDemo(game: GameDefinition, level: Difficulty, current: Exercise): Exercise | undefined {
  const random = createSeededRandom(7183 + level);
  let fallback: Exercise | undefined;
  for (let attempt = 0; attempt < 20; attempt++) {
    const example = game.generator.generate(level, random);
    if (JSON.stringify(example) === JSON.stringify(current)) continue;
    if (example.subject === undefined || example.subject !== current.subject) return animateExample(example);
    // Some subjects describe the whole skill (e.g. "find the right angle"), not a unique diagram.
    fallback ??= example;
  }
  return fallback ? animateExample(fallback) : undefined;
}
