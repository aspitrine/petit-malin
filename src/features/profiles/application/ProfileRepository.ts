import type { ProfilesState } from '../domain/profiles';

export interface ProfileRepository {
  load(): Promise<ProfilesState | null>;
  save(state: ProfilesState): Promise<void>;
}
