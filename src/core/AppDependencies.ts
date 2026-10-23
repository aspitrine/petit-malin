import type { GameCatalog } from '@/features/catalog/application/GameCatalog';
import type { ProgressService } from '@/features/progress/application/ProgressService';
import type { GameSessionService } from '@/features/session/application/GameSessionService';
import type { SpeechService } from '@/features/speech/application/SpeechService';

export interface AppDependencies {
  readonly catalog: GameCatalog;
  readonly sessions: GameSessionService;
  readonly progress: ProgressService;
  readonly speech: SpeechService;
}
