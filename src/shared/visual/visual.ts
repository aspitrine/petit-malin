import { literals } from '@/shared/lib/collections';

/**
 * Visual vocabulary of the app. The domain only says *what* to show;
 * the UI decides *how* (rendered illustration, vector shape, typography, icon).
 */

export const PICTURES = literals(
  // Animals
  'cat',
  'dog',
  'horse',
  'rabbit',
  'wolf',
  'cow',
  'mouse',
  'hen',
  'sheep',
  'turtle',
  'butterfly',
  'crocodile',
  'ladybug',
  'elephant',
  'bear',
  'dinosaur',
  'pig',
  'frog',
  'fish',
  'owl',
  'snail',
  'kangaroo',
  'chameleon',
  'hedgehog',
  'squirrel',
  'monkey',
  // Food
  'apple',
  'banana',
  'strawberry',
  'orange',
  'pineapple',
  'grapes',
  'pear',
  'cherries',
  'carrot',
  'tomato',
  'pizza',
  'cake',
  'chocolate',
  'walnut',
  'apricot',
  'broccoli',
  'macaroni',
  // Vehicles
  'car',
  'bike',
  'bus',
  'plane',
  'boat',
  'rocket',
  'helicopter',
  'train',
  'tractor',
  // Nature & weather
  'sun',
  'moon',
  'cloud',
  'rainbow',
  'snowflake',
  'lightning',
  'rain',
  'flower',
  'fir-tree',
  // Objects
  'house',
  'balloon',
  'robot',
  'rock',
  'basket',
  'umbrella',
  'computer',
  'television',
  'bed',
  'backpack',
  'key',
  'bowl',
  'slide',
  'pyjamas',
  'accordion',
  'vacuum',
  'harmonica',
  'aquarium',
);

export type PictureId = (typeof PICTURES)[number];

export const SHAPE_KINDS = literals('circle', 'square', 'triangle', 'star', 'heart', 'diamond');
export type ShapeKind = (typeof SHAPE_KINDS)[number];

export const TINTS = literals('red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink');
export type Tint = (typeof TINTS)[number];

/** Flat drawings made in code (characters and props of the logic games). */
export const DRAWINGS = literals(
  'robot',
  'dancer',
  'beaver',
  'parcel',
  'train',
  'chest',
  'car',
  'flower',
  'sunglasses',
  'cap',
  'bonnet',
  'boots',
  'scarf',
  'swimsuit',
);
export type DrawingId = (typeof DRAWINGS)[number];

export type Operator = 'plus' | 'minus' | 'times' | 'divide' | 'equals' | 'unknown';

/** Montessori colour code: vowel sounds in red, consonant sounds in blue ("ou", "ch" stay one unit). */
export type GraphemeRole = 'vowel' | 'consonant';

export interface Grapheme {
  readonly text: string;
  readonly role: GraphemeRole;
}

