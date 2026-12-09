import { PencilSimple, Plus, UserCircle } from 'phosphor-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { GRADES, type Grade } from '@/features/catalog/domain/grades';
import { Button } from '@/shared/ui/Button';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { colors, fonts, fontSize, radius, spacing } from '@/shared/ui/theme';

import type { ChildProfile } from '../domain/profiles';
import { useProfiles } from './useProfiles';

export function ProfilesScreen({ onDone, onBack }: { readonly onDone: () => void; readonly onBack: () => void }) {
  const { profiles, state } = useProfiles();
  const [editing, setEditing] = useState<ChildProfile | 'new' | null>(null);
  const [name, setName] = useState('');
  const [grade, setGrade] = useState<Grade | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const edit = (child: ChildProfile | 'new') => {
    setEditing(child);
    setName(child === 'new' ? '' : child.name);
    setGrade(child === 'new' ? null : child.grade);
    setError('');
  };
  const run = async (operation: () => Promise<void>, done: () => void) => {
    setSaving(true);
    setError('');
    try {
      await operation();
      done();
    } catch (failure: unknown) {
      setError(failure instanceof Error ? failure.message : 'Impossible d’enregistrer le profil.');
    } finally {
      setSaving(false);
    }
  };
  const save = () => {
    if (editing === null) return;
    void run(
      () => (editing === 'new' ? profiles.create(name, grade) : profiles.update(editing.id, name, grade)),
      onDone,
    );
  };
  return (
    <Screen scrollable>
      <ScreenHeader title="Les enfants" onBack={onBack} />
      <Text style={styles.hint}>Chacun son prénom, sa classe et ses progrès.</Text>
      {state.children.map((child) => (
        <View key={child.id} style={styles.card}>
          <UserCircle size={42} weight="duotone" color={colors.primary} />
          <View style={styles.details}>
            <Text style={styles.name}>
              {child.name}
              {child.id === state.activeId ? ' · actif' : ''}
            </Text>
            <Text style={styles.hint}>{child.grade ?? 'Toutes les classes'}</Text>
            <Button
              label={`Jouer avec ${child.name}`}
              disabled={saving}
              onPress={() => {
                void run(() => profiles.select(child.id), onDone);
              }}
            />
            <Button
              label={`Modifier ${child.name}`}
              icon={PencilSimple}
              variant="neutral"
              disabled={saving}
              onPress={() => edit(child)}
            />
          </View>
        </View>
      ))}
      <Button label="Ajouter un enfant" icon={Plus} disabled={saving} onPress={() => edit('new')} />
      {editing !== null ? (
        <View style={styles.form}>
          <Text style={styles.name}>{editing === 'new' ? 'Nouvel enfant' : 'Modifier le profil'}</Text>
          <Text style={styles.hint}>Prénom</Text>
          <TextInput
            accessibilityLabel="Prénom de l’enfant"
            value={name}
            onChangeText={setName}
            maxLength={32}
            autoCapitalize="words"
            style={styles.input}
            editable={!saving}
          />
          <Text style={styles.hint}>Classe présélectionnée à l’accueil</Text>
          <View role="radiogroup" aria-label="Classe du profil" style={styles.grades}>
            {[null, ...GRADES].map((value) => (
              <Pressable
                key={value ?? 'all'}
                role="radio"
                aria-label={value ?? 'Toutes les classes'}
                aria-checked={value === grade}
                disabled={saving}
                onPress={() => setGrade(value)}
                style={[styles.grade, value === grade && styles.selected]}
              >
                <Text style={[styles.gradeText, value === grade && styles.selectedText]}>{value ?? 'Tous'}</Text>
              </Pressable>
            ))}
          </View>
          <Button label="Enregistrer le profil" disabled={saving} onPress={save} />
          <Button
            label="Annuler"
            variant="neutral"
            disabled={saving}
            onPress={() => {
              setEditing(null);
              setError('');
            }}
          />
        </View>
      ) : null}
      {error !== '' ? (
        <Text role="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
  },
  details: { flex: 1, gap: spacing.sm },
  name: { fontFamily: fonts.display, fontSize: fontSize.lead, color: colors.ink },
  hint: { fontFamily: fonts.body, fontSize: fontSize.body, color: colors.inkSoft },
  form: { padding: spacing.md, gap: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface },
  input: {
    minHeight: 52,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: radius.sm,
    padding: spacing.sm,
    color: colors.ink,
    fontFamily: fonts.body,
    fontSize: fontSize.body,
  },
  grades: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  grade: {
    minHeight: 48,
    minWidth: 48,
    padding: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderRadius: radius.pill,
  },
  selected: { backgroundColor: colors.primary },
  gradeText: { fontFamily: fonts.display, fontSize: fontSize.body, color: colors.ink },
  selectedText: { color: colors.surface },
  error: { fontFamily: fonts.body, fontSize: fontSize.body, color: colors.ink },
});
