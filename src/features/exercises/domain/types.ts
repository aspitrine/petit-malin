import type { EventAction, PictureId, Visual } from '@/shared/visual/visual';

/** Level of a game, shown to the child as "Niveau 1" to "Niveau 5". */
export type Difficulty = 1 | 2 | 3 | 4 | 5;

export const DIFFICULTIES: readonly Difficulty[] = [1, 2, 3, 4, 5];
export const MIN_DIFFICULTY: Difficulty = 1;
export const MAX_DIFFICULTY: Difficulty = 5;

/** Builds a value for every level; the object literal keeps the record exhaustive without any cast. */
export function byLevel<T>(value: (level: Difficulty) => T): Record<Difficulty, T> {
  return { 1: value(1), 2: value(2), 3: value(3), 4: value(4), 5: value(5) };
}

const NEXT_LEVEL: Record<Difficulty, Difficulty | null> = { 1: 2, 2: 3, 3: 4, 4: 5, 5: null };
const PREVIOUS_LEVEL: Record<Difficulty, Difficulty | null> = { 1: null, 2: 1, 3: 2, 4: 3, 5: 4 };

export const nextLevel = (level: Difficulty): Difficulty | null => NEXT_LEVEL[level];
export const previousLevel = (level: Difficulty): Difficulty | null => PREVIOUS_LEVEL[level];

/** Reads a level from a route parameter or storage key ("3" → 3). */
export function parseLevel(value: unknown): Difficulty | undefined {
  return DIFFICULTIES.find((level) => level === value || String(level) === value);
}

export interface Position {
  readonly col: number;
  readonly row: number;
}

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface ChoiceOption {
  readonly id: string;
  /** What is drawn on the button. */
  readonly display: Visual;
  /** What a screen reader / the narrator says. */
  readonly accessibilityLabel: string;
}

/** Pick the right answer among a few options. Used by most games. */
/** Fields shared by every exercise. */
export interface ExerciseBase {
  /** Shown on screen and read aloud. */
  readonly instruction: string;
  /** Read aloud instead of `instruction` when the text must not be shown (e.g. a dictation). */
  readonly speech?: string;
  /** What the exercise asks about (a word…). A session never asks the same subject twice. */
  readonly subject?: string;
}

export interface ChoiceExercise extends ExerciseBase {
  readonly kind: 'choice';
  /** Shown above the options, left to right. */
  readonly prompt: readonly Visual[];
  readonly caption?: string;
  readonly options: readonly ChoiceOption[];
  readonly correctOptionId: string;
  /** Explain the correct answer before reporting the verdict. */
  readonly demonstration?: readonly DemonstrationFrame[];
  /** Execution shown only when opening an animated correction. */
  readonly correction?: readonly DemonstrationFrame[];
  /** The prompt disappears after this delay: the child must see it at a glance (subitizing). */
  readonly flashMs?: number;
}

export interface DemonstrationFrame {
  readonly visuals: readonly Visual[];
  readonly caption: string;
  readonly sentence?: string;
}

/** Program a robot with arrows so it reaches the target. */
export interface PathExercise extends ExerciseBase {
  readonly kind: 'path';
  readonly cols: number;
  readonly rows: number;
  readonly start: Position;
  readonly target: Position;
  readonly obstacles: readonly Position[];
  readonly maxMoves: number;
}

/** Rebuild a word from shuffled letter tiles. */
export interface SpellingExercise extends ExerciseBase {
  readonly kind: 'spelling';
  readonly word: string;
  /** Picture of the word; absent in a dictation, where the child only hears it. */
  readonly picture?: PictureId;
  readonly tiles: readonly string[];
}

/** Put pieces (words, numbers…) in the right order: a sentence, alphabetical order, increasing numbers. */
export interface OrderExercise extends ExerciseBase {
  readonly kind: 'order';
  /** Shown above the slots. */
  readonly prompt: readonly Visual[];
  /** The pieces in the expected order; pieces are compared by their text. */
  readonly solution: readonly string[];
  /** Shuffled pieces: the solution, plus traps that must be left aside. */
  readonly tiles: readonly string[];
  /** Drawn between two slots ("<" when ordering numbers). */
  readonly separator?: string;
}

export type Axis = 'horizontal' | 'vertical';

/** Line of symmetry drawn on a grid, `at` cells from the left (vertical) or from the top (horizontal). */
export interface MirrorLine {
  readonly axis: Axis;
  readonly at: number;
}

