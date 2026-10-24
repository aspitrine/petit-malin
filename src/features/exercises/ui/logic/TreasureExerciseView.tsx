import { ArrowCounterClockwise, CaretLeft, CaretRight } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { at } from '@/shared/lib/collections';
import { IconButton } from '@/shared/ui/IconButton';
import { Reaction } from '@/shared/ui/motion';
import { colors, radius, spacing } from '@/shared/ui/theme';
import { ChestDrawing, HouseDrawing } from '@/shared/visual/drawings/objects';
import type { Tint } from '@/shared/visual/visual';

import { solveTreasure, treasureRange } from '../../domain/logic/treasure';
import type { TreasureExercise } from '../../domain/types';
import { isInteractive, type ExerciseViewProps } from '../types';
import { useCorrectionProgress } from '../useCorrectionProgress';
import { Hint, logicStyles as s, Scene } from './LogicKit';
import { usePlayback } from './usePlayback';

const PER_ROW = 5;
const ROOFS: readonly Tint[] = ['red', 'blue', 'green', 'orange', 'purple'];

export function TreasureExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<TreasureExercise>) {
  const [attempts, setGuesses] = useState<readonly number[]>([]);
  const correcting = animateCorrection && status === 'revealed';
  const solution = solveTreasure(exercise);
  const correction = useCorrectionProgress(solution.length, correcting, 800);
  const guesses = correcting ? solution.slice(0, correction) : attempts;
  const playback = usePlayback(1, () => {
    if (isInteractive(status)) onAnswer({ kind: 'treasure', guesses });
  });
  const revealed = status === 'revealed' && (!correcting || correction === solution.length);
  const range = revealed ? { min: exercise.target, max: exercise.target } : treasureRange(exercise, guesses);
  const last = guesses[guesses.length - 1];
  const found = last === exercise.target || revealed;
  const over = found || guesses.length >= exercise.maxGuesses;
  const interactive = isInteractive(status) && !playback.busy && !over;
  const size = exercise.count > 10 ? 58 : 62;
  const rows = Math.ceil(exercise.count / PER_ROW);
  const choose = (guess: number) => {
    const next = [...guesses, guess];
    setGuesses(next);
    if (guess === exercise.target || next.length === exercise.maxGuesses) playback.start();
  };
  return (
    <View style={s.root}>
      <Scene color="#FFF0C8" height={rows * (size + spacing.sm) + spacing.md}>
        <View style={[styles.street, { width: PER_ROW * (size + spacing.sm) }]}>
          {Array.from({ length: exercise.count }, (_, index) => exercise.first + index).map((number, index) => {
            const eliminated = number < range.min || number > range.max;
            const guessed = guesses.includes(number);
            const treasure = number === exercise.target && (guessed || revealed);
            const Pointer = number < exercise.target ? CaretRight : CaretLeft;
            return (
              <Pressable
                key={number}
                role="button"
                aria-label={`Maison ${number}${eliminated ? ', éliminée' : ''}`}
                aria-disabled={!interactive || eliminated || guessed}
                disabled={!interactive || eliminated || guessed}
                onPress={() => choose(number)}
                style={[styles.house, { width: size, height: size }, eliminated && !treasure && styles.eliminated]}
              >
                {treasure ? (
                  <Reaction mood="happy">
                    <ChestDrawing size={size} open />
                  </Reaction>
                ) : (
                  <HouseDrawing size={size} label={String(number)} tint={at(ROOFS, index % ROOFS.length)} />
                )}
                {guessed && !treasure ? (
                  <View testID={`pointer-${number}`} style={styles.pointer}>
                    <Pointer size={18} weight="bold" color={colors.surface} />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </Scene>
      <Hint>
        {revealed
          ? `Le trésor était dans la maison ${exercise.target}.`
          : found
            ? 'Trésor trouvé !'
            : last === undefined
              ? 'Dans quelle maison chercher ?'
              : last < exercise.target
                ? `Le numéro est plus grand que ${last}.`
                : `Le numéro est plus petit que ${last}.`}
      </Hint>
      <View style={s.row}>
        <View testID="tries" aria-label={`${exercise.maxGuesses - guesses.length} essais restants`} style={s.row}>
          {Array.from({ length: exercise.maxGuesses }, (_, index) => (
            <View key={index} style={[styles.try, index < guesses.length && styles.used]} />
          ))}
        </View>
        <IconButton
          label="Recommencer"
          icon={ArrowCounterClockwise}
          disabled={!isInteractive(status) || playback.busy || guesses.length === 0 || found}
          onPress={() => {
            setGuesses([]);
            playback.reset();
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  street: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  house: { alignItems: 'center', justifyContent: 'center' },
  eliminated: { opacity: 0.25 },
  pointer: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  try: { width: 18, height: 18, borderRadius: radius.pill, backgroundColor: colors.warning },
  used: { backgroundColor: colors.line },
});
