import Svg, { Circle, Polyline, Rect } from 'react-native-svg';

import { colors, tintPalette } from '@/shared/ui/theme';

import type { Square } from '../visual';

const UNIT = 12;
const PAD = 8;

/** The drawing left by a turtle: its path on dotted paper, a green dot where it started. */
export function TurtleView({ points, size }: { readonly points: readonly Square[]; readonly size: number }) {
  const cols = points.map((point) => point.col);
  const rows = points.map((point) => point.row);
  const minCol = Math.min(...cols);
  const minRow = Math.min(...rows);
  const spanCols = Math.max(...cols) - minCol;
  const spanRows = Math.max(...rows) - minRow;
  const side = Math.max(spanCols, spanRows, 2) * UNIT + PAD * 2;
  // Centre the drawing in a square canvas so every option has the same size.
  const offsetX = (side - spanCols * UNIT) / 2;
  const offsetY = (side - spanRows * UNIT) / 2;
  const at = (point: Square) => ({
    x: offsetX + (point.col - minCol) * UNIT,
    y: offsetY + (point.row - minRow) * UNIT,
  });
  const start = points[0];
  const scale = (size * 1.1) / side;
  return (
    <Svg width={side * scale} height={side * scale} viewBox={`0 0 ${side} ${side}`} testID="turtle">
      <Rect width={side} height={side} rx={6} fill="#FFFDF8" />
      <Polyline
        points={points.map((point) => `${at(point).x},${at(point).y}`).join(' ')}
        fill="none"
        stroke={colors.ink}
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {start ? <Circle cx={at(start).x} cy={at(start).y} r={3.5} fill={tintPalette.green.fill} /> : null}
    </Svg>
  );
}
