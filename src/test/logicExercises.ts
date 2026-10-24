import type {
  BridgeExercise,
  DanceExercise,
  DebugExercise,
  FactoryExercise,
  TrainExercise,
  TreasureExercise,
} from '@/features/exercises/domain/types';

export const danceExercise: DanceExercise = { kind: 'dance', instruction: '', motif: ['hop', 'clap'], repetitions: 2 };
export const factoryExercise: FactoryExercise = {
  kind: 'factory',
  instruction: '',
  rules: ['red', 'circle'],
  leftOnMatch: [false, true],
  options: ['red', 'circle', 'square'],
  parcels: [
    { color: 'red', shape: 'circle' },
    { color: 'blue', shape: 'square' },
  ],
};
/** One plank from the start: walk across, pick it up and lay it towards the flag. */
export const bridgeExercise: BridgeExercise = {
  kind: 'bridge',
  instruction: '',
  islands: [
    { col: 0, row: 0 },
    { col: 1, row: 0 },
    { col: 1, row: 1 },
  ],
  start: 0,
  target: 2,
  planks: [{ from: 0, to: 1 }],
};
export const debugExercise: DebugExercise = {
  kind: 'debug',
  instruction: '',
  cols: 3,
  rows: 2,
  start: { col: 0, row: 0 },
  target: { col: 2, row: 0 },
  obstacles: [{ col: 1, row: 1 }],
  program: ['right', 'down'],
};
export const trainExercise: TrainExercise = {
  kind: 'train',
  instruction: '',
  wagons: [3, 1, 2],
};
export const treasureExercise: TreasureExercise = {
  kind: 'treasure',
  instruction: '',
  first: 1,
  count: 5,
  target: 4,
  maxGuesses: 3,
};
