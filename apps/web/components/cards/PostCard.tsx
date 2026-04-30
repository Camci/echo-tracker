'use client';

import { TikTokPost } from '@echo/shared';
import { Card, Badge } from '@/components/ui';
import { formatCompactNumber } from '@echo/shared';

const STATUS_COLOR = {
  draft: '#B8AAA0',
  scheduled: '#FFB703',
  posted: '#49B99E',
} as const;

const STATUS_BADGE: Record<string, 'muted' | 'amber' | 'mint'> = {
  draft: 'muted',
  scheduled: 'amber',
  posted: 'mint',
};

interface PostCardProps {
  post: TikTokPost;
  metric?: string;
  onClick?: () => void;
}

export function PostCard({ post, metric, onClick }: PostCardProps) {
  return (
    <Card accent={STATUS_COLOR[post.status]} onClick={onClick}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="font-bold text-ink truncate">{post.title}</p>
          {post.caption && (
            <p className="text-sm text-muted mt-1 line-clamp-2">{post.caption}</p>
          )}
          {metric && (
            <p className="text-xs text-muted mt-2">{metric}</p>
          )}
        </div>
        <Badge color={STATUS_BADGE[post.status]}>
          {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
        </Badge>
      </div>
      {post.scheduledAt && post.status === 'scheduled' && (
        <p className="text-xs text-muted">
          Scheduled {new Date(post.scheduledAt).toLocaleDateString()}
        </p>
      )}
    </Card>
  );
}
