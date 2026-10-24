import {
  ArrowLineDown,
  ArrowLineLeft,
  ArrowLineRight,
  ArrowLineUp,
  Backspace,
  Play,
  type IconProps,
} from 'phosphor-react-native';
import { useMemo, useState, type ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { categoryPalette } from '@/features/catalog/ui/categoryPalette';
import { at } from '@/shared/lib/collections';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import type { Mood } from '@/shared/ui/motion';
import { colors, fonts, fontSize, radius, spacing } from '@/shared/ui/theme';

import { runCode } from '../../domain/code/program';
import { DIRECTIONS, samePosition } from '../../domain/grid';
import type { CodeExercise, CodeInstruction, CodeProgram, Direction } from '../../domain/types';
import { ARROWS, RobotBoard, useWalkStep, type RobotState } from '../PathExerciseView';
import { isInteractive, type ExerciseViewProps } from '../types';

const palette = categoryPalette.code;

const SLIDES: Record<Direction, { icon: ComponentType<IconProps>; label: string }> = {
  up: { icon: ArrowLineUp, label: 'Jusqu’au bout en haut' },
  left: { icon: ArrowLineLeft, label: 'Jusqu’au bout à gauche' },
  down: { icon: ArrowLineDown, label: 'Jusqu’au bout en bas' },
  right: { icon: ArrowLineRight, label: 'Jusqu’au bout à droite' },
};

type Row = 'main' | 'procedure';

const EMPTY: CodeProgram = { main: [], procedure: [] };

/** What a screen reader says for a block. */
export function instructionLabel(instruction: CodeInstruction): string {
  switch (instruction.op) {
    case 'step':
      return ARROWS[instruction.direction].label;
    case 'slide':
      return SLIDES[instruction.direction].label;
    case 'call':
      return 'P1';
  }
}

function Chip({ instruction }: { readonly instruction: CodeInstruction }) {
  if (instruction.op === 'call') {
    return (
      <View style={[styles.chip, styles.callChip]}>
        <Text style={styles.callText}>P1</Text>
      </View>
    );
  }
  const Icon = instruction.op === 'step' ? ARROWS[instruction.direction].icon : SLIDES[instruction.direction].icon;
  return (
    <View style={styles.chip}>
      <Icon size={20} weight="bold" color={colors.surface} />
    </View>
  );
}

interface ProgramRowProps {
  readonly title: string;
  readonly instructions: readonly CodeInstruction[];
  readonly max: number;
  readonly active: boolean;
  readonly onSelect: () => void;
}

function ProgramRow({ title, instructions, max, active, onSelect }: ProgramRowProps) {
  return (
    <Pressable
      role="radio"
      aria-checked={active}
      aria-label={`${title} : ${instructions.map(instructionLabel).join(', ') || 'vide'}`}
      onPress={onSelect}
      style={[styles.programRow, active && styles.activeRow]}
    >
      <Text style={styles.rowTitle}>{title}</Text>
      <View style={styles.program}>
        {instructions.length === 0 ? <Text style={styles.placeholder}>Ajoute des blocs</Text> : null}
        {instructions.map((instruction, index) => (
          <Chip key={index} instruction={instruction} />
        ))}
      </View>
      <Text style={styles.counter}>
        {instructions.length} / {max}
      </Text>
    </Pressable>
  );
}

/** Lightbot-like: a main program and an optional procedure P1, each with a few slots only. */
export function CodeExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<CodeExercise>) {
  const [program, setProgram] = useState<CodeProgram>(EMPTY);
  const [row, setRow] = useState<Row>('main');
  const [launched, setLaunched] = useState<CodeProgram | null>(null);
  const [pending, setPending] = useState<CodeProgram | null>(null);

  const displayedProgram = status === 'revealed' ? exercise.solution : program;
  const shown = status === 'revealed' ? exercise.solution : launched;
  const run = useMemo(() => (shown ? runCode(exercise, exercise.start, shown) : null), [exercise, shown]);
  const step = useWalkStep(run, () => {
    if (!pending) return;
    setPending(null);
    onAnswer({ kind: 'code', program: pending });
  });
  const walking = run !== null && (step < run.trail.length - 1 || pending !== null);
  const robot: RobotState = run
    ? { position: at(run.trail, step), crashed: !walking && run.status === 'crashed' }
    : { position: exercise.start, crashed: false };
  const arrived = !walking && samePosition(robot.position, exercise.target);
  const mood: Mood = robot.crashed ? 'sad' : arrived && run ? 'happy' : 'idle';

  const interactive = isInteractive(status) && !walking;
  const editing = row === 'main' ? program.main : program.procedure;
  const full = editing.length >= (row === 'main' ? exercise.maxMain : exercise.maxProcedure);
  const add = (instruction: CodeInstruction) =>
    setProgram((current) =>
      row === 'main'
        ? { ...current, main: [...current.main, instruction] }
        : { ...current, procedure: [...current.procedure, instruction] },
    );
  const erase = () =>
    setProgram((current) =>
      row === 'main'
        ? { ...current, main: current.main.slice(0, -1) }
        : { ...current, procedure: current.procedure.slice(0, -1) },
    );
  const launch = () => {
    setPending(program);
    setLaunched(program);
  };

  return (
    <View style={styles.container}>
      <RobotBoard grid={exercise} run={run} step={step} robot={robot} mood={mood} />

      <View role="radiogroup" aria-label="Programme à modifier" style={styles.rows}>
        <ProgramRow
          title="Programme"
          instructions={displayedProgram.main}
          max={exercise.maxMain}
          active={row === 'main'}
          onSelect={() => setRow('main')}
        />
        {exercise.maxProcedure > 0 ? (
          <ProgramRow
            title="P1"
            instructions={displayedProgram.procedure}
            max={exercise.maxProcedure}
            active={row === 'procedure'}
            onSelect={() => setRow('procedure')}
          />
        ) : null}
      </View>

      {!(animateCorrection && status === 'revealed') ? (
        <>
          <View style={styles.palette}>
            {exercise.blocks.includes('step')
              ? DIRECTIONS.map((direction) => (
                  <IconButton
                    key={`step-${direction}`}
                    icon={ARROWS[direction].icon}
                    label={ARROWS[direction].label}
                    color={colors.surface}
                    background={palette.strong}
                    disabled={!interactive || full}
                    onPress={() => add({ op: 'step', direction })}
                  />
                ))
              : null}
            {exercise.blocks.includes('slide')
              ? DIRECTIONS.map((direction) => (
                  <IconButton
                    key={`slide-${direction}`}
                    icon={SLIDES[direction].icon}
                    label={SLIDES[direction].label}
                    color={colors.surface}
                    background={palette.dark}
                    disabled={!interactive || full}
                    onPress={() => add({ op: 'slide', direction })}
                  />
                ))
              : null}
            {exercise.blocks.includes('call') ? (
              <Pressable
                role="button"
                aria-label="Appeler P1"
                aria-disabled={!interactive || full || row === 'procedure'}
                disabled={!interactive || full || row === 'procedure'}
                onPress={() => add({ op: 'call' })}
                style={[styles.callButton, (!interactive || full || row === 'procedure') && styles.disabled]}
              >
                <Text style={styles.callButtonText}>P1</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.actions}>
            <View style={styles.action}>
              <Button
                label="Effacer"
                icon={Backspace}
                variant="neutral"
                disabled={!interactive || editing.length === 0}
                onPress={erase}
              />
            </View>
            <View style={styles.action}>
              <Button
                label="Go !"
                accessibilityLabel="Lancer le robot"
                icon={Play}
                variant="success"
                disabled={!interactive || program.main.length === 0}
                onPress={launch}
              />
            </View>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.md },
  rows: { alignSelf: 'stretch', gap: spacing.sm },
  programRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  activeRow: { borderColor: palette.strong },
  rowTitle: { width: 116, fontFamily: fonts.display, color: colors.ink, fontSize: fontSize.body },
  program: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    minHeight: 48,
    padding: spacing.xs,
    alignItems: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSunken,
  },
  placeholder: { fontFamily: fonts.body, color: colors.muted, fontSize: fontSize.body },
  chip: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: palette.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callChip: { backgroundColor: colors.ink },
  callText: { fontFamily: fonts.display, color: colors.surface, fontSize: fontSize.body },
  counter: { fontFamily: fonts.displayMedium, color: colors.inkSoft, fontSize: fontSize.body },
  palette: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
  callButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callButtonText: { fontFamily: fonts.display, color: colors.surface, fontSize: fontSize.title },
  disabled: { opacity: 0.4 },
  actions: { flexDirection: 'row', gap: spacing.md, alignSelf: 'stretch' },
  action: { flex: 1 },
});