/** Colour cells on squared paper: complete a figure by symmetry, reproduce a model… */
export interface GridExercise extends ExerciseBase {
  readonly kind: 'grid';
  readonly cols: number;
  readonly rows: number;
  /** Cells already coloured; the child cannot change them. */
  readonly given: readonly Position[];
  /** Cells the child must colour, and only those. */
  readonly solution: readonly Position[];
  readonly mirror?: MirrorLine;
}

/** A car (length 2) or a truck (length 3) parked on the board; (col, row) is its top-left cell. */
export interface Vehicle {
  readonly id: string;
  readonly col: number;
  readonly row: number;
  readonly length: number;
  readonly axis: Axis;
}

export interface ParkingMove {
  readonly vehicleId: string;
  /** Cells travelled along the vehicle's axis: negative towards the left / top. */
  readonly delta: number;
}

/** Rush Hour: slide the vehicles so the hero car can leave the parking lot. */
export interface ParkingExercise extends ExerciseBase {
  readonly kind: 'parking';
  readonly size: number;
  /** Includes the hero car (see `HERO_ID`), horizontal, on the exit row. */
  readonly vehicles: readonly Vehicle[];
  /** Moves of the shortest solution. */
  readonly minMoves: number;
}

export type DanceAction = 'hop' | 'turn' | 'clap' | 'left' | 'right';

export interface DanceExercise extends ExerciseBase {
  readonly kind: 'dance';
  readonly motif: readonly DanceAction[];
  readonly repetitions: number;
}

export type ParcelShape = 'circle' | 'square' | 'triangle';
export type ParcelColor = 'red' | 'blue' | 'yellow';
export interface Parcel {
  readonly shape: ParcelShape;
  readonly color: ParcelColor;
}
export type FactoryRule = 'red' | 'blue' | 'yellow' | 'circle' | 'square' | 'triangle' | 'red-circle' | 'blue-square';

export interface FactoryExercise extends ExerciseBase {
  readonly kind: 'factory';
  /** Every station splits parcels into yes/no bins, then passes them to the next station. */
  readonly rules: readonly FactoryRule[];
  readonly leftOnMatch: readonly boolean[];
  readonly options: readonly FactoryRule[];
  readonly parcels: readonly Parcel[];
}

export interface BridgeEdge {
  readonly from: number;
  readonly to: number;
}
export interface BridgeMove extends BridgeEdge {
  readonly action: 'place' | 'take' | 'walk';
}
export interface BridgeExercise extends ExerciseBase {
  readonly kind: 'bridge';
  readonly islands: readonly Position[];
  readonly start: number;
  readonly target: number;
  /** Planks lying between stumps at the start; the beaver moves them one at a time. */
  readonly planks: readonly BridgeEdge[];
}

export interface DebugExercise extends ExerciseBase {
  readonly kind: 'debug';
  readonly cols: number;
  readonly rows: number;
  readonly start: Position;
  readonly target: Position;
  readonly obstacles: readonly Position[];
  readonly program: readonly Direction[];
}

/** `step` moves one cell, `slide` keeps going until the next cell is blocked, `call` runs the procedure P1. */
export type CodeBlock = 'step' | 'slide' | 'call';

export type CodeInstruction =
  | { readonly op: 'step'; readonly direction: Direction }
  | { readonly op: 'slide'; readonly direction: Direction }
  | { readonly op: 'call' };

export interface CodeProgram {
  readonly main: readonly CodeInstruction[];
  /** P1: a procedure the main program calls; it cannot call itself. */
  readonly procedure: readonly CodeInstruction[];
}

/** Where the robot plays: a workshop (star, rocks) or a garden (flower, hedges). */
export type Scenery = 'workshop' | 'garden';

/** Program the robot with a few blocks only: loops ("jusqu'au bout") and procedures keep the program short. */
export interface CodeExercise extends ExerciseBase {
  readonly kind: 'code';
  readonly scenery: Scenery;
  readonly cols: number;
  readonly rows: number;
  readonly start: Position;
  readonly target: Position;
  readonly obstacles: readonly Position[];
  readonly blocks: readonly CodeBlock[];
  readonly maxMain: number;
  /** 0 when the game has no procedure. */
  readonly maxProcedure: number;
  /** One program that works, shown when the answer is revealed. */
  readonly solution: CodeProgram;
}

