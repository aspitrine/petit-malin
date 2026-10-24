import { Check } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Bobbing, Reaction, type Mood } from '@/shared/ui/motion';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';
import type { Visual } from '@/shared/visual/visual';
import { VisualView } from '@/shared/visual/VisualView';

import type { ChoiceExercise, ChoiceOption } from '../domain/types';
import { isInteractive, showsSolution, type ExerciseViewProps } from './types';

type OptionState = 'idle' | 'right' | 'wrong';

const MOODS: Record<OptionState, Mood> = { idle: 'idle', right: 'happy', wrong: 'sad' };

const OPTION_SIZE = 96;
/** Words and verb forms: smaller, so five answers still fit on a phone screen. */
const WORD_OPTION_SIZE = 56;
const WORD_LENGTH = 4;

const isWord = (option: ChoiceOption): boolean =>
  option.display.kind === 'text' && option.display.text.length > WORD_LENGTH;

export const optionSizeOf = (options: readonly ChoiceOption[]): number =>
  options.some(isWord) ? WORD_OPTION_SIZE : OPTION_SIZE;

/** Beyond this length an answer is a phrase ("qui ne peut pas être cassé"): one wide button per line. */
const PHRASE_LENGTH = 12;

const textOf = (option: ChoiceOption): string | null => (option.display.kind === 'text' ? option.display.text : null);

export const isPhraseChoice = (options: readonly ChoiceOption[]): boolean =>
  options.some((option) => (textOf(option)?.length ?? 0) > PHRASE_LENGTH);

/** Characters bob to stay alive; diagrams that are read precisely (clock, ruler, squared paper) stay still. */
const LIVELY: Record<Visual['kind'], boolean> = {
  picture: true,
  shape: true,
  groups: true,
  text: true,
  symbol: true,
  graphemes: true,
  clock: false,
  baseTen: false,
  numberLine: false,
  fraction: false,
  money: false,
  squares: false,
  drawing: true,
  angle: false,
  solid: false,
  coordinates: false,
  board: false,
  program: false,
  binary: false,
  turtle: false,
  graph: false,
  network: false,
  stacks: false,
};

export function ChoiceExerciseView({ exercise, status, onAnswer }: ExerciseViewProps<ChoiceExercise>) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const interactive = isInteractive(status);
  const optionSize = optionSizeOf(exercise.options);
  const phrases = isPhraseChoice(exercise.options);

  const stateOf = (option: ChoiceOption): OptionState => {
    if (showsSolution(status) && option.id === exercise.correctOptionId) return 'right';
    if (status === 'retry' && option.id === selectedId) return 'wrong';
    return 'idle';
  };

  const choose = (option: ChoiceOption) => {
    setSelectedId(option.id);
    onAnswer({ kind: 'choice', optionId: option.id });
  };

  return (
    <View style={styles.container}>
      {exercise.prompt.length > 0 ? (
        <View testID="choice-prompt" style={styles.prompt}>
          {exercise.prompt.map((visual, index) =>
            LIVELY[visual.kind] ? (
              <Bobbing key={index} phase={index * 0.17}>
                <VisualView visual={visual} size={OPTION_SIZE} />
              </Bobbing>
            ) : (
              <VisualView key={index} visual={visual} size={OPTION_SIZE} />
            ),
          )}
        </View>
      ) : null}
      {exercise.caption === undefined ? null : <Text style={styles.caption}>{exercise.caption}</Text>}
      <View style={[styles.options, phrases && styles.phrases]}>
        {exercise.options.map((option) => {
          const state = stateOf(option);
          return (
            <Pressable
              key={option.id}
              role="button"
              aria-label={option.accessibilityLabel}
              aria-disabled={!interactive}
              disabled={!interactive}
              testID={`option-${option.id}-${state}`}
              onPress={() => choose(option)}
              style={({ pressed }) => [
                styles.option,
                phrases ? styles.phrase : { minWidth: optionSize + spacing.lg, minHeight: optionSize + spacing.lg },
                state === 'right' && styles.right,
                state === 'wrong' && styles.wrong,
                pressed && styles.pressed,
              ]}
            >
              <Reaction mood={MOODS[state]}>
                {phrases ? (
                  <Text style={styles.phraseText}>{textOf(option)}</Text>
                ) : (
                  <VisualView visual={option.display} size={optionSize} />
                )}
              </Reaction>
              {state === 'right' ? (
                <View style={styles.badge}>
                  <Check size={18} weight="bold" color={colors.surface} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.lg, alignItems: 'center' },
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
  caption: { fontFamily: fonts.reading, fontSize: fontSize.title, color: colors.ink, textAlign: 'center' },
  options: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.md },
  phrases: { flexDirection: 'column', flexWrap: 'nowrap', alignSelf: 'stretch', alignItems: 'stretch' },
  phrase: { alignSelf: 'stretch', minHeight: 64, paddingVertical: spacing.sm },
  phraseText: { fontFamily: fonts.reading, fontSize: fontSize.title, color: colors.ink, textAlign: 'center' },
  option: {
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 4,
    borderColor: 'transparent',
    backgroundColor: colors.surface,
    boxShadow: shadows.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.95 }] },
  right: { borderColor: colors.success, backgroundColor: colors.successSoft },
  wrong: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  badge: {
    position: 'absolute',
    top: -10,
    right: -10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
