import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CampaignSummaryCard, DashboardCard, MetricDeltaCard, PostCard, ProgressCard, ReminderCard, StreakFollowCard } from '@/components/cards';
import { Button, Screen } from '@/components/ui';
import { colors, radius, spacing, typography } from '@/design/tokens';
import { useAuthActions, useCampaigns, useDashboardSummary, useDueReminders, usePosts, useTikTokActions, useTikTokConnection } from '@/hooks/useTrackerData';
import { useSessionStore } from '@/state/sessionStore';
import { formatCompactNumber, formatPercent } from '@/utils/format';

export default function DashboardScreen() {
  const [accountOpen, setAccountOpen] = useState(false);
  const profile = useSessionStore((state) => state.profile);
  const dashboard = useDashboardSummary();
  const reminders = useDueReminders();
  const campaigns = useCampaigns();
  const posts = usePosts();
  const tiktok = useTikTokConnection();
  const tiktokActions = useTikTokActions();
  const { signOut } = useAuthActions();
  const summary = dashboard.data;
  const connection = tiktok.data;
  const avatarLabel = getInitials(connection?.displayName ?? profile?.displayName ?? profile?.email ?? 'Creator');
  const isTikTokPending = tiktokActions.connect.isPending || tiktokActions.sync.isPending;

  const connectOrSyncTikTok = async () => {
    try {
      const result = connection ? await tiktokActions.sync.mutateAsync() : await tiktokActions.connect.mutateAsync();
      Alert.alert(
        connection ? 'TikTok synced' : 'TikTok connected',
        `Imported ${result.importedPosts ?? 0} posts and ${result.importedMetrics ?? 0} metric snapshots.`,
      );
    } catch (error) {
      Alert.alert('TikTok action failed', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  const logout = async () => {
    try {
      await signOut.mutateAsync();
      router.replace('/(auth)/sign-in');
    } catch (error) {
      Alert.alert('Sign out failed', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  return (
    <Screen eyebrow="Today" title="Content command center" subtitle="A polished view of planning, posting, and performance.">
      <View style={styles.accountHeader}>
        <View>
          <Text style={styles.accountEyebrow}>Account</Text>
          <Text style={styles.accountTitle}>{connection?.displayName ?? profile?.displayName ?? 'Creator'}</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Open account menu" onPress={() => setAccountOpen((value) => !value)} style={styles.avatar}>
          {connection?.avatarUrl ? <Image source={{ uri: connection.avatarUrl }} style={styles.avatarImage} /> : <Text style={styles.avatarText}>{avatarLabel}</Text>}
        </Pressable>
      </View>
      {accountOpen ? (
        <DashboardCard title="Account" eyebrow={connection ? 'TikTok connected' : 'TikTok not connected'} accent={connection ? colors.mint : colors.amber}>
          <View style={styles.accountDetails}>
            <Text style={styles.muted}>{profile?.email}</Text>
            <Text style={styles.muted}>{connection?.username ? `@${connection.username}` : profile?.tiktokHandle ?? 'Connect TikTok to sync profile and videos.'}</Text>
            {connection?.lastSyncedAt ? <Text style={styles.muted}>Last synced {new Date(connection.lastSyncedAt).toLocaleString()}</Text> : null}
          </View>
          <View style={styles.accountActions}>
            <Button label={connection ? 'Sync TikTok' : 'Connect TikTok'} onPress={connectOrSyncTikTok} disabled={isTikTokPending} />
            <Button label="Sign out" variant="secondary" onPress={logout} disabled={signOut.isPending} />
          </View>
        </DashboardCard>
      ) : null}
      {summary ? (
        <>
          <StreakFollowCard streak={summary.currentStreak} posts={posts.data ?? []} onTrackPress={() => router.push('/(tabs)/calendar')} />
          <ProgressCard planned={summary.plannedThisWeek} posted={summary.postedThisWeek} remaining={summary.remainingThisWeek} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.metricRail}>
            <MetricDeltaCard
              title="Views tracked"
              value={formatCompactNumber(summary.totalViews)}
              helper="Across latest manual updates"
              style={styles.metricCard}
            />
            <MetricDeltaCard
              title="Engagement"
              value={formatPercent(summary.engagementRate)}
              helper="Average latest rate"
              style={styles.metricCard}
            />
          </ScrollView>
          <DashboardCard title="Posting streak" eyebrow="Consistency" accent={colors.mint}>
            <Text style={styles.big}>{summary.currentStreak} days</Text>
            <Text style={styles.muted}>Keep the daily rhythm alive with scheduled posts and metric check-ins.</Text>
          </DashboardCard>
          <ReminderCard reminders={reminders.data ?? []} />
          {summary.topPost ? (
            <PostCard
              post={summary.topPost}
              metric={summary.topPostMetrics ? `${formatCompactNumber(summary.topPostMetrics.views)} views, ${formatPercent(summary.topPostMetrics.engagementRate)} ER` : undefined}
            />
          ) : null}
          {campaigns.data?.[0] ? <CampaignSummaryCard campaign={campaigns.data[0]} /> : null}
        </>
      ) : (
        <DashboardCard title="Loading dashboard">
          <Text style={styles.muted}>Preparing your creator snapshot.</Text>
        </DashboardCard>
      )}
      <Link href="/(tabs)/library" style={styles.link}>
        Add or update a post
      </Link>
    </Screen>
  );
}

function getInitials(value: string) {
  return value
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

const styles = StyleSheet.create({
  accountHeader: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.lg,
  },
  accountEyebrow: {
    ...typography.caption,
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  accountTitle: {
    ...typography.cardTitle,
    color: colors.ink,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    height: 52,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 52,
  },
  avatarImage: {
    height: '100%',
    width: '100%',
  },
  avatarText: {
    ...typography.body,
    color: colors.primaryDark,
    fontWeight: '900',
  },
  accountDetails: {
    gap: spacing.xs,
  },
  accountActions: {
    gap: spacing.md,
  },
  metricRail: {
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
  metricCard: {
    width: 236,
  },
  big: {
    ...typography.display,
    color: colors.ink,
  },
  muted: {
    ...typography.body,
    color: colors.muted,
  },
  link: {
    ...typography.body,
    color: colors.primaryDark,
    textAlign: 'center',
    fontWeight: '800',
  },
});
