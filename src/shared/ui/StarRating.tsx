import { Star } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

import { colors } from './theme';

export function StarRating({ stars, max = 3, size = 28 }: { stars: number; max?: number; size?: number }) {
  const earned = Math.max(0, Math.min(stars, max));
  return (
    <View role="img" aria-label={`${earned} étoile${earned > 1 ? 's' : ''} sur ${max}`} style={styles.row}>
      {Array.from({ length: max }, (_, index) => (
        <Star
          key={index}
          testID={index < earned ? 'star-earned' : 'star-empty'}
          size={size}
          weight="fill"
          color={index < earned ? colors.star : colors.starEmpty}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 2 },
});
