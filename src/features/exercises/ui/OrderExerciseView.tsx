import { CheckCircle } from 'phosphor-react-native';
import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { at } from '@/shared/lib/collections';
import { Button } from '@/shared/ui/Button';
import { colors, fonts, radius, shadows, spacing } from '@/shared/ui/theme';
import { VisualView } from '@/shared/visual/VisualView';

import type { OrderExercise } from '../domain/types';
import { isInteractive, type ExerciseViewProps } from './types';
import { useCorrectionProgress } from './useCorrectionProgress';

const PIECE_HEIGHT = 56;
const PROMPT_SIZE = 96;

export function OrderExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<OrderExercise>) {
  /** Indexes of the tiles placed in the slots, in order (two tiles may carry the same text). */
  const [picked, setPicked] = useState<number[]>([]);
  const interactive = isInteractive(status);
  const length = exercise.solution.length;
  const revealedCount = useCorrectionProgress(length, animateCorrection && status === 'revealed');

  const slotWidth = Math.max(
    PIECE_HEIGHT,
    Math.max(...exercise.tiles.map((piece) => piece.length)) * 15 + spacing.sm * 2 + 6,
  );
  const placed = picked.map((index) => at(exercise.tiles, index));
  const slots =
    status === 'revealed'
      ? Array.from({ length }, (_, index) => (index < revealedCount ? at(exercise.solution, index) : ''))
      : Array.from({ length }, (_, index) => placed[index] ?? '');

  const place = (tileIndex: number) => {
    if (picked.length < length) setPicked((current) => [...current, tileIndex]);
  };
  const remove = (slotIndex: number) => setPicked((current) => current.filter((_, index) => index !== slotIndex));

  return (
    <View style={styles.container}>
      {exercise.prompt.length > 0 ? (
        <View testID="order-prompt" style={styles.prompt}>
          {exercise.prompt.map((visual, index) => (
            <VisualView key={index} visual={visual} size={PROMPT_SIZE} />
          ))}
        </View>
      ) : null}

      <View style={styles.row}>
        {slots.map((piece, index) => (
          <Fragment key={index}>
            {index > 0 && exercise.separator !== undefined ? (
              <Text style={styles.separator}>{exercise.separator}</Text>
            ) : null}
            <Pressable
              role="button"
              aria-label={piece ? `Case ${index + 1} : ${piece}` : `Case ${index + 1} vide`}
              disabled={!interactive || !piece}
              onPress={() => remove(index)}
              style={[
                styles.slot,
                { width: slotWidth },
                piece !== '' && styles.slotFilled,
                status === 'correct' && styles.slotCorrect,
              ]}
            >
              {piece ? <Text style={styles.piece}>{piece}</Text> : null}
            </Pressable>
          </Fragment>
        ))}
      </View>

      {!(animateCorrection && status === 'revealed') ? (
        <>
          <View style={styles.tray}>
            {exercise.tiles.map((piece, index) => {
              const used = picked.includes(index);
              return (
                <Pressable
                  key={index}
                  role="button"
                  aria-label={`Étiquette ${piece}`}
                  disabled={!interactive || used}
                  onPress={() => place(index)}
                  style={({ pressed }) => [styles.tile, used && styles.used, pressed && styles.pressed]}
                >
                  <Text style={[styles.piece, used && styles.hidden]}>{piece}</Text>
                </Pressable>
              );
            })}
          </View>

          <Button
            label="Valider"
            icon={CheckCircle}
            variant="success"
            disabled={!interactive || picked.length !== length}
            onPress={() => {
              onAnswer({ kind: 'order', pieces: placed });
            }}
          />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.lg },
  prompt: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    boxShadow: shadows.soft,
    alignSelf: 'stretch',
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: spacing.sm },
  separator: { fontFamily: fonts.reading, fontSize: 28, color: colors.inkSoft },
  slot: {
    minWidth: PIECE_HEIGHT,
    height: PIECE_HEIGHT,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotFilled: { borderStyle: 'solid', borderColor: colors.inkSoft, backgroundColor: colors.surface },
  slotCorrect: { borderColor: colors.success, backgroundColor: colors.successSoft },
  tray: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    alignSelf: 'stretch',
    // Wooden box, like the moveable alphabet of the spelling games.
    backgroundColor: '#E8CFA4',
    borderBottomWidth: 6,
    borderBottomColor: '#C9A46B',
  },
  tile: {
    minWidth: PIECE_HEIGHT,
    height: PIECE_HEIGHT,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    boxShadow: shadows.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  used: { backgroundColor: 'rgba(255,255,255,0.35)', boxShadow: 'none' },
  pressed: { transform: [{ scale: 0.92 }] },
  piece: { fontFamily: fonts.reading, fontSize: 24, color: colors.ink },
  /** Keeps the tile's width so the tray does not jump when a piece is taken. */
  hidden: { opacity: 0 },
});
