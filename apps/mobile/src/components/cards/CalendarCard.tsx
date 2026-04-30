import { format } from 'date-fns';
import { StyleSheet, Text, View } from 'react-native';

import { TikTokPost } from '@/domain/types';
import { colors, radius, spacing, typography } from '@/design/tokens';

import { DashboardCard } from './DashboardCard';

type CalendarCardProps = {
  post: TikTokPost;
};

export function CalendarCard({ post }: CalendarCardProps) {
  const date = post.scheduledAt ?? post.postedAt ?? post.createdAt;

  return (
    <DashboardCard accent={post.status === 'posted' ? colors.mint : colors.blue}>
      <View style={styles.row}>
        <View style={styles.dateBox}>
          <Text style={styles.month}>{format(new Date(date), 'MMM')}</Text>
          <Text style={styles.day}>{format(new Date(date), 'd')}</Text>
        </View>
        <View style={styles.body}>
          <Text style={styles.title}>{post.title}</Text>
          <Text style={styles.meta}>{post.status}</Text>
        </View>
      </View>
    </DashboardCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dateBox: {
    width: 62,
    height: 70,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  month: {
    ...typography.caption,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  day: {
    ...typography.title,
    color: colors.ink,
  },
  body: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...typography.cardTitle,
    color: colors.ink,
  },
  meta: {
    ...typography.caption,
    color: colors.muted,
    textTransform: 'uppercase',
  },
});
