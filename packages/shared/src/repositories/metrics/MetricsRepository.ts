import { DashboardSummary, MetricSnapshot, PostMetrics } from '../../domain/types';

export type MetricsInput = {
  postId: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  notes?: string;
};

export interface MetricsRepository {
  addMetrics(input: MetricsInput): Promise<MetricSnapshot>;
  getLatestMetrics(postId: string): Promise<MetricSnapshot | null>;
  listLatestMetrics(): Promise<Record<string, MetricSnapshot>>;
  getDashboardSummary(): Promise<DashboardSummary>;
}

export type MetricsRecord = PostMetrics;
