import { Circle, G, Path, Rect } from 'react-native-svg';

import { INK } from '../drawings/palette';
import { ground, Line, LINE, Shade, Shaded, Shape, Shine, SHINE } from './kit';
import type { Motion, Paint, VectorPart, VectorPicture } from './VectorPictureView';

const GLASS = '#BFE8FF';

/** A wheel with a hub and spokes, so that its turning shows. */
function wheel(p: Paint, cx: number, cy: number, r: number, hub = '#D9D5E3') {
  return (
    <G>
      <Circle cx={cx} cy={cy} r={r} fill={p(INK)} />
      <Circle cx={cx} cy={cy} r={r * 0.5} fill={p(hub)} stroke={p(INK)} strokeWidth={1.5} />
      <Line
        p={p}
        d={`M${cx} ${cy - r * 0.5} L${cx} ${cy + r * 0.5} M${cx - r * 0.5} ${cy} L${cx + r * 0.5} ${cy}`}
        width={1.6}
      />
    </G>
  );
}

const spin = (cx: number, cy: number, ms = 900): Motion => ({ kind: 'spin', pivot: { x: cx, y: cy }, ms });

/** A turning wheel as its own animated part. */
const wheelPart = (cx: number, cy: number, r: number, hub?: string, ms?: number): VectorPart => ({
  motion: spin(cx, cy, ms),
  draw: (p) => wheel(p, cx, cy, r, hub),
});

/** A spoked bicycle wheel. */
function bikeWheel(p: Paint, cx: number, cy: number) {
  return (
    <G>
      <Circle cx={cx} cy={cy} r={16} fill="none" stroke={p(INK)} strokeWidth={5} />
      <Circle cx={cx} cy={cy} r={16} fill="none" stroke={p('#4A4458')} strokeWidth={2} />
      <Line
        p={p}
        d={`M${cx} ${cy - 15} L${cx} ${cy + 15} M${cx - 15} ${cy} L${cx + 15} ${cy} M${cx - 10.5} ${cy - 10.5} L${cx + 10.5} ${cy + 10.5} M${cx - 10.5} ${cy + 10.5} L${cx + 10.5} ${cy - 10.5}`}
        color="#9C97AE"
        width={1.2}
      />
      <Circle cx={cx} cy={cy} r={2.5} fill={p('#D9D5E3')} stroke={p(INK)} strokeWidth={1.4} />
    </G>
  );
}

/** A red bicycle: its wheels turn. */
export const BIKE_PICTURE: VectorPicture = {
  parts: [
    { draw: (p) => ground(p, 50, 88, 40) },
    { motion: spin(24, 68, 1000), draw: (p) => bikeWheel(p, 24, 68) },
    { motion: spin(76, 68, 1000), draw: (p) => bikeWheel(p, 76, 68) },
    {
      draw: (p) => (
        <G>
          <Path
            d="M24 68 L42 44 L68 44 L50 68 Z M50 68 L42 44 M68 44 L76 68 M42 44 L39 36 M68 44 L66 32"
            fill="none"
            stroke={p(INK)}
            strokeWidth={6}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <Path
            d="M24 68 L42 44 L68 44 L50 68 Z M50 68 L42 44 M68 44 L76 68 M42 44 L39 36 M68 44 L66 32"
            fill="none"
            stroke={p('#E2554B')}
            strokeWidth={3}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <Shape p={p} d="M32 34 C32 31 46 31 46 34 C46 37 32 37 32 34 Z" fill="#4A4458" width={2} />
          <Line p={p} d="M60 31 L66 32 L72 30" width={4.5} />
          <Circle cx={50} cy={68} r={4.5} fill={p('#D9D5E3')} stroke={p(INK)} strokeWidth={2} />
          <Line p={p} d="M50 68 L54 74 M52 75 L57 73" width={2.2} />
        </G>
      ),
    },
  ],
};

