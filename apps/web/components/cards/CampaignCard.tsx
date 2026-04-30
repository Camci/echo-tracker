'use client';

import { CampaignSummary } from '@echo/shared';
import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { formatCompactNumber } from '@echo/shared';

export function CampaignCard({ campaign }: { campaign: CampaignSummary }) {
  return (
    <Card accent={campaign.color} eyebrow="Campaign" title={campaign.name}>
      <div className="flex items-center gap-4">
        <ProgressRing
          value={campaign.completionRate}
          size={60}
          strokeWidth={5}
          color={campaign.color}
          label={`${Math.round(campaign.completionRate * 100)}%`}
        />
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted">
            <span className="font-bold text-ink">{campaign.publishedCount}</span> / {campaign.postCount} posts published
          </p>
          <p className="text-sm text-muted">
            <span className="font-bold text-ink">{formatCompactNumber(campaign.totalViews)}</span> total views
          </p>
          {campaign.goal && (
            <p className="text-xs text-muted mt-1 italic">"{campaign.goal}"</p>
          )}
        </div>
      </div>
    </Card>
  );
}
