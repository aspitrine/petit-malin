import { ArrowLeft, BookOpen, Play, X } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { GameHelp } from '@/features/catalog/domain/gameHelp';
import type { Exercise } from '@/features/exercises/domain/types';
import { DemonstrationView } from '@/features/exercises/ui/code/DemonstrationView';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { colors, fonts, fontSize, radius, spacing } from '@/shared/ui/theme';

export function GameHelpContent({
  help,
  onClose,
  example,
}: {
  readonly help: GameHelp;
  readonly onClose: () => void;
  readonly example?: Exercise | undefined;
}) {
  const [exampleOpen, setExampleOpen] = useState(false);
  if (exampleOpen && example)
    return (
      <>
        <View style={styles.header}>
          <IconButton icon={ArrowLeft} label="Retour aux règles" size={48} onPress={() => setExampleOpen(false)} />
          <Text role="heading" style={styles.title}>
            Exemple corrigé
          </Text>
          <IconButton icon={X} label="Fermer l’aide" size={48} onPress={onClose} />
        </View>
        <DemonstrationView exercise={example} autoStart />
      </>
    );
  return (
    <>
      <View style={styles.header}>
        <BookOpen size={28} color={colors.primary} weight="duotone" />
        <Text role="heading" style={styles.title}>
          {help.title}
        </Text>
        <IconButton icon={X} label="Fermer l’aide" size={48} onPress={onClose} />
      </View>
      <Text style={styles.body}>{help.rule}</Text>
      {example ? <Button label="Voir un exercice corrigé" icon={Play} onPress={() => setExampleOpen(true)} /> : null}
      {help.example.length > 0 && example === undefined ? (
        <View style={styles.example}>
          <Text style={styles.label}>Un exemple</Text>
          <Text style={styles.body}>{help.example}</Text>
        </View>
      ) : null}
      {help.tip.length > 0 ? (
        <View style={styles.tip}>
          <Text style={styles.label}>À toi de jouer</Text>
          <Text style={styles.body}>{help.tip}</Text>
        </View>
      ) : null}
      {help.course ? (
        <View style={styles.course}>
          <Text role="heading" style={styles.courseTitle}>
            Le cours
          </Text>
          {help.course.map((part) => (
            <View key={part.heading} style={styles.section}>
              <Text role="heading" style={styles.label}>
                {part.heading}
              </Text>
              {part.rules.map((rule) => (
                <View key={rule} style={styles.point}>
                  <View style={styles.bullet} />
                  <Text style={[styles.body, styles.pointText]}>{rule}</Text>
                </View>
              ))}
              {part.examples.length > 0 ? (
                <View style={styles.example}>
                  {part.examples.map((sentence) => (
                    <Text key={sentence} style={styles.body}>
                      {sentence}
                    </Text>
                  ))}
                </View>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { flex: 1, fontFamily: fonts.displayMedium, fontSize: fontSize.title, color: colors.ink },
  body: { fontFamily: fonts.readingRegular, fontSize: fontSize.body, lineHeight: 26, color: colors.ink },
  label: { fontFamily: fonts.displayMedium, fontSize: fontSize.lead, color: colors.primaryDark },
  example: { backgroundColor: '#ECECFC', padding: spacing.md, borderRadius: radius.md, gap: spacing.sm },
  tip: { gap: spacing.sm },
  course: { gap: spacing.lg, paddingTop: spacing.sm, borderTopWidth: 2, borderTopColor: colors.line },
  courseTitle: { fontFamily: fonts.displayMedium, fontSize: fontSize.title, color: colors.ink },
  section: { gap: spacing.sm },
  point: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  bullet: { width: 8, height: 8, marginTop: 9, borderRadius: 4, backgroundColor: colors.primary },
  pointText: { flex: 1 },
});