/** A yellow school bus: its wheels turn and it bounces along. */
export const BUS_PICTURE: VectorPicture = {
  parts: [
    { draw: (p) => ground(p, 50, 86, 44) },
    {
      motion: { kind: 'hop', height: 1, ms: 450 },
      draw: (p) => (
        <G>
          <Shaded
            p={p}
            d="M8 30 C8 24 12 22 18 22 L80 22 C86 22 90 26 92 32 L96 50 L96 70 C96 73 94 74 91 74 L11 74 C9 74 8 73 8 70 Z"
            fill="#FFC23F"
            shade="#F0A824"
            shadeD="M8 62 L96 62 L96 70 C96 73 94 74 91 74 L11 74 C9 74 8 73 8 70 Z"
          >
            <Line p={p} d="M8 56 L96 56" color="#2E2A45" width={2} />
          </Shaded>
          {[14, 30, 46, 62].map((x) => (
            <G key={x}>
              <Rect x={x} y={28} width={13} height={14} rx={2} fill={p(GLASS)} stroke={p(INK)} strokeWidth={2} />
              <Line p={p} d={`M${x + 3} 38 L${x + 7} 32`} color={SHINE} width={1.8} />
            </G>
          ))}
          <Path
            d="M78 28 L86 28 C88 28 89 29 90 31 L93 46 L78 46 Z"
            fill={p(GLASS)}
            stroke={p(INK)}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <Line p={p} d="M76 26 L76 72" color="#C98614" width={2} />
          <Circle cx={93} cy={60} r={2.8} fill={p('#FFE27A')} stroke={p(INK)} strokeWidth={1.5} />
          <Rect x={6} y={68} width={92} height={5} rx={2.5} fill={p('#B8B3C8')} stroke={p(INK)} strokeWidth={1.8} />
        </G>
      ),
    },
    wheelPart(26, 74, 9),
    wheelPart(78, 74, 9),
  ],
};

/** A little plane flying: it rocks its wings while its propeller spins. */
export const PLANE_PICTURE: VectorPicture = {
  motion: { kind: 'swing', pivot: { x: 50, y: 50 }, degrees: 4, ms: 2400 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Shape p={p} d="M44 46 L32 24 C31 21 34 20 36 21 L58 44 Z" fill="#5B9BE8" />
          <Shape p={p} d="M10 46 L4 28 C4 25 7 25 9 26 L22 42 Z" fill="#E2554B" />
          <Shaded
            p={p}
            d="M8 44 C8 40 14 38 22 38 L76 38 C86 38 92 44 92 50 C92 56 86 60 76 60 L22 60 C14 60 8 56 8 52 Z"
            fill="#FFFFFF"
            shade="#E3E0EC"
            shadeD="M10 54 L90 54 C88 58 84 60 76 60 L22 60 C14 60 10 58 10 54 Z"
          >
            <Line p={p} d="M8 51 L92 51" color="#E2554B" width={3} />
          </Shaded>
          {[30, 42, 54, 66].map((x) => (
            <Circle key={x} cx={x} cy={45} r={3.2} fill={p(GLASS)} stroke={p(INK)} strokeWidth={1.6} />
          ))}
          <Path
            d="M78 40 C84 40 88 44 89 48 L78 48 Z"
            fill={p(GLASS)}
            stroke={p(INK)}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          <Shape p={p} d="M44 54 L30 78 C29 81 32 82 34 80 L60 56 Z" fill="#5B9BE8" />
          <Circle cx={93} cy={49} r={2.5} fill={p('#9C97AE')} stroke={p(INK)} strokeWidth={1.5} />
          <Shine p={p} d="M20 41 L60 41" width={2} />
        </G>
      ),
    },
    {
      motion: { kind: 'flap', pivot: { x: 95, y: 49 }, amount: 0.9, ms: 160 },
      draw: (p) => (
        <Shape p={p} d="M93.5 34 C96.5 34 96.5 64 93.5 64 C92 64 92 34 93.5 34 Z" fill="#9C97AE" width={1.6} />
      ),
    },
  ],
};

