import { describe, expect, it } from 'vitest';

import type { FactoryExercise, FactoryRule, Parcel } from '../types';
import { FACTORY_RULES, factoryExamples, isFactorySolution, matchesRule, parcelRoute } from './factory';

const parcel: Parcel = { shape: 'circle', color: 'red' };
const exercise: FactoryExercise = {
  kind: 'factory',
  instruction: '',
  rules: ['red', 'circle'],
  leftOnMatch: [true, false],
  options: ['red', 'circle', 'square'],
  parcels: [parcel],
};

describe('factory rules', () => {
  it('keeps only a few examples, sufficient to distinguish the choices', () => {
    const puzzle: FactoryExercise = {
      ...exercise,
      rules: ['red'],
      leftOnMatch: [true],
      parcels: [
        { color: 'red', shape: 'circle' },
        { color: 'blue', shape: 'circle' },
        { color: 'red', shape: 'square' },
        { color: 'yellow', shape: 'triangle' },
      ],
    };
    const examples = factoryExamples(puzzle, 0);
    expect(examples.length).toBeLessThanOrEqual(6);
    expect(examples.some((item) => matchesRule(item, 'red'))).toBe(true);
    expect(examples.some((item) => !matchesRule(item, 'red'))).toBe(true);
    for (const option of ['circle', 'square'] satisfies readonly FactoryRule[]) {
      expect(examples.some((item) => matchesRule(item, 'red') !== matchesRule(item, option))).toBe(true);
    }
    expect(factoryExamples(puzzle, 7)).toEqual([]);
  });
  it('shows what the rule ignores and near misses, enough to tell it from every other rule', () => {
    const every: Parcel[] = (['circle', 'square', 'triangle'] satisfies Parcel['shape'][]).flatMap((shape) =>
      (['red', 'blue', 'yellow'] satisfies Parcel['color'][]).map((color) => ({ shape, color })),
    );
    for (const target of FACTORY_RULES) {
      const examples = factoryExamples({ ...exercise, rules: [target], leftOnMatch: [true], parcels: every }, 0);
      expect(examples.length).toBeLessThanOrEqual(6);
      for (const rule of FACTORY_RULES.filter((other) => other !== target))
        expect(examples.some((item) => matchesRule(item, target) !== matchesRule(item, rule))).toBe(true);
    }
    const reds = factoryExamples({ ...exercise, rules: ['red'], leftOnMatch: [true], parcels: every }, 0);
    expect(new Set(reds.filter((item) => item.color === 'red').map((item) => item.shape)).size).toBe(3);
  });
  it.each<readonly [FactoryRule, boolean]>([
    ['red', true],
    ['blue', false],
    ['yellow', false],
    ['circle', true],
    ['square', false],
    ['triangle', false],
    ['red-circle', true],
    ['blue-square', false],
  ])('matches %s', (rule, expected) => {
    expect(matchesRule(parcel, rule)).toBe(expected);
  });
  it('requires both parts of a compound condition', () => {
    expect(matchesRule({ color: 'red', shape: 'square' }, 'red-circle')).toBe(false);
    expect(matchesRule({ color: 'blue', shape: 'circle' }, 'red-circle')).toBe(false);
    expect(matchesRule({ color: 'blue', shape: 'square' }, 'blue-square')).toBe(true);
  });
  it('routes parcels through successive machines, including reversed outputs', () => {
    expect(parcelRoute(parcel, exercise.rules, exercise.leftOnMatch)).toBe('GD');
    expect(parcelRoute({ color: 'blue', shape: 'square' }, exercise.rules, exercise.leftOnMatch)).toBe('DG');
  });
  it('checks every rule and its left/right direction', () => {
    expect(isFactorySolution(exercise, ['red', 'circle'], [true, false])).toBe(true);
    expect(isFactorySolution(exercise, ['red'], [true, false])).toBe(false);
    expect(isFactorySolution(exercise, ['red', 'circle'], [true])).toBe(false);
    expect(isFactorySolution(exercise, ['square', 'circle'], [true, false])).toBe(false);
    expect(isFactorySolution(exercise, ['red', 'circle'], [true, true])).toBe(false);
  });
});
