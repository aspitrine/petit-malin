import type { ExerciseGenerator } from '@/features/catalog/domain/types';
import type { Difficulty, SortBin, SortExercise, SortItem } from '@/features/exercises/domain/types';
import { at } from '@/shared/lib/collections';
import { pick, sample, shuffle, type RandomSource } from '@/shared/lib/random';
import {
  hole,
  picture,
  shape,
  SHAPE_KINDS,
  TINTS,
  type PictureId,
  type ShapeKind,
  type Tint,
} from '@/shared/visual/visual';

import { namedOf } from '../nurseryWords';

type Criterion = 'colour' | 'shape' | 'family';

const CRITERIA: Record<Difficulty, readonly Criterion[]> = {
  1: ['colour'],
  2: ['shape'],
  3: ['family'],
  4: ['colour', 'shape'],
  5: ['family', 'colour'],
};
/** Boxes, and items per box. */
const BINS: Record<Difficulty, number> = { 1: 2, 2: 2, 3: 2, 4: 3, 5: 3 };
const PER_BIN: Record<Difficulty, number> = { 1: 2, 2: 2, 3: 3, 4: 2, 5: 3 };

const TINT_NAMES: Record<Tint, string> = {
  red: 'rouge',
  blue: 'bleu',
  green: 'vert',
  yellow: 'jaune',
  purple: 'violet',
  orange: 'orange',
  pink: 'rose',
};
const SHAPE_NAMES: Record<ShapeKind, string> = {
  circle: 'rond',
  square: 'carré',
  triangle: 'triangle',
  star: 'étoile',
  heart: 'cœur',
  diamond: 'losange',
};

/** Each box shows one more member of its family, which is never among the items: its label. */
export const FAMILIES: readonly {
  readonly name: string;
  readonly bin: PictureId;
  readonly members: readonly PictureId[];
}[] = [
  { name: 'animaux', bin: 'horse', members: ['cat', 'dog', 'cow', 'rabbit', 'pig', 'hen'] },
  { name: 'fruits', bin: 'orange', members: ['apple', 'banana', 'strawberry', 'pear', 'cherries', 'grapes'] },
  { name: 'véhicules', bin: 'train', members: ['car', 'bus', 'bike', 'plane', 'boat', 'tractor'] },
];

function colourSort(random: RandomSource, bins: number, perBin: number): { bins: SortBin[]; items: SortItem[] } {
  const tints = sample(random, TINTS, bins);
  const kinds = sample(random, SHAPE_KINDS, perBin);
  return {
    bins: tints.map((tint) => ({
      id: tint,
      display: shape('square', tint),
      label: `la boîte ${TINT_NAMES[tint]}`,
      expects: kinds.map(() => tint),
    })),
    items: tints.flatMap((tint) =>
      kinds.map((kind) => ({
        id: `${kind}-${tint}`,
        display: shape(kind, tint),
        label: `${SHAPE_NAMES[kind]} ${TINT_NAMES[tint]}`,
        group: tint,
      })),
    ),
  };
}

function shapeSort(random: RandomSource, bins: number, perBin: number): { bins: SortBin[]; items: SortItem[] } {
  const kinds = sample(random, SHAPE_KINDS, bins);
  const tints = sample(random, TINTS, perBin);
  return {
    bins: kinds.map((kind) => ({
      id: kind,
      display: hole(kind),
      label: `la boîte des ${SHAPE_NAMES[kind]}s`,
      expects: tints.map(() => kind),
    })),
    items: kinds.flatMap((kind) =>
      tints.map((tint) => ({
        id: `${kind}-${tint}`,
        display: shape(kind, tint),
        label: `${SHAPE_NAMES[kind]} ${TINT_NAMES[tint]}`,
        group: kind,
      })),
    ),
  };
}

function familySort(random: RandomSource, bins: number, perBin: number): { bins: SortBin[]; items: SortItem[] } {
  const families = sample(random, FAMILIES, bins);
  return {
    bins: families.map((family) => ({
      id: family.name,
      display: picture(family.bin),
      label: `la boîte des ${family.name}`,
      expects: Array.from({ length: perBin }, () => family.name),
    })),
    items: families.flatMap((family) =>
      sample(random, family.members, perBin).map((member) => ({
        id: member,
        display: picture(member),
        label: namedOf(member).noun,
        group: family.name,
      })),
    ),
  };
}

const INSTRUCTIONS: Record<Criterion, string> = {
  colour: 'Range chaque objet dans la boîte de sa couleur.',
  shape: 'Range chaque forme dans la boîte de sa forme.',
  family: 'Range ensemble ce qui va ensemble : les animaux, les fruits, les véhicules.',
};

/** The big sort: put every item into the box of its colour, its shape or its family. */
export const bigSortGenerator: ExerciseGenerator<SortExercise> = {
  generate(difficulty: Difficulty, random: RandomSource): SortExercise {
    const criterion = pick(random, CRITERIA[difficulty]);
    const sorting = { colour: colourSort, shape: shapeSort, family: familySort }[criterion](
      random,
      BINS[difficulty],
      PER_BIN[difficulty],
    );
    return {
      kind: 'sort',
      instruction: INSTRUCTIONS[criterion],
      subject: `${criterion}-${at(sorting.bins, 0).id}`,
      prompt: [],
      items: shuffle(random, sorting.items),
      bins: sorting.bins,
      layout: 'boxes',
    };
  },
};
