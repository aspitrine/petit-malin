import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import { buildOptions, numberOption } from '@/features/exercises/domain/choice';
import type { ChoiceExercise, Difficulty } from '@/features/exercises/domain/types';
import { pick, randomInt, type RandomSource } from '@/shared/lib/random';
import { graph, type GraphEdge, type GraphNode } from '@/shared/visual/visual';

interface Layout {
  readonly nodes: readonly GraphNode[];
  readonly roads: readonly (readonly [number, number])[];
}

const node = (x: number, y: number, label: string): GraphNode => ({ x, y, label });

const LAYOUTS: Record<4 | 5 | 6, readonly Layout[]> = {
  4: [
    {
      nodes: [node(10, 50, 'A'), node(50, 10, 'B'), node(50, 90, 'C'), node(90, 50, 'D')],
      roads: [
        [0, 1],
        [0, 2],
        [1, 2],
        [1, 3],
        [2, 3],
      ],
    },
    {
      nodes: [node(10, 10, 'A'), node(90, 10, 'B'), node(10, 90, 'C'), node(90, 90, 'D')],
      roads: [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
        [0, 3],
      ],
    },
  ],
  5: [
    {
      nodes: [node(10, 50, 'A'), node(40, 10, 'B'), node(40, 90, 'C'), node(70, 50, 'D'), node(95, 15, 'E')],
      roads: [
        [0, 1],
        [0, 2],
        [1, 3],
        [2, 3],
        [1, 4],
        [3, 4],
        [0, 3],
      ],
    },
    {
      nodes: [node(10, 15, 'A'), node(50, 10, 'B'), node(90, 20, 'C'), node(30, 85, 'D'), node(80, 85, 'E')],
      roads: [
        [0, 1],
        [1, 2],
        [0, 3],
        [1, 3],
        [1, 4],
        [2, 4],
        [3, 4],
      ],
    },
  ],
  6: [
    {
      nodes: [
        node(10, 15, 'A'),
        node(50, 10, 'B'),
        node(90, 15, 'C'),
        node(10, 85, 'D'),
        node(50, 90, 'E'),
        node(90, 85, 'F'),
      ],
      roads: [
        [0, 1],
        [1, 2],
        [0, 3],
        [1, 4],
        [2, 5],
        [3, 4],
        [4, 5],
        [0, 4],
        [2, 4],
      ],
    },
  ],
};

/** Every way to link all the houses with exactly `nodes - 1` roads (small graphs only). */
export function spanningCosts(count: number, edges: readonly GraphEdge[]): number[] {
  const costs: number[] = [];
  const choose = (start: number, picked: readonly GraphEdge[]) => {
    if (picked.length === count - 1) {
      const parent = Array.from({ length: count }, (_, index) => index);
      const find = (index: number): number => (parent[index] === index ? index : find(parent[index] ?? index));
      for (const edge of picked) parent[find(edge.from)] = find(edge.to);
      const roots = new Set(Array.from({ length: count }, (_, index) => find(index)));
      if (roots.size === 1) costs.push(picked.reduce((total, edge) => total + edge.weight, 0));
      return;
    }
    edges.slice(start).forEach((edge, offset) => choose(start + offset + 1, [...picked, edge]));
  };
  choose(0, []);
  return costs;
}

/** Costs of every road from `from` to `to` that never visits a house twice. */
export function pathCosts(edges: readonly GraphEdge[], from: number, to: number): number[] {
  const costs: number[] = [];
  const walk = (at: number, visited: ReadonlySet<number>, cost: number) => {
    if (at === to) {
      costs.push(cost);
      return;
    }
    for (const edge of edges) {
      const next = edge.from === at ? edge.to : edge.to === at ? edge.from : null;
      if (next !== null && !visited.has(next)) walk(next, new Set([...visited, next]), cost + edge.weight);
    }
  };
  walk(from, new Set([from]), 0);
  return costs;
}

const LEVELS: Record<Difficulty, { size: 4 | 5 | 6; question: 'path' | 'tree' }> = {
  1: { size: 4, question: 'path' },
  2: { size: 5, question: 'path' },
  3: { size: 4, question: 'tree' },
  4: { size: 5, question: 'tree' },
  5: { size: 6, question: 'tree' },
};

/** CS Unplugged's muddy city: the shortest route, then the cheapest roads that still link every house. */
export const muddyCityGenerator: ExerciseGenerator<ChoiceExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): ChoiceExercise {
    const { size, question } = LEVELS[difficulty];
    const layout = pick(random, LAYOUTS[size]);
    const edges = layout.roads.map(([from, to]) => ({ from, to, weight: randomInt(random, 1, 6) }));
    const last = layout.nodes.length - 1;
    const costs = question === 'path' ? pathCosts(edges, 0, last) : spanningCosts(layout.nodes.length, edges);
    const best = Math.min(...costs);
    const others = [...new Set(costs)].filter((cost) => cost > best).sort((a, b) => a - b);
    const correct = numberOption(best);
    const instruction =
      question === 'path'
        ? `Combien de pavés faut-il au minimum pour aller de la maison A à la maison ${layout.nodes[last]?.label ?? ''} ?`
        : 'On pave des rues pour relier toutes les maisons entre elles. Combien de pavés au minimum ?';
    return {
      kind: 'choice',
      instruction,
      prompt: [graph(layout.nodes, edges)],
      options: buildOptions(
        random,
        correct,
        [...others, best + 1, best + 2, best - 1].filter((cost) => cost > 0).map(numberOption),
        4,
      ),
      correctOptionId: correct.id,
      subject: JSON.stringify(edges),
    };
  },
};
