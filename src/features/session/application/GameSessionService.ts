import type { GameCatalog } from '@/features/catalog/application/GameCatalog';
import { findLevel, levelsOf } from '@/features/catalog/domain/levels';
import { evaluateAnswer } from '@/features/exercises/domain/evaluate';
import type { Answer, Difficulty, Exercise } from '@/features/exercises/domain/types';
import type { RoundResult, SessionSummary } from '@/features/progress/domain/progress';
import { createSeededRandom, type RandomSource } from '@/shared/lib/random';

import { sharedOpening, spokenInstruction } from '../domain/speech';

/**
 * - answering: waiting for the child's first answer
 * - retry: a wrong answer was given, the child may try again
 * - correct: the round was won
 * - revealed: out of attempts, the solution is shown
 * - finished: every round has been played
 */
export type SessionStatus = 'answering' | 'retry' | 'correct' | 'revealed' | 'finished';

export interface SessionState {
  readonly gameId: string;
  readonly difficulty: Difficulty;
  readonly fixedLevel?: { readonly id: string; readonly next: number | null };
  readonly totalRounds: number;
  readonly roundIndex: number;
  readonly exercise: Exercise;
  readonly status: SessionStatus;
  readonly attempts: number;
  readonly rounds: readonly RoundResult[];
  /** Subjects already asked in this session (see `subjectOf`). */
  readonly asked: readonly string[];
}

export interface SessionOptions {
  readonly roundsPerSession: number;
  readonly maxAttempts: number;
}

/** Every option may be omitted or explicitly left undefined to keep its default. */
export type SessionOverrides = { readonly [K in keyof SessionOptions]?: SessionOptions[K] | undefined };

export const DEFAULT_SESSION_OPTIONS: SessionOptions = { roundsPerSession: 5, maxAttempts: 2 };

/** Attempts to find an exercise whose subject was not asked yet in the session. */
export const MAX_REGENERATIONS = 30;

/** Questions drawn to find the opening a game repeats on every question; their own seed leaves the session's draws alone. */
const OPENING_SAMPLES = 12;
const OPENING_SEED = 1;

/** Nursery games (PS, MS): short sessions, and the child keeps trying instead of being shown the answer. */
export const NURSERY_MAX_AGE = 4;
export const NURSERY_ROUNDS = 3;

export class InvalidSessionTransitionError extends Error {
  constructor(action: string, status: SessionStatus) {
    super(`Cannot ${action} while session is "${status}"`);
    this.name = 'InvalidSessionTransitionError';
  }
}

/** Pure state machine: every method returns a new state, nothing is mutated. */
export class GameSessionService {
  private readonly options: SessionOptions;
  private readonly openings = new Map<string, readonly string[]>();

  constructor(
    private readonly catalog: GameCatalog,
    private readonly random: RandomSource,
    options: SessionOverrides = {},
  ) {
    this.options = {
      roundsPerSession: options.roundsPerSession ?? DEFAULT_SESSION_OPTIONS.roundsPerSession,
      maxAttempts: options.maxAttempts ?? DEFAULT_SESSION_OPTIONS.maxAttempts,
    };
    if (this.options.roundsPerSession < 1 || this.options.maxAttempts < 1) {
      throw new RangeError('roundsPerSession and maxAttempts must be at least 1');
    }
  }

  private isNursery(gameId: string): boolean {
    return this.catalog.getGame(gameId).minAge <= NURSERY_MAX_AGE;
  }

  start(gameId: string, number: number): SessionState {
    const game = this.catalog.getGame(gameId);
    const level = findLevel(game, number);
    if (!level) throw new RangeError(`Unknown level ${number} for game ${gameId}`);
    const { difficulty } = level;
    const exercise = level.fixed?.exercise ?? this.generate(gameId, difficulty, []);
    return {
      gameId,
      difficulty,
      ...(level.fixed
        ? { fixedLevel: { id: level.fixed.id, next: number < levelsOf(game).length ? number + 1 : null } }
        : {}),
      totalRounds: level.fixed
        ? 1
        : this.isNursery(gameId)
          ? Math.min(this.options.roundsPerSession, NURSERY_ROUNDS)
          : this.options.roundsPerSession,
      roundIndex: 0,
      exercise,
      status: 'answering',
      attempts: 0,
      rounds: [],
      asked: [subjectOf(exercise)],
    };
  }

  submit(state: SessionState, answer: Answer): SessionState {
    if (state.status !== 'answering' && state.status !== 'retry') {
      throw new InvalidSessionTransitionError('answer', state.status);
    }
    const attempts = state.attempts + 1;
    if (evaluateAnswer(state.exercise, answer)) {
      return { ...state, attempts, status: 'correct', rounds: [...state.rounds, { correct: true, attempts }] };
    }
    if (
      state.fixedLevel ||
      state.exercise.kind === 'events' ||
      attempts < this.options.maxAttempts ||
      this.isNursery(state.gameId)
    ) {
      return { ...state, attempts, status: 'retry' };
    }
    return { ...state, attempts, status: 'revealed', rounds: [...state.rounds, { correct: false, attempts }] };
  }

  next(state: SessionState): SessionState {
    if (state.status !== 'correct' && state.status !== 'revealed') {
      throw new InvalidSessionTransitionError('go to next round', state.status);
    }
    if (state.rounds.length >= state.totalRounds) {
      return { ...state, status: 'finished' };
    }
    const exercise = this.generate(state.gameId, state.difficulty, state.asked);
    return {
      ...state,
      roundIndex: state.roundIndex + 1,
      exercise,
      status: 'answering',
      attempts: 0,
      asked: [...state.asked, subjectOf(exercise)],
    };
  }

  /**
   * The sentences every question of the game opens with at this level ("Range les objets."): read once per session.
   * A sentence that only happens to repeat (the same piece of clothing twice) is not part of it.
   */
  fixedOpening(gameId: string, difficulty: Difficulty): readonly string[] {
    const key = `${gameId}:${difficulty}`;
    const cached = this.openings.get(key);
    if (cached !== undefined) return cached;
    const { generator } = this.catalog.getGame(gameId);
    const random = createSeededRandom(OPENING_SEED);
    const opening = sharedOpening(
      Array.from({ length: OPENING_SAMPLES }, () => spokenInstruction(generator.generate(difficulty, random))),
    );
    this.openings.set(key, opening);
    return opening;
  }

  /** Every round has been played: the result is final even before the child moves on to the summary. */
  isComplete(state: SessionState): boolean {
    return state.rounds.length >= state.totalRounds;
  }

  summarize(state: SessionState): SessionSummary {
    if (!this.isComplete(state)) {
      throw new InvalidSessionTransitionError('summarize', state.status);
    }
    return {
      gameId: state.gameId,
      difficulty: state.difficulty,
      rounds: state.rounds,
      ...(state.fixedLevel ? { fixedLevel: state.fixedLevel } : {}),
    };
  }

  /** Draws exercises until one asks about something new in this session (gives up after a while). */
  private generate(gameId: string, difficulty: Difficulty, asked: readonly string[]): Exercise {
    const { generator } = this.catalog.getGame(gameId);
    let exercise = generator.generate(difficulty, this.random);
    for (let attempt = 0; attempt < MAX_REGENERATIONS && asked.includes(subjectOf(exercise)); attempt++) {
      exercise = generator.generate(difficulty, this.random);
    }
    return exercise;
  }
}

/** The exercise's declared subject, or the whole exercise when it has none. */
export function subjectOf(exercise: Exercise): string {
  return exercise.subject ?? JSON.stringify(exercise);
}
