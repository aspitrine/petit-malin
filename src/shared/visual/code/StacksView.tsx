import Svg, { G, Line, Path, Rect } from 'react-native-svg';

import { colors, tintPalette } from '@/shared/ui/theme';

import type { Tint } from '../visual';

const CRATE = 16;
const COLUMN = 24;
const LEVELS = 4;
const TOP = 16;

/** Columns of crates on the ground, the crane's hook above one of them. */
export function StacksView({
  stacks,
  crane,
  size,
}: {
  readonly stacks: readonly (readonly Tint[])[];
  readonly crane: number;
  readonly size: number;
}) {
  const width = stacks.length * COLUMN + 8;
  const ground = TOP + LEVELS * CRATE + 4;
  const height = ground + 6;
  const hookX = 4 + crane * COLUMN + COLUMN / 2;
  const scale = (size * 1.4) / Math.max(width, height);
  return (
    <Svg width={width * scale} height={height * scale} viewBox={`0 0 ${width} ${height}`} testID="stacks">
      <Line x1={0} y1={3} x2={width} y2={3} stroke={colors.inkSoft} strokeWidth={3} />
      <Line x1={hookX} y1={3} x2={hookX} y2={10} stroke={colors.inkSoft} strokeWidth={1.5} />
      <Path
        testID="stacks-crane"
        d={`M ${hookX - 5} 10 L ${hookX + 5} 10 L ${hookX + 5} 14 M ${hookX - 5} 10 L ${hookX - 5} 14`}
        stroke={tintPalette.yellow.shade}
        strokeWidth={2.5}
        fill="none"
      />
      <Rect x={0} y={ground} width={width} height={6} rx={2} fill="#B9845A" />
      {stacks.map((column, index) => (
        <G key={index}>
          {column.map((tint, level) => (
            <Rect
              key={level}
              testID={`crate-${tint}`}
              x={4 + index * COLUMN + (COLUMN - CRATE) / 2}
              y={ground - (level + 1) * CRATE}
              width={CRATE}
              height={CRATE - 1}
              rx={2}
              fill={tintPalette[tint].fill}
              stroke={tintPalette[tint].shade}
              strokeWidth={1.4}
            />
          ))}
        </G>
      ))}
    </Svg>
  );
}
