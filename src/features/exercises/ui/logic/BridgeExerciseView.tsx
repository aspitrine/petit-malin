import { ArrowCounterClockwise, ArrowUUpLeft, Flag, Play } from 'phosphor-react-native';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { at } from '@/shared/lib/collections';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { NATIVE_DRIVER, Reaction, sine, useReducedMotion } from '@/shared/ui/motion';
import { colors } from '@/shared/ui/theme';
import { BeaverDrawing } from '@/shared/visual/drawings/objects';
import { INK } from '@/shared/visual/drawings/palette';

import { initialBridgeState, placements, replayBridges, solveBridges, walkPath } from '../../domain/logic/bridges';
import type { BridgeEdge, BridgeExercise, BridgeMove } from '../../domain/types';
import { isInteractive, type ExerciseViewProps } from '../types';
import { Hint, logicStyles as s, MovingSprite, Scene } from './LogicKit';
import { usePlayback } from './usePlayback';

const WIDTH = 320;
const HOP_MS = 300;
const REPLAY_MS = 600;
const WOOD = '#C98A4B';

type Playing = { readonly kind: 'walk'; readonly path: readonly number[] } | { readonly kind: 'replay' };

const wave = (drift: Animated.Value, toValue: number) =>
  Animated.timing(drift, { toValue, duration: 2400, easing: Easing.inOut(sine), useNativeDriver: NATIVE_DRIVER });

/** Ripples drifting slowly on the river (still when motion is reduced). */
function Ripples({ height }: { readonly height: number }) {
  const reduced = useReducedMotion();
  const [drift] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return undefined;
    const loop = Animated.loop(Animated.sequence([wave(drift, 1), wave(drift, 0)]));
    loop.start();
    return () => loop.stop();
  }, [drift, reduced]);
  const translateX = drift.interpolate({ inputRange: [0, 1], outputRange: [-12, 12] });
  const rows = Array.from({ length: Math.ceil(height / 50) }, (_, index) => 25 + index * 50);
  return (
    <Animated.View pointerEvents="none" style={[styles.ripples, { transform: [{ translateX }] }]}>
      <Svg width={WIDTH + 40} height={height}>
        {rows.map((y, index) => {
          const shift = index % 2 === 0 ? 0 : 50;
          return (
            <Path
              key={y}
              d={`M ${40 + shift} ${y} q 12 -6 24 0 t 24 0 M ${220 + shift} ${y + 12} q 12 -6 24 0 t 24 0`}
              stroke="#D2F0FA"
              strokeWidth={3}
              strokeLinecap="round"
              fill="none"
            />
          );
        })}
      </Svg>
    </Animated.View>
  );
}

/** A plank that drops into place with a little bounce. */
function Plank({ style, children }: { readonly style: ViewStyle; readonly children: ReactNode }) {
  const reduced = useReducedMotion();
  const [drop] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) {
      drop.setValue(1);
      return undefined;
    }
    const animation = Animated.spring(drop, { toValue: 1, friction: 5, tension: 140, useNativeDriver: NATIVE_DRIVER });
    animation.start();
    return () => animation.stop();
  }, [drop, reduced]);
  const scale = drop.interpolate({ inputRange: [0, 1], outputRange: [1.25, 1] });
  return <Animated.View style={[style, { opacity: drop, transform: [{ scale }] }]}>{children}</Animated.View>;
}

/** A little jump when it appears: keyed by the stump, it plays each time the beaver lands on a new one. */
function Hop({ height, children }: { readonly height: number; readonly children: ReactNode }) {
  const reduced = useReducedMotion();
  const [jump] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (reduced) return undefined;
    jump.setValue(1);
    const animation = Animated.spring(jump, { toValue: 0, friction: 4, tension: 160, useNativeDriver: NATIVE_DRIVER });
    animation.start();
    return () => animation.stop();
  }, [jump, reduced]);
  const translateY = jump.interpolate({ inputRange: [0, 1], outputRange: [0, -height] });
  return <Animated.View style={{ transform: [{ translateY }] }}>{children}</Animated.View>;
}

