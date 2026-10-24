import { describe, expect, it } from 'vitest';

import { DIFFICULTIES, type Difficulty } from '@/features/exercises/domain/types';
import { createSeededRandom } from '@/shared/lib/random';

import { COUNTS, CUBE_NETS, SOLID_NAMES, solidsGenerator } from './solidsGame';

const generate = (level: Difficulty, seed: number) => solidsGenerator.generate(level, createSeededRandom(seed));

describe('solidsGenerator', () => {
  it.each(DIFFICULTIES)('level %i offers different answers, the right one among them', (level) => {
    for (let seed = 1; seed <= 60; seed++) {
      const exercise = generate(level, seed);
      const ids = exercise.options.map((option) => option.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids).toContain(exercise.correctOptionId);
    }
  });

  it('names the solid shown', () => {
    const exercise = generate(1, 3);
    const shown = exercise.prompt[0];
    expect(exercise.correctOptionId).toBe(shown?.kind === 'solid' ? SOLID_NAMES[shown.solid] : '');
  });

  it('counts the faces of the polyhedron shown', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const exercise = generate(2, seed);
      const shown = exercise.prompt[0];
      const kind = shown?.kind === 'solid' ? shown.solid : 'sphere';
      const counts =
        kind === 'cube' || kind === 'cuboid' || kind === 'pyramid' || kind === 'prism' ? COUNTS[kind] : null;
      expect(Number(exercise.correctOptionId)).toBe(counts?.faces);
    }
  });

  it('obeys Euler: faces + vertices = edges + 2', () => {
    for (const { faces, edges, vertices } of Object.values(COUNTS)) expect(faces + vertices).toBe(edges + 2);
  });

  it('shows nets made of six squares, folding or not', () => {
    for (const net of CUBE_NETS) expect(net.cells).toHaveLength(6);
    expect(CUBE_NETS.filter((net) => net.folds).length).toBeGreaterThanOrEqual(5);
    expect(CUBE_NETS.filter((net) => !net.folds).length).toBeGreaterThanOrEqual(5);
    expect(
      generate(5, 1)
        .options.map((option) => option.id)
        .sort(),
    ).toEqual(['non', 'oui']);
  });
});
