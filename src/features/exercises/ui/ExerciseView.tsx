import { ChoiceExerciseView } from './ChoiceExerciseView';
import { CodeExerciseView } from './code/CodeExerciseView';
import { GridExerciseView } from './GridExerciseView';
import { BridgeExerciseView } from './logic/BridgeExerciseView';
import { DanceExerciseView } from './logic/DanceExerciseView';
import { DebugExerciseView } from './logic/DebugExerciseView';
import { FactoryExerciseView } from './logic/FactoryExerciseView';
import { TrainExerciseView } from './logic/TrainExerciseView';
import { TreasureExerciseView } from './logic/TreasureExerciseView';
import { OrderExerciseView } from './OrderExerciseView';
import { ParkingExerciseView } from './ParkingExerciseView';
import { PathExerciseView } from './PathExerciseView';
import { SpellingExerciseView } from './SpellingExerciseView';
import type { ExerciseViewProps } from './types';

/** Exhaustive switch: adding an exercise kind fails compilation until it has a renderer. */
export function ExerciseView({ exercise, status, onAnswer }: ExerciseViewProps) {
  switch (exercise.kind) {
    case 'dance':
      return <DanceExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'factory':
      return <FactoryExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'bridge':
      return <BridgeExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'code':
      return <CodeExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'debug':
      return <DebugExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'train':
      return <TrainExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'treasure':
      return <TreasureExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'choice':
      return <ChoiceExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'path':
      return <PathExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'spelling':
      return <SpellingExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'order':
      return <OrderExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'grid':
      return <GridExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
    case 'parking':
      return <ParkingExerciseView exercise={exercise} status={status} onAnswer={onAnswer} />;
  }
}
