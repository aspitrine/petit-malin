import { ArrowLeft, ArrowRight, Star, Trash } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useDependencies } from '@/core/DependenciesContext';
import { catalogStars, currentGameLevel, gameStars, levelsOf, maxGameStars } from '@/features/catalog/domain/levels';
import { categoryPalette } from '@/features/catalog/ui/categoryPalette';
import { StarCount } from '@/features/catalog/ui/StarCount';
import { useProfiles } from '@/features/profiles/ui/useProfiles';
import { Button } from '@/shared/ui/Button';
import { IconButton } from '@/shared/ui/IconButton';
import { Screen } from '@/shared/ui/Screen';
import { ScreenHeader } from '@/shared/ui/ScreenHeader';
import { colors, fonts, fontSize, radius, shadows, spacing } from '@/shared/ui/theme';
import { VisualView } from '@/shared/visual/VisualView';

import { progressFor } from '../domain/progress';
import { useProgressSnapshot } from './useProgressSnapshot';

export function ParentsScreen({ onBack }: { onBack: () => void }) {
  const { catalog } = useDependencies();
  const { child } = useProfiles();
  const { snapshot, reset } = useProgressSnapshot();
  const [confirming, setConfirming] = useState(false);
  const [page, setPage] = useState(0);
  const { width, height, fontScale } = useWindowDimensions();
  const columns = width >= 740 ? 2 : 1;
  // Reserve room for navigation and reset controls; Screen also fits the expanded confirmation.
  const rows = Math.max(1, Math.floor((height - 320 * fontScale) / (112 * fontScale)));
  const pageSize = columns * rows;
  const games = catalog.allGames();
  const pageCount = Math.max(1, Math.ceil(games.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);

  const confirmReset = async () => {
    setConfirming(false);
    await reset();
  };

  return (
    <Screen scrollable>
      <ScreenHeader title="Espace parents" onBack={onBack} />
      <Text style={styles.detail}>Progression de {child.name}</Text>
      <View style={styles.total}>
        <Star size={28} weight="fill" color={colors.star} />
        <Text style={styles.totalText}>Total : {catalogStars(games, snapshot)} étoiles</Text>
      </View>
      <View style={styles.grid}>
        {games.slice(currentPage * pageSize, (currentPage + 1) * pageSize).map((game) => {
          const progress = progressFor(snapshot, game.id);
          return (
            <View key={game.id} testID={`parent-row-${game.id}`} style={[styles.row, columns === 2 && styles.halfRow]}>
              <View style={[styles.cover, { backgroundColor: categoryPalette[game.category].soft }]}>
                <VisualView visual={game.cover} size={40} />
              </View>
              <View style={styles.texts}>
                <Text style={styles.name}>{game.title}</Text>
                <Text style={styles.detail}>
                  Niveau {currentGameLevel(game, progress)} / {levelsOf(game).length} · {progress.plays} partie
                  {progress.plays > 1 ? 's' : ''}
                </Text>
              </View>
              <StarCount earned={gameStars(game, progress)} max={maxGameStars(game)} size={20} />
            </View>
          );
        })}
      </View>
      {pageCount > 1 ? (
        <View style={styles.pagination}>
          <IconButton
            icon={ArrowLeft}
            label="Page précédente"
            disabled={currentPage === 0}
            onPress={() => setPage(currentPage - 1)}
          />
          <Text style={styles.detail}>
            Page {currentPage + 1} / {pageCount}
          </Text>
          <IconButton
            icon={ArrowRight}
            label="Page suivante"
            disabled={currentPage === pageCount - 1}
            onPress={() => setPage(currentPage + 1)}
          />
        </View>
      ) : null}
      {confirming ? (
        <View style={styles.confirm}>
          <Text style={styles.detail}>Effacer toute la progression ?</Text>
          <Button
            label="Oui, effacer"
            icon={Trash}
            variant="danger"
            onPress={() => {
              void confirmReset();
            }}
          />
          <Button label="Annuler" variant="neutral" onPress={() => setConfirming(false)} />
        </View>
      ) : (
        <Button
          label="Réinitialiser la progression"
          icon={Trash}
          variant="neutral"
          onPress={() => setConfirming(true)}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  total: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  totalText: { fontFamily: fonts.display, fontSize: fontSize.lead, color: colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  halfRow: { width: '49%', flexGrow: 1 },
  pagination: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    boxShadow: shadows.soft,
  },
  cover: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  texts: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.displayMedium, fontSize: fontSize.body, color: colors.ink },
  detail: { fontFamily: fonts.body, fontSize: fontSize.caption, color: colors.inkSoft },
  confirm: { gap: spacing.sm },
});
