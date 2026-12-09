import { GameCatalog } from '@/features/catalog/application/GameCatalog';
import type { GameDefinition } from '@/features/catalog/domain/types';
import { DEFAULT_GAMES } from '@/features/games';
import type { ProfileRepository } from '@/features/profiles/application/ProfileRepository';
import { ProfileService } from '@/features/profiles/application/ProfileService';
import { DEFAULT_PROFILE_ID } from '@/features/profiles/domain/profiles';
import { InMemoryProfileRepository } from '@/features/profiles/infrastructure/InMemoryProfileRepository';
import type { ProgressRepository } from '@/features/progress/application/ProgressRepository';
import { ProgressService } from '@/features/progress/application/ProgressService';
import { InMemoryProgressRepository } from '@/features/progress/infrastructure/InMemoryProgressRepository';
import { GameSessionService } from '@/features/session/application/GameSessionService';
import type { SpeechService } from '@/features/speech/application/SpeechService';
import type { RandomSource } from '@/shared/lib/random';

import type { AppDependencies } from './AppDependencies';

export const mathRandom: RandomSource = { next: () => Math.random() };

export interface DependencyOverrides {
  readonly games?: readonly GameDefinition[];
  readonly random?: RandomSource;
  readonly repository: ProgressRepository;
  readonly speech: SpeechService;
  readonly roundsPerSession?: number;
  readonly profileRepository?: ProfileRepository;
  readonly profileProgressRepository?: (id: string) => ProgressRepository;
}

/** Composition root: the only place where concrete implementations are wired together. */
export function createAppDependencies(overrides: DependencyOverrides): AppDependencies {
  const catalog = new GameCatalog(overrides.games ?? DEFAULT_GAMES);
  const progress = new ProgressService(overrides.repository);
  const scoped = new Map<string, ProgressService>([[DEFAULT_PROFILE_ID, progress]]);
  const progressForProfile = (id: string): ProgressService => {
    const existing = scoped.get(id);
    if (existing) return existing;
    const service = new ProgressService(overrides.profileProgressRepository?.(id) ?? new InMemoryProgressRepository());
    scoped.set(id, service);
    return service;
  };
  return {
    catalog,
    sessions: new GameSessionService(catalog, overrides.random ?? mathRandom, {
      roundsPerSession: overrides.roundsPerSession,
    }),
    progress,
    profiles: new ProfileService(overrides.profileRepository ?? new InMemoryProfileRepository()),
    progressForProfile,
    speech: overrides.speech,
  };
}
