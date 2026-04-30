import { isThisWeek } from 'date-fns';

import { DashboardSummary, MetricSnapshot } from '../../domain/types';
import { MetricsInput, MetricsRepository } from '../../repositories/metrics/MetricsRepository';
import { calculatePostingStreak, toMetricSnapshot } from '../../utils/metrics';

import { supabase } from './client';
import { mapMetrics, mapPost, mapSnapshot } from './mappers';

export class SupabaseMetricsRepository implements MetricsRepository {
  async addMetrics(input: MetricsInput): Promise<MetricSnapshot> {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      throw new Error('Not signed in');
    }

    const previous = await this.getLatestMetrics(input.postId);
    const { data, error } = await supabase
      .from('post_metrics')
      .insert({
        user_id: userData.user.id,
        post_id: input.postId,
        views: input.views,
        likes: input.likes,
        comments: input.comments,
        shares: input.shares,
        saves: input.saves,
        notes: input.notes,
      })
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    const snapshot = toMetricSnapshot(mapMetrics(data), previous ?? undefined);
    await supabase.from('metric_snapshots').insert({
      user_id: userData.user.id,
      post_id: input.postId,
      post_metric_id: data.id,
      engagement_rate: snapshot.engagementRate,
      views_delta: snapshot.viewsDelta,
      engagement_delta: snapshot.engagementDelta,
      captured_at: snapshot.capturedAt,
    });

    return snapshot;
  }

  async getLatestMetrics(postId: string) {
    const { data, error } = await supabase
      .from('post_metrics')
      .select('*')
      .eq('post_id', postId)
      .order('captured_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw error;
    }

    return data ? toMetricSnapshot(mapMetrics(data)) : null;
  }

  async listLatestMetrics() {
    const { data, error } = await supabase.from('post_metrics').select('*').order('captured_at', { ascending: false });
    if (error) {
      throw error;
    }

    return (data ?? []).reduce<Record<string, MetricSnapshot>>((record, row) => {
      if (!record[row.post_id]) {
        record[row.post_id] = toMetricSnapshot(mapMetrics(row));
      }
      return record;
    }, {});
  }

  async getDashboardSummary(): Promise<DashboardSummary> {
    const [{ data: postsData, error: postsError }, latestMetrics] = await Promise.all([
      supabase.from('posts').select('*'),
      this.listLatestMetrics(),
    ]);

    if (postsError) {
      throw postsError;
    }

    const posts = (postsData ?? []).map(mapPost);
    const metrics = Object.values(latestMetrics);
    const plannedThisWeek = posts.filter((post) => {
      const date = post.scheduledAt ?? post.postedAt;
      return date ? isThisWeek(new Date(date)) : false;
    }).length;
    const postedThisWeek = posts.filter((post) => post.postedAt && isThisWeek(new Date(post.postedAt))).length;
    const topPostMetrics = metrics.reduce<MetricSnapshot | undefined>((top, metric) => (!top || metric.views > top.views ? metric : top), undefined);
    const topPost = topPostMetrics ? posts.find((post) => post.id === topPostMetrics.postId) : undefined;

    return {
      plannedThisWeek,
      postedThisWeek,
      remainingThisWeek: Math.max(0, plannedThisWeek - postedThisWeek),
      needsUpdateCount: posts.filter((post) => post.status === 'posted' && !latestMetrics[post.id]).length,
      currentStreak: calculatePostingStreak(posts),
      topPost,
      topPostMetrics: topPostMetrics ? mapSnapshot(topPostMetrics) : undefined,
      totalViews: metrics.reduce((sum, metric) => sum + metric.views, 0),
      engagementRate: metrics.length === 0 ? 0 : metrics.reduce((sum, metric) => sum + metric.engagementRate, 0) / metrics.length,
    };
  }
}