function Stump({ size, ready }: { readonly size: number; readonly ready: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Ellipse cx={20} cy={23} rx={17} ry={14} fill="#8A5A34" stroke={INK} strokeWidth={2.5} />
      <Ellipse cx={20} cy={19} rx={17} ry={13} fill="#D9A877" stroke={INK} strokeWidth={2.5} />
      <Ellipse cx={20} cy={19} rx={10} ry={7} fill="none" stroke="#B9844F" strokeWidth={1.8} />
      <Circle cx={20} cy={19} r={2.5} fill="#B9844F" />
      {ready ? <Ellipse cx={20} cy={21} rx={19} ry={16} fill="none" stroke={colors.surface} strokeWidth={2.5} /> : null}
    </Svg>
  );
}

export function BridgeExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<BridgeExercise>) {
  const [moves, setMoves] = useState<readonly BridgeMove[]>([]);
  /** Number of moves before each action, to undo a whole walk at once. */
  const [history, setHistory] = useState<readonly number[]>([]);
  const [playing, setPlaying] = useState<Playing | null>(
    animateCorrection && status === 'revealed' ? { kind: 'replay' } : null,
  );
  const solution = useMemo(() => solveBridges(exercise) ?? [], [exercise]);
  const revealed = status === 'revealed';
  const state = replayBridges(exercise, revealed ? solution : moves) ?? initialBridgeState(exercise);
  const playback = usePlayback(
    playing?.kind === 'walk' ? playing.path.length : solution.length,
    () => {
      if (playing?.kind === 'walk' && state.position === exercise.target && isInteractive(status))
        onAnswer({ kind: 'bridge', moves });
    },
    playing?.kind === 'walk' ? HOP_MS : REPLAY_MS,
    animateCorrection && revealed,
  );
  const replaying = playing?.kind === 'replay' && playback.busy;
  const shown = replaying ? (replayBridges(exercise, solution.slice(0, playback.index)) ?? state) : state;
  const walking = playing?.kind === 'walk' && playback.busy ? playing.path : null;
  const beaverAt = walking ? at(walking, Math.min(playback.index, walking.length - 1)) : shown.position;
  const interactive = isInteractive(status) && !playback.busy && state.position !== exercise.target;
  const cols = exercise.islands.map((island) => island.col);
  const rows = exercise.islands.map((island) => island.row);
  const minCol = Math.min(...cols);
  const minRow = Math.min(...rows);
  const cell = Math.min(72, WIDTH / (Math.max(...cols) - minCol + 1));
  /** Room above the top row for the beaver's head and the plank it lifts. */
  const headroom = cell * 0.45;
  const height = (Math.max(...rows) - minRow + 1) * cell + headroom;
  const stump = cell * 0.66;
  const point = (index: number) => {
    const island = at(exercise.islands, index);
    return { x: (island.col - minCol + 0.5) * cell, y: headroom + (island.row - minRow + 0.5) * cell };
  };
  const span = (edge: BridgeEdge): ViewStyle => {
    const from = point(edge.from);
    const to = point(edge.to);
    const vertical = from.x === to.x;
    const length = Math.abs(from.x - to.x) + Math.abs(from.y - to.y) - stump * 0.6;
    const thickness = cell * 0.26;
    return {
      position: 'absolute',
      left: (from.x + to.x) / 2 - (vertical ? thickness : length) / 2,
      top: (from.y + to.y) / 2 - (vertical ? length : thickness) / 2,
      width: vertical ? thickness : length,
      height: vertical ? length : thickness,
    };
  };
  const act = (added: readonly BridgeMove[]) => {
    setHistory((previous) => [...previous, moves.length]);
    setMoves((previous) => [...previous, ...added]);
  };
  const walkTo = (to: number) => {
    const path = walkPath(state, to) ?? [];
    act(
      path.map((island, step) => ({
        action: 'walk',
        from: step === 0 ? state.position : at(path, step - 1),
        to: island,
      })),
    );
    setPlaying({ kind: 'walk', path });
    playback.start();
  };
  const spots = interactive && state.carried !== null ? placements(exercise, state) : [];
  const beaver = point(beaverAt);
  const arrived = shown.position === exercise.target && !walking;
  const carried = shown.carried;
  return (
    <View style={s.root}>
      <Scene color="#8FD0E8" height={height}>
        <View style={{ width: WIDTH, height }}>
          <Ripples height={height} />
          {shown.bridges.map((edge) => {
            const enabled =
              interactive && state.carried === null && (edge.from === state.position || edge.to === state.position);
            const other = edge.from === state.position ? edge.to : edge.from;
            return (
              <Plank key={`${Math.min(edge.from, edge.to)}-${Math.max(edge.from, edge.to)}`} style={span(edge)}>
                <Pressable
                  role="button"
                  aria-label={`Ramasser la planche entre ${edge.from + 1} et ${edge.to + 1}`}
                  aria-disabled={!enabled}
                  disabled={!enabled}
                  hitSlop={10}
                  onPress={() => act([{ action: 'take', from: state.position, to: other }])}
                  style={[styles.plank, enabled && styles.takeable]}
                />
              </Plank>
            );
          })}
          {spots.map((edge) => (
            <Pressable
              key={`spot-${edge.to}`}
              role="button"
              aria-label={`Poser la planche entre ${edge.from + 1} et ${edge.to + 1}`}
              hitSlop={10}
              onPress={() => act([{ action: 'place', from: edge.from, to: edge.to }])}
              style={[span(edge), styles.spot]}
            />
          ))}
          {exercise.islands.map((_island, index) => {
            const { x, y } = point(index);
            const reachable = interactive && index !== state.position && walkPath(state, index) !== null;
            return (
              <Pressable
                key={index}
                role="button"
                aria-label={`Souche ${index + 1}${index === exercise.target ? ', arrivée' : ''}`}
                aria-disabled={!reachable}
                disabled={!reachable}
                onPress={() => walkTo(index)}
                style={[styles.stump, { left: x - stump / 2, top: y - stump / 2, width: stump, height: stump }]}
              >
                <Stump size={stump} ready={reachable} />
                {index === exercise.target ? (
                  <View style={[styles.flag, { left: stump * 0.45, top: -stump * 0.45 }]}>
                    <Flag size={stump * 0.6} color={colors.danger} weight="fill" />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
          <View pointerEvents="none" testID={`beaver-on-${beaverAt + 1}`} style={styles.sprite}>
            <MovingSprite x={beaver.x - cell * 0.35} y={beaver.y - cell * 0.62} duration={HOP_MS * 0.85}>
              <Reaction mood={arrived ? 'happy' : 'idle'}>
                <Hop key={beaverAt} height={cell * 0.2}>
                  <BeaverDrawing size={cell * 0.7} pose={arrived ? 'cheer' : carried === null ? 'idle' : 'carry'} />
                  {carried === null ? null : (
                    <Plank
                      style={{
                        ...styles.carried,
                        width: cell * (0.35 + carried * 0.3),
                        height: cell * 0.14,
                        left: cell * 0.7 * 0.48 - (cell * (0.35 + carried * 0.3)) / 2,
                        top: -cell * 0.1,
                      }}
                    >
                      <View testID={`carried-${carried}`} style={styles.fill} />
                    </Plank>
                  )}
                </Hop>
              </Reaction>
            </MovingSprite>
          </View>
        </View>
      </Scene>
      <Hint>
        {state.carried === null || revealed
          ? ' '
          : spots.length > 0
            ? 'Touche les pointillés pour poser la planche.'
            : 'La planche ne tient pas ici : va sur une autre souche.'}
      </Hint>
      {revealed ? (
        <Button
          label="Voir la solution"
          icon={Play}
          disabled={playback.busy}
          onPress={() => {
            setPlaying({ kind: 'replay' });
            playback.start();
          }}
        />
      ) : (
        <View style={s.row}>
          <IconButton
            label="Annuler"
            icon={ArrowUUpLeft}
            disabled={!interactive || history.length === 0}
            onPress={() => {
              setMoves((previous) => previous.slice(0, history[history.length - 1]));
              setHistory((previous) => previous.slice(0, -1));
            }}
          />
          <IconButton
            label="Recommencer"
            icon={ArrowCounterClockwise}
            disabled={!interactive || moves.length === 0}
            onPress={() => {
              setMoves([]);
              setHistory([]);
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ripples: { position: 'absolute', left: -20, top: 0, bottom: 0, right: -20 },
  sprite: { position: 'absolute', left: 0, top: 0, zIndex: 4 },
  plank: { flex: 1, borderRadius: 5, borderWidth: 2.5, borderColor: INK, backgroundColor: WOOD },
  takeable: { borderColor: colors.surface },
  spot: {
    zIndex: 1,
    borderRadius: 5,
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: colors.surface,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  stump: { position: 'absolute', zIndex: 2 },
  flag: { position: 'absolute' },
  fill: { flex: 1 },
  carried: {
    position: 'absolute',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: INK,
    backgroundColor: WOOD,
  },
});
