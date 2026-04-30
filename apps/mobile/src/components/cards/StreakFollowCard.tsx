import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { TikTokPost } from '@/domain/types';
import { colors, radius, shadows, spacing, typography } from '@/design/tokens';
import { getRecentPostedPosts, getWeekActivity } from '@/utils/streaks';

type StreakFollowCardProps = {
  streak: number;
  posts: TikTokPost[];
  onTrackPress?: () => void;
};

export function StreakFollowCard({ streak, posts, onTrackPress }: StreakFollowCardProps) {
  const week = getWeekActivity(posts);
  const previews = getRecentPostedPosts(posts, 3);

  return (
    <View style={styles.card}>
      <View style={styles.left}>
        <Text style={styles.title}>{streak} day streak</Text>
        <View style={styles.weekRow}>
          {week.map((day) => {
            const isActive = day.posts.length > 0;
            return (
              <View key={day.key} style={styles.dayWrap}>
                <View style={[styles.dayDot, isActive ? styles.activeDay : null]}>
                  {isActive ? <Ionicons name="flash" size={20} color={colors.white} /> : <Text style={styles.dayLabel}>{day.label}</Text>}
                </View>
                {day.isToday ? <View style={styles.todayDot} /> : null}
              </View>
            );
          })}
        </View>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" onPress={onTrackPress} style={styles.trackButton}>
            <Text style={styles.trackText}>Track progress</Text>
            <Ionicons name="chevron-down" size={18} color={colors.ink} />
          </Pressable>
          <View style={styles.moreButton}>
            <Ionicons name="ellipsis-horizontal" size={24} color={colors.ink} />
          </View>
        </View>
      </View>

      <View style={styles.previewRail}>
        {previews.length ? (
          previews.map((post, index) => (
            <View key={post.id} style={[styles.previewFrame, { marginLeft: index === 0 ? 0 : -12 }]}>
              {post.thumbnailUrl ? (
                <Image source={{ uri: post.thumbnailUrl }} style={styles.previewImage} />
              ) : (
                <Text style={styles.previewFallback}>{post.title.slice(0, 2).toUpperCase()}</Text>
              )}
              {index === 0 ? (
                <View style={styles.checkBadge}>
                  <Ionicons name="checkmark" size={22} color={colors.primaryDark} />
                </View>
              ) : null}
            </View>
          ))
        ) : (
          <View style={styles.emptyPreview}>
            <Ionicons name="videocam-outline" size={26} color={colors.faint} />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 188,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceAlt,
    padding: spacing.xl,
    flexDirection: 'row',
    overflow: 'hidden',
    ...shadows.card,
  },
  left: {
    flex: 1,
    gap: spacing.lg,
    zIndex: 2,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '900',
    color: colors.black,
  },
  weekRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dayWrap: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  dayDot: {
    width: 32,
    height: 32,
    borderRadius: 18,
    backgroundColor: '#E7E2DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDay: {
    backgroundColor: '#4F7F09',
  },
  dayLabel: {
    ...typography.body,
    color: colors.white,
    fontWeight: '800',
  },
  todayDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#4F7F09',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  trackButton: {
    minHeight: 48,
    borderRadius: radius.pill,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  trackText: {
    ...typography.cardTitle,
    color: colors.ink,
  },
  moreButton: {
    width: 48,
    height: 48,
    borderRadius: 29,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewRail: {
    position: 'absolute',
    right: -28,
    top: spacing.xl,
    bottom: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewFrame: {
    width: 104,
    height: 130,
    borderRadius: 22,
    borderWidth: 4,
    borderColor: colors.ink,
    backgroundColor: colors.ink,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  previewFallback: {
    ...typography.title,
    color: colors.white,
  },
  checkBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyPreview: {
    width: 104,
    height: 130,
    borderRadius: 22,
    borderWidth: 4,
    borderColor: colors.ink,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
