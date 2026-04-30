import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '@/design/tokens';

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  title: {
    ...typography.cardTitle,
    color: colors.ink,
  },
  body: {
    ...typography.body,
    color: colors.muted,
  },
});
