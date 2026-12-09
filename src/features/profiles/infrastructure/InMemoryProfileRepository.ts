import type { ProfileRepository } from '../application/ProfileRepository';
import type { ProfilesState } from '../domain/profiles';

export class InMemoryProfileRepository implements ProfileRepository {
  constructor(private state: ProfilesState | null = null) {}
  async load(): Promise<ProfilesState | null> {
    return this.state;
  }
  async save(state: ProfilesState): Promise<void> {
    this.state = state;
  }
}
