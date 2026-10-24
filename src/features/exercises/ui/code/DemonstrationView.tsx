import { Play } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { colors, fonts, fontSize, spacing } from '@/shared/ui/theme';

import type { Exercise } from '../../domain/types';
import { ExerciseView } from '../ExerciseView';

/** A real exercise and its animated correction. Its answers never reach the session. */
export function DemonstrationView({
  exercise,
  autoStart = false,
}: {
  readonly exercise: Exercise;
  readonly autoStart?: boolean;
}) {
  const [run, setRun] = useState(autoStart ? 1 : 0);
  const [width, setWidth] = useState(295);
  const [height, setHeight] = useState(400);
  const scale = Math.min(1, width / 368);
  return (
    <View style={styles.root}>
      {autoStart ? (
        <View style={styles.instruction}>
          <Text style={[styles.caption, { flex: 1 }]}>{exercise.instruction}</Text>
          <IconButton
            label="Rejouer la correction"
            icon={Play}
            size={48}
            onPress={() => setRun((value) => value + 1)}
          />
        </View>
      ) : (
        <>
          <Text style={styles.caption}>{exercise.instruction}</Text>
          <Button
            label={run === 0 ? 'Voir la correction animée' : 'Rejouer la correction'}
            icon={Play}
            onPress={() => setRun((value) => value + 1)}
          />
        </>
      )}
      <View
        testID="exercise-example"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ height: height * scale }}
      >
        <View
          pointerEvents="none"
          onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
          style={[styles.example, { transform: [{ scale }] }]}
        >
          <ExerciseView
            key={run}
            exercise={exercise}
            status={run === 0 ? 'finished' : 'revealed'}
            animateCorrection={run > 0}
            onAnswer={() => undefined}
          />
        </View>
      </View>
      {!autoStart ? (
        <Text accessibilityLiveRegion="polite" style={styles.note}>
          {run === 0
            ? 'Observe cet autre exercice, puis lance sa correction.'
            : 'La correction se déroule dans l’ordre. Tu peux la rejouer.'}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  instruction: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  root: { gap: spacing.md, paddingVertical: spacing.sm },
  caption: { fontFamily: fonts.readingRegular, fontSize: fontSize.body, lineHeight: 26, color: colors.ink },
  example: { position: 'absolute', top: 0, left: 0, width: 368, transformOrigin: 'top left' },
  note: { fontFamily: fonts.readingRegular, fontSize: fontSize.caption, color: colors.inkSoft },
});
