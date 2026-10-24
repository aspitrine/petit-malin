import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Polygon, Polyline, Rect, Text as SvgText } from 'react-native-svg';

import { AnimatedPosition } from '@/shared/ui/AnimatedPosition';
import { colors, fonts, tintPalette } from '@/shared/ui/theme';

import type { Board, Square } from '../visual';

const CELL = 20;
const GAP = 2;
const PAD = 4;

const origin = ({ col, row }: Square) => ({ x: PAD + col * (CELL + GAP), y: PAD + row * (CELL + GAP) });

/** Five-pointed star centred in a cell. */
export function starPoints(cx: number, cy: number, outer: number): string {
  return Array.from({ length: 10 }, (_, index) => {
    const radius = index % 2 === 0 ? outer : outer * 0.45;
    const angle = (Math.PI / 5) * index - Math.PI / 2;
    return `${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`;
  }).join(' ');
}

function Robot({ cell }: { readonly cell: Square }) {
  const { x, y } = origin(cell);
  return (
    <G testID="board-robot">
      <Rect x={x + 9.2} y={y + 1.5} width={1.6} height={3} fill={colors.inkSoft} />
      <Circle cx={x + 10} cy={y + 1.8} r={1.4} fill={tintPalette.red.fill} />
      <Rect x={x + 3} y={y + 4} width={14} height={12} rx={3.5} fill={tintPalette.blue.fill} />
      <Rect x={x + 5} y={y + 6.5} width={10} height={6} rx={2} fill="#EAF4FF" />
      <Circle cx={x + 8} cy={y + 9.5} r={1.4} fill={colors.ink} />
      <Circle cx={x + 12} cy={y + 9.5} r={1.4} fill={colors.ink} />
      <Rect x={x + 6} y={y + 16} width={8} height={2.5} rx={1} fill={tintPalette.blue.shade} />
    </G>
  );
}

/** A small robot board drawn as one picture, for questions about a program ("Où arrive le robot ?"). */
export function BoardView({
  cols,
  rows,
  robot,
  star,
  rocks,
  paint,
  labels,
  trail,
  size,
}: Board & { readonly size: number }) {
  const width = PAD * 2 + cols * CELL + (cols - 1) * GAP;
  const height = PAD * 2 + rows * CELL + (rows - 1) * GAP;
  const scale = (size * 2.4) / Math.max(width, height);
  const tintAt = (cell: Square) => paint.find((painted) => painted.col === cell.col && painted.row === cell.row);
  return (
    <View style={{ width: width * scale, height: height * scale }}>
      <Svg width={width * scale} height={height * scale} viewBox={`0 0 ${width} ${height}`} testID="board">
        <Rect width={width} height={height} rx={6} fill="#D9663A" />
        {Array.from({ length: rows }, (_, row) =>
          Array.from({ length: cols }, (_unused, col) => {
            const { x, y } = origin({ col, row });
            const painted = tintAt({ col, row });
            return (
              <Rect
                key={`${col},${row}`}
                x={x}
                y={y}
                width={CELL}
                height={CELL}
                rx={3}
                fill={painted ? tintPalette[painted.tint].fill : '#FFE8DD'}
              />
            );
          }),
        )}
        {rocks.map((rock) => {
          const { x, y } = origin(rock);
          return (
            <G key={`rock-${rock.col},${rock.row}`} testID="board-rock">
              <Ellipse cx={x + 10} cy={y + 12} rx={7.5} ry={5.5} fill="#8C8577" />
              <Ellipse cx={x + 8.5} cy={y + 10.5} rx={3.5} ry={2} fill="#B3AC9F" />
            </G>
          );
        })}
        {star ? (
          <Polygon
            testID="board-star"
            points={starPoints(origin(star).x + 10, origin(star).y + 10.5, 8)}
            fill={tintPalette.yellow.fill}
            stroke={tintPalette.yellow.shade}
            strokeWidth={1}
          />
        ) : null}
        {labels.map((label) => {
          const { x, y } = origin(label);
          return (
            <G key={`label-${label.label}`}>
              <Circle cx={x + 10} cy={y + 10} r={7.5} fill={colors.surface} stroke={colors.ink} strokeWidth={1.4} />
              <SvgText
                x={x + 10}
                y={y + 13.6}
                fontSize={10}
                fontFamily={fonts.display}
                fill={colors.ink}
                textAnchor="middle"
              >
                {label.label}
              </SvgText>
            </G>
          );
        })}
        {trail ? (
          <Polyline
            points={trail.map((cell) => `${origin(cell).x + 10},${origin(cell).y + 10}`).join(' ')}
            fill="none"
            stroke={colors.primaryDark}
            strokeWidth={2}
            strokeDasharray="3 2"
          />
        ) : null}
        {robot && trail === undefined ? <Robot cell={robot} /> : null}
      </Svg>
      {robot && trail ? (
        <AnimatedPosition x={origin(robot).x * scale} y={origin(robot).y * scale}>
          <View testID={`board-robot-at-${robot.col}-${robot.row}`}>
            <Svg width={CELL * scale} height={CELL * scale} viewBox="4 4 20 20">
              <Robot cell={{ col: 0, row: 0 }} />
            </Svg>
          </View>
        </AnimatedPosition>
      ) : null}
    </View>
  );
}
