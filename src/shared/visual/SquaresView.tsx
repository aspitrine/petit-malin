import Svg, { Line, Rect } from 'react-native-svg';

import { colors, tintPalette } from '@/shared/ui/theme';

import type { Square } from './visual';

const CELL = 20;
const MARGIN = 4;

interface Edge {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

const key = ({ col, row }: Square) => `${col},${row}`;

/** The sides of the figure's cells that touch no other cell of the figure: its outline. */
export function outline(cells: readonly Square[]): Edge[] {
  const filled = new Set(cells.map(key));
  return cells.flatMap(({ col, row }) => {
    const [left, top, right, bottom] = [col * CELL, row * CELL, (col + 1) * CELL, (row + 1) * CELL];
    return [
      ...(filled.has(key({ col, row: row - 1 })) ? [] : [{ x1: left, y1: top, x2: right, y2: top }]),
      ...(filled.has(key({ col, row: row + 1 })) ? [] : [{ x1: left, y1: bottom, x2: right, y2: bottom }]),
      ...(filled.has(key({ col: col - 1, row })) ? [] : [{ x1: left, y1: top, x2: left, y2: bottom }]),
      ...(filled.has(key({ col: col + 1, row })) ? [] : [{ x1: right, y1: top, x2: right, y2: bottom }]),
    ];
  });
}

interface SquaresProps {
  readonly cols: number;
  readonly rows: number;
  readonly cells: readonly Square[];
  readonly size: number;
}

export function SquaresView({ cols, rows, cells, size }: SquaresProps) {
  const width = cols * CELL + 2 * MARGIN;
  const height = rows * CELL + 2 * MARGIN;
  const scale = Math.min((size * 3) / width, (size * 2.4) / height);
  return (
    <Svg
      width={width * scale}
      height={height * scale}
      viewBox={`${-MARGIN} ${-MARGIN} ${width} ${height}`}
      testID="squares"
    >
      {Array.from({ length: cols + 1 }, (_, col) => (
        <Line
          key={`c${col}`}
          x1={col * CELL}
          y1={0}
          x2={col * CELL}
          y2={rows * CELL}
          stroke="#C9D3E6"
          strokeWidth={1}
        />
      ))}
      {Array.from({ length: rows + 1 }, (_, row) => (
        <Line
          key={`r${row}`}
          x1={0}
          y1={row * CELL}
          x2={cols * CELL}
          y2={row * CELL}
          stroke="#C9D3E6"
          strokeWidth={1}
        />
      ))}
      {cells.map((cell) => (
        <Rect
          key={key(cell)}
          testID="square"
          x={cell.col * CELL}
          y={cell.row * CELL}
          width={CELL}
          height={CELL}
          fill={tintPalette.blue.fill}
          opacity={0.75}
        />
      ))}
      {outline(cells).map((edge, index) => (
        <Line key={index} {...edge} stroke={colors.ink} strokeWidth={2.5} strokeLinecap="round" />
      ))}
    </Svg>
  );
}
