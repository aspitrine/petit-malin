import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Backspace, Play, X, type IconProps } from 'phosphor-react-native';
import { useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { categoryPalette } from '@/features/catalog/ui/categoryPalette';
import { at } from '@/shared/lib/collections';
import { Button } from '@/shared/ui/Button';
import { Bobbing, NATIVE_DRIVER, quad, Reaction, type Mood } from '@/shared/ui/motion';
import { colors, fonts, fontSize, MIN_TOUCH_SIZE, radius, shadows, spacing } from '@/shared/ui/theme';
import { FlowerDrawing, HedgeDrawing, RockDrawing } from '@/shared/visual/drawings/garden';
import { RobotDrawing } from '@/shared/visual/drawings/RobotDrawing';
import { ShapeView } from '@/shared/visual/ShapeView';

import { DIRECTIONS, isObstacle, samePosition, shortestPath, walk, type WalkResult } from '../domain/grid';
import type { Direction, PathExercise, Position, Scenery } from '../domain/types';
import { DraggableItem, useDropZones, type Point } from './DraggableItem';
import { isInteractive, type ExerciseViewProps } from './types';

export const ARROWS: Record<Direction, { icon: ComponentType<IconProps>; label: string }> = {
  up: { icon: ArrowUp, label: 'Haut' },
  left: { icon: ArrowLeft, label: 'Gauche' },
  down: { icon: ArrowDown, label: 'Bas' },
  right: { icon: ArrowRight, label: 'Droite' },
};

const BOARD_WIDTH = 320;
const nothing = (): void => undefined;
const palette = categoryPalette.logic;

/** Time the robot takes for one step on the board. */
export const STEP_MS = 420;

type CellContent = 'robot' | 'crash' | 'target' | 'rock' | 'empty';

export interface RobotState {
  readonly position: Position;
  readonly crashed: boolean;
}

/** What the robot board needs: its size, its obstacles, the target and its look. */
export interface RobotGrid {
  readonly cols: number;
  readonly rows: number;
  readonly obstacles: readonly Position[];
  readonly target: Position;
  readonly scenery?: Scenery;
}

function contentOf(grid: RobotGrid, cell: Position, robot: RobotState): CellContent {
  if (samePosition(cell, robot.position)) return robot.crashed ? 'crash' : 'robot';
  if (samePosition(cell, grid.target)) return 'target';
  if (isObstacle(grid, cell)) return 'rock';
  return 'empty';
}

/** The robot itself is drawn above the board so it can walk between cells. */
const CELLS: Record<Scenery, Record<CellContent, (size: number) => ReactNode>> = {
  workshop: {
    robot: () => null,
    crash: () => null,
    target: (size) => <ShapeView shape="star" tint="yellow" size={size} />,
    rock: (size) => <RockDrawing size={size} />,
    empty: () => null,
  },
  garden: {
    robot: () => null,
    crash: () => null,
    target: (size) => <FlowerDrawing size={size} />,
    rock: (size) => <HedgeDrawing size={size * 1.15} />,
    empty: () => null,
  },
};

const BOARD_COLORS: Record<Scenery, { board: string; cell: string; visited: string }> = {
  workshop: { board: palette.dark, cell: palette.soft, visited: '#FFF3C4' },
  garden: { board: '#3E8A4A', cell: '#CDEBB8', visited: '#F3E2B6' },
};

/** Index of the trail cell the robot stands on: it advances one cell every STEP_MS, then calls `onEnd`. */
export function useWalkStep(run: WalkResult | null, onEnd: () => void): number {
  const [progress, setProgress] = useState<{ run: WalkResult | null; step: number }>({ run: null, step: 0 });
  const step = progress.run === run ? progress.step : 0;
  const last = run ? run.trail.length - 1 : 0;
  const onEndRef = useRef(onEnd);
  useEffect(() => {
    onEndRef.current = onEnd;
  });
  useEffect(() => {
    if (!run) return undefined;
    const timer = setTimeout(() => {
      if (step < last) setProgress({ run, step: step + 1 });
      else onEndRef.current();
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [run, step, last]);
  return step;
}

interface RobotSpriteProps {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly facing: 'left' | 'right';
  readonly mood: Mood;
  readonly crashed: boolean;
}

function RobotSprite({ x, y, size, facing, mood, crashed }: RobotSpriteProps) {
  const position = useState(() => new Animated.ValueXY({ x, y }))[0];
  const hop = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const ease = (value: Animated.Value, toValue: number, ratio: number, easing: (t: number) => number) =>
      Animated.timing(value, { toValue, duration: STEP_MS * ratio, easing, useNativeDriver: NATIVE_DRIVER });
    const move = Animated.parallel([
      Animated.timing(position, {
        toValue: { x, y },
        duration: STEP_MS * 0.8,
        easing: Easing.inOut(quad),
        useNativeDriver: NATIVE_DRIVER,
      }),
      Animated.sequence([ease(hop, 1, 0.4, Easing.out(quad)), ease(hop, 0, 0.4, Easing.in(quad))]),
    ]);
    move.start();
    return () => move.stop();
  }, [position, hop, x, y]);

  const lift = hop.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.28] });
  return (
    <Animated.View
      testID="robot"
      style={[
        styles.sprite,
        {
          width: size,
          height: size,
          transform: [{ translateX: position.x }, { translateY: Animated.add(position.y, lift) }],
        },
      ]}
    >
      <Reaction mood={mood}>
        <Bobbing amplitude={2}>
          <View style={{ transform: [{ scaleX: facing === 'left' ? -1 : 1 }] }}>
            <RobotDrawing size={size} mood={crashed ? 'sad' : mood} />
          </View>
        </Bobbing>
      </Reaction>
      {crashed ? (
        <View testID="crash" style={styles.crashBadge}>
          <X size={16} weight="bold" color={colors.surface} />
        </View>
      ) : null}
    </Animated.View>
  );
}

