import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { INK } from '../drawings/palette';
import type { Paint, VectorPicture } from './VectorPictureView';

const LINE = 2.5;
const SHINE = '#FFFFFF';

const APPLE_OUTLINE =
  'M50 31 C40 23 20 25 18 47 C16 67 30 89 42 89 C46 89 48 87 50 87 C52 87 54 89 58 89 C70 89 84 67 82 47 C80 25 60 23 50 31 Z';

/** A shiny red apple; its leaf flutters and the apple bounces. */
export const APPLE: VectorPicture = {
  motion: { kind: 'hop', height: 3, ms: 2200 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Ellipse cx={50} cy={94} rx={22} ry={3} fill={p(INK)} opacity={0.12} />
          <Path d={APPLE_OUTLINE} fill={p('#E8483D')} />
          <Path d="M66 34 C80 42 82 64 70 80 C64 87 58 89 54 88 C66 80 76 62 66 34 Z" fill={p('#C7372E')} />
          <Path d={APPLE_OUTLINE} fill="none" stroke={p(INK)} strokeWidth={LINE} strokeLinejoin="round" />
          <Path d="M29 42 C26 49 26 57 29 63" stroke={p(SHINE)} strokeWidth={5} strokeLinecap="round" opacity={0.75} />
          <Circle cx={33} cy={35} r={3} fill={p(SHINE)} opacity={0.75} />
          <Path
            d="M50 32 C50 25 51 19 54 14"
            stroke={p('#7A4A2A')}
            strokeWidth={4.5}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      ),
    },
    {
      motion: { kind: 'swing', pivot: { x: 54, y: 20 }, degrees: 10, ms: 1600 },
      draw: (p) => (
        <G>
          <Path
            d="M54 20 C57 10 69 7 77 11 C73 20 63 24 54 20 Z"
            fill={p('#5CC46A')}
            stroke={p(INK)}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path d="M56 19 Q65 15 73 12.5" stroke={p('#3E9B4F')} strokeWidth={1.6} fill="none" strokeLinecap="round" />
        </G>
      ),
    },
  ],
};

const CAR_BODY =
  'M9 66 L9 55 C9 51 12 49 17 48 L28 46 L38 31 C40 29 42 28 46 28 L66 28 C70 28 72 29 74 32 L82 46 L88 48 C92 49 94 52 94 56 L94 66 C94 69 92 70 89 70 L13 70 C10 70 9 69 9 66 Z';

function wheel(p: Paint, x: number) {
  return (
    <G>
      <Circle cx={x} cy={70} r={11} fill={p(INK)} />
      <Circle cx={x} cy={70} r={5.5} fill={p('#D9D5E3')} stroke={p(INK)} strokeWidth={1.5} />
      <Path
        d={`M${x} 64.5 L${x} 75.5 M${x - 5.5} 70 L${x + 5.5} 70`}
        stroke={p(INK)}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </G>
  );
}

/** A little red car: its wheels turn while the body rocks on the road. */
export const CAR: VectorPicture = {
  parts: [
    { draw: (p) => <Ellipse cx={52} cy={83} rx={42} ry={3.5} fill={p(INK)} opacity={0.12} /> },
    {
      motion: { kind: 'hop', height: 1.2, ms: 500 },
      draw: (p) => (
        <G>
          <Path d={CAR_BODY} fill={p('#E2554B')} />
          <Path d="M10 58 L94 58 L94 66 C94 69 92 70 89 70 L13 70 C10 70 9 69 10 66 Z" fill={p('#C24038')} />
          <Path d={CAR_BODY} fill="none" stroke={p(INK)} strokeWidth={LINE} strokeLinejoin="round" />
          <Path
            d="M41 45 L47.5 32 L57 32 L57 45 Z"
            fill={p('#BFE8FF')}
            stroke={p(INK)}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path
            d="M61 45 L61 32 L68.5 32 C70 32 71 33 72 34.5 L77.5 45 Z"
            fill={p('#BFE8FF')}
            stroke={p(INK)}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path d="M47 41 L51 35 M64 41 L67 36" stroke={p(SHINE)} strokeWidth={2.4} strokeLinecap="round" />
          <Path d="M59 47 L59 66" stroke={p('#A8352E')} strokeWidth={2} />
          <Rect x={62} y={50} width={7} height={2.6} rx={1.3} fill={p('#A8352E')} />
          <Path d="M45 30.5 L64 30.5" stroke={p(SHINE)} strokeWidth={2} strokeLinecap="round" opacity={0.6} />
          <Circle cx={89} cy={54} r={3.6} fill={p('#FFE27A')} stroke={p(INK)} strokeWidth={1.6} />
          <Rect x={9} y={51} width={4} height={6} rx={1.5} fill={p('#FF9F1C')} stroke={p(INK)} strokeWidth={1.4} />
          <Rect x={7} y={62} width={90} height={6} rx={3} fill={p('#B8B3C8')} stroke={p(INK)} strokeWidth={2} />
        </G>
      ),
    },
    { motion: { kind: 'spin', pivot: { x: 28, y: 70 }, ms: 900 }, draw: (p) => wheel(p, 28) },
    { motion: { kind: 'spin', pivot: { x: 76, y: 70 }, ms: 900 }, draw: (p) => wheel(p, 76) },
  ],
};

