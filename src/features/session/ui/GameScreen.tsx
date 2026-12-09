import { ArrowRight, ArrowsClockwise, Fire, Question, SpeakerHigh } from 'phosphor-react-native';
import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useDependencies } from '@/core/DependenciesContext';
import { getGameDemo } from '@/features/catalog/application/gameDemo';
import { getGameHelp, hideSpoilers } from '@/features/catalog/domain/gameHelp';
import { findLevel, isGameLevelUnlocked } from '@/features/catalog/domain/levels';
import type { GameDefinition } from '@/features/catalog/domain/types';
import { categoryPalette } from '@/features/catalog/ui/categoryPalette';
import { spoilerOf, spoils } from '@/features/exercises/domain/spoiler';
import { ExerciseView } from '@/features/exercises/ui/ExerciseView';
import { progressFor } from '@/features/progress/domain/progress';
import { useProgressSnapshot } from '@/features/progress/ui/useProgressSnapshot';
import { Button } from '@/shared/ui/Button';
import { PopIn } from '@/shared/ui/celebration';
import { IconButton } from '@/shared/ui/IconButton';
import { ModalCard } from '@/shared/ui/ModalCard';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';

import { STREAK_SHOWN, streakOf } from '../domain/streak';
import { GameHelpContent } from './GameHelpContent';
import { RoundProgress } from './RoundProgress';
import { RoundFeedbackContent, SessionSummaryContent, type FeedbackStatus } from './SessionDialogs';
import { useGameSession } from './useGameSession';

interface GameScreenProps {
  readonly gameId: string;
  readonly level: number;
  /** Back to the level picker. */
  readonly onExit: () => void;
  readonly onPlayLevel: (level: number) => void;
}

