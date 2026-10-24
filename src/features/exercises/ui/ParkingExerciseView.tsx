import { ArrowCounterClockwise, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, SignOut } from 'phosphor-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, StyleSheet, Text, View } from 'react-native';

import { categoryPalette } from '@/features/catalog/ui/categoryPalette';
import { at } from '@/shared/lib/collections';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { NATIVE_DRIVER, quad, sine, useReducedMotion } from '@/shared/ui/motion';
import { useScreenScale } from '@/shared/ui/screenLayout';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';
import { VehicleDrawing, type VehicleMood } from '@/shared/visual/drawings/VehicleDrawing';
import type { Tint } from '@/shared/visual/visual';

import { applyMove, HERO_ID, isSolved, slideRange, solveParking } from '../domain/parking';
import type { ParkingExercise, ParkingMove, Vehicle } from '../domain/types';
import { isInteractive, type ExerciseViewProps } from './types';
import { useCorrectionProgress } from './useCorrectionProgress';

const BOARD_WIDTH = 320;
const PADDING = spacing.sm;
const GAP = 4;
/** Time the hero takes to drive out before the round is validated. */
export const EXIT_MS = 700;

const palette = categoryPalette.logic;
const BLOCKER_TINTS: readonly Tint[] = ['blue', 'green', 'yellow', 'purple', 'orange', 'pink'];

/** Number of cells a drag of `distance` pixels moves a vehicle, within what the board allows. */
export function snapDelta(distance: number, pitch: number, range: { min: number; max: number }): number {
  const cells = Math.round(distance / pitch);
  return Math.min(range.max, Math.max(range.min, cells)) || 0;
}

const tintOf = (vehicle: Vehicle, index: number): Tint =>
  vehicle.id === HERO_ID ? 'red' : (BLOCKER_TINTS[index % BLOCKER_TINTS.length] ?? 'blue');

/** Colour names for a car (feminine) and a truck (masculine). */
const TINT_NAMES: Record<Tint, { car: string; truck: string }> = {
  red: { car: 'rouge', truck: 'rouge' },
  blue: { car: 'bleue', truck: 'bleu' },
  green: { car: 'verte', truck: 'vert' },
  yellow: { car: 'jaune', truck: 'jaune' },
  purple: { car: 'violette', truck: 'violet' },
  orange: { car: 'orange', truck: 'orange' },
  pink: { car: 'rose', truck: 'rose' },
};

export const vehicleLabel = (vehicle: Vehicle, tint: Tint): string =>
  vehicle.length === 3 ? `camion ${TINT_NAMES[tint].truck}` : `voiture ${TINT_NAMES[tint].car}`;

interface DragState {
  readonly scale: number;
  readonly range: { min: number; max: number };
  readonly pitch: number;
  readonly horizontal: boolean;
  readonly x: number;
  readonly y: number;
  readonly disabled: boolean;
  readonly onSelect: () => void;
  readonly onSlide: (delta: number) => void;
}

/** Drags a vehicle along its axis, within its free range, and snaps it to a cell on release. */
function dragResponder(state: DragState, position: Animated.ValueXY) {
  const { range, pitch, horizontal, x, y, disabled, onSelect, onSlide, scale } = state;
  return PanResponder.create({
    onStartShouldSetPanResponder: () => !disabled,
    onPanResponderGrant: onSelect,
    onPanResponderMove: (_event, gesture) => {
      const along = (horizontal ? gesture.dx : gesture.dy) / scale;
      const clamped = Math.min(range.max * pitch, Math.max(range.min * pitch, along));
      position.setValue(horizontal ? { x: x + clamped, y } : { x, y: y + clamped });
    },
    onPanResponderRelease: (_event, gesture) => {
      const delta = snapDelta((horizontal ? gesture.dx : gesture.dy) / scale, pitch, range);
      if (delta === 0) {
        Animated.spring(position, { toValue: { x, y }, useNativeDriver: NATIVE_DRIVER }).start();
      } else {
        onSlide(delta);
      }
    },
  });
}

