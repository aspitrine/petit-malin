import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { DIRECTIONS, shortestPath } from '@/features/exercises/domain/grid';
import { isDebugSolution } from '@/features/exercises/domain/logic/debug';
import type { DebugExercise } from '@/features/exercises/domain/types';
import { pick, randomInt } from '@/shared/lib/random';

import { robotPathGenerator } from '../robotPath/robotPathGame';

export const debugRobotGenerator: ExerciseGenerator<DebugExercise> = {
  generate(level, random) {
    const path = robotPathGenerator.generate(level, random);
    const solution = shortestPath(path, path.start, path.target) ?? [];
    const index = randomInt(random, 0, solution.length - 1);
    const wrong = pick(
      random,
      DIRECTIONS.filter((direction) => direction !== solution[index]),
    );
    const program = solution.map((move, position) => (position === index ? wrong : move));
    const exercise: DebugExercise = {
      kind: 'debug',
      instruction: 'Une seule flèche est fausse. Observe le bug, puis change cette flèche pour réparer le robot !',
      cols: path.cols,
      rows: path.rows,
      start: path.start,
      target: path.target,
      obstacles: path.obstacles,
      program,
      subject: `${JSON.stringify(path)}:${program.join('-')}`,
    };
    // Restoring the single changed instruction always repairs this exercise.
    if (!isDebugSolution(exercise, solution)) throw new Error('Invalid robot repair');
    return exercise;
  },
};
