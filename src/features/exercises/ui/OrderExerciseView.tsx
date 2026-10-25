import { CheckCircle } from 'phosphor-react-native';
import { Fragment } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { at } from '@/shared/lib/collections';
import { Button } from '@/shared/ui/Button';
import { Reaction } from '@/shared/ui/motion';
import { colors, fonts, radius, shadows, spacing } from '@/shared/ui/theme';
import { VisualView } from '@/shared/visual/VisualView';

import type { OrderExercise } from '../domain/types';
import { DraggableItem } from './DraggableItem';
import { isInteractive, type ExerciseViewProps } from './types';
import { useCorrectionProgress } from './useCorrectionProgress';
import { useTileSlots } from './useTileSlots';

const PIECE_HEIGHT = 56;
const PROMPT_SIZE = 96;

export function OrderExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<OrderExercise>) {
  const length = exercise.solution.length;
  const { slots, hovered, zones, handlers } = useTileSlots(length);
  const interactive = isInteractive(status);
  const revealedCount = useCorrectionProgress(length, animateCorrection && status === 'revealed');
  const pieceOf = (tile: number | null): string => (tile === null ? '' : at(exercise.tiles, tile));
  const complete = slots.every((tile) => tile !== null);

  const slotWidth = Math.max(
    PIECE_HEIGHT,
    Math.max(...exercise.tiles.map((piece) => piece.length)) * 15 + spacing.sm * 2 + 6,
  );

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
        {slots.map((tile, index) => {
          const solution = index < revealedCount ? at(exercise.solution, index) : '';
          const piece = status === 'revealed' ? solution : pieceOf(tile);
          return (
            <Fragment key={index}>
              {index > 0 && exercise.separator !== undefined ? (
                <Text style={styles.separator}>{exercise.separator}</Text>
              ) : null}
              <View
                ref={zones.register(index)}
                collapsable={false}
                testID={`slot-zone-${index}`}
                aria-label={piece ? undefined : `Case ${index + 1} vide`}
                style={[
                  styles.slot,
                  { width: slotWidth },
                  piece !== '' && styles.slotFilled,
                  hovered === index && styles.slotHovered,
                  status === 'correct' && styles.slotCorrect,
                ]}
              >
                {status === 'revealed' ? (
                  piece ? (
                    <Text aria-label={`Case ${index + 1} : ${piece}`} style={styles.piece}>
                      {piece}
                    </Text>
                  ) : null
                ) : tile === null ? null : (
                  <DraggableItem
                    label={`Case ${index + 1} : ${piece}`}
                    testID={`slot-${index}`}
                    disabled={!interactive}
                    selected={false}
                    {...handlers(tile)}
                  >
                    <Reaction mood={status === 'correct' ? 'happy' : 'idle'}>
                      <Text style={styles.piece}>{piece}</Text>
                    </Reaction>
                  </DraggableItem>
                )}
              </View>
            </Fragment>
          );
        })}
      </View>

      {!(animateCorrection && status === 'revealed') ? (
        <>
          <View style={styles.tray}>
            {exercise.tiles.map((piece, index) => {
              const used = slots.includes(index);
              return (
                <DraggableItem
                  key={index}
                  label={`Étiquette ${piece}`}
                  testID={`tile-${index}`}
                  disabled={!interactive || used}
                  selected={false}
                  {...handlers(index)}
                >
                  <View style={[styles.tile, used && styles.used]}>
                    <Text style={[styles.piece, used && styles.hidden]}>{piece}</Text>
                  </View>
                </DraggableItem>
              );
            })}
          </View>

          <Button
            label="Valider"
            icon={CheckCircle}
            variant="success"
            disabled={!interactive || !complete}
            onPress={() => {
              onAnswer({ kind: 'order', pieces: slots.map(pieceOf) });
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
  slotHovered: { borderColor: colors.primary, backgroundColor: colors.surface, transform: [{ scale: 1.06 }] },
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
  piece: { fontFamily: fonts.reading, fontSize: 24, color: colors.ink },
  /** Keeps the tile's width so the tray does not jump when a piece is taken. */
  hidden: { opacity: 0 },
});
