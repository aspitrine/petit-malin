import { CheckCircle } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/shared/ui/Button';
import { Bobbing } from '@/shared/ui/motion';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';
import { VisualView } from '@/shared/visual/VisualView';

import { sortSolution } from '../domain/sort';
import type { Placement, SortExercise, SortItem } from '../domain/types';
import { DraggableItem, useDropZones, type Point } from './DraggableItem';
import { isInteractive, type ExerciseViewProps } from './types';

const ITEM_SIZE = 64;
const PLACED_SIZE = 44;
const PROMPT_SIZE = 72;
const BIN_SIZE = 72;

/**
 * Puts `item` into `bin` (`null`: back to the tray). A slot holds a single item: the one already there
 * swaps places with the newcomer, or goes back to the tray when the newcomer came from the tray.
 */
export function placeInto(
  placements: readonly Placement[],
  item: string,
  bin: string | null,
  single: boolean,
): Placement[] {
  const from = placements.find((placement) => placement.item === item)?.bin;
  return [
    ...placements.flatMap((placement): Placement[] => {
      if (placement.item === item) return [];
      if (!single || bin === null || placement.bin !== bin) return [placement];
      return from === undefined ? [] : [{ item: placement.item, bin: from }];
    }),
    ...(bin === null ? [] : [{ item, bin }]),
  ];
}

/**
 * Drag an item into a box; drag it out of a box to take it back.
 * Taps also work (item, then box) for children who cannot drag yet and for screen readers.
 */
export function SortExerciseView({ exercise, status, onAnswer }: ExerciseViewProps<SortExercise>) {
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const zones = useDropZones<string>();
  const interactive = isInteractive(status);
  const slots = exercise.layout === 'slots';
  const shown = status === 'revealed' ? sortSolution(exercise) : placements;
  const binOf = (item: SortItem): string | undefined => shown.find((placement) => placement.item === item.id)?.bin;
  const free = exercise.items.filter((item) => binOf(item) === undefined);

  const move = (item: string, bin: string | null) => {
    setPlacements((current) => placeInto(current, item, bin, slots));
    setSelected(null);
  };
  const dragHandlers = (item: SortItem, inBin: boolean) => ({
    onStart: () => {
      setSelected(null);
      zones.measureAll();
    },
    onMove: (point: Point) => setHovered(zones.zoneAt(point)),
    onDrop: (point: Point) => {
      setHovered(null);
      const bin = zones.zoneAt(point);
      // Dropped outside every box: a placed item goes back to the tray, a free one stays there.
      if (bin !== null || inBin) move(item.id, bin);
    },
    onTap: () => {
      if (inBin) move(item.id, null);
      else setSelected(selected === item.id ? null : item.id);
    },
  });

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
            <View
              key={bin.id}
              collapsable={false}
              ref={zones.register(bin.id)}
              testID={`bin-${bin.id}-zone`}
              style={[
                styles.binFrame,
                styles.bin,
                slots && styles.slotFrame,
                slots && styles.slot,
                (selected !== null || hovered === bin.id) && styles.binReady,
                hovered === bin.id && styles.binHovered,
                status === 'correct' && styles.binCorrect,
              ]}
            >
              {/* The box itself is the tap target; the items it holds sit above it, as siblings (no nested buttons). */}
              <Pressable
                role="button"
                aria-label={slots ? `Case ${index + 1}` : bin.label}
                disabled={!interactive || selected === null}
                onPress={() => {
                  if (selected !== null) move(selected, bin.id);
                }}
                testID={`bin-${bin.id}`}
                style={StyleSheet.absoluteFill}
              />
              {held.length === 0 || !slots ? (
                <View pointerEvents="none">
                  <VisualView visual={bin.display} size={slots ? ITEM_SIZE : BIN_SIZE} />
                </View>
              ) : null}
              <View pointerEvents="box-none" style={styles.held}>
                {held.map((item) => (
                  <DraggableItem
                    key={item.id}
                    label={`Reprendre ${item.label}`}
                    testID={`placed-${item.id}`}
                    disabled={!interactive}
                    selected={false}
                    {...dragHandlers(item, true)}
                  >
                    <VisualView visual={item.display} size={slots ? ITEM_SIZE : PLACED_SIZE} />
                  </DraggableItem>
                ))}
              </View>
            </View>
          );
        })}
      </View>

      <Text style={styles.hint}>
        {selected === null ? 'Fais glisser chaque objet à sa place.' : 'Où le mettre ? Touche une case.'}
      </Text>

      <View style={styles.tray}>
        {free.map((item, index) => (
          <DraggableItem
            key={item.id}
            label={item.label}
            testID={`item-${item.id}${selected === item.id ? '-selected' : ''}`}
            disabled={!interactive}
            selected={selected === item.id}
            {...dragHandlers(item, false)}
          >
            <Bobbing phase={index * 0.21}>
              <VisualView visual={item.display} size={ITEM_SIZE} />
            </Bobbing>
          </DraggableItem>
        ))}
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
  binFrame: { flexGrow: 1, flexBasis: 120, maxWidth: 220, minWidth: 120 },
  slotFrame: { flexGrow: 0, flexBasis: 'auto', minWidth: 0 },
  bin: {
    minHeight: 120,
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
    borderStyle: 'dashed',
  },
  binReady: { borderColor: colors.primary },
  binHovered: { backgroundColor: colors.surface, transform: [{ scale: 1.05 }] },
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
});
