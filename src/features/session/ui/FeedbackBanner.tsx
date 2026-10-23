import { ArrowCounterClockwise, CheckCircle, Lightbulb, type IconProps } from 'phosphor-react-native';
import type { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, fontSize, radius, spacing } from '@/shared/ui/theme';

import type { SessionStatus } from '../application/GameSessionService';
import { FEEDBACK_MESSAGES } from './messages';

const STYLES: Partial<Record<SessionStatus, { icon: ComponentType<IconProps>; color: string; background: string }>> = {
  correct: { icon: CheckCircle, color: colors.success, background: colors.successSoft },
  retry: { icon: ArrowCounterClockwise, color: colors.warning, background: colors.warningSoft },
  revealed: { icon: Lightbulb, color: colors.danger, background: colors.dangerSoft },
};

export function FeedbackBanner({ status }: { status: SessionStatus }) {
  const message = FEEDBACK_MESSAGES[status];
  const look = STYLES[status];
  if (message === undefined || look === undefined) return null;
  const Icon = look.icon;
  return (
    <View aria-live="polite" style={[styles.banner, { backgroundColor: look.background }]}>
      <Icon size={30} weight="fill" color={look.color} />
      <Text style={[styles.text, { color: look.color }]}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  text: { fontFamily: fonts.display, fontSize: fontSize.lead },
});