export type Visual =
  /** A rendered illustration, optionally repeated `count` times (for counting). */
  | {
      readonly kind: 'picture';
      readonly picture: PictureId;
      readonly count?: number;
      /** Drawn smaller (0.4) or bigger than usual: to compare sizes. */
      readonly scale?: number;
      /** Only the dark shape of the picture, as a shadow. */
      readonly silhouette?: boolean;
    }
  /** An animal placed on, under, in, in front of, behind or next to a table or a box. */
  | { readonly kind: 'scene'; readonly subject: PictureId; readonly place: Place }
  /** A coloured shape; `hole` draws the empty slot of a shape puzzle instead. */
  | { readonly kind: 'shape'; readonly shape: ShapeKind; readonly tint: Tint; readonly hole?: boolean }
  /** Letters, numbers or words, drawn with the reading font. */
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'symbol'; readonly symbol: Operator }
  /** `groups` containers holding `perGroup` pictures each (multiplication as repeated addition). */
  | { readonly kind: 'groups'; readonly picture: PictureId; readonly groups: number; readonly perGroup: number }
  /** A syllable or a letter group, each grapheme coloured by its sound. */
  | { readonly kind: 'graphemes'; readonly graphemes: readonly Grapheme[] }
  /** An analogue clock; `hours` from 0 to 23 (drawn on a 12-hour face), `minutes` from 0 to 59. */
  | { readonly kind: 'clock'; readonly hours: number; readonly minutes: number }
  /** Montessori base-ten material: thousand cubes, hundred squares, ten bars and unit beads. */
  | { readonly kind: 'baseTen'; readonly places: PlaceValues }
  /** A graduated line from `min` to `max`, one tick every `step`, an arrow above `marked`. */
  | {
      readonly kind: 'numberLine';
      readonly min: number;
      readonly max: number;
      readonly step: number;
      /** Ticks whose value is written under the line. */
      readonly labels: readonly number[];
      readonly marked: number;
    }
  /** A disc or a bar cut into `parts` equal parts, `shaded` of them coloured. */
  | { readonly kind: 'fraction'; readonly shape: FractionShape; readonly parts: number; readonly shaded: number }
  /** Euro coins and notes, values in cents (50 = 50 c, 200 = 2 €, 1000 = 10 € note). */
  | { readonly kind: 'money'; readonly values: readonly number[] }
  /** A figure coloured on squared paper, its outline drawn thick (areas and perimeters). */
  | { readonly kind: 'squares'; readonly cols: number; readonly rows: number; readonly cells: readonly Square[] }
  /** A flat vector drawing (see `drawings/`). */
  | { readonly kind: 'drawing'; readonly drawing: DrawingId }
  /**
   * An angle of `degrees`, its first arm turned `rotation` degrees anticlockwise from the right;
   * `arm` scales the arms' length (a long arm does not make a big angle).
   */
  | { readonly kind: 'angle'; readonly degrees: number; readonly rotation: number; readonly arm: number }
  /** A solid drawn in perspective, hidden edges dashed. */
  | { readonly kind: 'solid'; readonly solid: SolidKind }
  /** A grid with lettered columns and numbered rows ("B3"), some cells marked. */
  | {
      readonly kind: 'coordinates';
      readonly cols: number;
      readonly rows: number;
      readonly marks: readonly CoordinateMark[];
    }
  /** A robot board: the robot, a star, rocks, painted cells and lettered cells ("Où arrive le robot ?"). */
  | ({ readonly kind: 'board' } & Board)
  /** A program as a column of instruction blocks; nested lines are indented. */
  | { readonly kind: 'program'; readonly lines: readonly ProgramLine[]; readonly activeLine?: number }
  /** Binary cards (16, 8, 4, 2, 1 dots), most significant first; a card turned over shows no dot. */
  | { readonly kind: 'binary'; readonly bits: readonly boolean[] }
  /** The trace of a drawing turtle: a polyline on squared paper, starting at the first point. */
  | {
      readonly kind: 'turtle';
      readonly points: readonly Square[];
      readonly playback?: TurtlePlayback;
      readonly canvas?: TurtleCanvas;
    }
  /** Houses linked by muddy roads; each road shows how many paving stones it needs. */
  | { readonly kind: 'graph'; readonly nodes: readonly GraphNode[]; readonly edges: readonly GraphEdge[] }
  /** A sorting network: numbers enter on the left, each comparator sends the smaller one up. */
  | {
      readonly kind: 'network';
      readonly inputs: readonly number[];
      readonly comparators: readonly Comparator[];
      readonly playback?: NetworkPlayback;
    }
  /** Columns of coloured crates, the crane above column `crane`. */
  | {
      readonly kind: 'stacks';
      readonly stacks: readonly (readonly Tint[])[];
      readonly crane: number;
      readonly playback?: CranePlayback;
    }
  | { readonly kind: 'actors'; readonly actors: readonly EventActor[] }
  | { readonly kind: 'variables'; readonly boxes: readonly VariableBox[]; readonly marbles: readonly VariableMarble[] };

export interface VariableBox {
  readonly name: string;
  readonly value: number;
}
export interface VariableMarble {
  readonly id: string;
  readonly box: number;
  readonly index: number;
  readonly status: 'reserve' | 'inside' | 'removed';
}

