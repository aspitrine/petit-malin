import { Divide, Equals, Minus, Plus, Question, X, type IconProps } from 'phosphor-react-native';
import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/shared/ui/theme';

import type { Operator } from './visual';

const ICONS: Record<Operator, ComponentType<IconProps>> = {
  plus: Plus,
  minus: Minus,
  times: X,
  divide: Divide,
  equals: Equals,
  unknown: Question,
};

export function SymbolView({ symbol, size }: { symbol: Operator; size: number }) {
  const Icon = ICONS[symbol];
  const unknown = symbol === 'unknown';
  return (
    <View
      testID={`symbol-${symbol}`}
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: size / 2 },
        unknown ? styles.unknown : styles.operator,
      ]}
    >
      <Icon size={size * 0.6} weight="bold" color={unknown ? colors.primary : colors.inkSoft} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: 'center', justifyContent: 'center' },
  operator: { backgroundColor: 'transparent' },
  unknown: { backgroundColor: '#EEEEFD', borderWidth: 3, borderStyle: 'dashed', borderColor: colors.primary },
});
