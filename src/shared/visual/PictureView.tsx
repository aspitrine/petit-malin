import { Image, StyleSheet, View } from 'react-native';

import { colors } from '@/shared/ui/theme';

import { FALLBACK_ICONS, GENERIC_ICON } from './illustrations/fallbackIcons';
import { ILLUSTRATIONS } from './illustrations/manifest';
import { VECTOR_PICTURES } from './vector';
import { VectorPictureView } from './vector/VectorPictureView';
import type { PictureId } from './visual';

interface PictureViewProps {
  readonly picture: PictureId;
  readonly size: number;
  /** Paints the whole picture in ink: its shadow. */
  readonly silhouette?: boolean;
  /** Lets tests and stories swap the illustration set. */
  readonly illustrations?: typeof ILLUSTRATIONS;
  /** Pictures drawn in code, preferred to the rendered illustrations. */
  readonly vectors?: typeof VECTOR_PICTURES;
}

export function PictureView({
  picture,
  size,
  silhouette = false,
  illustrations = ILLUSTRATIONS,
  vectors = VECTOR_PICTURES,
}: PictureViewProps) {
  const testID = silhouette ? `silhouette-${picture}` : `picture-${picture}`;
  const vector = vectors[picture];
  if (vector !== undefined) {
    return <VectorPictureView picture={vector} size={size} silhouette={silhouette} testID={testID} />;
  }
  const source = illustrations[picture];
  if (source !== undefined) {
    return (
      <Image
        testID={testID}
        source={source}
        style={[{ width: size, height: size }, silhouette && { tintColor: colors.ink }]}
        resizeMode="contain"
      />
    );
  }
  const Icon = FALLBACK_ICONS[picture] ?? GENERIC_ICON;
  return (
    <View testID={testID} style={[styles.fallback, { width: size, height: size, borderRadius: size / 2 }]}>
      <Icon
        size={size * 0.62}
        weight={silhouette ? 'fill' : 'duotone'}
        color={silhouette ? colors.ink : colors.primary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEEEFD' },
});