export type EventAction = 'saute' | 'tourne' | 'chante' | 'danse' | 'dort' | 'court';
export interface EventActor {
  readonly picture: PictureId;
  readonly action: EventAction | 'idle';
  readonly active: boolean;
}

export interface TurtlePlayback {
  readonly point: number;
  readonly heading: Heading;
}

export interface TurtleCanvas {
  readonly minCol: number;
  readonly minRow: number;
  readonly maxCol: number;
  readonly maxRow: number;
}

export interface CranePlayback {
  readonly hookHeight: number;
  readonly held: number | null;
  readonly crates: readonly {
    readonly id: number;
    readonly tint: Tint;
    readonly column: number;
    readonly height: number;
  }[];
}

export type Heading = 'up' | 'down' | 'left' | 'right';

export interface Board {
  readonly cols: number;
  readonly rows: number;
  readonly robot?: Square;
  readonly star?: Square;
  readonly rocks: readonly Square[];
  readonly paint: readonly PaintedSquare[];
  readonly labels: readonly LabelledSquare[];
  readonly trail?: readonly Square[];
}

export interface NetworkPlayback {
  readonly column: number;
  readonly tokens: readonly { readonly id: number; readonly value: number; readonly wire: number }[];
  readonly activeComparator: number;
}

export interface PaintedSquare extends Square {
  readonly tint: Tint;
}

export interface LabelledSquare extends Square {
  readonly label: string;
}

/** A block of a program: a keyword or a word, an arrow, a colour or a picture. */
export type ProgramToken =
  | { readonly kind: 'keyword'; readonly text: string }
  | { readonly kind: 'word'; readonly text: string }
  | { readonly kind: 'arrow'; readonly heading: Heading }
  | { readonly kind: 'tint'; readonly tint: Tint }
  | { readonly kind: 'picture'; readonly picture: PictureId };

export interface ProgramLine {
  readonly indent: number;
  readonly tokens: readonly ProgramToken[];
}

/** Position on a 100 × 100 canvas. */
export interface GraphNode {
  readonly x: number;
  readonly y: number;
  readonly label: string;
}

export interface GraphEdge {
  readonly from: number;
  readonly to: number;
  readonly weight: number;
}

/** Compares wires `top` and `bottom` (top < bottom); comparators are drawn left to right. */
export interface Comparator {
  readonly top: number;
  readonly bottom: number;
}

export const SOLIDS = literals('cube', 'cuboid', 'pyramid', 'prism', 'cylinder', 'cone', 'sphere');
export type SolidKind = (typeof SOLIDS)[number];

/** A coloured cell, a piece of boat, or a shot (a cross). */
export interface CoordinateMark extends Square {
  readonly mark: 'cell' | 'boat' | 'shot';
}

/** A cell of squared paper, counted from the top-left corner. */
export interface Square {
  readonly col: number;
  readonly row: number;
}

export type FractionShape = 'disc' | 'bar';

export const COIN_VALUES = [1, 2, 5, 10, 20, 50, 100, 200];
export const NOTE_VALUES = [500, 1000, 2000, 5000];

/** How many pieces of each order a number is shown with (not necessarily its digits: 12 tens is fine). */
export interface PlaceValues {
  readonly thousands: number;
  readonly hundreds: number;
  readonly tens: number;
  readonly units: number;
}

export const picture = (id: PictureId, count?: number): Visual =>
  count === undefined ? { kind: 'picture', picture: id } : { kind: 'picture', picture: id, count };
export const shape = (kind: ShapeKind, tint: Tint): Visual => ({ kind: 'shape', shape: kind, tint });
export const text = (value: string | number): Visual => ({ kind: 'text', text: String(value) });
export const symbol = (operator: Operator): Visual => ({ kind: 'symbol', symbol: operator });
export const groups = (id: PictureId, count: number, perGroup: number): Visual => ({
  kind: 'groups',
  picture: id,
  groups: count,
  perGroup,
});

export const clock = (hours: number, minutes: number): Visual => ({ kind: 'clock', hours, minutes });

