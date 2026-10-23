/** Reads instructions aloud: young children cannot read them yet. */
export interface SpeechService {
  speak(text: string): void;
  stop(): void;
}