/** Something the child moves into a box: a fruit, a shape, an animal… */
export interface SortItem {
  readonly id: string;
  readonly display: Visual;
  readonly label: string;
  /** Items of the same group are interchangeable ("une pomme"). */
  readonly group: string;
}

export interface SortBin {
  readonly id: string;
  readonly display: Visual;
  readonly label: string;
  /** Groups the bin must hold at the end, one entry per item ("apple" three times). */
  readonly expects: readonly string[];
}

/** Put items into boxes: a basket of 3 apples, sort by colour, holes of a shape puzzle, from small to big. */
export interface SortExercise extends ExerciseBase {
  readonly kind: 'sort';
  readonly prompt: readonly Visual[];
  readonly items: readonly SortItem[];
  readonly bins: readonly SortBin[];
  /** Bins drawn in a row as numbered slots (seriation) rather than as large boxes. */
  readonly layout: 'boxes' | 'slots';
}

export interface Placement {
  readonly item: string;
  readonly bin: string;
}

/** Turn over two cards at a time to find the pairs. */
export interface MemoryExercise extends ExerciseBase {
  readonly kind: 'memory';
  /** Each card shows its pair id's picture; every pair id appears twice. */
  readonly cards: readonly { readonly pair: string; readonly display: Visual; readonly label: string }[];
  readonly columns: number;
}

export interface TrainExercise extends ExerciseBase {
  readonly kind: 'train';
  readonly wagons: readonly number[];
}

export interface TreasureExercise extends ExerciseBase {
  readonly kind: 'treasure';
  readonly first: number;
  readonly count: number;
  readonly target: number;
  readonly maxGuesses: number;
}

export interface EventSignal {
  readonly actor: PictureId;
  /** null is a touch; an action is an event produced by another rule. */
  readonly action: EventAction | null;
}

export interface EventEffect {
  readonly actor: PictureId;
  readonly action: EventAction;
}

export interface EventRule {
  readonly trigger: EventSignal;
  readonly effect: EventEffect;
}

export interface EventGoal {
  readonly touch: PictureId;
  /** Expected actions, in execution order; empty means nobody must react. */
  readonly effects: readonly EventEffect[];
}

/** Build event handlers and test their behavior for every possible touch. */
export interface EventsExercise extends ExerciseBase {
  readonly kind: 'events';
  readonly actors: readonly PictureId[];
  readonly actions: readonly EventAction[];
  readonly maxRules: number;
  readonly goals: readonly EventGoal[];
  readonly solution: readonly EventRule[];
}

export type Exercise =
  | EventsExercise
  | ChoiceExercise
  | PathExercise
  | SpellingExercise
  | OrderExercise
  | GridExercise
  | ParkingExercise
  | DanceExercise
  | FactoryExercise
  | BridgeExercise
  | DebugExercise
  | CodeExercise
  | TrainExercise
  | TreasureExercise
  | SortExercise
  | MemoryExercise;
export type ExerciseKind = Exercise['kind'];

export type Answer =
  | { readonly kind: 'events'; readonly rules: readonly EventRule[] }
  | { readonly kind: 'choice'; readonly optionId: string }
  | { readonly kind: 'path'; readonly moves: readonly Direction[] }
  | { readonly kind: 'spelling'; readonly letters: readonly string[] }
  | { readonly kind: 'order'; readonly pieces: readonly string[] }
  | { readonly kind: 'grid'; readonly cells: readonly Position[] }
  | { readonly kind: 'parking'; readonly moves: readonly ParkingMove[] }
  | { readonly kind: 'dance'; readonly motif: readonly DanceAction[]; readonly repetitions: number }
  | { readonly kind: 'factory'; readonly rules: readonly FactoryRule[]; readonly leftOnMatch: readonly boolean[] }
  | { readonly kind: 'bridge'; readonly moves: readonly BridgeMove[] }
  | { readonly kind: 'debug'; readonly program: readonly Direction[] }
  | { readonly kind: 'code'; readonly program: CodeProgram }
  | { readonly kind: 'train'; readonly wagons: readonly number[] }
  | { readonly kind: 'treasure'; readonly guesses: readonly number[] }
  | { readonly kind: 'sort'; readonly placements: readonly Placement[] }
  /** Card indexes of the pairs found, in order. */
  | { readonly kind: 'memory'; readonly pairs: readonly (readonly [number, number])[] };
