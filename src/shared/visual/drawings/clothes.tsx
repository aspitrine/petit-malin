import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { INK } from './palette';

/** Clothes of the weather game, drawn flat on a 40×40 canvas. */

export function SunglassesDrawing({ size }: { readonly size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" testID="sunglasses">
      <Path d="M4 16 L36 16" stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      <Path d="M5 16 Q5 27 12 27 Q18 27 18 16 Z" fill="#2E2A45" stroke={INK} strokeWidth={2} />
      <Path d="M22 16 Q22 27 28 27 Q35 27 35 16 Z" fill="#2E2A45" stroke={INK} strokeWidth={2} />
      <Path d="M8 19 L11 18 M25 19 L28 18" stroke="#8C88A8" strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function CapDrawing({ size }: { readonly size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" testID="cap">
      <Path d="M7 25 Q7 10 20 10 Q31 10 31 25 Z" fill="#E2554B" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <Path
        d="M26 25 L38 27 Q38 30 34 30 L24 29 Z"
        fill="#B83A33"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Rect x={5} y={24} width={23} height={4} rx={2} fill="#B83A33" stroke={INK} strokeWidth={2} />
      <Circle cx={19} cy={9.5} r={2} fill="#B83A33" stroke={INK} strokeWidth={1.5} />
    </Svg>
  );
}

export function BonnetDrawing({ size }: { readonly size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" testID="bonnet">
      <Path d="M8 28 Q8 11 20 11 Q32 11 32 28 Z" fill="#5B5BD6" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <Rect x={6} y={26} width={28} height={8} rx={3} fill="#9DA0F2" stroke={INK} strokeWidth={2.5} />
      <Circle cx={20} cy={8} r={4.5} fill="#FFFFFF" stroke={INK} strokeWidth={2.5} />
      <Path d="M13 30 L13 31 M20 30 L20 31 M27 30 L27 31" stroke={INK} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

export function BootsDrawing({ size }: { readonly size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" testID="boots">
      <Path
        d="M5 6 L15 6 L15 27 L19 29 Q20 34 16 34 L5 34 Z"
        fill="#F2C230"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Path
        d="M21 6 L31 6 L31 27 L35 29 Q36 34 32 34 L21 34 Z"
        fill="#F2C230"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Path d="M5 11 L15 11 M21 11 L31 11" stroke={INK} strokeWidth={2} />
    </Svg>
  );
}

export function ScarfDrawing({ size }: { readonly size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" testID="scarf">
      <Path
        d="M6 10 Q20 18 34 10 L34 17 Q20 25 6 17 Z"
        fill="#E2554B"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Path d="M24 19 L30 36 L23 37 L19 21 Z" fill="#E2554B" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <Path d="M10 13 L10 17 M16 15 L16 19 M22 15 L22 19 M28 13 L28 17" stroke="#FFFFFF" strokeWidth={2} />
    </Svg>
  );
}

export function SwimsuitDrawing({ size }: { readonly size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" testID="swimsuit">
      <Path
        d="M11 5 L14 5 Q15 14 20 14 Q25 14 26 5 L29 5 L29 30 Q24 34 20 34 Q16 34 11 30 Z"
        fill="#2FB5C9"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <Path d="M11 22 Q20 26 29 22" stroke="#FFFFFF" strokeWidth={2.5} fill="none" />
    </Svg>
  );
}
