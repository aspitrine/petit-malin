import { GameCatalog } from '@/features/catalog/application/GameCatalog';
import type { GameDefinition } from '@/features/catalog/domain/types';
import { DEFAULT_GAMES } from '@/features/games';
import type { ProgressRepository } from '@/features/progress/application/ProgressRepository';
import { ProgressService } from '@/features/progress/application/ProgressService';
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
}

/** Composition root: the only place where concrete implementations are wired together. */
export function createAppDependencies(overrides: DependencyOverrides): AppDependencies {
  const catalog = new GameCatalog(overrides.games ?? DEFAULT_GAMES);
  return {
    catalog,
    sessions: new GameSessionService(catalog, overrides.random ?? mathRandom, {
      roundsPerSession: overrides.roundsPerSession,
    }),
    progress: new ProgressService(overrides.repository),
    speech: overrides.speech,
  };
}
