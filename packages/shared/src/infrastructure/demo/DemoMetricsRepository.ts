import { isThisWeek } from 'date-fns';

import { DashboardSummary, MetricSnapshot } from '../../domain/types';
import { MetricsInput, MetricsRepository } from '../../repositories/metrics/MetricsRepository';
import { calculatePostingStreak, toMetricSnapshot } from '../../utils/metrics';

import { demoMetrics, demoPosts, demoUserId } from './demoData';

export class DemoMetricsRepository implements MetricsRepository {
  private metrics = [...demoMetrics];

  async addMetrics(input: MetricsInput): Promise<MetricSnapshot> {
    const previous = this.metrics.find((metric) => metric.postId === input.postId);
    const snapshot = toMetricSnapshot(
      {
        id: `metric-${Date.now()}`,
        userId: demoUserId,
        postId: input.postId,
        views: input.views,
        likes: input.likes,
        comments: input.comments,
        shares: input.shares,
        saves: input.saves,
        notes: input.notes,
        capturedAt: new Date().toISOString(),
      },
      previous,
    );

    this.metrics = [snapshot, ...this.metrics];
    return snapshot;
  }

  async getLatestMetrics(postId: string) {
    return this.metrics.find((metric) => metric.postId === postId) ?? null;
  }

  async listLatestMetrics() {
    return this.metrics.reduce<Record<string, MetricSnapshot>>((record, metric) => {
      if (!record[metric.postId]) {
        record[metric.postId] = metric;
      }
      return record;
    }, {});
  }

  async getDashboardSummary(): Promise<DashboardSummary> {
    const postedThisWeek = demoPosts.filter((post) => post.status === 'posted' && post.postedAt && isThisWeek(new Date(post.postedAt))).length;
    const plannedThisWeek = demoPosts.filter((post) => {
      const date = post.scheduledAt ?? post.postedAt;
      return date ? isThisWeek(new Date(date)) : false;
    }).length;
    const topPostMetrics = this.metrics.reduce<MetricSnapshot | undefined>((top, metric) => (!top || metric.views > top.views ? metric : top), undefined);
    const topPost = topPostMetrics ? demoPosts.find((post) => post.id === topPostMetrics.postId) : undefined;
    const totalViews = this.metrics.reduce((sum, metric) => sum + metric.views, 0);
    const engagementRate = this.metrics.length === 0 ? 0 : this.metrics.reduce((sum, metric) => sum + metric.engagementRate, 0) / this.metrics.length;

    return {
      plannedThisWeek,
      postedThisWeek,
      remainingThisWeek: Math.max(0, plannedThisWeek - postedThisWeek),
      needsUpdateCount: 1,
      currentStreak: calculatePostingStreak(demoPosts),
      topPost,
      topPostMetrics,
      totalViews,
      engagementRate,
    };
  }
}
