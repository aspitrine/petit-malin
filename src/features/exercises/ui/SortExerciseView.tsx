import { CheckCircle } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/shared/ui/Button';
import { Bobbing } from '@/shared/ui/motion';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';
import { VisualView } from '@/shared/visual/VisualView';

import { sortSolution } from '../domain/sort';
import type { Placement, SortExercise, SortItem } from '../domain/types';
import { isInteractive, type ExerciseViewProps } from './types';

const ITEM_SIZE = 64;
const PLACED_SIZE = 44;
const PROMPT_SIZE = 72;
const BIN_SIZE = 72;

/**
 * Tap an item, then the box it goes into; tap an item in a box to take it back.
 * Toddlers cannot drag reliably: two taps are easier than a drag-and-drop.
 */
export function SortExerciseView({ exercise, status, onAnswer }: ExerciseViewProps<SortExercise>) {
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const interactive = isInteractive(status);
  const shown = status === 'revealed' ? sortSolution(exercise) : placements;
  const binOf = (item: SortItem): string | undefined => shown.find((placement) => placement.item === item.id)?.bin;
  const free = exercise.items.filter((item) => binOf(item) === undefined);

  const drop = (bin: string) => {
    if (selected === null) return;
    setPlacements((current) => [...current, { item: selected, bin }]);
    setSelected(null);
  };
  const takeBack = (item: string) => setPlacements((current) => current.filter((placement) => placement.item !== item));
  const slots = exercise.layout === 'slots';

  return (
    <View style={styles.container}>
      {exercise.prompt.length > 0 ? (
        <View testID="sort-prompt" style={styles.prompt}>
          {exercise.prompt.map((visual, index) => (
            <VisualView key={index} visual={visual} size={PROMPT_SIZE} />
          ))}
        </View>
      ) : null}

      <View style={[styles.bins, slots && styles.slots]}>
        {exercise.bins.map((bin, index) => {
          const held = exercise.items.filter((item) => binOf(item) === bin.id);
          return (
            <Pressable
              key={bin.id}
              role="button"
              aria-label={slots ? `Case ${index + 1}` : bin.label}
              disabled={!interactive || selected === null}
              onPress={() => drop(bin.id)}
              testID={`bin-${bin.id}`}
              style={[
                styles.bin,
                slots && styles.slot,
                selected !== null && styles.binReady,
                status === 'correct' && styles.binCorrect,
              ]}
            >
              {held.length === 0 || !slots ? (
                <VisualView visual={bin.display} size={slots ? ITEM_SIZE : BIN_SIZE} />
              ) : null}
              <View style={styles.held}>
                {held.map((item) => (
                  <Pressable
                    key={item.id}
                    role="button"
                    aria-label={`Reprendre ${item.label}`}
                    disabled={!interactive}
                    onPress={() => takeBack(item.id)}
                  >
                    <VisualView visual={item.display} size={slots ? ITEM_SIZE : PLACED_SIZE} />
                  </Pressable>
                ))}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.hint}>{selected === null ? ' ' : 'Où le mettre ? Touche une case.'}</Text>

      <View style={styles.tray}>
        {free.map((item, index) => {
          const chosen = selected === item.id;
          return (
            <Pressable
              key={item.id}
              role="button"
              aria-label={item.label}
              disabled={!interactive}
              testID={`item-${item.id}${chosen ? '-selected' : ''}`}
              onPress={() => setSelected(chosen ? null : item.id)}
              style={({ pressed }) => [styles.item, chosen && styles.itemSelected, pressed && styles.pressed]}
            >
              {chosen ? (
                <VisualView visual={item.display} size={ITEM_SIZE} />
              ) : (
                <Bobbing phase={index * 0.21}>
                  <VisualView visual={item.display} size={ITEM_SIZE} />
                </Bobbing>
              )}
            </Pressable>
          );
        })}
      </View>

      <Button
        label="Valider"
        icon={CheckCircle}
        variant="success"
        disabled={!interactive || placements.length === 0}
        onPress={() => onAnswer({ kind: 'sort', placements })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.md },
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
  bins: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.md, alignSelf: 'stretch' },
  slots: { alignItems: 'flex-end', gap: spacing.sm },
  bin: {
    minWidth: 120,
    minHeight: 120,
    flexGrow: 1,
    flexBasis: 120,
    maxWidth: 220,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 4,
    borderColor: colors.line,
    backgroundColor: colors.surfaceSunken,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  slot: {
    minWidth: ITEM_SIZE + spacing.md,
    minHeight: ITEM_SIZE + spacing.md,
    flexGrow: 0,
    flexBasis: 'auto',
    borderStyle: 'dashed',
  },
  binReady: { borderColor: colors.primary },
  binCorrect: { borderColor: colors.success, backgroundColor: colors.successSoft, borderStyle: 'solid' },
  held: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.xs },
  hint: { fontFamily: fonts.readingRegular, fontSize: fontSize.body, color: colors.inkSoft, minHeight: 24 },
  tray: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    minHeight: ITEM_SIZE + spacing.md * 2,
    borderRadius: radius.lg,
    alignSelf: 'stretch',
    backgroundColor: '#E8CFA4',
    borderBottomWidth: 6,
    borderBottomColor: '#C9A46B',
  },
  item: {
    padding: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 4,
    borderColor: 'transparent',
  },
  itemSelected: { borderColor: colors.primary, backgroundColor: colors.surface, transform: [{ scale: 1.1 }] },
  pressed: { transform: [{ scale: 0.92 }] },
});