/** The robot looks towards its last horizontal step along its trail (right by default). */
export function facingAlong(trail: readonly Position[], step: number): 'left' | 'right' {
  for (let index = Math.min(step, trail.length - 1); index > 0; index--) {
    const delta = at(trail, index).col - at(trail, index - 1).col;
    if (delta !== 0) return delta < 0 ? 'left' : 'right';
  }
  return 'right';
}

interface RobotBoardProps {
  readonly grid: RobotGrid;
  readonly run: WalkResult | null;
  readonly step: number;
  readonly robot: RobotState;
  readonly mood: Mood;
}

/** The board, the cells already walked on, and the robot walking above them. */
export function RobotBoard({ grid, run, step, robot, mood }: RobotBoardProps) {
  const scenery = grid.scenery ?? 'workshop';
  const look = BOARD_COLORS[scenery];
  const cellSize = (BOARD_WIDTH - spacing.sm * 2 - spacing.xs * (grid.cols - 1)) / grid.cols;
  const spriteSize = cellSize * 0.78;
  const offset = (index: number) => spacing.sm + index * (cellSize + spacing.xs) + (cellSize - spriteSize) / 2;
  return (
    <View testID={`robot-grid-${scenery}`} style={[styles.board, { backgroundColor: look.board }]}>
      {Array.from({ length: grid.rows }, (_row, row) => (
        <View key={row} style={styles.row}>
          {Array.from({ length: grid.cols }, (_col, col) => {
            const cell = { col, row };
            const visited = run?.trail.slice(0, step + 1).some((position) => samePosition(position, cell)) ?? false;
            const content = contentOf(grid, cell, robot);
            return (
              <View
                key={col}
                testID={`cell-${col}-${row}-${content}`}
                style={[
                  styles.cell,
                  { width: cellSize, height: cellSize, backgroundColor: visited ? look.visited : look.cell },
                ]}
              >
                {CELLS[scenery][content](spriteSize)}
              </View>
            );
          })}
        </View>
      ))}
      <RobotSprite
        x={offset(robot.position.col)}
        y={offset(robot.position.row)}
        size={spriteSize}
        facing={run ? facingAlong(run.trail, step) : 'right'}
        mood={mood}
        crashed={robot.crashed}
      />
    </View>
  );
}

