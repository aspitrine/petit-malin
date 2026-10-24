import Svg, { Circle, G, Rect, Text as SvgText } from 'react-native-svg';

import { colors, fonts, tintPalette } from '@/shared/ui/theme';

const CARD_W = 30;
const CARD_H = 40;
const GAP = 5;

/** Dots of a card worth `value`, laid out in a near-square grid inside the card. */
export function dotPositions(value: number): { x: number; y: number }[] {
  const cols = Math.ceil(Math.sqrt(value));
  const rows = Math.ceil(value / cols);
  const step = Math.min((CARD_W - 6) / cols, (CARD_H - 8) / rows);
  const left = (CARD_W - step * (cols - 1)) / 2;
  const top = (CARD_H - step * (rows - 1)) / 2;
  return Array.from({ length: value }, (_, index) => ({
    x: left + (index % cols) * step,
    y: top + Math.floor(index / cols) * step,
  }));
}

/** CS Unplugged binary cards: each card has twice the dots of the card on its right. */
export function BinaryView({ bits, size }: { readonly bits: readonly boolean[]; readonly size: number }) {
  const width = bits.length * CARD_W + (bits.length - 1) * GAP + 4;
  const height = CARD_H + 18;
  const scale = (size * 2.4) / width;
  return (
    <Svg width={width * scale} height={height * scale} viewBox={`0 0 ${width} ${height}`} testID="binary">
      {bits.map((on, index) => {
        const value = 2 ** (bits.length - 1 - index);
        const x = 2 + index * (CARD_W + GAP);
        return (
          <G key={index} testID={on ? 'binary-card-up' : 'binary-card-down'}>
            <Rect
              x={x}
              y={2}
              width={CARD_W}
              height={CARD_H}
              rx={4}
              fill={on ? colors.surface : tintPalette.blue.fill}
              stroke={on ? colors.ink : tintPalette.blue.shade}
              strokeWidth={1.4}
            />
            {on
              ? dotPositions(value).map((dot, dotIndex) => (
                  <Circle key={dotIndex} cx={x + dot.x} cy={2 + dot.y} r={value > 8 ? 1.9 : 2.6} fill={colors.ink} />
                ))
              : null}
            <SvgText
              x={x + CARD_W / 2}
              y={CARD_H + 16}
              fontSize={11}
              fontFamily={fonts.display}
              fill={colors.inkSoft}
              textAnchor="middle"
            >
              {value}
            </SvgText>
          </G>
        );
      })}
    </Svg>
  );
}
