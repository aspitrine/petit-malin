import type { ReactNode } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';

import { useReducedMotion } from './motion';
import { colors, radius, shadows, spacing } from './theme';

/** A separate native surface: opening it never changes the measured game page. */
export function ModalCard({
  label,
  children,
  onClose,
  visible = true,
  footer,
}: {
  readonly label: string;
  readonly children: ReactNode;
  readonly onClose: () => void;
  readonly visible?: boolean;
  readonly footer?: ReactNode;
}) {
  const reduced = useReducedMotion();
  return (
    <Modal transparent visible={visible} animationType={reduced ? 'none' : 'fade'} onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View role="dialog" aria-label={label} aria-modal accessibilityViewIsModal style={styles.card}>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
          {footer !== undefined ? <View style={styles.footer}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: 'rgba(30, 26, 48, 0.48)',
  },
  card: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '90%',
    flexShrink: 1,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
    boxShadow: shadows.card,
    overflow: 'hidden',
  },
  content: { padding: spacing.md, gap: spacing.md },
  footer: { padding: spacing.md, paddingTop: spacing.sm },
});