export function PathExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<PathExercise>) {
  const [program, setProgram] = useState<Direction[]>([]);
  const [launched, setLaunched] = useState<{ moves: readonly Direction[] } | null>(null);
  const [pending, setPending] = useState<readonly Direction[] | null>(null);
  const solution = useMemo(() => shortestPath(exercise, exercise.start, exercise.target) ?? [], [exercise]);
  const shownMoves = status === 'revealed' ? solution : launched?.moves;
  const run = useMemo(() => (shownMoves ? walk(exercise, exercise.start, shownMoves) : null), [exercise, shownMoves]);

  // The verdict waits until the robot has finished its walk.
  const step = useWalkStep(run, () => {
    if (!pending) return;
    setPending(null);
    onAnswer({ kind: 'path', moves: pending });
  });
  const walking = run !== null && (step < run.trail.length - 1 || pending !== null);
  const robot: RobotState = run
    ? { position: at(run.trail, step), crashed: !walking && run.status === 'crashed' }
    : { position: exercise.start, crashed: false };
  const arrived = !walking && samePosition(robot.position, exercise.target);
  const mood: Mood = robot.crashed ? 'sad' : arrived && run ? 'happy' : 'idle';

  const interactive = isInteractive(status) && !walking;
  const full = program.length >= exercise.maxMoves;
  const displayedProgram = status === 'revealed' ? solution : program;

  // Arrows are dragged into the program (or tapped); an arrow dragged out of it (or tapped) is removed.
  const zones = useDropZones<'program'>();
  const [aiming, setAiming] = useState(false);
  const remove = (index: number) => setProgram((current) => current.filter((_, position) => position !== index));
  const append = (direction: Direction) =>
    setProgram((current) => (current.length >= exercise.maxMoves ? current : [...current, direction]));
  const dragTo = (inside: (point: Point) => void, outside: (point: Point) => void, tap: () => void) => ({
    onStart: zones.measureAll,
    onMove: (point: Point) => setAiming(zones.zoneAt(point) !== null),
    onDrop: (point: Point) => {
      setAiming(false);
      if (zones.zoneAt(point) === null) outside(point);
      else inside(point);
    },
    onTap: tap,
  });

  const launch = () => {
    setPending(program);
    setLaunched({ moves: program });
  };

  return (
    <View style={styles.container}>
      <RobotBoard grid={exercise} run={run} step={step} robot={robot} mood={mood} />

      <View style={styles.programRow}>
        <View
          testID="robot-program"
          ref={zones.register('program')}
          collapsable={false}
          aria-label={`Programme : ${displayedProgram.length} sur ${exercise.maxMoves} flèches`}
          style={[
            styles.program,
            aiming && styles.aiming,
            { height: Math.max(52, Math.ceil(exercise.maxMoves / 5) * 38 + spacing.sm * 2) },
          ]}
        >
          {displayedProgram.length === 0 ? <Text style={styles.placeholder}>Glisse des flèches ici</Text> : null}
          {displayedProgram.map((direction, index) => {
            const Icon = ARROWS[direction].icon;
            const chip = (
              <View style={styles.chip}>
                <Icon size={20} weight="bold" color={colors.surface} />
              </View>
            );
            return status === 'revealed' ? (
              <View key={index}>{chip}</View>
            ) : (
              <DraggableItem
                key={index}
                label={`Retirer la flèche ${index + 1} : ${ARROWS[direction].label}`}
                testID={`program-${index}`}
                disabled={!interactive}
                selected={false}
                {...dragTo(
                  nothing,
                  () => remove(index),
                  () => remove(index),
                )}
              >
                {chip}
              </DraggableItem>
            );
          })}
        </View>
        <Text style={styles.counter}>
          {displayedProgram.length} / {exercise.maxMoves}
        </Text>
      </View>

      {!(animateCorrection && status === 'revealed') ? (
        <>
          <View style={styles.arrows}>
            {DIRECTIONS.map((direction) => {
              const Icon = ARROWS[direction].icon;
              return (
                <DraggableItem
                  key={direction}
                  label={ARROWS[direction].label}
                  testID={`arrow-${direction}`}
                  disabled={!interactive || full}
                  selected={false}
                  {...dragTo(
                    () => append(direction),
                    nothing,
                    () => append(direction),
                  )}
                >
                  <View style={[styles.arrow, (!interactive || full) && styles.arrowDisabled]}>
                    <Icon size={MIN_TOUCH_SIZE * 0.48} weight="bold" color={colors.surface} />
                  </View>
                </DraggableItem>
              );
            })}
          </View>

          <View style={styles.actions}>
            <View style={styles.action}>
              <Button
                label="Effacer"
                icon={Backspace}
                variant="neutral"
                disabled={!interactive || program.length === 0}
                onPress={() => setProgram((current) => current.slice(0, -1))}
              />
            </View>
            <View style={styles.action}>
              <Button
                label="Go !"
                accessibilityLabel="Lancer le robot"
                icon={Play}
                variant="success"
                disabled={!interactive || program.length === 0}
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
  board: {
    width: BOARD_WIDTH,
    gap: spacing.xs,
    padding: spacing.sm,
    borderRadius: radius.lg,
    boxShadow: shadows.card,
  },
  row: { flexDirection: 'row', gap: spacing.xs },
  cell: { borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  sprite: { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' },
  crashBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  programRow: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  program: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    minHeight: 52,
    padding: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSunken,
  },
  aiming: { backgroundColor: colors.surface, borderWidth: 3, borderColor: palette.strong, borderStyle: 'dashed' },
  arrow: {
    width: MIN_TOUCH_SIZE,
    height: MIN_TOUCH_SIZE,
    borderRadius: MIN_TOUCH_SIZE / 2,
    backgroundColor: palette.strong,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadows.soft,
  },
  arrowDisabled: { opacity: 0.4 },
  placeholder: { fontFamily: fonts.body, color: colors.muted, fontSize: fontSize.body },
  chip: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: palette.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counter: { fontFamily: fonts.displayMedium, color: colors.inkSoft, fontSize: fontSize.body },
  arrows: { flexDirection: 'row', gap: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.md, alignSelf: 'stretch' },
  action: { flex: 1 },
});
