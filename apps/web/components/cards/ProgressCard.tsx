'use client';

import { Card } from '@/components/ui/Card';
import { ProgressRing } from '@/components/ui/ProgressRing';

interface ProgressCardProps {
  planned: number;
  posted: number;
  remaining: number;
}

export function ProgressCard({ planned, posted, remaining }: ProgressCardProps) {
  const rate = planned > 0 ? posted / planned : 0;
  return (
    <Card accent="#8C7CF0" eyebrow="This week" title="Posting rhythm">
      <div className="flex items-center gap-5">
        <ProgressRing value={rate} size={72} strokeWidth={7} color="#8C7CF0" label={`${Math.round(rate * 100)}%`} />
        <div className="grid grid-cols-3 gap-4 flex-1">
          {[
            { label: 'Planned', value: planned },
            { label: 'Posted', value: posted },
            { label: 'Left', value: remaining },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-0.5">
              <span className="text-2xl font-extrabold text-ink">{value}</span>
              <span className="text-xs text-muted">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
