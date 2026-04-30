import { StyleSheet, Text, View, ViewStyle } from 'react-native';

import { colors, spacing, typography } from '@/design/tokens';

import { DashboardCard } from './DashboardCard';

type MetricDeltaCardProps = {
  title: string;
  value: string;
  delta?: number;
  helper?: string;
  style?: ViewStyle;
};

export function MetricDeltaCard({ title, value, delta, helper, style }: MetricDeltaCardProps) {
  const positive = (delta ?? 0) >= 0;

  return (
    <DashboardCard title={title} accent={positive ? colors.mint : colors.danger} style={style}>
      <View style={styles.row}>
        <Text style={styles.value}>{value}</Text>
        {delta !== undefined ? (
          <View style={[styles.badge, { backgroundColor: positive ? '#E7F7F1' : '#FDECEC' }]}>
            <Text style={[styles.delta, { color: positive ? colors.success : colors.danger }]}>
              {positive ? '+' : ''}
              {delta}%
            </Text>
          </View>
        ) : null}
      </View>
      {helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </DashboardCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  value: {
    ...typography.display,
    color: colors.ink,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  delta: {
    ...typography.caption,
  },
  helper: {
    ...typography.body,
    color: colors.muted,
  },
});
