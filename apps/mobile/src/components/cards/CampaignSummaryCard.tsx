import { StyleSheet, Text, View } from 'react-native';

import { CampaignSummary } from '@/domain/types';
import { colors, spacing, typography } from '@/design/tokens';
import { formatCompactNumber } from '@/utils/format';

import { DashboardCard } from './DashboardCard';
import { ProgressRing } from './ProgressRing';

type CampaignSummaryCardProps = {
  campaign: CampaignSummary;
};

export function CampaignSummaryCard({ campaign }: CampaignSummaryCardProps) {
  return (
    <DashboardCard title={campaign.name} eyebrow="Campaign" accent={campaign.color}>
      <View style={styles.row}>
        <ProgressRing value={campaign.completionRate} size={82} strokeWidth={9} color={campaign.color} />
        <View style={styles.stats}>
          <Text style={styles.value}>{formatCompactNumber(campaign.totalViews)}</Text>
          <Text style={styles.label}>total views</Text>
          <Text style={styles.meta}>
            {campaign.publishedCount}/{campaign.postCount} published
          </Text>
        </View>
      </View>
    </DashboardCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  stats: {
    gap: spacing.xs,
  },
  value: {
    ...typography.title,
    color: colors.ink,
  },
  label: {
    ...typography.caption,
    color: colors.muted,
  },
  meta: {
    ...typography.body,
    color: colors.ink,
  },
});