/** A sailing boat rocking on the waves. */
export const BOAT_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'swing', pivot: { x: 50, y: 74 }, degrees: 6, ms: 2400 },
      draw: (p) => (
        <G>
          <Line p={p} d="M50 66 L50 12" width={3.5} />
          <Shape p={p} d="M53 14 C68 26 78 44 80 60 L53 60 Z" fill="#FFFFFF" />
          <Shade p={p} d="M53 46 L79 52 C80 55 80 58 80 60 L53 60 Z" color="#E3E0EC" />
          <Path
            d="M53 14 C68 26 78 44 80 60 L53 60 Z"
            fill="none"
            stroke={p(INK)}
            strokeWidth={LINE}
            strokeLinejoin="round"
          />
          <Shape p={p} d="M47 22 C38 32 30 46 28 60 L47 60 Z" fill="#E2554B" />
          <Shape p={p} d="M51 8 L62 11 L51 15 Z" fill="#FFD23F" width={1.6} />
          <Shaded
            p={p}
            d="M14 64 L86 64 C84 74 76 82 64 82 L34 82 C24 82 16 74 14 64 Z"
            fill="#5B9BE8"
            shade="#3F7FCC"
            shadeD="M18 74 L82 74 C78 79 72 82 64 82 L34 82 C27 82 21 79 18 74 Z"
          >
            {[34, 50, 66].map((x) => (
              <Circle key={x} cx={x} cy={70} r={3} fill={p(GLASS)} stroke={p(INK)} strokeWidth={1.5} />
            ))}
          </Shaded>
        </G>
      ),
    },
    {
      motion: { kind: 'hop', height: 2, ms: 1600 },
      draw: (p) => (
        <G>
          <Path
            d="M0 84 C8 80 16 80 24 84 C32 88 40 88 48 84 C56 80 64 80 72 84 C80 88 88 88 100 84 L100 100 L0 100 Z"
            fill={p('#7FC8F0')}
          />
          <Line
            p={p}
            d="M0 84 C8 80 16 80 24 84 C32 88 40 88 48 84 C56 80 64 80 72 84 C80 88 88 88 100 84"
            color="#3F7FCC"
            width={2.5}
          />
          <Line p={p} d="M12 92 C16 90 20 90 24 92 M58 94 C62 92 66 92 70 94" color={SHINE} width={1.8} />
        </G>
      ),
    },
  ],
};

/** A rocket taking off: its flame flickers and it shakes. */
export const ROCKET_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 2, ms: 300 },
  parts: [
    {
      motion: { kind: 'pulse', pivot: { x: 50, y: 80 }, amount: 0.2, ms: 260 },
      draw: (p) => (
        <G>
          <Shape p={p} d="M42 80 C40 88 44 96 50 98 C56 96 60 88 58 80 Z" fill="#FF9F1C" width={2} />
          <Path d="M46 80 C45 86 47 91 50 93 C53 91 55 86 54 80 Z" fill={p('#FFE27A')} />
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          <Shape p={p} d="M36 56 L22 74 C21 77 23 80 26 79 L38 74 Z" fill="#E2554B" />
          <Shape p={p} d="M64 56 L78 74 C79 77 77 80 74 79 L62 74 Z" fill="#E2554B" />
          <Shaded
            p={p}
            d="M50 4 C62 14 66 32 66 50 L66 74 C66 78 64 80 60 80 L40 80 C36 80 34 78 34 74 L34 50 C34 32 38 14 50 4 Z"
            fill="#F2EEF7"
            shade="#D9D3E6"
            shadeD="M58 10 C64 22 66 36 66 50 L66 74 C66 78 64 80 60 80 L58 80 Z"
          >
            <Path d="M50 4 C57 10 61 18 63 26 L37 26 C39 18 43 10 50 4 Z" fill={p('#E2554B')} />
            <Shine p={p} d="M40 34 L40 64" width={3} />
          </Shaded>
          <Circle cx={50} cy={44} r={8.5} fill={p(GLASS)} stroke={p(INK)} strokeWidth={LINE} />
          <Circle cx={50} cy={44} r={11} fill="none" stroke={p('#9C97AE')} strokeWidth={2.5} />
          <Line p={p} d="M46 41 L49 38" color={SHINE} width={2} />
          <Shape p={p} d="M47 62 L53 62 L53 80 L47 80 Z" fill="#E2554B" width={2} />
        </G>
      ),
    },
  ],
};

