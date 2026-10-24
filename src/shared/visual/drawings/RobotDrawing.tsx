import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

import { INK, OUTLINE } from './palette';

export type RobotPose = 'idle' | 'hop' | 'clap' | 'left' | 'right' | 'turn';
export type RobotMood = 'idle' | 'happy' | 'sad';

interface Arm {
  readonly x: number;
  readonly y: number;
}

/** Where the left and right hands are, for each pose; the shoulders stay at (31, 60) and (69, 60). */
const HANDS: Record<RobotPose, readonly [Arm, Arm]> = {
  idle: [
    { x: 22, y: 78 },
    { x: 78, y: 78 },
  ],
  hop: [
    { x: 16, y: 38 },
    { x: 84, y: 38 },
  ],
  clap: [
    { x: 46, y: 66 },
    { x: 54, y: 66 },
  ],
  left: [
    { x: 9, y: 58 },
    { x: 78, y: 78 },
  ],
  right: [
    { x: 22, y: 78 },
    { x: 91, y: 58 },
  ],
  turn: [
    { x: 12, y: 64 },
    { x: 88, y: 64 },
  ],
};

/** Eyes look where the robot is going. */
const GAZE: Record<RobotPose, number> = { idle: 0, hop: 0, clap: 0, left: -3, right: 3, turn: 0 };

const MOUTHS: Record<RobotMood, string> = {
  idle: 'M44 40 Q50 44 56 40',
  happy: 'M42 38 Q50 47 58 38 Z',
  sad: 'M44 43 Q50 38 56 43',
};

const BODY = '#4FB3A9';
const HEAD = '#8ED8CF';
const VISOR = '#2E3A59';

/** A friendly flat robot: one drawing, six poses ("turn" shows its back). */
export function RobotDrawing({
  size,
  pose = 'idle',
  mood = 'idle',
  tint = BODY,
}: {
  readonly size: number;
  readonly pose?: RobotPose;
  readonly mood?: RobotMood;
  readonly tint?: string;
}) {
  const [left, right] = HANDS[pose];
  const gaze = GAZE[pose];
  const back = pose === 'turn';
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" testID={`robot-${pose}`}>
      <Line x1={50} y1={14} x2={50} y2={5} stroke={INK} strokeWidth={OUTLINE} strokeLinecap="round" />
      <Circle cx={50} cy={5} r={4} fill="#FF7A59" stroke={INK} strokeWidth={2} />
      {[
        { x: 37, foot: 33 },
        { x: 57, foot: 61 },
      ].map(({ x, foot }) => (
        <G key={x}>
          <Rect x={x} y={80} width={6} height={10} fill={VISOR} />
          <Rect x={foot - 4} y={88} width={14} height={8} rx={4} fill={VISOR} stroke={INK} strokeWidth={2} />
        </G>
      ))}
      <Rect x={29} y={52} width={42} height={31} rx={10} fill={tint} stroke={INK} strokeWidth={OUTLINE} />
      {back ? (
        <Rect x={41} y={58} width={18} height={18} rx={3} fill={HEAD} stroke={INK} strokeWidth={2} />
      ) : (
        <Circle cx={50} cy={67} r={6} fill="#FFD25E" stroke={INK} strokeWidth={2} />
      )}
      {[
        { from: 31, hand: left },
        { from: 69, hand: right },
      ].map(({ from, hand }) => (
        <G key={from}>
          <Line x1={from} y1={60} x2={hand.x} y2={hand.y} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <Line x1={from} y1={60} x2={hand.x} y2={hand.y} stroke={tint} strokeWidth={3} strokeLinecap="round" />
          <Circle cx={hand.x} cy={hand.y} r={5} fill={HEAD} stroke={INK} strokeWidth={2} />
        </G>
      ))}
      <Rect x={22} y={14} width={56} height={38} rx={13} fill={HEAD} stroke={INK} strokeWidth={OUTLINE} />
      {back ? (
        <G>
          <Circle cx={36} cy={33} r={3} fill={tint} />
          <Circle cx={64} cy={33} r={3} fill={tint} />
        </G>
      ) : (
        <G>
          <Rect x={30} y={21} width={40} height={24} rx={9} fill={VISOR} />
          <Circle cx={41 + gaze} cy={30} r={4} fill="#FFFFFF" />
          <Circle cx={59 + gaze} cy={30} r={4} fill="#FFFFFF" />
          <Path d={MOUTHS[mood]} fill={mood === 'happy' ? '#FF8FA3' : 'none'} stroke="#FFFFFF" strokeWidth={2} />
        </G>
      )}
      {pose === 'clap' ? (
        <G stroke="#FFB020" strokeWidth={2.5} strokeLinecap="round">
          <Line x1={40} y1={62} x2={35} y2={58} />
          <Line x1={40} y1={70} x2={35} y2={72} />
          <Line x1={60} y1={62} x2={65} y2={58} />
          <Line x1={60} y1={70} x2={65} y2={72} />
        </G>
      ) : null}
    </Svg>
  );
}
