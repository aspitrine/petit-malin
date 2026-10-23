import type { SpeechService } from '../application/SpeechService';

/** Subset of the expo-speech module we rely on. */
export interface SpeechEngine {
  speak(text: string, options?: { language?: string; rate?: number; pitch?: number }): void;
  stop(): Promise<void> | void;
}

export class ExpoSpeechService implements SpeechService {
  constructor(
    private readonly engine: SpeechEngine,
    private readonly language = 'fr-FR',
  ) {}

  speak(text: string): void {
    const trimmed = text.trim();
    if (!trimmed) return;
    void this.engine.stop();
    // Slightly slower and higher voice: easier to follow for young children.
    this.engine.speak(trimmed, { language: this.language, rate: 0.9, pitch: 1.1 });
  }

  stop(): void {
    void this.engine.stop();
  }
}

export const silentSpeech: SpeechService = {
  speak: () => undefined,
  stop: () => undefined,
};
