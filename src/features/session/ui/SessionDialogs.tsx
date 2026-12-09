import { ArrowRight, ArrowsClockwise, Lightbulb, LockKey, SquaresFour, Trophy } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { findLevel, isGameLevelUnlocked } from '@/features/catalog/domain/levels';
import type { GameDefinition } from '@/features/catalog/domain/types';
import type { Exercise } from '@/features/exercises/domain/types';
import { ExerciseView } from '@/features/exercises/ui/ExerciseView';
import type { RecordedSession } from '@/features/progress/application/ProgressService';
import { UNLOCK_STARS } from '@/features/progress/domain/progress';
import { Button } from '@/shared/ui/Button';
import { Confetti, PopIn } from '@/shared/ui/celebration';
import { Reaction, type Mood } from '@/shared/ui/motion';
import { StarRating } from '@/shared/ui/StarRating';
import { colors, fonts, fontSize, radius, spacing } from '@/shared/ui/theme';
import { PictureView } from '@/shared/visual/PictureView';

import { STREAK_SHOWN } from '../domain/streak';
import { FeedbackBanner } from './FeedbackBanner';
import { streakMessage, summaryMessage } from './messages';

export type FeedbackStatus = 'correct' | 'retry' | 'revealed';

const MASCOT_MOODS: Record<FeedbackStatus, Mood> = { correct: 'happy', retry: 'sad', revealed: 'idle' };
const MASCOT_SIZE = 96;

export function RoundFeedbackContent({
  status,
  exercise,
  onContinue,
  onRetry,
  streak = 0,
}: {
  readonly status: FeedbackStatus;
  readonly exercise: Exercise;
  readonly onContinue: () => void;
  readonly onRetry: () => void;
  /** Rounds won at the first attempt in a row, this one included. */
  readonly streak?: number;
}) {
  const [correction, setCorrection] = useState(false);
  const close = status === 'retry' ? onRetry : onContinue;
  return (
    <>
      <View style={styles.mascot}>
        <Reaction mood={MASCOT_MOODS[status]}>
          <PictureView picture="robot" size={MASCOT_SIZE} />
        </Reaction>
        {status === 'correct' ? <Confetti /> : null}
      </View>
      <FeedbackBanner status={status} />
      {status === 'correct' && streak >= STREAK_SHOWN ? (
        <PopIn delay={250}>
          <Text style={styles.streak}>{streakMessage(streak)}</Text>
        </PopIn>
      ) : null}
      {status === 'revealed' ? (
        correction ? (
          <ExerciseView exercise={exercise} status="revealed" onAnswer={() => undefined} animateCorrection />
        ) : (
          <Button label="Voir la correction" icon={Lightbulb} variant="neutral" onPress={() => setCorrection(true)} />
        )
      ) : null}
      <Button
        label={status === 'retry' ? 'Réessayer' : 'Continuer'}
        icon={status === 'retry' ? ArrowsClockwise : ArrowRight}
        onPress={close}
      />
    </>
  );
}

export function SessionSummaryContent({
  result,
  game,
  level,
  onExit,
  onPlayLevel,
  restart,
}: {
  readonly result: RecordedSession;
  readonly game: GameDefinition;
  readonly level: number;
  readonly onExit: () => void;
  readonly onPlayLevel: (level: number) => void;
  readonly restart: () => void;
}) {
  const following = findLevel(game, level + 1)?.number ?? null;
  const canGoOn = following !== null && isGameLevelUnlocked(game, result.progress, following);
  return (
    <>
      <View style={styles.summary}>
        <PopIn>
          <View style={styles.trophy}>
            <Trophy size={78} weight="duotone" color={colors.star} />
          </View>
        </PopIn>
        {result.stars >= 2 ? <Confetti count={30} spread={190} /> : null}
        <StarRating stars={result.stars} size={48} animated />
        <Text style={styles.summaryText}>{summaryMessage(result.stars)}</Text>
        {result.unlocked === null ? null : <Text style={styles.level}>Niveau {result.unlocked} débloqué !</Text>}
        {following !== null && !canGoOn ? (
          <View style={styles.hint}>
            <LockKey size={22} weight="duotone" color={colors.inkSoft} />
            <Text style={styles.hintText}>
              {game.fixedLevels
                ? `Termine ce niveau pour ouvrir le niveau ${following}.`
                : `Gagne ${UNLOCK_STARS} étoiles pour ouvrir le niveau ${following}.`}
            </Text>
          </View>
        ) : null}
      </View>
      {following !== null && canGoOn ? (
        <Button label="Niveau suivant" icon={ArrowRight} variant="success" onPress={() => onPlayLevel(following)} />
      ) : null}
      <Button label="Rejouer" icon={ArrowsClockwise} onPress={restart} />
      <Button label="Choisir un niveau" icon={SquaresFour} variant="neutral" onPress={onExit} />
    </>
  );
}

const styles = StyleSheet.create({
  mascot: { alignItems: 'center', justifyContent: 'center' },
  streak: { fontFamily: fonts.display, fontSize: fontSize.lead, color: colors.warning, textAlign: 'center' },
  summary: { alignItems: 'center', gap: spacing.md },
  trophy: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryText: { fontFamily: fonts.display, fontSize: fontSize.title, textAlign: 'center', color: colors.ink },
  level: { fontFamily: fonts.displayMedium, color: colors.primaryDark, fontSize: fontSize.lead },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSunken,
  },
  hintText: { flex: 1, fontFamily: fonts.body, fontSize: fontSize.body, color: colors.inkSoft },
});
