import { Image, StyleSheet, View } from 'react-native';

import { colors } from '@/shared/ui/theme';

import { FALLBACK_ICONS, GENERIC_ICON } from './illustrations/fallbackIcons';
import { ILLUSTRATIONS } from './illustrations/manifest';
import type { PictureId } from './visual';

interface PictureViewProps {
  readonly picture: PictureId;
  readonly size: number;
  /** Lets tests and stories swap the illustration set. */
  readonly illustrations?: typeof ILLUSTRATIONS;
}

export function PictureView({ picture, size, illustrations = ILLUSTRATIONS }: PictureViewProps) {
  const source = illustrations[picture];
  if (source !== undefined) {
    return (
      <Image testID={`picture-${picture}`} source={source} style={{ width: size, height: size }} resizeMode="contain" />
    );
  }
  const Icon = FALLBACK_ICONS[picture] ?? GENERIC_ICON;
  return (
    <View
      testID={`picture-${picture}`}
      style={[styles.fallback, { width: size, height: size, borderRadius: size / 2 }]}
    >
      <Icon size={size * 0.62} weight="duotone" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEEEFD' },
});
