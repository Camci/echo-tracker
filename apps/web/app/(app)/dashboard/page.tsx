'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  useCampaigns,
  useDashboardSummary,
  useDueReminders,
  usePosts,
} from '@echo/shared';
import { formatCompactNumber, formatPercent } from '@echo/shared';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PostCard } from '@/components/cards/PostCard';
import { CampaignCard } from '@/components/cards/CampaignCard';
import { ReminderCard } from '@/components/cards/ReminderCard';
import { ProgressCard } from '@/components/cards/ProgressCard';
import { MetricDeltaCard } from '@/components/cards/MetricDeltaCard';

export default function DashboardPage() {
  const router = useRouter();
  const dashboard = useDashboardSummary();
  const reminders = useDueReminders();
  const campaigns = useCampaigns();

  const summary = dashboard.data;

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary-dark">Today</p>
        <h1 className="text-3xl font-extrabold text-ink mt-1">Content command center</h1>
        <p className="text-muted text-sm mt-1">A polished view of planning, posting, and performance.</p>
      </div>

      {summary ? (
        <>
          {/* Streak */}
          <Card accent="#49B99E" eyebrow="Consistency" title="Posting streak">
            <p className="text-5xl font-extrabold text-ink">{summary.currentStreak}</p>
            <p className="text-sm text-muted">days — keep the daily rhythm alive.</p>
          </Card>

          {/* Progress */}
          <ProgressCard
            planned={summary.plannedThisWeek}
            posted={summary.postedThisWeek}
            remaining={summary.remainingThisWeek}
          />

          {/* Metric rail */}
          <div className="flex gap-3 overflow-x-auto pb-1">
            <MetricDeltaCard
              title="Views tracked"
              value={formatCompactNumber(summary.totalViews)}
              helper="Across latest manual updates"
            />
            <MetricDeltaCard
              title="Engagement"
              value={formatPercent(summary.engagementRate)}
              helper="Average latest rate"
            />
          </div>

          {/* Reminders */}
          <ReminderCard reminders={reminders.data ?? []} />

          {/* Top post */}
          {summary.topPost && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Top post</p>
              <PostCard
                post={summary.topPost}
                metric={
                  summary.topPostMetrics
                    ? `${formatCompactNumber(summary.topPostMetrics.views)} views · ${formatPercent(summary.topPostMetrics.engagementRate)} ER`
                    : undefined
                }
                onClick={() => router.push(`/post/${summary.topPost!.id}`)}
              />
            </div>
          )}

          {/* Top campaign */}
          {campaigns.data?.[0] && <CampaignCard campaign={campaigns.data[0]} />}
        </>
      ) : (
        <Card title="Loading dashboard">
          <p className="text-sm text-muted">Preparing your creator snapshot…</p>
        </Card>
      )}
    </div>
  );
}
