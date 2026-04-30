import { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '@/design/tokens';

type DashboardCardProps = PropsWithChildren<{
  title?: string;
  eyebrow?: string;
  accent?: string;
  onPress?: () => void;
  style?: ViewStyle;
}>;

export function DashboardCard({ title, eyebrow, accent = colors.primary, onPress, style, children }: DashboardCardProps) {
  const Container = onPress ? Pressable : View;

  return (
    <Container style={[styles.card, style]} onPress={onPress}>
      <View style={[styles.accent, { backgroundColor: accent }]} />
      {(eyebrow || title) ? (
        <View style={styles.header}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          {title ? <Text style={styles.title}>{title}</Text> : null}
        </View>
      ) : null}
      {children}
    </Container>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
    padding: spacing.lg,
    overflow: 'hidden',
    gap: spacing.md,
    ...shadows.card,
  },
  accent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 5,
  },
  header: {
    gap: spacing.xs,
  },
  eyebrow: {
    ...typography.caption,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  title: {
    ...typography.cardTitle,
    color: colors.ink,
  },
});
