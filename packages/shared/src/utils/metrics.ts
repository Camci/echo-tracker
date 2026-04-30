import { MetricSnapshot, PostMetrics, TikTokPost } from '../domain/types';

export function calculateEngagementRate(metrics: Pick<PostMetrics, 'views' | 'likes' | 'comments' | 'shares' | 'saves'>) {
  if (metrics.views <= 0) {
    return 0;
  }

  return (metrics.likes + metrics.comments + metrics.shares + metrics.saves) / metrics.views;
}

export function toMetricSnapshot(current: PostMetrics, previous?: PostMetrics): MetricSnapshot {
  const engagementRate = calculateEngagementRate(current);
  const previousEngagement = previous ? calculateEngagementRate(previous) : undefined;

  return {
    ...current,
    engagementRate,
    viewsDelta: previous && previous.views > 0 ? Math.round(((current.views - previous.views) / previous.views) * 100) : undefined,
    engagementDelta:
      previousEngagement && previousEngagement > 0
        ? Math.round(((engagementRate - previousEngagement) / previousEngagement) * 100)
        : undefined,
  };
}

export function calculatePostingStreak(posts: TikTokPost[], now = new Date()) {
  const postedDays = new Set(
    posts
      .filter((post) => post.status === 'posted' && post.postedAt)
      .map((post) => new Date(post.postedAt as string).toISOString().slice(0, 10)),
  );

  let streak = 0;
  const cursor = new Date(now);

  while (postedDays.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}
