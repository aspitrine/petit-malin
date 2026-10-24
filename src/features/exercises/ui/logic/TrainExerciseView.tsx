import { ArrowCounterClockwise, CheckCircle } from 'phosphor-react-native';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { at } from '@/shared/lib/collections';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { LocomotiveDrawing } from '@/shared/visual/drawings/objects';
import type { Tint } from '@/shared/visual/visual';

import { isTrainSolution, moveWagon, solveTrain } from '../../domain/logic/train';
import type { TrainExercise } from '../../domain/types';
import { isInteractive, type ExerciseViewProps } from '../types';
import { useCorrectionProgress } from '../useCorrectionProgress';
import { DraggableWagon } from './DraggableWagon';
import { Hint, logicStyles as s, MovingSprite, Scene } from './LogicKit';
import { usePlayback } from './usePlayback';

const TRACK = 320;
const ENGINE = 70;
/** Colours follow the wagons' starting places, never their numbers: they give no hint. */
const TINTS: readonly Tint[] = ['yellow', 'green', 'blue', 'orange', 'pink'];

export function TrainExerciseView({
  exercise,
  status,
  onAnswer,
  animateCorrection = false,
}: ExerciseViewProps<TrainExercise>) {
  const [order, setOrder] = useState({ exercise, wagons: exercise.wagons });
  const wagons = order.exercise === exercise ? order.wagons : exercise.wagons;
  const beforeDrag = useRef(wagons);
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const playback = usePlayback(1, () => {
    if (isInteractive(status)) onAnswer({ kind: 'train', wagons });
  });
  const revealed = status === 'revealed';
  const sorting = useMemo(() => {
    const states: (readonly number[])[] = [exercise.wagons];
    let current = exercise.wagons;
    for (const [index, number] of solveTrain(exercise).entries()) {
      const from = current.indexOf(number);
      if (from !== index) {
        current = moveWagon(current, from, index);
        states.push(current);
      }
    }
    return states;
  }, [exercise]);
  const correction = useCorrectionProgress(sorting.length - 1, animateCorrection && revealed, 700);
  const shown = revealed ? at(sorting, correction) : wagons;
  const interactive = isInteractive(status) && !playback.busy;
  const cell = Math.min(64, (TRACK - ENGINE) / exercise.wagons.length);
  /** Wheels of the wagons and of the engine all rest on the rail. */
  const wheels = 4 + (cell - 4) * 0.7;
  const leaving = (playback.busy || status === 'correct') && isTrainSolution(exercise, shown);
  const drop = (number: number, destination: number) => {
    if (!interactive) return;
    setOrder((current) => {
      const previous = current.exercise === exercise ? current.wagons : exercise.wagons;
      const from = previous.indexOf(number);
      return from === destination ? current : { exercise, wagons: moveWagon(previous, from, destination) };
    });
    setSelected(null);
  };
  const tap = (number: number) => {
    if (selected === null) setSelected(number);
    else drop(selected, wagons.indexOf(number));
  };
  return (
    <View style={s.root}>
      <Scene color="#DDF0D5" height={150}>
        <View style={styles.sky} />
        <View style={[styles.rail, { top: 40 + wheels - 3 }]} />
        <View
          testID={`train-${shown.join('-')}`}
          style={[styles.track, { width: cell * exercise.wagons.length + ENGINE }]}
        >
          <MovingSprite x={leaving ? TRACK + 40 : 0} duration={900}>
            <View style={{ width: cell * exercise.wagons.length + ENGINE, height: 80 }}>
              {exercise.wagons.map((number, start) => (
                <DraggableWagon
                  key={number}
                  number={number}
                  index={shown.indexOf(number)}
                  count={shown.length}
                  cell={cell}
                  tint={at(TINTS, start % TINTS.length)}
                  selected={selected === number}
                  disabled={!interactive}
                  onStart={() => {
                    beforeDrag.current = wagons;
                    setDragging(true);
                  }}
                  onHover={drop}
                  onEnd={() => setDragging(false)}
                  onCancel={() => {
                    setOrder({ exercise, wagons: beforeDrag.current });
                    setDragging(false);
                  }}
                  onTap={tap}
                />
              ))}
              <View style={[styles.engine, { left: cell * exercise.wagons.length, top: wheels - ENGINE * 0.7 }]}>
                <LocomotiveDrawing width={ENGINE} />
              </View>
            </View>
          </MovingSprite>
        </View>
      </Scene>
      <Hint>{selected === null ? ' ' : `Où va le wagon ${selected} ? Touche sa nouvelle place.`}</Hint>
      <View style={s.row}>
        <IconButton
          label="Recommencer"
          icon={ArrowCounterClockwise}
          disabled={!interactive || dragging || wagons.every((number, index) => number === exercise.wagons[index])}
          onPress={() => {
            setOrder({ exercise, wagons: exercise.wagons });
            setSelected(null);
          }}
        />
        <Button
          label="Valider"
          icon={CheckCircle}
          variant="success"
          disabled={!interactive || dragging}
          onPress={() => {
            setSelected(null);
            playback.start();
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sky: { position: 'absolute', left: 0, right: 0, top: 0, height: 70, backgroundColor: '#EAF6FB' },
  rail: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 8,
    borderTopWidth: 3,
    borderBottomWidth: 3,
    borderColor: '#87745D',
    backgroundColor: '#C7AD86',
  },
  track: { marginTop: 40, height: 80 },
  engine: { position: 'absolute' },
});