/** A helicopter: its rotor whirls and it hovers. */
export const HELICOPTER_PICTURE: VectorPicture = {
  motion: { kind: 'hop', height: 3, ms: 1400 },
  parts: [
    {
      draw: (p) => (
        <G>
          <Line p={p} d="M30 82 L76 82 M38 72 L36 82 M66 72 L68 82" width={3} />
          <Shape p={p} d="M10 46 L44 50 L44 58 L12 52 Z" fill="#FFC23F" />
          <Shape p={p} d="M6 38 L12 38 L14 54 L8 54 Z" fill="#E2554B" width={2} />
          <Shaded
            p={p}
            d="M38 50 C38 36 50 30 62 30 C78 30 88 40 88 54 C88 66 78 72 64 72 L46 72 C40 72 38 66 38 60 Z"
            fill="#FFC23F"
            shade="#F0A824"
            shadeD="M40 62 C46 68 70 70 86 60 C84 68 76 72 64 72 L46 72 C42 72 40 68 40 62 Z"
          >
            <Path
              d="M64 34 C76 34 84 42 85 52 L64 52 Z"
              fill={p(GLASS)}
              stroke={p(INK)}
              strokeWidth={2}
              strokeLinejoin="round"
            />
            <Line p={p} d="M70 38 L74 44" color={SHINE} width={2} />
          </Shaded>
          <Rect x={56} y={22} width={6} height={9} fill={p('#9C97AE')} stroke={p(INK)} strokeWidth={2} />
        </G>
      ),
    },
    {
      motion: { kind: 'flap', pivot: { x: 59, y: 21 }, amount: 0.85, ms: 220 },
      draw: (p) => (
        <Shape p={p} d="M20 19 L98 19 C99 19 99 23 98 23 L20 23 C19 23 19 19 20 19 Z" fill="#4A4458" width={1.8} />
      ),
    },
    {
      motion: { kind: 'spin', pivot: { x: 9, y: 46 }, ms: 260 },
      draw: (p) => <Line p={p} d="M9 38 L9 54" width={3} />,
    },
  ],
};

const LOCO = '#E2554B';
const SMOKE: readonly (readonly [number, number, number])[] = [
  [26, 18, 6],
  [16, 12, 5],
  [8, 6, 3.5],
];
const LOCO_DARK = '#C24038';

