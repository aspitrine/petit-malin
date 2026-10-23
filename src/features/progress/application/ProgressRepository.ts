import type { ProgressSnapshot } from '../domain/progress';

export interface ProgressRepository {
  load(): Promise<ProgressSnapshot>;
  save(snapshot: ProgressSnapshot): Promise<void>;
}
