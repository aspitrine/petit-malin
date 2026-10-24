import { View } from 'react-native';
import Svg, { Circle, G, Line, Text as SvgText } from 'react-native-svg';

import { AnimatedPosition } from '@/shared/ui/AnimatedPosition';
import { colors, fonts, tintPalette } from '@/shared/ui/theme';

import type { Comparator, NetworkPlayback } from '../visual';

const WIRE_GAP = 22;
const STEP = 20;
const LEFT = 22;

/** A sorting network: horizontal wires, each comparator a vertical bar with two dots. */
export function NetworkView({
  inputs,
  comparators,
  size,
  playback,
}: {
  readonly inputs: readonly number[];
  readonly comparators: readonly Comparator[];
  readonly size: number;
  readonly playback?: NetworkPlayback;
}) {
  const width = LEFT + (comparators.length + 1) * STEP + 22;
  const height = inputs.length * WIRE_GAP + 4;
  const wireY = (wire: number) => 2 + WIRE_GAP / 2 + wire * WIRE_GAP;
  const scale = (size * 2.6) / Math.max(width, height);
  return (
    <View style={{ width: width * scale, height: height * scale }}>
      <Svg width={width * scale} height={height * scale} viewBox={`0 0 ${width} ${height}`} testID="network">
        {inputs.map((value, wire) => (
          <G key={wire}>
            <Line x1={LEFT} y1={wireY(wire)} x2={width - 22} y2={wireY(wire)} stroke={colors.inkSoft} strokeWidth={2} />
            <G opacity={playback ? 0 : 1}>
              <Circle cx={11} cy={wireY(wire)} r={9} fill={tintPalette.yellow.fill} stroke={tintPalette.yellow.shade} />
              <SvgText
                x={11}
                y={wireY(wire) + 4}
                fontSize={11}
                fontFamily={fonts.display}
                fill={colors.ink}
                textAnchor="middle"
              >
                {value}
              </SvgText>
              <Circle cx={width - 11} cy={wireY(wire)} r={9} fill={colors.surface} stroke={colors.inkSoft} />
              <SvgText
                x={width - 11}
                y={wireY(wire) + 4}
                fontSize={11}
                fontFamily={fonts.display}
                fill={colors.muted}
                textAnchor="middle"
              >
                ?
              </SvgText>
            </G>
          </G>
        ))}
        {comparators.map((comparator, index) => {
          const x = LEFT + (index + 1) * STEP;
          return (
            <G key={index} testID="network-comparator">
              <Line
                x1={x}
                y1={wireY(comparator.top)}
                x2={x}
                y2={wireY(comparator.bottom)}
                stroke={playback?.activeComparator === index ? colors.warning : tintPalette.blue.fill}
                strokeWidth={playback?.activeComparator === index ? 5 : 3}
              />
              <Circle cx={x} cy={wireY(comparator.top)} r={3.5} fill={tintPalette.blue.shade} />
              <Circle cx={x} cy={wireY(comparator.bottom)} r={3.5} fill={tintPalette.blue.shade} />
            </G>
          );
        })}
      </Svg>
      {playback?.tokens.map((token) => {
        const x =
          playback.column === 0
            ? 11
            : playback.column > comparators.length
              ? width - 11
              : LEFT + playback.column * STEP;
        return (
          <AnimatedPosition key={token.id} x={(x - 9) * scale} y={(wireY(token.wire) - 9) * scale}>
            <View
              aria-label={`Nombre ${token.value}, ligne ${token.wire + 1}`}
              testID={`network-token-${token.id}-wire-${token.wire}`}
            >
              <Svg width={18 * scale} height={18 * scale} viewBox="0 0 18 18">
                <Circle
                  cx={9}
                  cy={9}
                  r={8}
                  fill={token.id % 2 === 0 ? '#FFF1BD' : '#DDEEFF'}
                  stroke={colors.primaryDark}
                />
                <SvgText x={9} y={13} fontSize={11} fontFamily={fonts.display} fill={colors.ink} textAnchor="middle">
                  {token.value}
                </SvgText>
              </Svg>
            </View>
          </AnimatedPosition>
        );
      })}
    </View>
  );
}
