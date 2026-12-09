import type { PictureId } from '@/shared/visual/visual';

import type { EventEffect, EventRule, EventSignal, EventsExercise } from './types';

/** Bound cyclic scripts without freezing the app, including scripts that emit several events at once. */
export const MAX_EVENT_EFFECTS = 12;

export function runEvents(
  rules: readonly EventRule[],
  touch: PictureId,
): { readonly effects: readonly EventEffect[]; readonly looped: boolean } {
  const pending: EventSignal[] = [{ actor: touch, action: null }];
  const effects: EventEffect[] = [];
  while (pending.length > 0) {
    const signal = pending.shift();
    if (!signal) break;
    for (const rule of rules) {
      if (rule.trigger.actor !== signal.actor || rule.trigger.action !== signal.action) continue;
      if (effects.length >= MAX_EVENT_EFFECTS) return { effects, looped: true };
      effects.push(rule.effect);
      pending.push(rule.effect);
    }
  }
  return { effects, looped: false };
}

export function sameEventEffects(actual: readonly EventEffect[], expected: readonly EventEffect[]): boolean {
  return (
    actual.length === expected.length &&
    actual.every((effect, index) => {
      const goal = expected[index];
      return goal?.actor === effect.actor && goal.action === effect.action;
    })
  );
}

export function isEventsSolution(exercise: EventsExercise, rules: readonly EventRule[]): boolean {
  if (rules.length === 0 || rules.length > exercise.maxRules) return false;
  if (
    rules.some(
      (rule) =>
        !exercise.actors.includes(rule.trigger.actor) ||
        !exercise.actors.includes(rule.effect.actor) ||
        !exercise.actions.includes(rule.effect.action) ||
        (rule.trigger.action !== null && !exercise.actions.includes(rule.trigger.action)),
    )
  )
    return false;
  return exercise.goals.every((goal) => {
    const run = runEvents(rules, goal.touch);
    return !run.looped && sameEventEffects(run.effects, goal.effects);
  });
}