/** A steam train: its wheels turn and its chimney puffs smoke. */
export const TRAIN_PICTURE: VectorPicture = {
  parts: [
    {
      motion: { kind: 'pulse', pivot: { x: 26, y: 18 }, amount: 0.2, ms: 1200 },
      draw: (p) => (
        <G>
          {SMOKE.map(([cx, cy, r]) => (
            <Circle key={cx} cx={cx} cy={cy} r={r} fill={p('#F2EEF7')} stroke={p('#B9B2C9')} strokeWidth={1.6} />
          ))}
        </G>
      ),
    },
    {
      draw: (p) => (
        <G>
          <Rect x={2} y={82} width={96} height={4} rx={2} fill={p('#9C97AE')} />
          <Shape p={p} d="M21 26 L31 26 L33 36 L19 36 Z" fill="#4A4458" />
          <Shaded
            p={p}
            d="M14 40 C14 37 16 36 19 36 L58 36 L58 70 L14 70 Z"
            fill={LOCO}
            shade={LOCO_DARK}
            shadeD="M14 60 L58 60 L58 70 L14 70 Z"
          >
            <Line p={p} d="M28 36 L28 70 M42 36 L42 70" color={LOCO_DARK} width={2} />
          </Shaded>
          <Circle cx={36} cy={33} r={4} fill={p('#FFD23F')} stroke={p(INK)} strokeWidth={2} />
          <Shaded
            p={p}
            d="M58 22 L88 22 C90 22 92 24 92 26 L92 70 L58 70 Z"
            fill="#5B9BE8"
            shade="#3F7FCC"
            shadeD="M58 60 L92 60 L92 70 L58 70 Z"
          />
          <Shape p={p} d="M54 16 L96 16 L96 23 L54 23 Z" fill="#4A4458" />
          <Rect x={65} y={28} width={20} height={15} rx={2} fill={p(GLASS)} stroke={p(INK)} strokeWidth={2} />
          <Line p={p} d="M68 38 L73 31" color={SHINE} width={2} />
          <Shape p={p} d="M4 62 L14 56 L14 72 L6 72 Z" fill="#4A4458" />
          <Circle cx={12} cy={47} r={3.5} fill={p('#FFE27A')} stroke={p(INK)} strokeWidth={1.6} />
          <Rect x={10} y={68} width={84} height={6} rx={2} fill={p('#4A4458')} stroke={p(INK)} strokeWidth={2} />
        </G>
      ),
    },
    wheelPart(26, 76, 7, LOCO),
    wheelPart(44, 76, 7, LOCO),
    wheelPart(76, 73, 10, LOCO),
    { draw: (p) => <Line p={p} d="M26 76 L44 76" color="#9C97AE" width={2.5} /> },
  ],
};

const TRACTOR = '#5DAE5B';
const TRACTOR_DARK = '#468F45';

/** A green tractor: its big wheels turn and it rumbles. */
export const TRACTOR_PICTURE: VectorPicture = {
  parts: [
    { draw: (p) => ground(p, 50, 92, 44) },
    {
      motion: { kind: 'hop', height: 1, ms: 300 },
      draw: (p) => (
        <G>
          <Rect x={66} y={30} width={5} height={18} fill={p('#4A4458')} stroke={p(INK)} strokeWidth={1.8} />
          <Shaded
            p={p}
            d="M24 18 L54 18 C56 18 58 20 58 22 L58 46 L88 46 C91 46 93 48 93 51 L93 70 L18 70 L18 46 L22 46 L22 20 C22 19 23 18 24 18 Z"
            fill={TRACTOR}
            shade={TRACTOR_DARK}
            shadeD="M18 60 L93 60 L93 70 L18 70 Z"
          />
          <Shape p={p} d="M27 23 L53 23 L53 44 L27 44 Z" fill={GLASS} width={2} />
          <Line p={p} d="M31 38 L38 28" color={SHINE} width={2.2} />
          <Rect x={82} y={52} width={11} height={4} rx={1} fill={p('#FFE27A')} stroke={p(INK)} strokeWidth={1.4} />
          <Line p={p} d="M62 52 L80 52 M62 57 L80 57" color={TRACTOR_DARK} width={2} />
          <Shine p={p} d="M20 50 L56 50" width={2} />
        </G>
      ),
    },
    {
      motion: spin(32, 70, 1300),
      draw: (p) => (
        <G>
          <Circle cx={32} cy={70} r={20} fill={p(INK)} />
          {Array.from({ length: 12 }, (_, index) => {
            const angle = (index * Math.PI) / 6;
            const x = 32 + Math.cos(angle) * 19;
            const y = 70 + Math.sin(angle) * 19;
            return <Circle key={index} cx={x} cy={y} r={2.2} fill={p('#4A4458')} />;
          })}
          <Circle cx={32} cy={70} r={11} fill={p('#FFC23F')} stroke={p(INK)} strokeWidth={2} />
          <Circle cx={32} cy={70} r={3.5} fill={p('#4A4458')} />
          <Line p={p} d="M32 60 L32 80 M22 70 L42 70" width={1.6} />
        </G>
      ),
    },
    wheelPart(80, 78, 11, '#FFC23F', 800),
  ],
};
