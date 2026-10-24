import {
  ArrowClockwise,
  ArrowFatUp,
  ArrowLeft,
  ArrowRight,
  Backspace,
  Eye,
  HandsClapping,
  Play,
  type IconProps,
} from 'phosphor-react-native';
import { useState, type ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { colors, fonts, fontSize, radius, spacing } from '@/shared/ui/theme';
import { RobotDrawing, type RobotPose } from '@/shared/visual/drawings/RobotDrawing';

import { DANCE_ACTIONS, DANCE_LABELS, expandDance } from '../../domain/logic/dance';
import type { DanceAction, DanceExercise } from '../../domain/types';
import { isInteractive, type ExerciseViewProps } from '../types';
import { logicStyles as s, MovingSprite, Scene, Tile } from './LogicKit';
import { usePlayback } from './usePlayback';

const GESTURES: Record<DanceAction, { readonly icon: ComponentType<IconProps>; readonly color: string }> = {
  hop: { icon: ArrowFatUp, color: '#2F7B5E' },
  turn: { icon: ArrowClockwise, color: '#7551AD' },
  clap: { icon: HandsClapping, color: '#C2410C' },
  left: { icon: ArrowLeft, color: '#2F5FD0' },
  right: { icon: ArrowRight, color: '#2F5FD0' },
};
const STRIDE = 34;
const REPEATS = [1, 2, 3];
/** Each gesture is held for one frame, then the robot comes back to rest, so two hops in a row read as two. */
const BEAT_MS = 380;

interface DanceRun {
  readonly actions: readonly DanceAction[];
  readonly submit: boolean;
}

function Gesture({ action, size }: { readonly action: DanceAction; readonly size: number }) {
  const { icon: Icon, color } = GESTURES[action];
  return <Icon size={size} color={color} weight="bold" />;
}

export function DanceExerciseView({ exercise, status, onAnswer }: ExerciseViewProps<DanceExercise>) {
  const [motif, setMotif] = useState<readonly DanceAction[]>([]);
  const [repetitions, setRepetitions] = useState(1);
  // The model dances as soon as the round starts: the child watches before building.
  const [run, setRun] = useState<DanceRun | null>(() => ({
    actions: expandDance(exercise.motif, exercise.repetitions),
    submit: false,
  }));
  const playback = usePlayback(
    (run?.actions.length ?? 0) * 2,
    () => {
      if (run?.submit === true && isInteractive(status)) onAnswer({ kind: 'dance', motif, repetitions });
    },
    BEAT_MS,
    true,
  );
  const revealed = status === 'revealed';
  const shown = revealed ? exercise.motif : motif;
  const repeat = revealed ? exercise.repetitions : repetitions;
  const interactive = isInteractive(status) && !playback.busy;
  const beat = Math.floor(playback.index / 2);
  const action = playback.busy && playback.index % 2 === 0 ? run?.actions[beat] : undefined;
  const done = playback.busy ? (run?.actions.slice(0, beat + 1) ?? []) : [];
  const x = Math.max(
    -2 * STRIDE,
    Math.min(
      2 * STRIDE,
      done.reduce((position, move) => position + (move === 'left' ? -STRIDE : move === 'right' ? STRIDE : 0), 0),
    ),
  );
  const pose: RobotPose = action ?? 'idle';
  const launch = (submit: boolean) => {
    setRun({
      actions: expandDance(submit ? motif : exercise.motif, submit ? repetitions : exercise.repetitions),
      submit,
    });
    playback.start();
  };
  const edit = (next: readonly DanceAction[]) => {
    setMotif(next);
    setRun(null);
    playback.reset();
  };
  return (
    <View style={s.root}>
      <Scene color="#E9E4FB" height={190}>
        <View style={styles.spotlight} />
        <View style={styles.floor} />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {playback.busy ? (run?.submit === true ? 'Ta danse' : 'Le modèle') : ' '}
          </Text>
        </View>
        <View style={styles.watch}>
          <IconButton
            label="Voir le modèle"
            icon={Eye}
            size={52}
            disabled={playback.busy}
            onPress={() => launch(false)}
          />
        </View>
        <View style={styles.dancer}>
          <MovingSprite x={x} y={pose === 'hop' ? -24 : 0} duration={BEAT_MS * 0.7}>
            <RobotDrawing size={130} pose={pose} mood={status === 'correct' ? 'happy' : 'idle'} />
          </MovingSprite>
        </View>
        <Text accessibilityLiveRegion="polite" style={styles.caption}>
          {action ? DANCE_LABELS[action] : ' '}
        </Text>
      </Scene>
      <View style={s.row}>
        {Array.from({ length: exercise.motif.length }, (_, index) => {
          const move = shown[index];
          const dancing = playback.busy && run?.submit === true && index === beat % exercise.motif.length;
          return (
            <View
              key={index}
              testID={`dance-slot-${index + 1}`}
              style={[styles.slot, move !== undefined && styles.filled, dancing && s.active]}
            >
              {move ? <Gesture action={move} size={30} /> : null}
            </View>
          );
        })}
        {exercise.repetitions > 1
          ? REPEATS.map((count) => (
              <Tile
                key={count}
                size={48}
                label={`Répéter ${count} fois`}
                selected={repeat === count}
                disabled={!interactive}
                onPress={() => setRepetitions(count)}
              >
                <Text style={styles.repeat}>×{count}</Text>
              </Tile>
            ))
          : null}
      </View>
      <View style={s.row}>
        {DANCE_ACTIONS.map((move) => (
          <Tile
            key={move}
            size={58}
            label={`Ajouter : ${DANCE_LABELS[move]}`}
            disabled={!interactive || motif.length >= exercise.motif.length}
            onPress={() => edit([...motif, move])}
          >
            <Gesture action={move} size={30} />
          </Tile>
        ))}
      </View>
      <View style={s.row}>
        <IconButton
          label="Effacer"
          icon={Backspace}
          disabled={!interactive || motif.length === 0}
          onPress={() => edit(motif.slice(0, -1))}
        />
        <Button
          label="Lancer ma danse"
          icon={Play}
          disabled={!interactive || motif.length < exercise.motif.length}
          onPress={() => launch(true)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  spotlight: { position: 'absolute', top: -70, width: 240, height: 240, borderRadius: 120, backgroundColor: '#FFF7DF' },
  floor: {
    position: 'absolute',
    bottom: 34,
    width: 220,
    height: 22,
    borderRadius: 110,
    backgroundColor: '#D3CBF0',
  },
  badge: { position: 'absolute', left: spacing.md, top: spacing.md },
  badgeText: { fontFamily: fonts.displayMedium, fontSize: fontSize.caption, color: '#5B4D96' },
  watch: { position: 'absolute', right: spacing.sm, top: spacing.sm, zIndex: 1 },
  dancer: { marginTop: 22 },
  caption: {
    position: 'absolute',
    bottom: 6,
    fontFamily: fonts.display,
    fontSize: fontSize.body,
    color: '#5B4D96',
  },
  slot: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#BBB4CF',
    backgroundColor: colors.surface,
  },
  filled: { borderStyle: 'solid', borderColor: colors.line },
  repeat: { fontFamily: fonts.display, fontSize: fontSize.body, color: colors.ink },
});
