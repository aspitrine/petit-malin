import { Question } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, shadows, spacing } from '@/shared/ui/theme';
import { VisualView } from '@/shared/visual/VisualView';

import { memorySolution } from '../domain/memory';
import type { MemoryExercise } from '../domain/types';
import { isInteractive, type ExerciseViewProps } from './types';

/** Time to look at two different cards before they turn back. */
export const MEMORY_PEEK_MS = 1100;
const CARD_SIZE = 64;

/** Memory: turn two cards; a pair stays face up, two different cards turn back after a short look. */
export function MemoryExerciseView({ exercise, status, onAnswer }: ExerciseViewProps<MemoryExercise>) {
  const [pairs, setPairs] = useState<(readonly [number, number])[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const interactive = isInteractive(status) && open.length < 2;
  const found = new Set((status === 'revealed' ? memorySolution(exercise) : pairs).flat());

  useEffect(() => {
    const [first, second] = open;
    if (first === undefined || second === undefined) return undefined;
    const timer = setTimeout(() => setOpen([]), MEMORY_PEEK_MS);
    return () => clearTimeout(timer);
  }, [open]);

  const turn = (index: number) => {
    const [first] = open;
    if (first === undefined) {
      setOpen([index]);
      return;
    }
    if (exercise.cards[first]?.pair !== exercise.cards[index]?.pair) {
      setOpen([first, index]);
      return;
    }
    const pair: readonly [number, number] = [first, index];
    const next = [...pairs, pair];
    setPairs(next);
    setOpen([]);
    if (next.length * 2 === exercise.cards.length) onAnswer({ kind: 'memory', pairs: next });
  };

  return (
    <View style={[styles.grid, { maxWidth: exercise.columns * (CARD_SIZE + spacing.md * 2 + spacing.sm) }]}>
      {exercise.cards.map((card, index) => {
        const faceUp = found.has(index) || open.includes(index);
        return (
          <Pressable
            key={index}
            role="button"
            aria-label={faceUp ? card.label : `Carte ${index + 1}`}
            disabled={!interactive || faceUp}
            testID={`card-${index}-${faceUp ? 'up' : 'down'}`}
            onPress={() => turn(index)}
            style={({ pressed }) => [
              styles.card,
              faceUp ? styles.up : styles.down,
              found.has(index) && styles.found,
              pressed && styles.pressed,
            ]}
          >
            {faceUp ? (
              <VisualView visual={card.display} size={CARD_SIZE} />
            ) : (
              <Question size={CARD_SIZE * 0.6} weight="bold" color={colors.surface} />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    alignSelf: 'center',
  },
  card: {
    width: CARD_SIZE + spacing.md * 2,
    height: CARD_SIZE + spacing.md * 2,
    borderRadius: radius.md,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadows.card,
  },
  down: { backgroundColor: colors.primary, borderColor: colors.primaryDark },
  up: { backgroundColor: colors.surface, borderColor: colors.line },
  found: { borderColor: colors.success, backgroundColor: colors.successSoft },
  pressed: { transform: [{ scale: 0.94 }] },
});
