import { describe, expect, it } from 'vitest';

import { CATEGORIES } from '@/features/catalog/domain/categories';
import type { GameDefinition } from '@/features/catalog/domain/types';
import { evaluateAnswer } from '@/features/exercises/domain/evaluate';
import { isEventsSolution } from '@/features/exercises/domain/events';
import { cellKey, shortestPath, isInside, samePosition } from '@/features/exercises/domain/grid';
import { solveBridges } from '@/features/exercises/domain/logic/bridges';
import { solveDebug } from '@/features/exercises/domain/logic/debug';
import { solveTrain } from '@/features/exercises/domain/logic/train';
import { solveTreasure } from '@/features/exercises/domain/logic/treasure';
import { memorySolution } from '@/features/exercises/domain/memory';
import { cellsOf, HERO_ID, isSolved, solveParking } from '@/features/exercises/domain/parking';
import { sortSolution } from '@/features/exercises/domain/sort';
import {
  DIFFICULTIES,
  type Answer,
  type ChoiceExercise,
  type GridExercise,
  type OrderExercise,
  type Exercise,
  type ParkingExercise,
  type MemoryExercise,
  type PathExercise,
  type SortExercise,
  type SpellingExercise,
} from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { DEFAULT_GAMES } from '.';

const SEEDS = Array.from({ length: 40 }, (_, index) => index + 1);

/** Searching parking solutions is costly: fewer seeds for it. */
const SEED_COUNT: Partial<Record<string, number>> = { parking: 12 };

function solutionOf(exercise: Exercise): Answer {
  switch (exercise.kind) {
    case 'events':
      return { kind: 'events', rules: exercise.solution };
    case 'dance':
      return { kind: 'dance', motif: exercise.motif, repetitions: exercise.repetitions };
    case 'factory':
      return { kind: 'factory', rules: exercise.rules, leftOnMatch: exercise.leftOnMatch };
    case 'bridge':
      return { kind: 'bridge', moves: solveBridges(exercise) ?? [] };
    case 'debug':
      return { kind: 'debug', program: solveDebug(exercise) ?? [] };
    case 'code':
      return { kind: 'code', program: exercise.solution };
    case 'train':
      return { kind: 'train', wagons: solveTrain(exercise) };
    case 'treasure':
      return { kind: 'treasure', guesses: solveTreasure(exercise) };
    case 'choice':
      return { kind: 'choice', optionId: exercise.correctOptionId };
    case 'path':
      return { kind: 'path', moves: shortestPath(exercise, exercise.start, exercise.target) ?? [] };
    case 'spelling':
      return { kind: 'spelling', letters: exercise.word.split('') };
    case 'order':
      return { kind: 'order', pieces: exercise.solution };
    case 'grid':
      return { kind: 'grid', cells: exercise.solution };
    case 'parking':
      return { kind: 'parking', moves: solveParking(exercise) ?? [] };
    case 'sort':
      return { kind: 'sort', placements: sortSolution(exercise) };
    case 'memory':
      return { kind: 'memory', pairs: memorySolution(exercise) };
  }
}

function choiceProblems(exercise: ChoiceExercise): string[] {
  const ids = exercise.options.map((option) => option.id);
  return [
    ...(ids.length < 2 ? ['fewer than 2 options'] : []),
    ...(new Set(ids).size !== ids.length ? ['duplicate options'] : []),
    ...(ids.includes(exercise.correctOptionId) ? [] : ['correct option missing']),
  ];
}

function pathProblems(exercise: PathExercise): string[] {
  return [
    ...(samePosition(exercise.start, exercise.target) ? ['start is the target'] : []),
    ...exercise.obstacles
      .filter(
        (obstacle) =>
          !isInside(exercise, obstacle) ||
          samePosition(obstacle, exercise.start) ||
          samePosition(obstacle, exercise.target),
      )
      .map((obstacle) => `misplaced obstacle ${obstacle.col},${obstacle.row}`),
  ];
}

function spellingProblems(exercise: SpellingExercise): string[] {
  const remaining = [...exercise.tiles];
  return exercise.word.split('').flatMap((letter) => {
    const index = remaining.indexOf(letter);
    if (index < 0) return [`missing tile ${letter}`];
    remaining.splice(index, 1);
    return [];
  });
}

function orderProblems(exercise: OrderExercise): string[] {
  const remaining = [...exercise.tiles];
  const missing = exercise.solution.flatMap((piece) => {
    const index = remaining.indexOf(piece);
    if (index < 0) return [`missing tile ${piece}`];
    remaining.splice(index, 1);
    return [];
  });
  return [
    ...(exercise.solution.length < 2 ? ['fewer than 2 pieces'] : []),
    ...missing,
    ...(exercise.tiles.join('|') === exercise.solution.join('|') ? ['tiles already in order'] : []),
  ];
}

