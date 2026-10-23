import { afterEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_GAMES } from '@/features/games';
import { InMemoryProgressRepository } from '@/features/progress/infrastructure/InMemoryProgressRepository';
import { silentSpeech } from '@/features/speech/infrastructure/ExpoSpeechService';
import { createTestGame } from '@/test/testUtils';

import { createAppDependencies, mathRandom } from './createAppDependencies';

describe('createAppDependencies', () => {
  afterEach(() => vi.restoreAllMocks());

  it('wires the default games', () => {
    const deps = createAppDependencies({ repository: new InMemoryProgressRepository(), speech: silentSpeech });
    expect(deps.catalog.allGames()).toHaveLength(DEFAULT_GAMES.length);
    expect(deps.speech).toBe(silentSpeech);
    expect(deps.sessions.start('counting', 1).totalRounds).toBe(5);
  });

  it('accepts custom games and session length', () => {
    const deps = createAppDependencies({
      games: [createTestGame()],
      repository: new InMemoryProgressRepository(),
      speech: silentSpeech,
      roundsPerSession: 3,
    });
    expect(deps.catalog.allGames().map((g) => g.id)).toEqual(['test-game']);
    expect(deps.sessions.start('test-game', 1).totalRounds).toBe(3);
  });

  it('uses Math.random by default', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.25);
    expect(mathRandom.next()).toBe(0.25);
  });
});