/** Grey puffs left behind by the red car as it drives away. */
function Exhaust({ size }: { readonly size: number }) {
  const reduced = useReducedMotion();
  const [puff] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return undefined;
    const animation = Animated.timing(puff, { toValue: 1, duration: EXIT_MS, useNativeDriver: NATIVE_DRIVER });
    animation.start();
    return () => animation.stop();
  }, [puff, reduced]);
  return (
    <View testID="exhaust" pointerEvents="none" style={[styles.exhaust, { top: size * 0.3, left: -size * 0.5 }]}>
      {[0, 1, 2].map((index) => (
        <Animated.View
          key={index}
          style={[
            styles.puff,
            {
              width: size * (0.22 + index * 0.08),
              height: size * (0.22 + index * 0.08),
              opacity: puff.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 0.8, 0] }),
              transform: [
                { translateX: puff.interpolate({ inputRange: [0, 1], outputRange: [0, -size * (0.4 + index * 0.3)] }) },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

/** The exit barrier: it lifts once the way is free. */
function Barrier({ open, top, height }: { readonly open: boolean; readonly top: number; readonly height: number }) {
  const reduced = useReducedMotion();
  const [lift] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) {
      lift.setValue(open ? 1 : 0);
      return undefined;
    }
    const animation = Animated.spring(lift, { toValue: open ? 1 : 0, friction: 5, useNativeDriver: NATIVE_DRIVER });
    animation.start();
    return () => animation.stop();
  }, [lift, open, reduced]);
  const rotate = lift.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-80deg'] });
  return (
    <Animated.View
      testID={open ? 'barrier-open' : 'barrier'}
      pointerEvents="none"
      style={[styles.barrier, { top: top - 4, height: height + 8, transform: [{ rotate }] }]}
    >
      {[0, 1, 2, 3].map((index) => (
        <View key={index} style={[styles.stripe, index % 2 === 0 && styles.stripeRed]} />
      ))}
    </Animated.View>
  );
}

interface VehicleViewProps {
  readonly vehicle: Vehicle;
  readonly tint: Tint;
  readonly cell: number;
  readonly range: { min: number; max: number };
  readonly selected: boolean;
  readonly leaving: boolean;
  readonly mood: VehicleMood;
  readonly disabled: boolean;
  /** Stable callbacks (they take the vehicle id), so a drag keeps its responder across renders. */
  readonly onSelect: (vehicleId: string) => void;
  readonly onSlide: (vehicleId: string, delta: number) => void;
}

function VehicleView({
  vehicle,
  tint,
  cell,
  range,
  selected,
  leaving,
  mood,
  disabled,
  onSelect,
  onSlide,
}: VehicleViewProps) {
  const scale = useScreenScale();
  const pitch = cell + GAP;
  const horizontal = vehicle.axis === 'horizontal';
  const x = PADDING + vehicle.col * pitch + (leaving ? pitch * 3 : 0);
  const y = PADDING + vehicle.row * pitch;
  const [position] = useState(() => new Animated.ValueXY({ x, y }));

  useEffect(() => {
    // A slide ends with a little bounce; the red car speeds up as it drives away.
    const slide = leaving
      ? Animated.timing(position, {
          toValue: { x, y },
          duration: EXIT_MS,
          easing: Easing.in(quad),
          useNativeDriver: NATIVE_DRIVER,
        })
      : Animated.spring(position, { toValue: { x, y }, friction: 6, tension: 140, useNativeDriver: NATIVE_DRIVER });
    slide.start();
    return () => slide.stop();
  }, [position, x, y, leaving]);

  const reduced = useReducedMotion();
  const [pulse] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!selected || reduced) {
      pulse.setValue(0);
      return undefined;
    }
    const half = { duration: 420, easing: Easing.inOut(sine), useNativeDriver: NATIVE_DRIVER };
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { ...half, toValue: 1 }),
        Animated.timing(pulse, { ...half, toValue: 0 }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, selected, reduced]);
  const grow = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] });

  const { min, max } = range;
  const id = vehicle.id;
  const responder = useMemo(
    () =>
      dragResponder(
        {
          scale,
          range: { min, max },
          pitch,
          horizontal,
          x,
          y,
          disabled,
          onSelect: () => onSelect(id),
          onSlide: (delta) => onSlide(id, delta),
        },
        position,
      ),
    [min, max, pitch, horizontal, x, y, disabled, id, onSelect, onSlide, position, scale],
  );

  const long = vehicle.length * cell + (vehicle.length - 1) * GAP;
  return (
    <Animated.View
      {...responder.panHandlers}
      role="button"
      aria-label={vehicleLabel(vehicle, tint)}
      aria-pressed={selected}
      testID={`vehicle-${vehicle.id}`}
      onAccessibilityTap={() => onSelect(id)}
      style={[
        styles.vehicle,
        {
          width: horizontal ? long : cell,
          height: horizontal ? cell : long,
          transform: [{ translateX: position.x }, { translateY: position.y }, { scale: grow }],
        },
      ]}
    >
      {leaving ? <Exhaust size={cell} /> : null}
      <VehicleDrawing
        length={vehicle.length}
        tint={tint}
        width={horizontal ? long : cell}
        height={horizontal ? cell : long}
        vertical={!horizontal}
        mood={mood}
      />
      {selected ? <View pointerEvents="none" style={styles.selection} /> : null}
    </Animated.View>
  );
}