function gridProblems(exercise: GridExercise): string[] {
  const cells = [...exercise.given, ...exercise.solution];
  const keys = cells.map(cellKey);
  return [
    ...(exercise.solution.length === 0 ? ['nothing to colour'] : []),
    ...(cells.some((cell) => !isInside({ ...exercise, obstacles: [] }, cell)) ? ['cell outside the grid'] : []),
    ...(new Set(keys).size !== keys.length ? ['cell given twice or already coloured'] : []),
  ];
}

function parkingProblems(exercise: ParkingExercise): string[] {
  const cells = exercise.vehicles.flatMap(cellsOf);
  const keys = cells.map(({ col, row }) => `${col},${row}`);
  const hero = exercise.vehicles.find((vehicle) => vehicle.id === HERO_ID);
  return [
    ...(cells.some(({ col, row }) => col < 0 || row < 0 || col >= exercise.size || row >= exercise.size)
      ? ['vehicle outside the board']
      : []),
    ...(new Set(keys).size !== keys.length ? ['overlapping vehicles'] : []),
    ...(hero?.axis === 'horizontal' ? [] : ['no horizontal hero']),
    ...(isSolved(exercise) ? ['already solved'] : []),
    ...(solveParking(exercise)?.length === exercise.minMoves ? [] : ['minMoves is not the shortest solution']),
  ];
}

function sortProblems(exercise: SortExercise): string[] {
  const ids = exercise.items.map((item) => item.id);
  const expected = exercise.bins.reduce((total, bin) => total + bin.expects.length, 0);
  return [
    ...(new Set(ids).size !== ids.length ? ['duplicate items'] : []),
    ...(sortSolution(exercise).length === expected ? [] : ['not enough items for the bins']),
    ...(exercise.bins.length === 0 ? ['no bin'] : []),
  ];
}

function memoryProblems(exercise: MemoryExercise): string[] {
  const counts = new Map<string, number>();
  for (const card of exercise.cards) counts.set(card.pair, (counts.get(card.pair) ?? 0) + 1);
  return [
    ...([...counts.values()].every((count) => count === 2) ? [] : ['a card without its pair']),
    ...(exercise.cards.length < 4 ? ['fewer than 2 pairs'] : []),
  ];
}

function kindProblems(exercise: Exercise): string[] {
  switch (exercise.kind) {
    case 'events':
      return isEventsSolution(exercise, exercise.solution) ? [] : ['unsolvable event program'];
    case 'dance':
      return exercise.motif.length > 0 ? [] : ['empty dance'];
    case 'factory':
      return exercise.rules.every((rule) => exercise.options.includes(rule)) ? [] : ['missing factory rule'];
    case 'bridge':
      return solveBridges(exercise) === null ? ['unreachable river bank'] : [];
    case 'debug':
      return solveDebug(exercise) === null ? ['unrepairable program'] : [];
    case 'code':
      return pathProblems({ ...exercise, kind: 'path', maxMoves: 0 });
    case 'train':
      return new Set(exercise.wagons).size === exercise.wagons.length ? [] : ['duplicate wagon'];
    case 'treasure':
      return solveTreasure(exercise).length <= exercise.maxGuesses ? [] : ['too few guesses'];
    case 'choice':
      return choiceProblems(exercise);
    case 'path':
      return pathProblems(exercise);
    case 'spelling':
      return spellingProblems(exercise);
    case 'order':
      return orderProblems(exercise);
    case 'grid':
      return gridProblems(exercise);
    case 'parking':
      return parkingProblems(exercise);
    case 'sort':
      return sortProblems(exercise);
    case 'memory':
      return memoryProblems(exercise);
  }
}

/** Lists what is wrong with an exercise; an empty list means it is well formed. */
function problemsOf(exercise: Exercise): string[] {
  return [...(exercise.instruction.length === 0 ? ['empty instruction'] : []), ...kindProblems(exercise)];
}

describe('default games', () => {
  it('have unique ids and known categories', () => {
    const ids = DEFAULT_GAMES.map((game) => game.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const game of DEFAULT_GAMES) {
      expect(game.minAge).toBeGreaterThanOrEqual(3);
      expect(game.minAge).toBeLessThanOrEqual(10);
      expect(CATEGORIES.map((category) => category.id)).toContain(game.category);
    }
  });

  it('cover every category', () => {
    for (const category of CATEGORIES) {
      expect(DEFAULT_GAMES.some((game) => game.category === category.id)).toBe(true);
    }
  });

  describe.each(DEFAULT_GAMES.map((game): readonly [string, GameDefinition] => [game.id, game]))('%s', (_, game) => {
    it.each(DIFFICULTIES)('generates well-formed, solvable exercises at level %i', (difficulty) => {
      for (const seed of SEEDS.slice(0, SEED_COUNT[game.id] ?? SEEDS.length)) {
        const exercise = game.generator.generate(difficulty, createSeededRandom(seed));
        expect(problemsOf(exercise)).toEqual([]);
        expect(evaluateAnswer(exercise, solutionOf(exercise))).toBe(true);
      }
    });

    it('is deterministic for a given seed', () => {
      expect(game.generator.generate(2, createSeededRandom(9))).toEqual(
        game.generator.generate(2, createSeededRandom(9)),
      );
    });
  });
});
