'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  useAuthActions,
  useCampaigns,
  useDashboardSummary,
  useDueReminders,
  usePosts,
  useSessionStore,
} from '@echo/shared';
import { formatCompactNumber, formatPercent } from '@echo/shared';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PostCard } from '@/components/cards/PostCard';
import { CampaignCard } from '@/components/cards/CampaignCard';
import { ReminderCard } from '@/components/cards/ReminderCard';
import { ProgressCard } from '@/components/cards/ProgressCard';
import { MetricDeltaCard } from '@/components/cards/MetricDeltaCard';

function getInitials(value: string) {
  return value
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export default function DashboardPage() {
  const [accountOpen, setAccountOpen] = useState(false);
  const profile = useSessionStore((s) => s.profile);
  const dashboard = useDashboardSummary();
  const reminders = useDueReminders();
  const campaigns = useCampaigns();
  const posts = usePosts();
  const { signOut } = useAuthActions();
  const router = useRouter();

  const summary = dashboard.data;
  const displayName = profile?.displayName ?? profile?.email ?? 'Creator';

  const logout = async () => {
    try {
      await signOut.mutateAsync();
      router.push('/sign-in');
    } catch {
      toast.error('Sign out failed');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary-dark">Today</p>
        <h1 className="text-3xl font-extrabold text-ink mt-1">Content command center</h1>
        <p className="text-muted text-sm mt-1">A polished view of planning, posting, and performance.</p>
      </div>

      {/* Account card */}
      <div
        className="flex items-center justify-between bg-surface rounded-lg border border-border p-4 cursor-pointer"
        onClick={() => setAccountOpen((v) => !v)}
      >
        <div>
          <p className="text-xs text-muted uppercase tracking-wider">Account</p>
          <p className="font-bold text-ink">{displayName}</p>
        </div>
        <div className="w-11 h-11 rounded-full bg-surface-alt border border-border flex items-center justify-center font-extrabold text-primary-dark text-sm select-none">
          {getInitials(displayName)}
        </div>
      </div>
      {accountOpen && (
        <Card eyebrow="Signed in" title="Account" accent="#49B99E">
          <p className="text-sm text-muted">{profile?.email}</p>
          <Button variant="secondary" onClick={logout} disabled={signOut.isPending}>
            {signOut.isPending ? 'Signing out…' : 'Sign out'}
          </Button>
        </Card>
      )}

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
