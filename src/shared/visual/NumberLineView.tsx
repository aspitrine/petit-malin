import Svg, { Line, Path, Text as SvgText } from 'react-native-svg';

import { formatNumber } from '@/shared/lib/text';
import { colors, fonts } from '@/shared/ui/theme';

const WIDTH = 320;
const HEIGHT = 90;
const MARGIN = 18;
const LINE_Y = 50;

interface NumberLineProps {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly labels: readonly number[];
  readonly marked: number;
  readonly size: number;
}

/** Horizontal position of a value on the 320-wide canvas. */
export const positionOf = (value: number, min: number, max: number): number =>
  MARGIN + ((value - min) / (max - min)) * (WIDTH - 2 * MARGIN);

export function NumberLineView({ min, max, step, labels, marked, size }: NumberLineProps) {
  const ticks = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => min + index * step);
  const arrowX = positionOf(marked, min, max);
  const width = size * 3.3;
  return (
    <Svg width={width} height={(width * HEIGHT) / WIDTH} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} testID="number-line">
      <Line x1={MARGIN - 8} y1={LINE_Y} x2={WIDTH - MARGIN + 8} y2={LINE_Y} stroke={colors.ink} strokeWidth={2.5} />
      {ticks.map((value) => {
        const x = positionOf(value, min, max);
        const labelled = labels.includes(value);
        return (
          <Line
            key={value}
            x1={x}
            y1={LINE_Y - (labelled ? 9 : 6)}
            x2={x}
            y2={LINE_Y + (labelled ? 9 : 6)}
            stroke={colors.ink}
            strokeWidth={labelled ? 2.5 : 1.5}
          />
        );
      })}
      {labels.map((value) => (
        <SvgText
          key={value}
          x={positionOf(value, min, max)}
          y={LINE_Y + 28}
          fontSize={15}
          fontFamily={fonts.reading}
          fill={colors.ink}
          textAnchor="middle"
        >
          {formatNumber(value)}
        </SvgText>
      ))}
      <Path
        testID="number-line-arrow"
        d={`M${arrowX} ${LINE_Y - 12} L${arrowX - 8} ${LINE_Y - 30} L${arrowX + 8} ${LINE_Y - 30} Z`}
        fill={colors.danger}
      />
      <Line x1={arrowX} y1={LINE_Y - 30} x2={arrowX} y2={LINE_Y - 44} stroke={colors.danger} strokeWidth={4} />
    </Svg>
  );
}
