import type { GameCatalog } from '@/features/catalog/application/GameCatalog';
import type { ProfileService } from '@/features/profiles/application/ProfileService';
import type { ProgressService } from '@/features/progress/application/ProgressService';
import type { GameSessionService } from '@/features/session/application/GameSessionService';
import type { SpeechService } from '@/features/speech/application/SpeechService';

export interface AppDependencies {
  readonly catalog: GameCatalog;
  readonly sessions: GameSessionService;
  readonly progress: ProgressService;
  readonly speech: SpeechService;
  readonly profiles: ProfileService;
  readonly progressForProfile: (id: string) => ProgressService;
}
