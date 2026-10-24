import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { bridgeLength, crosses, solveBridges } from '@/features/exercises/domain/logic/bridges';
import type { BridgeEdge, BridgeExercise, Difficulty, Position } from '@/features/exercises/domain/types';
import { randomInt, shuffle, type RandomSource } from '@/shared/lib/random';

interface BridgeLevel {
  readonly cols: number;
  readonly rows: number;
  readonly stumps: number;
  readonly planks: number;
  /** Bounds of the shortest solution, counted in single moves (one step, one plank taken or laid). */
  readonly moves: readonly [number, number];
}

/** Bigger rivers, more planks to juggle and longer plans, level after level. */
export const BRIDGE_LEVELS: Record<Difficulty, BridgeLevel> = {
  1: { cols: 4, rows: 3, stumps: 6, planks: 2, moves: [4, 7] },
  2: { cols: 4, rows: 4, stumps: 7, planks: 2, moves: [6, 10] },
  3: { cols: 5, rows: 4, stumps: 8, planks: 3, moves: [8, 13] },
  4: { cols: 5, rows: 5, stumps: 10, planks: 3, moves: [11, 17] },
  5: { cols: 5, rows: 5, stumps: 11, planks: 4, moves: [14, 24] },
};

const ATTEMPTS = 400;

function board(level: BridgeLevel, random: RandomSource): BridgeExercise {
  const start: Position = { col: 0, row: randomInt(random, 0, level.rows - 1) };
  const target: Position = { col: level.cols - 1, row: randomInt(random, 0, level.rows - 1) };
  const free = shuffle(
    random,
    Array.from({ length: level.cols * level.rows }, (_, index) => ({
      col: index % level.cols,
      row: Math.floor(index / level.cols),
    })).filter(({ col }) => col > 0 && col < level.cols - 1),
  );
  const islands = [start, ...free.slice(0, level.stumps - 2), target];
  const exercise: BridgeExercise = {
    kind: 'bridge',
    instruction: 'Aide le castor à rejoindre le drapeau. Il peut ramasser une planche et la reposer plus loin !',
    islands,
    start: 0,
    target: islands.length - 1,
    planks: [],
  };
  const edges = shuffle(
    random,
    islands.flatMap((_island, from) =>
      islands.flatMap((_other, to): BridgeEdge[] =>
        from < to && bridgeLength(exercise, { from, to }) > 0 && bridgeLength(exercise, { from, to }) <= 3
          ? [{ from, to }]
          : [],
      ),
    ),
  );
  // The first plank leaves the start stump, so the beaver always has something to work with.
  const ordered = [
    ...edges.filter((edge) => edge.from === 0),
    ...edges.filter((edge) => edge.from !== 0 && edge.to !== exercise.target),
  ];
  const planks: BridgeEdge[] = [];
  for (const edge of ordered) {
    if (planks.length === level.planks) break;
    if (planks.some((plank) => crosses(exercise, plank, edge))) continue;
    planks.push(edge);
  }
  return { ...exercise, planks };
}

export const bridgesGenerator: ExerciseGenerator<BridgeExercise> = {
  generate(difficulty, random) {
    const level = BRIDGE_LEVELS[difficulty];
    let fallback: BridgeExercise | null = null;
    for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
      const candidate = board(level, random);
      const solution = solveBridges(candidate);
      if (!solution || !solution.some((move) => move.action === 'take')) continue;
      const exercise: BridgeExercise = {
        ...candidate,
        subject: [
          candidate.islands.map(({ col, row }) => `${col},${row}`).join(' '),
          candidate.planks.map(({ from, to }) => `${from}-${to}`).join(' '),
        ].join('|'),
      };
      if (solution.length >= level.moves[0] && solution.length <= level.moves[1]) return exercise;
      fallback ??= exercise;
    }
    if (!fallback) throw new Error('No river crossing found');
    return fallback;
  },
};
