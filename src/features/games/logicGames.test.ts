import { describe, expect, it } from 'vitest';

import { GameCatalog } from '@/features/catalog/application/GameCatalog';
import { DIFFICULTIES } from '@/features/exercises/domain/types';
import { GameSessionService } from '@/features/session/application/GameSessionService';
import { createSeededRandom } from '@/shared/lib/random';
import { logicAnswer } from '@/test/logicGames';

import { DEFAULT_GAMES } from '.';

const IDS = ['dance', 'factory', 'bridges', 'debug-robot', 'train-sort', 'treasure'];

describe.each(IDS)('%s sessions', (id) => {
  it.each(DIFFICULTIES)('finishes five distinct rounds and awards results at level %i', (level) => {
    const service = new GameSessionService(new GameCatalog(DEFAULT_GAMES), createSeededRandom(42));
    let state = service.start(id, level);
    for (let round = 0; round < 5; round++) {
      state = service.submit(state, logicAnswer(state.exercise));
      expect(state.status).toBe('correct');
      state = service.next(state);
    }
    expect(state.status).toBe('finished');
    expect(new Set(state.asked).size).toBe(5);
    expect(service.summarize(state).rounds.every((result) => result.correct && result.attempts === 1)).toBe(true);
  });
});
