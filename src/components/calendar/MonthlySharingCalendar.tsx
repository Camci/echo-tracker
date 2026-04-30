import { Ionicons } from '@expo/vector-icons';
import { addMonths, format, startOfMonth } from 'date-fns';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { TikTokPost } from '@/domain/types';
import { colors, radius, shadows, spacing, typography } from '@/design/tokens';
import { buildMonthCalendar, calculateCurrentSharingStreak, findBestSharingStreak } from '@/utils/streaks';

type MonthlySharingCalendarProps = {
  posts: TikTokPost[];
};

const weekdayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const monthPillWidth = 92;
const monthPillGap = spacing.sm;

export function MonthlySharingCalendar({ posts }: MonthlySharingCalendarProps) {
  const today = new Date();
  const monthScrollRef = useRef<ScrollView>(null);
  const [selectedMonth, setSelectedMonth] = useState(startOfMonth(today));
  const [monthRailWidth, setMonthRailWidth] = useState(0);
  const monthOptions = useMemo(() => buildMonthOptions(today), [today]);
  const bestStreak = useMemo(() => findBestSharingStreak(posts, today.getFullYear()), [posts, today]);
  const currentStreak = useMemo(() => calculateCurrentSharingStreak(posts, today), [posts, today]);
  const days = useMemo(() => buildMonthCalendar(posts, selectedMonth, bestStreak.dayKeys), [bestStreak.dayKeys, posts, selectedMonth]);
  const currentStreakGap = Math.max(0, bestStreak.length + 1 - currentStreak);
  const selectedMonthIndex = monthOptions.findIndex((month) => format(month, 'yyyy-MM') === format(selectedMonth, 'yyyy-MM'));

  useEffect(() => {
    if (selectedMonthIndex < 0 || monthRailWidth === 0) {
      return;
    }

    const selectedOffset = selectedMonthIndex * (monthPillWidth + monthPillGap);
    const centeredOffset = selectedOffset - (monthRailWidth - monthPillWidth) / 2;
    monthScrollRef.current?.scrollTo({ x: Math.max(0, centeredOffset), animated: true });
  }, [monthRailWidth, selectedMonthIndex]);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Best TikTok sharing streak</Text>
          <View style={styles.streakRow}>
            <Text style={styles.streakNumber}>{bestStreak.length}</Text>
            <Text style={styles.streakCopy}>days so far this year</Text>
            <Ionicons name="information-circle" size={18} color={colors.faint} />
          </View>
        </View>
        <View style={styles.shareButton}>
          <Ionicons name="share-outline" size={22} color={colors.ink} />
        </View>
      </View>

      <ScrollView
        ref={monthScrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.monthRail}
        onLayout={(event) => setMonthRailWidth(event.nativeEvent.layout.width)}
      >
        {monthOptions.map((month) => {
          const selected = format(month, 'yyyy-MM') === format(selectedMonth, 'yyyy-MM');
          return (
            <Pressable key={month.toISOString()} onPress={() => setSelectedMonth(month)} style={[styles.monthPill, selected ? styles.selectedMonth : null]}>
              <Text style={[styles.monthText, selected ? styles.selectedMonthText : null]}>{format(month, 'MMM')}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.weekHeader}>
        {weekdayLabels.map((label, index) => (
          <Text key={`${label}-${index}`} style={styles.weekLabel}>
            {label}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {days.map((day) => (
          <View key={day.key} style={styles.daySlot}>
            <View
              style={[
                styles.dayCell,
                !day.isCurrentMonth ? styles.outsideDay : null,
                day.isPostedDay ? styles.postedDay : null,
                day.isBestStreakDay ? styles.bestDay : null,
              ]}
            >
              <Text style={[styles.dayNumber, !day.isCurrentMonth ? styles.outsideDayText : null]}>{format(day.date, 'd')}</Text>
              {day.posts.length ? <CellPreview posts={day.posts} /> : null}
            </View>
          </View>
        ))}
      </View>

      <View style={styles.legend}>
        <LegendDot color={colors.primary} label="Best streak" />
        <LegendDot color="#D9D6D0" label="Days shared" />
        <LegendDot color={colors.white} label="No sharing" />
      </View>

      <View style={styles.insight}>
        <Text style={styles.insightTitle}>Tracker insight</Text>
        <Text style={styles.insightCopy}>
          {bestStreak.length > 0
            ? `You're ${currentStreakGap} days away from matching your best TikTok sharing streak.`
            : 'Share your first TikTok to start building a visible streak.'}
        </Text>
      </View>
    </View>
  );
}

function CellPreview({ posts }: { posts: TikTokPost[] }) {
  return (
    <View style={styles.cellStack}>
      {posts.slice(0, 3).map((post, index) => (
        <View key={post.id} style={[styles.cellImageWrap, { left: index * 8, top: index * 5, zIndex: 3 - index }]}>
          {post.thumbnailUrl ? (
            <Image source={{ uri: post.thumbnailUrl }} style={styles.cellImage} />
          ) : (
            <Text style={styles.cellFallback}>{post.title.slice(0, 1).toUpperCase()}</Text>
          )}
        </View>
      ))}
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

function buildMonthOptions(today: Date) {
  const yearStart = startOfMonth(new Date(today.getFullYear(), 0, 1));
  return Array.from({ length: 12 }, (_, index) => addMonths(yearStart, index));
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceAlt,
    padding: spacing.xl,
    gap: spacing.lg,
    ...shadows.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  eyebrow: {
    ...typography.body,
    color: colors.ink,
    fontWeight: '800',
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  streakNumber: {
    fontSize: 44,
    lineHeight: 48,
    color: colors.primary,
    fontWeight: '900',
    fontStyle: 'italic',
  },
  streakCopy: {
    ...typography.body,
    color: colors.muted,
  },
  shareButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthRail: {
    gap: spacing.sm,
    paddingRight: spacing.md,
  },
  monthPill: {
    width: monthPillWidth,
    minHeight: 54,
    borderRadius: radius.pill,
    backgroundColor: '#E8E4DE',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  selectedMonth: {
    backgroundColor: colors.primary,
  },
  monthText: {
    ...typography.body,
    color: colors.ink,
    fontWeight: '800',
  },
  selectedMonthText: {
    color: colors.white,
  },
  weekHeader: {
    flexDirection: 'row',
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    ...typography.caption,
    color: colors.muted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -3,
  },
  daySlot: {
    width: '14.2857%',
    padding: 3,
  },
  dayCell: {
    height: 66,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    padding: 5,
    overflow: 'hidden',
  },
  outsideDay: {
    opacity: 0.45,
  },
  postedDay: {
    backgroundColor: '#D9D6D0',
  },
  bestDay: {
    borderWidth: 2,
    borderColor: colors.primary,
  },
  dayNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.muted,
  },
  outsideDayText: {
    color: colors.faint,
  },
  cellStack: {
    flex: 1,
    marginTop: 4,
  },
  cellImageWrap: {
    position: 'absolute',
    width: 24,
    height: 31,
    borderRadius: 4,
    backgroundColor: colors.ink,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellImage: {
    width: '100%',
    height: '100%',
  },
  cellFallback: {
    fontSize: 12,
    fontWeight: '900',
    color: colors.white,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  legendItem: {
    flex: 1,
    gap: spacing.xs,
  },
  legendDot: {
    width: 24,
    height: 14,
    borderRadius: radius.pill,
  },
  legendText: {
    ...typography.caption,
    color: colors.muted,
  },
  insight: {
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.58)',
    padding: spacing.xl,
    gap: spacing.sm,
  },
  insightTitle: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '900',
  },
  insightCopy: {
    ...typography.body,
    color: colors.muted,
  },
});
