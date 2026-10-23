import { ChoiceExerciseView } from './ChoiceExerciseView';
import { GridExerciseView } from './GridExerciseView';
import { OrderExerciseView } from './OrderExerciseView';
import { ParkingExerciseView } from './ParkingExerciseView';
import { PathExerciseView } from './PathExerciseView';
import { SpellingExerciseView } from './SpellingExerciseView';
import type { ExerciseViewProps } from './types';

/** Exhaustive switch: adding an exercise kind fails compilation until it has a renderer. */
export function ExerciseView({ exercise, status, onAnswer }: ExerciseViewProps) {
  switch (exercise.kind) {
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
