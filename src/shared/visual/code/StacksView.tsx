import { View } from 'react-native';
import Svg, { G, Line, Path, Rect } from 'react-native-svg';

import { AnimatedPosition } from '@/shared/ui/AnimatedPosition';
import { colors, tintPalette } from '@/shared/ui/theme';

import type { CranePlayback, Tint } from '../visual';

const CRATE = 16;
const COLUMN = 24;
const LEVELS = 4;
const TOP = 16;

/** Columns of crates on the ground, the crane's hook above one of them. */
export function StacksView({
  stacks,
  crane,
  size,
  playback,
}: {
  readonly stacks: readonly (readonly Tint[])[];
  readonly crane: number;
  readonly size: number;
  readonly playback?: CranePlayback;
}) {
  const width = stacks.length * COLUMN + 8;
  const ground = TOP + LEVELS * CRATE + 4;
  const height = ground + 6;
  const hookX = 4 + crane * COLUMN + COLUMN / 2;
  const scale = (size * 1.4) / Math.max(width, height);
  return (
    <View style={{ width: width * scale, height: height * scale, overflow: 'hidden' }}>
      <Svg width={width * scale} height={height * scale} viewBox={`0 0 ${width} ${height}`} testID="stacks">
        <Line x1={0} y1={3} x2={width} y2={3} stroke={colors.inkSoft} strokeWidth={3} />
        <G opacity={playback ? 0 : 1}>
          <Line x1={hookX} y1={3} x2={hookX} y2={10} stroke={colors.inkSoft} strokeWidth={1.5} />
          <Path
            testID="stacks-crane"
            d={`M ${hookX - 5} 10 L ${hookX + 5} 10 L ${hookX + 5} 14 M ${hookX - 5} 10 L ${hookX - 5} 14`}
            stroke={tintPalette.yellow.shade}
            strokeWidth={2.5}
            fill="none"
          />
        </G>
        <Rect x={0} y={ground} width={width} height={6} rx={2} fill="#B9845A" />
        {!playback
          ? stacks.map((column, index) => (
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
            ))
          : null}
      </Svg>
      {playback ? (
        <AnimatedPosition x={(hookX - 7) * scale} y={(ground - playback.hookHeight * CRATE - 84) * scale}>
          <Svg testID="moving-crane-hook" width={14 * scale} height={84 * scale} viewBox="0 0 14 84">
            <Line x1={7} y1={0} x2={7} y2={79} stroke={colors.inkSoft} strokeWidth={1.5} />
            <Path d="M 2 84 L 2 79 L 12 79 L 12 84" stroke={tintPalette.yellow.shade} strokeWidth={2.5} fill="none" />
          </Svg>
        </AnimatedPosition>
      ) : null}
      {playback?.crates.map((crate) => (
        <AnimatedPosition
          key={crate.id}
          x={(8 + crate.column * COLUMN) * scale}
          y={(ground - crate.height * CRATE) * scale}
        >
          <View
            testID={`moving-crate-${crate.id}`}
            aria-label={`Caisse ${crate.tint}, ${crate.id === playback.held ? 'transportée' : 'posée'}, colonne ${crate.column + 1}`}
          >
            <Svg width={CRATE * scale} height={CRATE * scale} viewBox={`0 0 ${CRATE} ${CRATE}`}>
              <Rect
                x={1}
                y={1}
                width={CRATE - 2}
                height={CRATE - 2}
                rx={2}
                fill={tintPalette[crate.tint].fill}
                stroke={tintPalette[crate.tint].shade}
                strokeWidth={1.4}
              />
            </Svg>
          </View>
        </AnimatedPosition>
      ))}
    </View>
  );
}