export const baseTen = (places: PlaceValues): Visual => ({ kind: 'baseTen', places });

export const numberLine = (
  range: { readonly min: number; readonly max: number; readonly step: number },
  labels: readonly number[],
  marked: number,
): Visual => ({ kind: 'numberLine', ...range, labels, marked });

export const angle = (degrees: number, rotation = 0, arm = 1): Visual => ({ kind: 'angle', degrees, rotation, arm });
export const solid = (kind: SolidKind): Visual => ({ kind: 'solid', solid: kind });
export const coordinates = (cols: number, rows: number, marks: readonly CoordinateMark[]): Visual => ({
  kind: 'coordinates',
  cols,
  rows,
  marks,
});

export const fraction = (form: FractionShape, parts: number, shaded: number): Visual => ({
  kind: 'fraction',
  shape: form,
  parts,
  shaded,
});

export const money = (values: readonly number[]): Visual => ({ kind: 'money', values });

export const graphemes = (parts: readonly Grapheme[]): Visual => ({ kind: 'graphemes', graphemes: parts });

/** Every picture a visual needs, used to check that all illustrations exist. */
export function picturesOf(visual: Visual): PictureId[] {
  if (visual.kind === 'picture' || visual.kind === 'groups') return [visual.picture];
  if (visual.kind === 'scene') return [visual.subject];
  if (visual.kind === 'actors') return visual.actors.map((actor) => actor.picture);
  if (visual.kind !== 'program') return [];
  return visual.lines.flatMap((line) =>
    line.tokens.flatMap((token) => (token.kind === 'picture' ? [token.picture] : [])),
  );
}

export const squares = (cols: number, rows: number, cells: readonly Square[]): Visual => ({
  kind: 'squares',
  cols,
  rows,
  cells,
});

export const drawing = (id: DrawingId): Visual => ({ kind: 'drawing', drawing: id });

export const board = (value: Board): Visual => ({ kind: 'board', ...value });
export const program = (lines: readonly ProgramLine[]): Visual => ({ kind: 'program', lines });
export const binary = (bits: readonly boolean[]): Visual => ({ kind: 'binary', bits });
export const turtle = (points: readonly Square[]): Visual => ({ kind: 'turtle', points });
export const graph = (nodes: readonly GraphNode[], edges: readonly GraphEdge[]): Visual => ({
  kind: 'graph',
  nodes,
  edges,
});
export const network = (inputs: readonly number[], comparators: readonly Comparator[]): Visual => ({
  kind: 'network',
  inputs,
  comparators,
});
export const stacks = (columns: readonly (readonly Tint[])[], crane: number): Visual => ({
  kind: 'stacks',
  stacks: columns,
  crane,
});

/** Builders for program lines: `line(1, keyword('si'), tint('red'))`. */
export const line = (indent: number, ...tokens: readonly ProgramToken[]): ProgramLine => ({ indent, tokens });
export const keyword = (value: string): ProgramToken => ({ kind: 'keyword', text: value });
export const word = (value: string | number): ProgramToken => ({ kind: 'word', text: String(value) });
export const arrow = (heading: Heading): ProgramToken => ({ kind: 'arrow', heading });
export const tintToken = (value: Tint): ProgramToken => ({ kind: 'tint', tint: value });
export const pictureToken = (id: PictureId): ProgramToken => ({ kind: 'picture', picture: id });

export const PLACES = literals('on', 'under', 'beside', 'in', 'front', 'behind');
export type Place = (typeof PLACES)[number];

export const scene = (subject: PictureId, place: Place): Visual => ({ kind: 'scene', subject, place });
export const scaled = (id: PictureId, scale: number): Visual => ({ kind: 'picture', picture: id, scale });
export const silhouette = (id: PictureId, scale?: number): Visual =>
  scale === undefined
    ? { kind: 'picture', picture: id, silhouette: true }
    : { kind: 'picture', picture: id, silhouette: true, scale };
export const hole = (kind: ShapeKind): Visual => ({ kind: 'shape', shape: kind, tint: 'blue', hole: true });
