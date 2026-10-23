import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';

import { colors, fonts } from '@/shared/ui/theme';

/** Angles in degrees, clockwise from 12 o'clock. */
export function handAngles(hours: number, minutes: number): { readonly hour: number; readonly minute: number } {
  return { hour: ((hours % 12) + minutes / 60) * 30, minute: minutes * 6 };
}

/** Point at `radius` from the centre of the 100×100 face, at `angle` degrees from 12 o'clock. */
function pointAt(angle: number, radius: number): { readonly x: number; readonly y: number } {
  const radians = (angle * Math.PI) / 180;
  return { x: 50 + radius * Math.sin(radians), y: 50 - radius * Math.cos(radians) };
}

const HOURS = Array.from({ length: 12 }, (_, index) => index + 1);
const MINUTE_TICKS = Array.from({ length: 60 }, (_, index) => index);

/** Short red hand for the hours, long blue hand for the minutes, as on classroom clocks. */
const HOUR_HAND = '#D9453B';
const MINUTE_HAND = '#2F5FD0';

export function ClockView({ hours, minutes, size }: { hours: number; minutes: number; size: number }) {
  const angles = handAngles(hours, minutes);
  const hourTip = pointAt(angles.hour, 24);
  const minuteTip = pointAt(angles.minute, 36);
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" testID={`clock-${hours}-${minutes}`}>
      <Circle cx={50} cy={50} r={47} fill={colors.surface} stroke={colors.ink} strokeWidth={3} />
      {MINUTE_TICKS.map((tick) => {
        const long = tick % 5 === 0;
        const from = pointAt(tick * 6, long ? 40 : 42);
        const to = pointAt(tick * 6, 45);
        return (
          <Line
            key={tick}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke={long ? colors.ink : colors.muted}
            strokeWidth={long ? 1.6 : 0.8}
          />
        );
      })}
      {HOURS.map((hour) => {
        const at = pointAt(hour * 30, 32);
        return (
          <SvgText
            key={hour}
            x={at.x}
            y={at.y + 3.5}
            fontSize={10}
            fontFamily={fonts.reading}
            fill={colors.ink}
            textAnchor="middle"
          >
            {hour}
          </SvgText>
        );
      })}
      <Line x1={50} y1={50} x2={hourTip.x} y2={hourTip.y} stroke={HOUR_HAND} strokeWidth={5} strokeLinecap="round" />
      <Line
        x1={50}
        y1={50}
        x2={minuteTip.x}
        y2={minuteTip.y}
        stroke={MINUTE_HAND}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Circle cx={50} cy={50} r={3.5} fill={colors.ink} />
    </Svg>
  );
}
