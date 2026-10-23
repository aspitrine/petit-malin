import type { ProgressRepository } from '../application/ProgressRepository';
import type { ProgressSnapshot } from '../domain/progress';

export class InMemoryProgressRepository implements ProgressRepository {
  constructor(private snapshot: ProgressSnapshot = {}) {}

  async load(): Promise<ProgressSnapshot> {
    return this.snapshot;
  }

  async save(snapshot: ProgressSnapshot): Promise<void> {
    this.snapshot = snapshot;
  }
}
