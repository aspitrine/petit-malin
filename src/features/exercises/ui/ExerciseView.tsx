import { ChoiceExerciseView } from './ChoiceExerciseView';
import { CodeExerciseView } from './code/CodeExerciseView';
import { EventsExerciseView } from './EventsExerciseView';
import { GridExerciseView } from './GridExerciseView';
import { BridgeExerciseView } from './logic/BridgeExerciseView';
import { DanceExerciseView } from './logic/DanceExerciseView';
import { DebugExerciseView } from './logic/DebugExerciseView';
import { FactoryExerciseView } from './logic/FactoryExerciseView';
import { TrainExerciseView } from './logic/TrainExerciseView';
import { TreasureExerciseView } from './logic/TreasureExerciseView';
import { MemoryExerciseView } from './MemoryExerciseView';
import { OrderExerciseView } from './OrderExerciseView';
import { ParkingExerciseView } from './ParkingExerciseView';
import { PathExerciseView } from './PathExerciseView';
import { SortExerciseView } from './SortExerciseView';
import { SpellingExerciseView } from './SpellingExerciseView';
import type { ExerciseViewProps } from './types';

/** Exhaustive switch: adding an exercise kind fails compilation until it has a renderer. */
export function ExerciseView({ exercise, status, onAnswer, animateCorrection = false }: ExerciseViewProps) {
  switch (exercise.kind) {
    case 'events':
      return (
        <EventsExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'dance':
      return (
        <DanceExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'factory':
      return (
        <FactoryExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'bridge':
      return (
        <BridgeExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'code':
      return (
        <CodeExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'debug':
      return (
        <DebugExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'train':
      return (
        <TrainExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'treasure':
      return (
        <TreasureExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'choice':
      return (
        <ChoiceExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'path':
      return (
        <PathExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'spelling':
      return (
        <SpellingExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'order':
      return (
        <OrderExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'grid':
      return (
        <GridExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
    case 'sort':
      return <SortExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'memory':
      return <MemoryExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'parking':
      return (
        <ParkingExerciseView
          exercise={exercise}
          status={status}
          onAnswer={onAnswer}
          animateCorrection={animateCorrection}
        />
      );
  }
}