export function GameScreen({ gameId, level, onExit, onPlayLevel }: GameScreenProps) {
  const { catalog } = useDependencies();
  const { snapshot, loading } = useProgressSnapshot();
  const game = catalog.findGame(gameId);

  if (!game) {
    return (
      <Screen>
        <ScreenHeader title="Oups" onBack={onExit} />
        <Text style={styles.message}>Ce jeu n’existe pas.</Text>
      </Screen>
    );
  }
  if (!findLevel(game, level)) {
    return (
      <Screen>
        <ScreenHeader title={game.title} onBack={onExit} />
        <Text style={styles.message}>Ce niveau n’existe pas.</Text>
      </Screen>
    );
  }
  if (game.fixedLevels && loading) {
    return (
      <Screen>
        <ActivityIndicator testID="loading" size="large" color={colors.primary} />
      </Screen>
    );
  }
  if (game.fixedLevels && !isGameLevelUnlocked(game, progressFor(snapshot, game.id), level)) {
    return (
      <Screen>
        <ScreenHeader title={game.title} onBack={onExit} />
        <Text style={styles.message}>Termine les niveaux précédents pour ouvrir ce niveau.</Text>
        <Button label="Choisir un niveau" onPress={onExit} />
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

  const [dismissedFeedback, setDismissedFeedback] = useState<string | null>(null);
  const [helpFor, setHelpFor] = useState<string | null>(null);
  const lesson = getGameHelp(game.id, session.difficulty);
  // The help never shows an example that answers the question on screen.
  const spoiler = spoilerOf(session.exercise);
  const help = lesson && spoiler ? hideSpoilers(lesson, (example) => spoils(example, spoiler)) : lesson;
  const feedbackKey = `${session.roundIndex}:${session.attempts}`;
  const feedbackStatus: FeedbackStatus | null =
    session.status === 'correct' || session.status === 'retry' || session.status === 'revealed' ? session.status : null;
  const feedbackOpen = phase === 'playing' && feedbackStatus !== null && dismissedFeedback !== feedbackKey;
  const helpOpen = help !== undefined && helpFor === feedbackKey && !feedbackOpen && phase === 'playing';
  const example = useMemo(
    () => (helpOpen ? getGameDemo(game, session.difficulty, session.exercise) : undefined),
    [game, session.difficulty, session.exercise, helpOpen],
  );
  // Results and corrections live in their own surface; keep the board in its playing layout.
  const dialogVisible = helpOpen || feedbackOpen || phase !== 'playing';
  const dialogLabel = helpOpen
    ? 'Aide'
    : phase === 'finished'
      ? 'Partie terminée'
      : phase === 'saving'
        ? 'Enregistrement'
        : phase === 'error'
          ? 'Un petit souci'
          : 'Résultat de la manche';
  const closeFeedback =
    phase !== 'playing' ? onExit : feedbackStatus === 'retry' ? () => setDismissedFeedback(feedbackKey) : next;
  const closeHelp = () => setHelpFor(null);
  const closeDialog = helpOpen ? closeHelp : closeFeedback;
  const boardStatus = session.status === 'retry' ? 'retry' : 'answering';
  const streak = streakOf(session.rounds);

  return (
    <Screen scrollable={session.exercise.kind === 'events'}>
      <ScreenHeader
        title={title}
        onBack={onExit}
        right={
          help ? (
            <IconButton
              icon={Question}
              label="Aide"
              onPress={() => setHelpFor(feedbackKey)}
              size={52}
              color={palette.dark}
            />
          ) : null
        }
      />
      <View style={styles.progress}>
        {game.fixedLevels ? (
          <Text style={styles.puzzleHint}>Prends ton temps : un seul défi à résoudre.</Text>
        ) : (
          <RoundProgress played={session.rounds.length} total={session.totalRounds} color={palette.strong} />
        )}
        {streak >= STREAK_SHOWN ? (
          <PopIn key={streak}>
            <View testID="streak" aria-label={`Série de ${streak}`} style={styles.streak}>
              <Fire size={22} weight="fill" color={colors.warning} />
              <Text style={styles.streakText}>{streak}</Text>
            </View>
          </PopIn>
        ) : null}
      </View>
      <View style={[styles.instruction, { borderLeftColor: palette.strong }]}>
        <Text style={styles.instructionText}>{session.exercise.instruction}</Text>
        <IconButton
          icon={SpeakerHigh}
          label="Répéter la consigne"
          onPress={repeatInstruction}
          size={48}
          color={palette.dark}
        />
      </View>
      <ExerciseView key={session.roundIndex} exercise={session.exercise} status={boardStatus} onAnswer={answer} />
      <ModalCard
        label={dialogLabel}
        visible={dialogVisible}
        onClose={closeDialog}
        footer={helpOpen ? <Button label="Reprendre le jeu" icon={ArrowRight} onPress={closeHelp} /> : undefined}
      >
        {helpOpen ? <GameHelpContent help={help} onClose={closeHelp} example={example} /> : null}
        {feedbackOpen ? (
          <RoundFeedbackContent
            key={feedbackKey}
            status={feedbackStatus}
            exercise={session.exercise}
            onContinue={next}
            onRetry={() => setDismissedFeedback(feedbackKey)}
            streak={streak}
          />
        ) : null}
        {phase === 'finished' && result ? (
          <SessionSummaryContent
            result={result}
            game={game}
            level={level}
            onExit={onExit}
            onPlayLevel={onPlayLevel}
            restart={restart}
          />
        ) : null}
        {phase === 'saving' ? <ActivityIndicator testID="loading" size="large" color={colors.primary} /> : null}
        {phase === 'error' ? (
          <>
            <Text style={styles.message}>Un petit souci est arrivé. On réessaie ?</Text>
            <Button label="Réessayer" icon={ArrowsClockwise} onPress={restart} />
          </>
        ) : null}
      </ModalCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  puzzleHint: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    color: colors.inkSoft,
    textAlign: 'center',
  },
  progress: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.warningSoft,
  },
  streakText: { fontFamily: fonts.display, fontSize: fontSize.body, color: colors.warning },
  message: { fontFamily: fonts.body, fontSize: fontSize.lead, textAlign: 'center', color: colors.ink },
  instruction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderLeftWidth: 6,
    backgroundColor: colors.surface,
    boxShadow: shadows.soft,
  },
  instructionText: {
    flex: 1,
    fontFamily: fonts.displayMedium,
    fontSize: fontSize.lead,
    color: colors.ink,
    textAlign: 'center',
  },
});
