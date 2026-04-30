import { StyleSheet, Text, View } from 'react-native';

import { Reminder } from '@/domain/types';
import { colors, spacing, typography } from '@/design/tokens';

import { DashboardCard } from './DashboardCard';

type ReminderCardProps = {
  reminders: Reminder[];
};

export function ReminderCard({ reminders }: ReminderCardProps) {
  return (
    <DashboardCard title="Tracker reminder" eyebrow="Needs update" accent={colors.amber}>
      <Text style={styles.message}>
        {reminders.length > 0 ? `Update metrics for ${reminders.length} posts today` : 'All posts are up to date today'}
      </Text>
      <View style={styles.queue}>
        {reminders.slice(0, 3).map((reminder) => (
          <Text key={reminder.id} style={styles.item}>
            {reminder.title}
          </Text>
        ))}
      </View>
    </DashboardCard>
  );
}

const styles = StyleSheet.create({
  message: {
    ...typography.title,
    color: colors.ink,
  },
  queue: {
    gap: spacing.xs,
  },
  item: {
    ...typography.body,
    color: colors.muted,
  },
});
