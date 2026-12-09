import { describe, expect, it } from 'vitest';

import { evaluateAnswer } from './evaluate';
import { isEventsSolution, MAX_EVENT_EFFECTS, runEvents, sameEventEffects } from './events';
import type { EventRule, EventsExercise } from './types';

const rules: readonly EventRule[] = [
  { trigger: { actor: 'cat', action: null }, effect: { actor: 'dog', action: 'saute' } },
  { trigger: { actor: 'dog', action: 'saute' }, effect: { actor: 'frog', action: 'danse' } },
];
const exercise: EventsExercise = {
  kind: 'events',
  instruction: 'Programme',
  actors: ['cat', 'dog', 'frog'],
  actions: ['saute', 'danse'],
  maxRules: 2,
  solution: rules,
  goals: [
    {
      touch: 'cat',
      effects: [
        { actor: 'dog', action: 'saute' },
        { actor: 'frog', action: 'danse' },
      ],
    },
    { touch: 'dog', effects: [] },
    { touch: 'frog', effects: [] },
  ],
};

describe('event programs', () => {
  it('executes chained actions independently of script order and distinguishes a touch from an action', () => {
    expect(runEvents(rules, 'cat')).toEqual({ effects: exercise.goals[0]?.effects, looped: false });
    expect(runEvents([...rules.slice(1), ...rules.slice(0, 1)], 'cat')).toEqual(runEvents(rules, 'cat'));
    expect(runEvents(rules, 'dog').effects).toEqual([]);
    expect(isEventsSolution(exercise, rules)).toBe(true);
    expect(evaluateAnswer(exercise, { kind: 'events', rules })).toBe(true);
    expect(evaluateAnswer(exercise, { kind: 'choice', optionId: 'cat' })).toBe(false);
  });

  it('rejects programs that only pass the first mission or trigger the wrong reaction', () => {
    const wrongTouch: readonly EventRule[] = [
      { trigger: { actor: 'dog', action: null }, effect: { actor: 'frog', action: 'danse' } },
    ];
    expect(isEventsSolution({ ...exercise, maxRules: 3 }, [...rules, ...wrongTouch])).toBe(false);
    expect(isEventsSolution(exercise, rules.slice(0, 1))).toBe(false);
    expect(isEventsSolution(exercise, [])).toBe(false);
    expect(isEventsSolution(exercise, [...rules, ...rules])).toBe(false);
    expect(sameEventEffects([{ actor: 'dog', action: 'danse' }], [{ actor: 'dog', action: 'saute' }])).toBe(false);
    expect(sameEventEffects([{ actor: 'cat', action: 'saute' }], [{ actor: 'dog', action: 'saute' }])).toBe(false);
  });

  it('rejects actors and actions outside the available blocks', () => {
    const invalid: readonly EventRule[] = [
      { trigger: { actor: 'apple', action: null }, effect: { actor: 'dog', action: 'saute' } },
      { trigger: { actor: 'cat', action: null }, effect: { actor: 'apple', action: 'saute' } },
      { trigger: { actor: 'cat', action: null }, effect: { actor: 'dog', action: 'court' } },
      { trigger: { actor: 'cat', action: 'court' }, effect: { actor: 'dog', action: 'saute' } },
    ];
    for (const rule of invalid) expect(isEventsSolution(exercise, [rule])).toBe(false);
  });

  it('executes all matching handlers and bounds cycles instead of freezing', () => {
    const cycle: readonly EventRule[] = [
      { trigger: { actor: 'cat', action: null }, effect: { actor: 'dog', action: 'saute' } },
      { trigger: { actor: 'dog', action: 'saute' }, effect: { actor: 'dog', action: 'saute' } },
    ];
    expect(runEvents(cycle, 'cat').looped).toBe(true);
    expect(runEvents(cycle, 'cat').effects).toHaveLength(MAX_EVENT_EFFECTS);
    expect(isEventsSolution(exercise, cycle)).toBe(false);
    expect(
      runEvents(
        [rules[0], rules[0]].filter((rule): rule is EventRule => rule !== undefined),
        'cat',
      ).effects,
    ).toHaveLength(2);
  });
});
