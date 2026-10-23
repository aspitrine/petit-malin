import { ArrowRight, ArrowsClockwise, LockKey, SpeakerHigh, SquaresFour, Trophy } from 'phosphor-react-native';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useDependencies } from '@/core/DependenciesContext';
import type { GameDefinition } from '@/features/catalog/domain/types';
import { categoryPalette } from '@/features/catalog/ui/categoryPalette';
import { nextLevel, type Difficulty } from '@/features/exercises/domain/types';
import { ExerciseView } from '@/features/exercises/ui/ExerciseView';
import { showsSolution } from '@/features/exercises/ui/types';
import { isUnlocked, UNLOCK_STARS } from '@/features/progress/domain/progress';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { StarRating } from '@/shared/ui/StarRating';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';

import { FeedbackBanner } from './FeedbackBanner';
import { summaryMessage } from './messages';
import { RoundProgress } from './RoundProgress';
import { useGameSession } from './useGameSession';

interface GameScreenProps {
  readonly gameId: string;
  readonly level: Difficulty;
  /** Back to the level picker. */
  readonly onExit: () => void;
  readonly onPlayLevel: (level: Difficulty) => void;
}

export function GameScreen({ gameId, level, onExit, onPlayLevel }: GameScreenProps) {
  const { catalog } = useDependencies();
  const game = catalog.findGame(gameId);

  if (!game) {
    return (
      <Screen>
        <ScreenHeader title="Oups" onBack={onExit} />
        <Text style={styles.message}>Ce jeu n’existe pas.</Text>
      </Screen>
    );
  }
  return <RestartableGameSession game={game} level={level} onExit={onExit} onPlayLevel={onPlayLevel} />;
}

type SessionScreenProps = Omit<GameScreenProps, 'gameId'> & { readonly game: GameDefinition };

/** Restarting = remounting the session with a new key: no state can leak from the previous run. */
function RestartableGameSession(props: SessionScreenProps) {
  const [run, setRun] = useState(0);
  return (
    <GameSession
      key={`${props.game.id}-${props.level}-${run}`}
      {...props}
      restart={() => setRun((value) => value + 1)}
    />
  );
}

type GameSessionProps = SessionScreenProps & { readonly restart: () => void };

function GameSession({ game, level, onExit, onPlayLevel, restart }: GameSessionProps) {
  const { phase, session, result, answer, next, repeatInstruction } = useGameSession(game.id, level);
  const title = `${game.title} · Niveau ${level}`;
  const palette = categoryPalette[game.category];

  if (phase === 'error') {
    return (
      <Screen>
        <ScreenHeader title={title} onBack={onExit} />
        <Text style={styles.message}>Un petit souci est arrivé. On réessaie ?</Text>
        <Button label="Réessayer" icon={ArrowsClockwise} onPress={restart} />
      </Screen>
    );
  }

  if (phase === 'finished' && result) {
    const following = nextLevel(level);
    const canGoOn = following !== null && isUnlocked(result.progress, following);
    return (
      <Screen background={palette.soft}>
        <ScreenHeader title={title} onBack={onExit} />
        <View style={styles.summary}>
          <View style={styles.trophy}>
            <Trophy size={110} weight="duotone" color={colors.star} />
          </View>
          <StarRating stars={result.stars} size={56} />
          <Text style={styles.summaryText}>{summaryMessage(result.stars)}</Text>
          {result.unlocked === null ? null : (
            <Text style={[styles.level, { color: palette.dark }]}>Niveau {result.unlocked} débloqué !</Text>
          )}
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
      </Screen>
    );
  }

  if (phase !== 'playing') {
    return (
      <Screen>
        <ScreenHeader title={title} onBack={onExit} />
        <ActivityIndicator testID="loading" size="large" color={colors.primary} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScreenHeader
        title={title}
        onBack={onExit}
        right={
          <IconButton
            icon={SpeakerHigh}
            label="Répéter la consigne"
            onPress={repeatInstruction}
            size={52}
            color={palette.dark}
          />
        }
      />
      <RoundProgress played={session.rounds.length} total={session.totalRounds} color={palette.strong} />
      <View style={[styles.instruction, { borderLeftColor: palette.strong }]}>
        <Text style={styles.instructionText}>{session.exercise.instruction}</Text>
      </View>
      <ExerciseView key={session.roundIndex} exercise={session.exercise} status={session.status} onAnswer={answer} />
      <FeedbackBanner status={session.status} />
      {showsSolution(session.status) ? <Button label="Continuer" icon={ArrowRight} onPress={next} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  message: { fontFamily: fonts.body, fontSize: fontSize.lead, textAlign: 'center', color: colors.ink },
  instruction: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 6,
    backgroundColor: colors.surface,
    boxShadow: shadows.soft,
  },
  instructionText: { fontFamily: fonts.displayMedium, fontSize: fontSize.lead, color: colors.ink, textAlign: 'center' },
  summary: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg },
  trophy: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadows.card,
  },
  summaryText: { fontFamily: fonts.display, fontSize: fontSize.title, textAlign: 'center', color: colors.ink },
  level: { fontFamily: fonts.displayMedium, fontSize: fontSize.lead },
  hint: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  hintText: { fontFamily: fonts.body, fontSize: fontSize.body, color: colors.inkSoft, textAlign: 'center' },
});
