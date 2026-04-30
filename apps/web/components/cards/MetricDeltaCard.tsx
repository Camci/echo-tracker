'use client';

import { Card } from '@/components/ui/Card';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricDeltaCardProps {
  title: string;
  value: string;
  helper?: string;
  delta?: number;
  className?: string;
}

export function MetricDeltaCard({ title, value, helper, delta, className }: MetricDeltaCardProps) {
  return (
    <Card className={cn('min-w-[200px]', className)}>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">{title}</p>
      <p className="text-3xl font-extrabold text-ink">{value}</p>
      {delta !== undefined && (
        <span
          className={cn(
            'inline-flex items-center gap-1 text-xs font-semibold rounded-pill px-2 py-0.5 w-fit',
            delta >= 0 ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'
          )}
        >
          {delta >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {Math.abs(delta).toFixed(1)}%
        </span>
      )}
      {helper && <p className="text-xs text-muted">{helper}</p>}
    </Card>
  );
}
