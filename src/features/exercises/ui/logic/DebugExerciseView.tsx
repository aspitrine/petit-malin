import { Eye, Play } from 'phosphor-react-native';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { at } from '@/shared/lib/collections';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { colors, radius } from '@/shared/ui/theme';
import { INK } from '@/shared/visual/drawings/palette';
import { RobotDrawing } from '@/shared/visual/drawings/RobotDrawing';
import { ShapeView } from '@/shared/visual/ShapeView';

import { samePosition, walk } from '../../domain/grid';
import { solveDebug } from '../../domain/logic/debug';
import type { DebugExercise, Direction } from '../../domain/types';
import { ARROWS } from '../PathExerciseView';
import { isInteractive, type ExerciseViewProps } from '../types';
import { Hint, logicStyles as s, MovingSprite, Scene, Tile } from './LogicKit';
import { usePlayback } from './usePlayback';

const WIDTH = 300;
const MAX_HEIGHT = 220;
const STEP_MS = 520;
/** Touching an arrow turns it a quarter clockwise. */
const NEXT: Record<Direction, Direction> = { up: 'right', right: 'down', down: 'left', left: 'up' };

interface DebugRun {
  readonly program: readonly Direction[];
  readonly submit: boolean;
}

function Rock({ size }: { readonly size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" testID="rock">
      <Path
        d="M5 30 Q4 18 13 12 Q20 6 28 11 Q37 16 35 29 Q34 35 20 35 Q6 35 5 30 Z"
        fill="#9C97AE"
        stroke={INK}
        strokeWidth={2.5}
      />
      <Path d="M14 18 Q18 15 22 17" stroke="#C9C5D6" strokeWidth={2.5} fill="none" strokeLinecap="round" />
    </Svg>
  );
}

export function DebugExerciseView({ exercise, status, onAnswer }: ExerciseViewProps<DebugExercise>) {
  const [program, setProgram] = useState(exercise.program);
  const [run, setRun] = useState<DebugRun | null>(null);
  const solution = useMemo(() => solveDebug(exercise) ?? exercise.program, [exercise]);
  const revealed = status === 'revealed';
  const shown = revealed ? solution : program;
  const played = revealed && run === null ? solution : (run?.program ?? null);
  const result = useMemo(() => (played ? walk(exercise, exercise.start, played) : null), [exercise, played]);
  const playback = usePlayback(
    result?.trail.length ?? 0,
    () => {
      if (run?.submit === true && isInteractive(status)) onAnswer({ kind: 'debug', program: run.program });
    },
    STEP_MS,
  );
  const interactive = isInteractive(status) && !playback.busy;
  const ended = result !== null && !playback.busy;
  const trail = result?.trail ?? [exercise.start];
  const position = at(trail, ended ? trail.length - 1 : Math.max(0, Math.min(playback.index, trail.length - 1)));
  const crashed = ended && result.status === 'crashed';
  const arrived = ended && samePosition(position, exercise.target);
  const cell = Math.min(WIDTH / exercise.cols, MAX_HEIGHT / exercise.rows);
  const launch = (submit: boolean) => {
    setRun({ program: revealed ? solution : submit ? program : exercise.program, submit });
    playback.start();
  };
  return (
    <View style={s.root}>
      <Scene color="#E7E1F7" height={cell * exercise.rows + 16}>
        <View style={{ width: cell * exercise.cols, height: cell * exercise.rows, marginTop: 8 }}>
          {Array.from({ length: exercise.cols * exercise.rows }, (_, location) => {
            const point = { col: location % exercise.cols, row: Math.floor(location / exercise.cols) };
            const visited =
              result !== null &&
              trail
                .slice(0, playback.busy ? playback.index + 1 : trail.length)
                .some((step) => samePosition(step, point));
            return (
              <View
                key={location}
                style={[
                  styles.cell,
                  { width: cell - 4, height: cell - 4, left: point.col * cell + 2, top: point.row * cell + 2 },
                  visited && styles.visited,
                ]}
              >
                {exercise.obstacles.some((rock) => samePosition(rock, point)) ? (
                  <Rock size={cell * 0.75} />
                ) : samePosition(exercise.target, point) ? (
                  <ShapeView shape="star" tint="yellow" size={cell * 0.6} />
                ) : null}
              </View>
            );
          })}
          <View pointerEvents="none" testID={`robot-at-${position.col}-${position.row}`} style={styles.sprite}>
            <MovingSprite x={position.col * cell + cell * 0.08} y={position.row * cell} duration={STEP_MS * 0.8}>
              <RobotDrawing size={cell * 0.84} mood={crashed ? 'sad' : arrived ? 'happy' : 'idle'} />
            </MovingSprite>
          </View>
        </View>
      </Scene>
      <Hint>
        {crashed
          ? 'Bloqué ! Touche la flèche fausse pour la tourner.'
          : arrived
            ? 'Le robot a rejoint l’étoile !'
            : ' '}
      </Hint>
      <View style={s.row}>
        {shown.map((direction, index) => {
          const Icon = ARROWS[direction].icon;
          const changed = direction !== exercise.program[index];
          return (
            <Tile
              key={index}
              size={56}
              label={`Flèche ${index + 1} : ${ARROWS[direction].label}`}
              selected={playback.busy && index === playback.index}
              disabled={!interactive}
              onPress={() => {
                setProgram(exercise.program.map((move, slot) => (slot === index ? NEXT[direction] : move)));
                setRun(null);
                playback.reset();
              }}
            >
              <View style={[styles.arrow, crashed && index === result.failedMoveIndex && styles.failed]}>
                <Icon size={28} color={changed ? colors.success : colors.primary} weight="bold" />
              </View>
            </Tile>
          );
        })}
      </View>
      <View style={s.row}>
        <IconButton
          label={revealed ? 'Voir la solution' : 'Observer le bug'}
          icon={Eye}
          disabled={playback.busy || status === 'correct'}
          onPress={() => launch(false)}
        />
        <Button
          label="Tester"
          icon={Play}
          disabled={!interactive || program.every((move, index) => move === exercise.program[index])}
          onPress={() => launch(true)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    position: 'absolute',
    backgroundColor: '#F8F5FF',
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visited: { backgroundColor: '#FFF0BD' },
  sprite: { position: 'absolute', left: 0, top: 0 },
  arrow: { borderRadius: radius.sm, padding: 4, borderWidth: 2, borderColor: 'transparent' },
  failed: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
});
