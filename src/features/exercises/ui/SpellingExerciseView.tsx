import { CheckCircle, Ear } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { categoryPalette } from '@/features/catalog/ui/categoryPalette';
import { at } from '@/shared/lib/collections';
import { Button } from '@/shared/ui/Button';
import { colors, fonts, radius, shadows, spacing } from '@/shared/ui/theme';
import { PictureView } from '@/shared/visual/PictureView';

import type { SpellingExercise } from '../domain/types';
import { isVowel } from './letters';
import { isInteractive, type ExerciseViewProps } from './types';
import { useCorrectionProgress } from './useCorrectionProgress';

const TILE = 58;

function Letter({ letter }: { letter: string }) {
  return <Text style={[styles.letter, { color: isVowel(letter) ? colors.vowel : colors.consonant }]}>{letter}</Text>;
}

export function SpellingExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<SpellingExercise>) {
  /** Indexes of the tiles placed in the slots, in order (tiles may share the same letter). */
  const [picked, setPicked] = useState<number[]>([]);
  const interactive = isInteractive(status);
  const length = exercise.word.length;
  const revealedCount = useCorrectionProgress(length, animateCorrection && status === 'revealed');

  const placed = picked.map((index) => at(exercise.tiles, index));
  const slots =
    status === 'revealed'
      ? Array.from({ length }, (_, index) => (index < revealedCount ? exercise.word.charAt(index) : ''))
      : Array.from({ length }, (_, index) => placed[index] ?? '');

  const place = (tileIndex: number) => {
    if (picked.length < length) setPicked((current) => [...current, tileIndex]);
  };
  const remove = (slotIndex: number) => setPicked((current) => current.filter((_, index) => index !== slotIndex));

  return (
    <View style={styles.container}>
      <View style={styles.pictureCard}>
        {exercise.picture ? (
          <PictureView picture={exercise.picture} size={140} />
        ) : (
          <View testID="dictation-ear" style={styles.ear}>
            <Ear size={80} weight="duotone" color={categoryPalette.writing.dark} />
          </View>
        )}
      </View>

      <View style={styles.row}>
        {slots.map((letter, index) => (
          <Pressable
            key={index}
            role="button"
            aria-label={letter ? `Case ${index + 1} : ${letter}` : `Case ${index + 1} vide`}
            disabled={!interactive || !letter}
            onPress={() => remove(index)}
            style={[styles.slot, letter !== '' && styles.slotFilled, status === 'correct' && styles.slotCorrect]}
          >
            {letter ? <Letter letter={letter} /> : null}
          </Pressable>
        ))}
      </View>

      {!(animateCorrection && status === 'revealed') ? (
        <>
          <View style={styles.tray}>
            {exercise.tiles.map((letter, index) => {
              const used = picked.includes(index);
              return (
                <Pressable
                  key={index}
                  role="button"
                  aria-label={`Lettre ${letter}`}
                  disabled={!interactive || used}
                  onPress={() => place(index)}
                  style={({ pressed }) => [styles.tile, used && styles.used, pressed && styles.pressed]}
                >
                  {used ? null : <Letter letter={letter} />}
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
              onAnswer({ kind: 'spelling', letters: placed });
            }}
          />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.lg },
  pictureCard: {
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    boxShadow: shadows.soft,
  },
  ear: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: categoryPalette.writing.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
  slot: {
    width: TILE,
    height: TILE + 8,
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
    // Wooden box of the Montessori moveable alphabet.
    backgroundColor: '#E8CFA4',
    borderBottomWidth: 6,
    borderBottomColor: '#C9A46B',
  },
  tile: {
    width: TILE,
    height: TILE,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    boxShadow: shadows.soft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  used: { backgroundColor: 'rgba(255,255,255,0.35)', boxShadow: 'none' },
  pressed: { transform: [{ scale: 0.92 }] },
  letter: { fontFamily: fonts.reading, fontSize: 32 },
});
