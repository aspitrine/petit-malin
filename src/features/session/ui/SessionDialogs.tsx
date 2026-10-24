import { ArrowRight, ArrowsClockwise, Lightbulb, LockKey, SquaresFour, Trophy } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { nextLevel, type Difficulty, type Exercise } from '@/features/exercises/domain/types';
import { ExerciseView } from '@/features/exercises/ui/ExerciseView';
import type { RecordedSession } from '@/features/progress/application/ProgressService';
import { isUnlocked, UNLOCK_STARS } from '@/features/progress/domain/progress';
import { Button } from '@/shared/ui/Button';
import { StarRating } from '@/shared/ui/StarRating';
import { colors, fonts, fontSize, radius, spacing } from '@/shared/ui/theme';

import { FeedbackBanner } from './FeedbackBanner';
import { summaryMessage } from './messages';

export type FeedbackStatus = 'correct' | 'retry' | 'revealed';

export function RoundFeedbackContent({
  status,
  exercise,
  onContinue,
  onRetry,
}: {
  readonly status: FeedbackStatus;
  readonly exercise: Exercise;
  readonly onContinue: () => void;
  readonly onRetry: () => void;
}) {
  const [correction, setCorrection] = useState(false);
  const close = status === 'retry' ? onRetry : onContinue;
  return (
    <>
      <FeedbackBanner status={status} />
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
  level,
  onExit,
  onPlayLevel,
  restart,
}: {
  readonly result: RecordedSession;
  readonly level: Difficulty;
  readonly onExit: () => void;
  readonly onPlayLevel: (level: Difficulty) => void;
  readonly restart: () => void;
}) {
  const following = nextLevel(level);
  const canGoOn = following !== null && isUnlocked(result.progress, following);
  return (
    <>
      <View style={styles.summary}>
        <View style={styles.trophy}>
          <Trophy size={78} weight="duotone" color={colors.star} />
        </View>
        <StarRating stars={result.stars} size={48} />
        <Text style={styles.summaryText}>{summaryMessage(result.stars)}</Text>
        {result.unlocked === null ? null : <Text style={styles.level}>Niveau {result.unlocked} débloqué !</Text>}
        {following !== null && !canGoOn ? (
          <View style={styles.hint}>
            <LockKey size={22} weight="duotone" color={colors.inkSoft} />
            <Text style={styles.hintText}>
              Gagne {UNLOCK_STARS} étoiles pour ouvrir le niveau {following}.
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
