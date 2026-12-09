import { describe, expect, it, vi } from 'vitest';

import { GameCatalog } from '@/features/catalog/application/GameCatalog';
import type { Answer, Difficulty } from '@/features/exercises/domain/types';
import { eventsGenerator } from '@/features/games/events/eventsGame';
import { createSeededRandom, type RandomSource } from '@/shared/lib/random';
import { defined } from '@/shared/test/assert';
import { choiceExercise, createTestGame } from '@/test/testUtils';

import {
  DEFAULT_SESSION_OPTIONS,
  GameSessionService,
  InvalidSessionTransitionError,
  MAX_REGENERATIONS,
  NURSERY_ROUNDS,
  subjectOf,
} from './GameSessionService';

const right: Answer = { kind: 'choice', optionId: 'a' };
const wrong: Answer = { kind: 'choice', optionId: 'b' };

function createService(options = {}, game = createTestGame()) {
  return new GameSessionService(new GameCatalog([game]), createSeededRandom(1), options);
}

describe('GameSessionService', () => {
  it('lets the child debug event programs until every mission succeeds', () => {
    const service = createService({}, createTestGame({ generator: eventsGenerator }));
    let state = service.start('test-game', 5);
    for (let attempt = 0; attempt < 6; attempt++) state = service.submit(state, { kind: 'events', rules: [] });
    expect(state.status).toBe('retry');
    expect(state.rounds).toEqual([]);
    if (state.exercise.kind !== 'events') throw new Error('Expected events');
    expect(service.submit(state, { kind: 'events', rules: state.exercise.solution }).status).toBe('correct');
  });

  it('starts on the first round, waiting for an answer', () => {
    const state = createService().start('test-game', 2);
    expect(state).toMatchObject({
      gameId: 'test-game',
      difficulty: 2,
      roundIndex: 0,
      status: 'answering',
      attempts: 0,
      rounds: [],
    });
    expect(state.totalRounds).toBe(DEFAULT_SESSION_OPTIONS.roundsPerSession);
  });

  it('passes the difficulty and random source to the generator', () => {
    const generate = vi.fn(() => choiceExercise());
    const random = createSeededRandom(5);
    new GameSessionService(new GameCatalog([createTestGame({ generator: { generate } })]), random).start(
      'test-game',
      3,
    );
    expect(generate).toHaveBeenCalledWith(3, random);
  });

  it('throws for an unknown game', () => {
    expect(() => createService().start('nope', 1)).toThrow('Unknown game');
  });

  it('refuses a level outside the game', () => {
    expect(() => createService().start('test-game', 6)).toThrow(RangeError);
  });

  it('keeps a fixed puzzle available after any number of wrong answers and completes only on success', () => {
    const exercise = choiceExercise();
    const generate = vi.fn(() => exercise);
    const service = createService(
      {},
      createTestGame({
        generator: { generate },
        fixedLevels: [{ id: 'puzzle-1', difficulty: 3, exercise }],
      }),
    );
    let state = service.start('test-game', 1);
    expect(state.difficulty).toBe(3);
    expect(state.totalRounds).toBe(1);
    expect(generate).not.toHaveBeenCalled();
    for (let attempt = 0; attempt < 10; attempt++) state = service.submit(state, wrong);
    expect(state.status).toBe('retry');
    expect(state.exercise).toBe(exercise);
    expect(service.isComplete(state)).toBe(false);
    const correct = service.submit(state, right);
    expect(service.isComplete(correct)).toBe(true);
    expect(service.next(correct).status).toBe('finished');
    expect(service.summarize(correct)).toMatchObject({ fixedLevel: { id: 'puzzle-1', next: null } });
  });

  it('marks a first-try success', () => {
    const service = createService();
    const state = service.submit(service.start('test-game', 1), right);
    expect(state.status).toBe('correct');
    expect(state.rounds).toEqual([{ correct: true, attempts: 1 }]);
  });

  it('lets the child retry after a mistake, then succeed', () => {
    const service = createService();
    const retry = service.submit(service.start('test-game', 1), wrong);
    expect(retry.status).toBe('retry');
    expect(retry.rounds).toEqual([]);
    const success = service.submit(retry, right);
    expect(success.status).toBe('correct');
    expect(success.rounds).toEqual([{ correct: true, attempts: 2 }]);
  });

  it('reveals the solution once attempts are exhausted', () => {
    const service = createService();
    let state = service.start('test-game', 1);
    state = service.submit(service.submit(state, wrong), wrong);
    expect(state.status).toBe('revealed');
    expect(state.rounds).toEqual([{ correct: false, attempts: 2 }]);
  });

  it('keeps nursery sessions short and never reveals the answer to a toddler', () => {
    const service = createService({}, createTestGame({ minAge: 3 }));
    let state = service.start('test-game', 1);
    expect(state.totalRounds).toBe(NURSERY_ROUNDS);
    for (let attempt = 0; attempt < 5; attempt++) state = service.submit(state, wrong);
    expect(state.status).toBe('retry');
    expect(service.submit(state, right).status).toBe('correct');
  });

  it('honours a custom number of attempts', () => {
    const service = createService({ maxAttempts: 1 });
    expect(service.submit(service.start('test-game', 1), wrong).status).toBe('revealed');
  });

  it('refuses answers once the round is over', () => {
    const service = createService();
    const done = service.submit(service.start('test-game', 1), right);
    expect(() => service.submit(done, right)).toThrow(InvalidSessionTransitionError);
  });

  it('refuses to skip a round that is not over', () => {
    const service = createService();
    expect(() => service.next(service.start('test-game', 1))).toThrow(
      'Cannot go to next round while session is "answering"',
    );
  });

  it('moves to a fresh round', () => {
    const service = createService();
    const first = service.submit(service.start('test-game', 1), right);
    const second = service.next(first);
    expect(second).toMatchObject({ roundIndex: 1, status: 'answering', attempts: 0 });
    expect(second.exercise.instruction).toBe('Question 2');
  });

  it('finishes after the last round and summarizes', () => {
    const service = createService({ roundsPerSession: 2 });
    let state = service.start('test-game', 2);
    state = service.next(service.submit(state, right));
    state = service.submit(service.submit(state, wrong), wrong);
    state = service.next(state);
    expect(state.status).toBe('finished');
    expect(service.summarize(state)).toEqual({
      gameId: 'test-game',
      difficulty: 2,
      rounds: [
        { correct: true, attempts: 1 },
        { correct: false, attempts: 2 },
      ],
    });
  });

  it('is complete as soon as the last round is played, before moving on', () => {
    const service = createService({ roundsPerSession: 1 });
    const started = service.start('test-game', 1);
    expect(service.isComplete(started)).toBe(false);
    const answered = service.submit(started, right);
    expect(answered.status).toBe('correct');
    expect(service.isComplete(answered)).toBe(true);
    expect(service.summarize(answered).rounds).toEqual([{ correct: true, attempts: 1 }]);
  });

  it('refuses to summarize an unfinished session', () => {
    const service = createService();
    expect(() => service.summarize(service.start('test-game', 1))).toThrow(InvalidSessionTransitionError);
  });

  it('never asks the same subject twice in a session', () => {
    const subjects = ['chat', 'lune', 'chat', 'lune', 'loup'];
    const generate = vi.fn(() => choiceExercise({ subject: defined(subjects.shift()) }));
    const service = createService({ roundsPerSession: 3 }, createTestGame({ generator: { generate } }));
    const first = service.start('test-game', 1);
    const second = service.next(service.submit(first, right));
    const third = service.next(service.submit(second, right));
    expect([first, second, third].map((state) => state.exercise.subject)).toEqual(['chat', 'lune', 'loup']);
    expect(third.asked).toEqual(['chat', 'lune', 'loup']);
  });

  it('does not show the same exercise twice in a row', () => {
    const exercises = [
      choiceExercise({ instruction: 'same' }),
      choiceExercise({ instruction: 'same' }),
      choiceExercise({ instruction: 'other' }),
    ];
    const generate = vi.fn(() => defined(exercises.shift()));
    const service = createService({}, createTestGame({ generator: { generate } }));
    const next = service.next(service.submit(service.start('test-game', 1), right));
    expect(next.exercise.instruction).toBe('other');
    expect(generate).toHaveBeenCalledTimes(3);
  });

  it('gives up regenerating when the game only has one exercise', () => {
    const generate = vi.fn(() => choiceExercise());
    const service = createService({}, createTestGame({ generator: { generate } }));
    service.next(service.submit(service.start('test-game', 1), right));
    expect(generate).toHaveBeenCalledTimes(1 + 1 + MAX_REGENERATIONS);
  });

  it('validates options', () => {
    expect(() => createService({ roundsPerSession: 0 })).toThrow(RangeError);
    expect(() => createService({ maxAttempts: 0 })).toThrow(RangeError);
  });
});

describe('subjectOf', () => {
  it('uses the declared subject, or compares whole exercises', () => {
    expect(subjectOf(choiceExercise({ subject: 'chat' }))).toBe('chat');
    expect(subjectOf(choiceExercise())).toBe(subjectOf(choiceExercise()));
    expect(subjectOf(choiceExercise())).not.toBe(subjectOf(choiceExercise({ correctOptionId: 'b' })));
  });
});

describe('fixedOpening', () => {
  it('finds the opening every question shares, once per game and level', () => {
    const generate = vi.fn((_level: Difficulty, random: RandomSource) =>
      choiceExercise({ instruction: `Complète. ${random.next() < 0.5 ? 'Petit' : 'Grand'}.` }),
    );
    const service = createService({}, createTestGame({ generator: { generate } }));
    expect(service.fixedOpening('test-game', 1)).toEqual(['Complète.']);
    const calls = generate.mock.calls.length;
    expect(service.fixedOpening('test-game', 1)).toEqual(['Complète.']);
    expect(generate.mock.calls).toHaveLength(calls);
  });
});