/** Twelve rays, long and short in turn, as rounded spikes around the centre. */
const RAYS = Array.from({ length: 12 }, (_, index) => {
  const angle = (index * Math.PI) / 6;
  const tip = index % 2 === 0 ? 47 : 41;
  const at = (radius: number, offset: number) => {
    const x = 50 + Math.cos(angle + offset) * radius;
    const y = 50 + Math.sin(angle + offset) * radius;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  return `M${at(29, -0.17)} L${at(tip, 0)} L${at(29, 0.17)} Z`;
}).join(' ');

/** A smiling sun: its rays turn slowly, its face glows and blinks. */
export const SUN: VectorPicture = {
  parts: [
    {
      motion: { kind: 'spin', pivot: { x: 50, y: 50 }, ms: 16000 },
      draw: (p) => <Path d={RAYS} fill={p('#FFB020')} stroke={p(INK)} strokeWidth={2} strokeLinejoin="round" />,
    },
    {
      motion: { kind: 'pulse', pivot: { x: 50, y: 50 }, amount: 0.04, ms: 2400 },
      draw: (p) => (
        <G>
          <Circle cx={50} cy={50} r={29} fill={p('#FFD23F')} />
          <Path d="M73 38 C82 58 68 80 46 78 C64 74 76 58 73 38 Z" fill={p('#F6B92B')} />
          <Circle cx={50} cy={50} r={29} fill="none" stroke={p(INK)} strokeWidth={LINE} />
          <Path
            d="M30 42 C32 34 38 28 46 26"
            stroke={p(SHINE)}
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.7}
            fill="none"
          />
          <Circle cx={37} cy={57} r={4.5} fill={p('#FF8F6B')} opacity={0.6} />
          <Circle cx={63} cy={57} r={4.5} fill={p('#FF8F6B')} opacity={0.6} />
          <Path
            d="M41 58 Q50 68 59 58 Z"
            fill={p('#C2412D')}
            stroke={p(INK)}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
          <Path d="M45 62 Q50 65.5 55 62" stroke={p('#FF8FA3')} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        </G>
      ),
    },
    {
      motion: { kind: 'blink', pivot: { x: 50, y: 46 }, ms: 4100 },
      draw: (p) => (
        <G>
          {[42, 58].map((x) => (
            <G key={x}>
              <Ellipse cx={x} cy={46} rx={3.2} ry={4.2} fill={p(INK)} />
              <Circle cx={x + 1.1} cy={44.5} r={1.2} fill={p(SHINE)} />
            </G>
          ))}
        </G>
      ),
    },
  ],
};

const BASKET_BODY = 'M17 54 L83 54 L75 86 C74 89 72 91 68 91 L32 91 C28 91 26 89 25 86 Z';
const WICKER = '#D9A066';
const WICKER_DARK = '#B9793F';

/** A wicker basket with a checked napkin; it sways gently on its handle. */
export const BASKET: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 16 }, degrees: 3, ms: 3000 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Path d="M24 50 C24 12 76 12 76 50" stroke={p(INK)} strokeWidth={10} fill="none" strokeLinecap="round" />
          <Path d="M24 50 C24 12 76 12 76 50" stroke={p('#C98A52')} strokeWidth={5} fill="none" strokeLinecap="round" />
          <Path
            d="M30 30 C34 22 42 18 50 17.5"
            stroke={p(SHINE)}
            strokeWidth={1.6}
            fill="none"
            strokeLinecap="round"
            opacity={0.6}
          />
          <Path
            d="M28 48 C31 37 44 34 51 41 C57 34 71 37 72 48 Z"
            fill={p('#E2554B')}
            stroke={p(INK)}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Path
            d="M37 41 L37 47 M46 39 L46 47 M57 39 L57 47 M65 41 L65 47"
            stroke={p(SHINE)}
            strokeWidth={2.2}
            opacity={0.85}
          />
          <Path d={BASKET_BODY} fill={p(WICKER)} />
          <Path d="M66 54 L83 54 L75 86 C74 89 72 91 68 91 L60 91 Z" fill={p('#C68D52')} />
          {[63, 72, 81].map((y) => {
            const inset = ((y - 54) / 37) * 8;
            return (
              <Path
                key={y}
                d={`M${18 + inset} ${y} L${82 - inset} ${y}`}
                stroke={p(WICKER_DARK)}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            );
          })}
          {[30, 40, 50, 60, 70].map((x) => (
            <Path
              key={x}
              d={`M${x} 56 L${50 + (x - 50) * 0.8} 89`}
              stroke={p(WICKER_DARK)}
              strokeWidth={1.6}
              strokeDasharray="5 4"
              strokeLinecap="round"
            />
          ))}
          <Path d={BASKET_BODY} fill="none" stroke={p(INK)} strokeWidth={LINE} strokeLinejoin="round" />
          <Rect x={13} y={47} width={74} height={10} rx={5} fill={p('#C98A52')} stroke={p(INK)} strokeWidth={LINE} />
          <Path d="M19 50 L60 50" stroke={p(SHINE)} strokeWidth={1.8} strokeLinecap="round" opacity={0.5} />
        </G>
      ),
    },
  ],
};
