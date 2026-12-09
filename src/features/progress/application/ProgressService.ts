import {
  applySession,
  sessionStars,
  progressFor,
  unlockedBy,
  type GameProgress,
  type ProgressSnapshot,
  type SessionSummary,
  type Stars,
} from '../domain/progress';
import type { ProgressRepository } from './ProgressRepository';

export interface RecordedSession {
  readonly stars: Stars;
  readonly progress: GameProgress;
  /** Level opened by this session, if any. */
  readonly unlocked: number | null;
}

export class ProgressService {
  /** Writes are chained so two quick sessions never overwrite each other. */
  private pending: Promise<unknown> = Promise.resolve();
  private readonly listeners = new Set<() => void>();

  constructor(private readonly repository: ProgressRepository) {}

  /** Screens kept alive under the game (home, category) refresh when progress changes. Returns an unsubscribe. */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }

  getSnapshot(): Promise<ProgressSnapshot> {
    return this.repository.load();
  }

  async getGameProgress(gameId: string): Promise<GameProgress> {
    return progressFor(await this.repository.load(), gameId);
  }

  recordSession(summary: SessionSummary): Promise<RecordedSession> {
    const task = this.pending.then(async () => {
      const snapshot = await this.repository.load();
      const updated = applySession(snapshot, summary);
      await this.repository.save(updated);
      this.notify();
      const before = progressFor(snapshot, summary.gameId);
      const after = progressFor(updated, summary.gameId);
      return {
        stars: sessionStars(summary),
        progress: after,
        unlocked: summary.fixedLevel
          ? (before.fixedLevels?.[summary.fixedLevel.id] ?? 0) === 0 &&
            (after.fixedLevels?.[summary.fixedLevel.id] ?? 0) > 0
            ? summary.fixedLevel.next
            : null
          : unlockedBy(before, after, summary.difficulty),
      };
    });
    this.pending = task.catch(() => undefined);
    return task;
  }

  async reset(): Promise<void> {
    await this.repository.save({});
    this.notify();
  }
}
