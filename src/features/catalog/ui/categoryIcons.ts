import {
  BookOpenText,
  CodeBlock,
  Books,
  Ear,
  GlobeHemisphereWest,
  Hourglass,
  MathOperations,
  PencilLine,
  PuzzlePiece,
  Ruler,
  Shapes,
  TextAa,
  type IconProps,
} from 'phosphor-react-native';
import type { ComponentType } from 'react';

import type { CategoryId } from '../domain/types';

export const CATEGORY_ICONS: Record<CategoryId, ComponentType<IconProps>> = {
  logic: PuzzlePiece,
  code: CodeBlock,
  numbers: MathOperations,
  measures: Ruler,
  geometry: Shapes,
  sounds: Ear,
  reading: BookOpenText,
  writing: PencilLine,
  grammar: TextAa,
  conjugation: Hourglass,
  vocabulary: Books,
  world: GlobeHemisphereWest,
};
