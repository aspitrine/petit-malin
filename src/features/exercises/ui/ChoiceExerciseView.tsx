import { Check, Eye } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/shared/ui/Button';
import { Bobbing, Reaction, type Mood } from '@/shared/ui/motion';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';
import type { Visual } from '@/shared/visual/visual';
import { VisualView } from '@/shared/visual/VisualView';

import type { ChoiceExercise, ChoiceOption } from '../domain/types';
import { usePlayback } from './logic/usePlayback';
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
  scene: true,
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
  actors: false,
  variables: false,
};

export function ChoiceExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<ChoiceExercise>) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  /** Each "Regarder encore" shows the prompt again for `flashMs`. */
  const [looks, setLooks] = useState(0);
  const [hiddenLook, setHiddenLook] = useState<number | null>(null);
  useEffect(() => {
    if (exercise.flashMs === undefined) return undefined;
    const timer = setTimeout(() => setHiddenLook(looks), exercise.flashMs);
    return () => clearTimeout(timer);
  }, [exercise.flashMs, looks]);
  const demonstration = exercise.demonstration ?? (showsSolution(status) ? exercise.correction : undefined);
  const playback = usePlayback(
    demonstration?.length ?? 0,
    () => {
      if (pending === null) return;
      setPending(null);
      onAnswer({ kind: 'choice', optionId: pending });
    },
    undefined,
    showsSolution(status) && demonstration !== undefined,
  );
  const frame = demonstration?.[Math.min(playback.index, demonstration.length - 1)];
  const prompt = frame?.visuals ?? exercise.prompt;
  const flashed = hiddenLook === looks && isInteractive(status);
  const interactive = isInteractive(status) && !playback.busy;
  const correcting = animateCorrection && status === 'revealed';
  const options = correcting
    ? exercise.options.filter((option) => option.id === exercise.correctOptionId)
    : exercise.options;
  const optionSize = correcting ? WORD_OPTION_SIZE : optionSizeOf(exercise.options);
  const promptSize = correcting ? 72 : OPTION_SIZE;
  const phrases = isPhraseChoice(options);

  const stateOf = (option: ChoiceOption): OptionState => {
    if ((showsSolution(status) || frame !== undefined) && option.id === exercise.correctOptionId) return 'right';
    if (status === 'retry' && option.id === selectedId) return 'wrong';
    return 'idle';
  };

  const choose = (option: ChoiceOption) => {
    setSelectedId(option.id);
    if (demonstration && option.id === exercise.correctOptionId) {
      setPending(option.id);
      playback.start();
    } else onAnswer({ kind: 'choice', optionId: option.id });
  };

  return (
    <View style={styles.container}>
      {flashed ? (
        <View testID="choice-prompt-hidden" style={[styles.prompt, styles.flashed]}>
          <Button label="Regarder encore" icon={Eye} variant="neutral" onPress={() => setLooks(looks + 1)} />
        </View>
      ) : prompt.length > 0 ? (
        <View testID="choice-prompt" style={styles.prompt}>
          {prompt.map((visual, index) =>
            LIVELY[visual.kind] ? (
              <Bobbing key={index} phase={index * 0.17}>
                <VisualView visual={visual} size={promptSize} />
              </Bobbing>
            ) : (
              <VisualView key={index} visual={visual} size={promptSize} />
            ),
          )}
        </View>
      ) : null}
      {demonstration ? (
        <Text accessibilityLiveRegion="polite" style={styles.demonstrationCaption}>
          {frame?.caption ?? ' '}
        </Text>
      ) : null}
      {exercise.caption === undefined ? null : (
        <Text style={styles.caption}>{frame?.sentence ?? exercise.caption}</Text>
      )}
      <View style={[styles.options, phrases && styles.phrases]}>
        {options.map((option) => {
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
  demonstrationCaption: {
    minHeight: 78,
    maxHeight: 78,
    fontFamily: fonts.readingRegular,
    fontSize: fontSize.body,
    lineHeight: 26,
    color: colors.ink,
    textAlign: 'center',
  },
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
  flashed: { minHeight: OPTION_SIZE + spacing.md * 2 },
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
