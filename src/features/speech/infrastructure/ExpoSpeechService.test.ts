import { describe, expect, it, vi } from 'vitest';

import { ExpoSpeechService, silentSpeech } from './ExpoSpeechService';

function createEngine() {
  return { speak: vi.fn(), stop: vi.fn(async () => undefined) };
}

describe('ExpoSpeechService', () => {
  it('interrupts the current sentence and speaks in French', () => {
    const engine = createEngine();
    new ExpoSpeechService(engine).speak('  Bonjour  ');
    expect(engine.stop).toHaveBeenCalledTimes(1);
    expect(engine.speak).toHaveBeenCalledWith('Bonjour', { language: 'fr-FR', rate: 0.9, pitch: 1.1 });
  });

  it('accepts another language', () => {
    const engine = createEngine();
    new ExpoSpeechService(engine, 'fr-CA').speak('Allo');
    expect(engine.speak).toHaveBeenCalledWith('Allo', expect.objectContaining({ language: 'fr-CA' }));
  });

  it('ignores blank text', () => {
    const engine = createEngine();
    new ExpoSpeechService(engine).speak('   ');
    expect(engine.speak).not.toHaveBeenCalled();
    expect(engine.stop).not.toHaveBeenCalled();
  });

  it('stops speaking', () => {
    const engine = createEngine();
    new ExpoSpeechService(engine).stop();
    expect(engine.stop).toHaveBeenCalledTimes(1);
  });
});

describe('silentSpeech', () => {
  it('does nothing', () => {
    expect(() => {
      silentSpeech.speak('x');
      silentSpeech.stop();
    }).not.toThrow();
  });
});
