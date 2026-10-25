import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/shared/ui/Screen';
import { colors, fonts, fontSize, radius, spacing } from '@/shared/ui/theme';

import { VECTOR_PICTURES } from '.';
import { PictureView } from '../PictureView';
import type { PictureId } from '../visual';

const SIZE = 140;

/** Side by side: the rendered illustration and the picture drawn in code, with its shadow. */
export function PictureGallery() {
  const ids = Object.keys(VECTOR_PICTURES).filter((id): id is PictureId => id in VECTOR_PICTURES);
  return (
    <Screen scrollable>
      <Text style={styles.title}>Illustrations : rendu Blender / dessin SVG / ombre</Text>
      {ids.map((id) => (
        <View key={id} style={styles.row}>
          <Text style={styles.name}>{id}</Text>
          <View style={styles.cell}>
            <PictureView picture={id} size={SIZE} vectors={{}} />
          </View>
          <View style={styles.cell}>
            <PictureView picture={id} size={SIZE} />
          </View>
          <View style={styles.cell}>
            <PictureView picture={id} size={SIZE} silhouette />
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.reading, fontSize: fontSize.title, color: colors.ink, margin: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm },
  name: { width: 80, fontFamily: fonts.readingRegular, fontSize: fontSize.body, color: colors.inkSoft },
  cell: { padding: spacing.sm, borderRadius: radius.md, backgroundColor: colors.surface },
});