export function ParkingExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<ParkingExercise>) {
  const [play, setPlay] = useState<{ vehicles: readonly Vehicle[]; moves: readonly ParkingMove[] }>({
    vehicles: exercise.vehicles,
    moves: [],
  });
  const correcting = animateCorrection && status === 'revealed';
  const states = useMemo(() => {
    const replay: (readonly Vehicle[])[] = [exercise.vehicles];
    let current = exercise.vehicles;
    for (const move of correcting ? (solveParking(exercise) ?? []) : []) {
      const next = applyMove({ size: exercise.size, vehicles: current }, move);
      if (next) {
        current = next;
        replay.push(current);
      }
    }
    return replay;
  }, [exercise, correcting]);
  const correction = useCorrectionProgress(states.length - 1, correcting, 700);
  const vehicles = correcting ? at(states, correction) : play.vehicles;
  const moves = play.moves;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const board = { size: exercise.size, vehicles };
  const solved = isSolved(board);
  const interactive = isInteractive(status) && !solved;
  const cell = (BOARD_WIDTH - PADDING * 2 - GAP * (exercise.size - 1)) / exercise.size;
  const exitTop = PADDING + (vehicles.find((vehicle) => vehicle.id === HERO_ID)?.row ?? 0) * (cell + GAP);

  // Once the red car is out, let it drive away before validating the round.
  const answer = useRef(onAnswer);
  useEffect(() => {
    answer.current = onAnswer;
  });
  useEffect(() => {
    if (!solved || !isInteractive(status)) return undefined;
    const timer = setTimeout(() => answer.current({ kind: 'parking', moves }), EXIT_MS);
    return () => clearTimeout(timer);
  }, [solved, status, moves]);

  const { size } = exercise;
  const slide = useCallback(
    (vehicleId: string, delta: number) =>
      setPlay((current) => {
        const next = applyMove({ size, vehicles: current.vehicles }, { vehicleId, delta });
        return next ? { vehicles: next, moves: [...current.moves, { vehicleId, delta }] } : current;
      }),
    [size],
  );

  const restart = () => {
    setPlay({ vehicles: exercise.vehicles, moves: [] });
    setSelectedId(null);
  };

  const selected = vehicles.find((vehicle) => vehicle.id === selectedId);
  const selectedRange = selected ? slideRange(board, selected.id) : { min: 0, max: 0 };
  const arrows =
    selected?.axis === 'vertical'
      ? [
          { icon: ArrowUp, label: 'Haut', delta: -1 },
          { icon: ArrowDown, label: 'Bas', delta: 1 },
        ]
      : [
          { icon: ArrowLeft, label: 'Gauche', delta: -1 },
          { icon: ArrowRight, label: 'Droite', delta: 1 },
        ];

  return (
    <View style={styles.container}>
      <View testID="parking-board" style={[styles.board, { width: BOARD_WIDTH, height: BOARD_WIDTH }]}>
        {Array.from({ length: exercise.size * exercise.size }, (_, index) => (
          <View
            key={index}
            style={[
              styles.slot,
              {
                width: cell,
                height: cell,
                left: PADDING + (index % exercise.size) * (cell + GAP),
                top: PADDING + Math.floor(index / exercise.size) * (cell + GAP),
              },
            ]}
          />
        ))}
        <View testID="parking-exit" style={[styles.exit, { top: exitTop, height: cell }]}>
          <SignOut size={20} weight="bold" color={colors.surface} />
        </View>
        <Barrier open={solved} top={exitTop} height={cell} />
        {vehicles.map((vehicle, index) => (
          <VehicleView
            key={vehicle.id}
            vehicle={vehicle}
            tint={tintOf(vehicle, index)}
            cell={cell}
            range={slideRange(board, vehicle.id)}
            selected={vehicle.id === selectedId}
            leaving={solved && vehicle.id === HERO_ID}
            mood={solved ? 'happy' : 'idle'}
            disabled={!interactive}
            onSelect={setSelectedId}
            onSlide={slide}
          />
        ))}
      </View>

      {!correcting ? (
        <>
          <View style={styles.controls}>
            {arrows.map(({ icon, label, delta }) => (
              <IconButton
                key={label}
                icon={icon}
                label={label}
                color={colors.surface}
                background={palette.strong}
                disabled={!interactive || !selected || (delta < 0 ? selectedRange.min === 0 : selectedRange.max === 0)}
                onPress={() => {
                  if (selected) slide(selected.id, delta);
                }}
              />
            ))}
            <Text style={styles.counter}>
              {moves.length} {moves.length > 1 ? 'coups' : 'coup'}
            </Text>
          </View>

          <View style={styles.restart}>
            <Button
              label="Recommencer"
              icon={ArrowCounterClockwise}
              variant="neutral"
              disabled={!interactive || moves.length === 0}
              onPress={restart}
            />
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: spacing.md },
  board: { backgroundColor: '#5E6372', borderRadius: radius.lg, boxShadow: shadows.card },
  slot: { position: 'absolute', borderRadius: radius.sm, backgroundColor: '#71778A' },
  exit: {
    position: 'absolute',
    right: -spacing.md,
    width: spacing.md + PADDING,
    borderTopRightRadius: radius.sm,
    borderBottomRightRadius: radius.sm,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barrier: {
    position: 'absolute',
    right: PADDING - 6,
    width: 8,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: colors.ink,
    transformOrigin: 'top',
    zIndex: 3,
  },
  stripe: { flex: 1, backgroundColor: colors.surface },
  stripeRed: { backgroundColor: colors.danger },
  exhaust: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
  puff: { position: 'absolute', borderRadius: 999, backgroundColor: '#C9C5D6' },
  vehicle: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
  selection: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    borderRadius: radius.sm,
    borderWidth: 3,
    borderColor: colors.ink,
  },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  counter: { fontFamily: fonts.displayMedium, color: colors.inkSoft, fontSize: fontSize.body, minWidth: 72 },
  restart: { alignSelf: 'stretch' },
});
