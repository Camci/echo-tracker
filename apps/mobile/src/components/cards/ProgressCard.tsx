import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/design/tokens';

import { DashboardCard } from './DashboardCard';
import { ProgressRing } from './ProgressRing';

type ProgressCardProps = {
  planned: number;
  posted: number;
  remaining: number;
};

export function ProgressCard({ planned, posted, remaining }: ProgressCardProps) {
  const completion = planned === 0 ? 0 : posted / planned;

  return (
    <DashboardCard title="This week's progress" eyebrow="Posting rhythm" accent={colors.lavender}>
      <View style={styles.row}>
        <ProgressRing value={completion} color={colors.lavender} label="posted" />
        <View style={styles.metrics}>
          <Metric label="planned" value={planned} />
          <Metric label="posted" value={posted} />
          <Metric label="remaining" value={remaining} />
        </View>
      </View>
    </DashboardCard>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  metrics: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricValue: {
    ...typography.title,
    color: colors.ink,
  },
  metricLabel: {
    ...typography.caption,
    color: colors.muted,
  },
});
