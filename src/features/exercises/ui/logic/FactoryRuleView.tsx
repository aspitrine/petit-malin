import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { colors } from '@/shared/ui/theme';
import { ParcelDrawing } from '@/shared/visual/drawings/objects';
import { ShapeView } from '@/shared/visual/ShapeView';

import { FACTORY_LABELS } from '../../domain/logic/factory';
import type { FactoryRule, Parcel } from '../../domain/types';

export const RULE_NAMES: Record<FactoryRule, string> = {
  red: 'Rouges',
  blue: 'Bleus',
  yellow: 'Jaunes',
  circle: 'Ronds',
  square: 'Carrés',
  triangle: 'Triangles',
  'red-circle': 'Ronds rouges',
  'blue-square': 'Carrés bleus',
};

/** A colour rule shows every shape in that colour; a shape rule shows the shape in white (any colour). */
function RuleIcon({ rule, size }: { readonly rule: FactoryRule; readonly size: number }) {
  switch (rule) {
    case 'red':
    case 'blue':
    case 'yellow':
      return (
        <View style={[styles.trio, { width: size, height: size }]}>
          <ShapeView shape="circle" tint={rule} size={size * 0.48} />
          <ShapeView shape="square" tint={rule} size={size * 0.48} />
          <ShapeView shape="triangle" tint={rule} size={size * 0.48} />
        </View>
      );
    case 'circle':
    case 'square':
    case 'triangle':
      return <WhiteShape shape={rule} size={size} />;
    case 'red-circle':
      return <ShapeView shape="circle" tint="red" size={size} />;
    case 'blue-square':
      return <ShapeView shape="square" tint="blue" size={size} />;
  }
}

function WhiteShape({ shape, size }: { readonly shape: 'circle' | 'square' | 'triangle'; readonly size: number }) {
  const outline: { fill: string; stroke: string; strokeWidth: number; strokeLinejoin: 'round' } = {
    fill: '#FFFFFF',
    stroke: colors.ink,
    strokeWidth: 6,
    strokeLinejoin: 'round',
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" testID={`rule-${shape}`}>
      {shape === 'circle' ? <Circle cx={50} cy={50} r={40} {...outline} /> : null}
      {shape === 'square' ? <Rect x={12} y={12} width={76} height={76} rx={8} {...outline} /> : null}
      {shape === 'triangle' ? <Path d="M50 10 L92 88 L8 88 Z" {...outline} /> : null}
    </Svg>
  );
}

/** The rule's picture, struck through in red when the parcels must NOT match it. */
export function RulePicture({
  rule,
  negated = false,
  size = 36,
}: {
  readonly rule: FactoryRule;
  readonly negated?: boolean;
  readonly size?: number;
}) {
  return (
    <View style={{ width: size, height: size }}>
      <RuleIcon rule={rule} size={size} />
      {negated ? (
        <Svg width={size} height={size} viewBox="0 0 40 40" style={styles.cross} testID="rule-negated">
          <Line x1={4} y1={36} x2={36} y2={4} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
          <Line x1={4} y1={36} x2={36} y2={4} stroke={colors.danger} strokeWidth={4.5} strokeLinecap="round" />
        </Svg>
      ) : null}
    </View>
  );
}

export const ruleName = (rule: FactoryRule, negated: boolean) =>
  negated ? `Pas ${RULE_NAMES[rule].toLowerCase()}` : RULE_NAMES[rule];

export function ParcelView({ parcel, size }: { readonly parcel: Parcel; readonly size: number }) {
  return (
    <View role="img" aria-label={`Colis ${FACTORY_LABELS[parcel.shape]} ${FACTORY_LABELS[parcel.color]}`}>
      <ParcelDrawing shape={parcel.shape} tint={parcel.color} size={size} />
    </View>
  );
}

const styles = StyleSheet.create({
  trio: { flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center' },
  cross: { position: 'absolute', left: 0, top: 0 },
});
