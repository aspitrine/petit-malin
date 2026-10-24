import { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect } from 'react-native-svg';

import { useReducedMotion } from '@/shared/ui/motion';
import { colors, tintPalette } from '@/shared/ui/theme';

import { PictureView } from '../PictureView';
import type { Heading, Square, TurtleCanvas, TurtlePlayback } from '../visual';

const UNIT = 12;
const PAD = 8;
const ANGLES: Record<Heading, number> = { right: 0, down: 90, left: 180, up: 270 };

/** A moving turtle and its growing trace share the same animated position on a fixed canvas. */
export function TurtleView({
  points,
  size,
  playback,
  canvas,
}: {
  readonly points: readonly Square[];
  readonly size: number;
  readonly playback?: TurtlePlayback;
  readonly canvas?: TurtleCanvas;
}) {
  const cols = points.map((point) => point.col);
  const rows = points.map((point) => point.row);
  const minCol = canvas?.minCol ?? (cols.length > 0 ? Math.min(...cols) : 0);
  const minRow = canvas?.minRow ?? (rows.length > 0 ? Math.min(...rows) : 0);
  const spanCols = (canvas?.maxCol ?? (cols.length > 0 ? Math.max(...cols) : 0)) - minCol;
  const spanRows = (canvas?.maxRow ?? (rows.length > 0 ? Math.max(...rows) : 0)) - minRow;
  const side = Math.max(spanCols, spanRows, 2) * UNIT + PAD * 2;
  const offsetX = (side - spanCols * UNIT) / 2;
  const offsetY = (side - spanRows * UNIT) / 2;
  const place = (point: Square) => ({
    x: offsetX + (point.col - minCol) * UNIT,
    y: offsetY + (point.row - minRow) * UNIT,
  });
  const start = points[0];
  const step = playback?.point ?? 0;
  const current = place(points[step] ?? start ?? { col: 0, row: 0 });
  const previous = place(points[Math.max(0, step - 1)] ?? start ?? { col: 0, row: 0 });
  const [position] = useState(() => new Animated.ValueXY(current));
  const [endpoint, setEndpoint] = useState(current);
  useEffect(() => {
    const listener = position.addListener(setEndpoint);
    return () => position.removeListener(listener);
  }, [position]);
  const heading = playback?.heading ?? 'right';
  const [angle] = useState(() => new Animated.Value(ANGLES[heading]));
  const turns = useRef(ANGLES[heading]);
  const reduced = useReducedMotion();
  const { x, y } = current;
  useEffect(() => {
    if (!playback) return undefined;
    const facing = ((turns.current % 360) + 360) % 360;
    turns.current += ((ANGLES[heading] - facing + 540) % 360) - 180;
    if (reduced) {
      position.setValue({ x, y });
      angle.setValue(turns.current);
      return undefined;
    }
    // SVG endpoint attributes run on JS; the cursor uses those exact same values.
    const animation = Animated.parallel([
      Animated.timing(position, { toValue: { x, y }, duration: 400, useNativeDriver: false }),
      Animated.timing(angle, { toValue: turns.current, duration: 400, useNativeDriver: false }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [position, angle, playback, heading, x, y, reduced]);
  const scale = (size * (playback ? 2.2 : 1.1)) / side;
  const trace = playback ? points.slice(0, Math.max(1, step)) : points;
  const cursorSize = 16 * scale;
  const rotate = angle.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] });
  return (
    <View style={{ width: side * scale, height: side * scale }}>
      <Svg
        width={side * scale}
        height={side * scale}
        viewBox={`0 0 ${side} ${side}`}
        testID={playback ? 'turtle-playback' : 'turtle'}
      >
        <Rect width={side} height={side} rx={6} fill="#FFFDF8" />
        {Array.from({ length: Math.floor(spanCols) + 1 }, (_, col) =>
          Array.from({ length: Math.floor(spanRows) + 1 }, (_unusedRow, row) => (
            <Circle key={`${col}-${row}`} cx={offsetX + col * UNIT} cy={offsetY + row * UNIT} r={0.55} fill="#CFC9BE" />
          )),
        )}
        <Polyline
          {...(playback ? { testID: 'turtle-trace' } : {})}
          points={trace.map((point) => `${place(point).x},${place(point).y}`).join(' ')}
          fill="none"
          stroke={colors.ink}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {playback ? (
          <Line
            x1={previous.x}
            y1={previous.y}
            x2={endpoint.x}
            y2={endpoint.y}
            stroke={colors.ink}
            strokeWidth={2}
            strokeLinecap="round"
          />
        ) : null}
        {start ? <Circle cx={place(start).x} cy={place(start).y} r={3.5} fill={tintPalette.green.fill} /> : null}
      </Svg>
      {playback ? (
        <Animated.View
          testID="turtle-cursor"
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            transform: [
              { translateX: Animated.subtract(Animated.multiply(position.x, scale), cursorSize / 2) },
              { translateY: Animated.subtract(Animated.multiply(position.y, scale), cursorSize / 2) },
              { rotate },
            ],
          }}
        >
          <PictureView picture="turtle" size={cursorSize} />
        </Animated.View>
      ) : null}
    </View>
  );
}
