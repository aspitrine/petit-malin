import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';

import { colors, fonts, tintPalette } from '@/shared/ui/theme';

import type { CoordinateMark } from './visual';

const CELL = 20;
const HEADER = 16;

/** "A", "B"… for the columns. */
export const columnLetter = (col: number): string => String.fromCharCode(65 + col);

/** "B3": column letter, then row number counted from 1. */
export const coordinateName = ({ col, row }: { readonly col: number; readonly row: number }): string =>
  `${columnLetter(col)}${row + 1}`;

interface CoordinatesProps {
  readonly cols: number;
  readonly rows: number;
  readonly marks: readonly CoordinateMark[];
  readonly size: number;
}

function Mark({ mark }: { readonly mark: CoordinateMark }) {
  const x = HEADER + mark.col * CELL;
  const y = HEADER + mark.row * CELL;
  switch (mark.mark) {
    case 'cell':
      return <Rect x={x + 1} y={y + 1} width={CELL - 2} height={CELL - 2} fill={tintPalette.orange.fill} />;
    case 'boat':
      return (
        <Rect x={x + 2} y={y + 2} width={CELL - 4} height={CELL - 4} rx={5} fill={colors.inkSoft} opacity={0.85} />
      );
    case 'shot':
      return (
        <G>
          <Line
            x1={x + 4}
            y1={y + 4}
            x2={x + CELL - 4}
            y2={y + CELL - 4}
            stroke={tintPalette.red.fill}
            strokeWidth={3.5}
          />
          <Line
            x1={x + CELL - 4}
            y1={y + 4}
            x2={x + 4}
            y2={y + CELL - 4}
            stroke={tintPalette.red.fill}
            strokeWidth={3.5}
          />
        </G>
      );
  }
}

/** Squared paper with lettered columns and numbered rows, as in a game of battleships. */
export function CoordinatesView({ cols, rows, marks, size }: CoordinatesProps) {
  const width = HEADER + cols * CELL + 2;
  const height = HEADER + rows * CELL + 2;
  const scale = (size * 2.2) / Math.max(width, height);
  return (
    <Svg width={width * scale} height={height * scale} viewBox={`0 0 ${width} ${height}`} testID="coordinates">
      <Rect x={HEADER} y={HEADER} width={cols * CELL} height={rows * CELL} fill="#EAF4FF" />
      {marks.map((mark) => (
        <Mark key={`${mark.mark}-${mark.col}-${mark.row}`} mark={mark} />
      ))}
      {Array.from({ length: cols + 1 }, (_, col) => (
        <Line
          key={`v${col}`}
          x1={HEADER + col * CELL}
          y1={HEADER}
          x2={HEADER + col * CELL}
          y2={HEADER + rows * CELL}
          stroke={colors.inkSoft}
          strokeWidth={0.8}
        />
      ))}
      {Array.from({ length: rows + 1 }, (_, row) => (
        <Line
          key={`h${row}`}
          x1={HEADER}
          y1={HEADER + row * CELL}
          x2={HEADER + cols * CELL}
          y2={HEADER + row * CELL}
          stroke={colors.inkSoft}
          strokeWidth={0.8}
        />
      ))}
      {Array.from({ length: cols }, (_, col) => (
        <SvgText
          key={`c${col}`}
          x={HEADER + col * CELL + CELL / 2}
          y={HEADER - 4}
          fontSize={11}
          fontFamily={fonts.display}
          fill={colors.ink}
          textAnchor="middle"
        >
          {columnLetter(col)}
        </SvgText>
      ))}
      {Array.from({ length: rows }, (_, row) => (
        <SvgText
          key={`r${row}`}
          x={HEADER / 2}
          y={HEADER + row * CELL + CELL / 2 + 4}
          fontSize={11}
          fontFamily={fonts.display}
          fill={colors.ink}
          textAnchor="middle"
        >
          {row + 1}
        </SvgText>
      ))}
    </Svg>
  );
}
