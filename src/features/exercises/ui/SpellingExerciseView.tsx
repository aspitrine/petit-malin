import { CheckCircle, Ear } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { categoryPalette } from '@/features/catalog/ui/categoryPalette';
import { at } from '@/shared/lib/collections';
import { Button } from '@/shared/ui/Button';
import { Reaction } from '@/shared/ui/motion';
import { colors, fonts, radius, shadows, spacing } from '@/shared/ui/theme';
import { PictureView } from '@/shared/visual/PictureView';

import type { SpellingExercise } from '../domain/types';
import { DraggableItem } from './DraggableItem';
import { isVowel } from './letters';
import { isInteractive, type ExerciseViewProps } from './types';
import { useCorrectionProgress } from './useCorrectionProgress';
import { useTileSlots } from './useTileSlots';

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
  const length = exercise.word.length;
  const { slots, hovered, zones, handlers } = useTileSlots(length);
  const interactive = isInteractive(status);
  const revealedCount = useCorrectionProgress(length, animateCorrection && status === 'revealed');
  const letterOf = (tile: number | null): string => (tile === null ? '' : at(exercise.tiles, tile));
  const complete = slots.every((tile) => tile !== null);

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
        {slots.map((tile, index) => {
          const solution = index < revealedCount ? exercise.word.charAt(index) : '';
          const letter = status === 'revealed' ? solution : letterOf(tile);
          return (
            <View
              key={index}
              ref={zones.register(index)}
              collapsable={false}
              testID={`slot-zone-${index}`}
              aria-label={letter ? undefined : `Case ${index + 1} vide`}
              style={[
                styles.slot,
                letter !== '' && styles.slotFilled,
                hovered === index && styles.slotHovered,
                status === 'correct' && styles.slotCorrect,
              ]}
            >
              {status === 'revealed' ? (
                letter ? (
                  <View aria-label={`Case ${index + 1} : ${letter}`}>
                    <Letter letter={letter} />
                  </View>
                ) : null
              ) : tile === null ? null : (
                <DraggableItem
                  label={`Case ${index + 1} : ${letter}`}
                  testID={`slot-${index}`}
                  disabled={!interactive}
                  selected={false}
                  {...handlers(tile)}
                >
                  <Reaction mood={status === 'correct' ? 'happy' : 'idle'}>
                    <Letter letter={letter} />
                  </Reaction>
                </DraggableItem>
              )}
            </View>
          );
        })}
      </View>

      {!(animateCorrection && status === 'revealed') ? (
        <>
          <View style={styles.tray}>
            {exercise.tiles.map((letter, index) => {
              const used = slots.includes(index);
              return (
                <DraggableItem
                  key={index}
                  label={`Lettre ${letter}`}
                  testID={`tile-${index}`}
                  disabled={!interactive || used}
                  selected={false}
                  {...handlers(index)}
                >
                  <View style={[styles.tile, used && styles.used]}>{used ? null : <Letter letter={letter} />}</View>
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
              onAnswer({ kind: 'spelling', letters: slots.map(letterOf) });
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
  slotHovered: { borderColor: colors.primary, backgroundColor: colors.surface, transform: [{ scale: 1.08 }] },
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
  letter: { fontFamily: fonts.reading, fontSize: 32 },
});
