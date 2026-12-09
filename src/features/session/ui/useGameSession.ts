import { useCallback, useEffect, useRef, useState } from 'react';

import { useDependencies } from '@/core/DependenciesContext';
import type { Answer } from '@/features/exercises/domain/types';
import type { RecordedSession } from '@/features/progress/application/ProgressService';

import type { SessionState } from '../application/GameSessionService';
import { newSpeech, sharedOpening, spokenInstruction } from '../domain/speech';
import { FEEDBACK_MESSAGES, summaryMessage } from './messages';

export type GameSessionPhase = 'playing' | 'saving' | 'finished' | 'error';

/** To restart a session, remount the component using this hook (change its `key`). */
export interface GameSessionController {
  readonly phase: GameSessionPhase;
  readonly session: SessionState;
  readonly result: RecordedSession | null;
  readonly answer: (answer: Answer) => void;
  readonly next: () => void;
  readonly repeatInstruction: () => void;
}

function phaseOf(session: SessionState, result: RecordedSession | null, failed: boolean): GameSessionPhase {
  if (failed) return 'error';
  if (session.status !== 'finished') return 'playing';
  return result ? 'finished' : 'saving';
}

export function useGameSession(gameId: string, level: number): GameSessionController {
  const { sessions, progress, speech } = useDependencies();
  // Lazy initial state: the first exercise is generated once, on mount.
  const [session, setSession] = useState<SessionState>(() => sessions.start(gameId, level));
  const [result, setResult] = useState<RecordedSession | null>(null);
  const [failed, setFailed] = useState(false);
  const recorded = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      speech.stop();
    };
  }, [speech]);

  // Read each new instruction aloud; the opening that every question of the game repeats is read only once.
  const { exercise } = session;
  const lastSpoken = useRef<string | null>(null);
  useEffect(() => {
    const text = spokenInstruction(exercise);
    const previous = lastSpoken.current;
    lastSpoken.current = text;
    // Sampling the game is only worth it when this question opens like the previous one.
    const fixed =
      previous !== null && sharedOpening([previous, text]).length > 0
        ? sessions.fixedOpening(gameId, session.difficulty)
        : [];
    const fresh = newSpeech(text, fixed, previous === null);
    if (fresh !== '') speech.speak(fresh);
  }, [exercise, speech, sessions, gameId, session.difficulty]);

  // Save progress once, as soon as the last round is played: leaving before the summary must not lose it.
  // The save outlives later state changes ("Continuer"): only unmounting discards its result.
  const complete = sessions.isComplete(session);
  useEffect(() => {
    if (!complete || recorded.current) return;
    recorded.current = true;
    progress
      .recordSession(sessions.summarize(session))
      .then((recordedSession) => {
        if (mounted.current) setResult(recordedSession);
      })
      .catch(() => {
        if (mounted.current) setFailed(true);
      });
  }, [session, complete, progress, sessions]);

  // Congratulate once the summary is on screen.
  const finished = session.status === 'finished';
  useEffect(() => {
    if (finished && result) speech.speak(summaryMessage(result.stars));
  }, [finished, result, speech]);

  const answer = useCallback(
    (given: Answer) => {
      const updated = sessions.submit(session, given);
      setSession(updated);
      const feedback = FEEDBACK_MESSAGES[updated.status];
      if (feedback !== undefined) speech.speak(feedback);
    },
    [session, sessions, speech],
  );

  const next = useCallback(() => {
    setSession(sessions.next(session));
  }, [session, sessions]);

  const repeatInstruction = useCallback(() => {
    speech.speak(spokenInstruction(exercise));
  }, [exercise, speech]);

  return { phase: phaseOf(session, result, failed), session, result, answer, next, repeatInstruction };
}
