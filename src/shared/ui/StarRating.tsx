import { Star } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

import { PopIn } from './celebration';
import { colors } from './theme';

const STAR_DELAY_MS = 350;

/** `animated`: the earned stars pop in one after the other, like a reward being handed out. */
export function StarRating({
  stars,
  max = 3,
  size = 28,
  animated = false,
}: {
  stars: number;
  max?: number;
  size?: number;
  animated?: boolean;
}) {
  const earned = Math.max(0, Math.min(stars, max));
  return (
    <View role="img" aria-label={`${earned} étoile${earned > 1 ? 's' : ''} sur ${max}`} style={styles.row}>
      {Array.from({ length: max }, (_, index) => {
        const star = (
          <Star
            key={index}
            testID={index < earned ? 'star-earned' : 'star-empty'}
            size={size}
            weight="fill"
            color={index < earned ? colors.star : colors.starEmpty}
          />
        );
        return animated && index < earned ? (
          <PopIn key={index} delay={(index + 1) * STAR_DELAY_MS}>
            {star}
          </PopIn>
        ) : (
          star
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 2 },
});
