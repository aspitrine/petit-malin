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
  // Top-down Blender renders for the parking game.
  'parking-car-red',
  'parking-car-blue',
  'parking-car-green',
  'parking-car-yellow',
  'parking-car-purple',
  'parking-car-orange',
  'parking-car-pink',
  'parking-truck-red',
  'parking-truck-blue',
  'parking-truck-green',
  'parking-truck-yellow',
  'parking-truck-purple',
  'parking-truck-orange',
  'parking-truck-pink',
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

export type Operator = 'plus' | 'minus' | 'times' | 'divide' | 'equals' | 'unknown';

/** Montessori colour code: vowel sounds in red, consonant sounds in blue ("ou", "ch" stay one unit). */
export type GraphemeRole = 'vowel' | 'consonant';

export interface Grapheme {
  readonly text: string;
  readonly role: GraphemeRole;
}

export type Visual =
  /** A rendered illustration, optionally repeated `count` times (for counting). */
  | { readonly kind: 'picture'; readonly picture: PictureId; readonly count?: number }
  | { readonly kind: 'shape'; readonly shape: ShapeKind; readonly tint: Tint }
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
  | { readonly kind: 'squares'; readonly cols: number; readonly rows: number; readonly cells: readonly Square[] };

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
  return visual.kind === 'picture' || visual.kind === 'groups' ? [visual.picture] : [];
}

export const squares = (cols: number, rows: number, cells: readonly Square[]): Visual => ({
  kind: 'squares',
  cols,
  rows,
  cells,
});
