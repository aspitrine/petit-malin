import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { fitScreen, fitWidth, ScreenScaleContext } from './screenLayout';
import { colors, spacing } from './theme';

interface ScreenProps {
  readonly children: ReactNode;
  readonly background?: string;
  /**
   * Lists (categories, games) scroll vertically and are only scaled to fit the width.
   * Other screens are scaled to fit entirely, so the app itself never scrolls.
   */
  readonly scrollable?: boolean;
}

export function Screen({ children, background = colors.background, scrollable = false }: ScreenProps) {
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [contentHeight, setContentHeight] = useState(0);
  const { width, scale } = scrollable ? fitWidth(viewport) : fitScreen(viewport, contentHeight);

  const content = (
    <View
      testID="screen-content"
      onLayout={({ nativeEvent }) => setContentHeight(nativeEvent.layout.height)}
      style={[styles.content, !scrollable && styles.fitted, { width, transform: [{ scale }] }]}
    >
      <ScreenScaleContext value={scale}>{children}</ScreenScaleContext>
    </View>
  );

  return (
    <View
      testID="screen"
      style={[styles.screen, { backgroundColor: background }]}
      onLayout={({ nativeEvent }) => setViewport(nativeEvent.layout)}
    >
      {scrollable ? (
        <ScrollView
          testID="screen-scroll"
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', overflow: 'hidden' },
  scroll: { alignSelf: 'stretch' },
  scrollContent: { alignItems: 'center' },
  content: {
    transformOrigin: 'top center',
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  fitted: { position: 'absolute', top: 0 },
});
