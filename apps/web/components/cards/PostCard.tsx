'use client';

import { TikTokPost } from '@echo/shared';
import { Card, Badge } from '@/components/ui';
import { formatCompactNumber } from '@echo/shared';
import { Film } from 'lucide-react';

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

function PostThumbnail({ post }: { post: TikTokPost }) {
  if (post.thumbnailUrl) {
    return (
      <div className="w-14 shrink-0 aspect-[9/16] rounded-md overflow-hidden bg-surface-alt">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={post.thumbnailUrl}
          alt={post.title}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  // Placeholder when no thumbnail is set
  return (
    <div className="w-14 shrink-0 aspect-[9/16] rounded-md bg-surface-alt flex flex-col items-center justify-center gap-1">
      <Film size={18} className="text-faint" />
      {post.tiktokUrl && (
        <a
          href={post.tiktokUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="text-[9px] text-primary-dark font-semibold hover:underline"
        >
          View
        </a>
      )}
    </div>
  );
}

export function PostCard({ post, metric, onClick }: PostCardProps) {
  return (
    <Card accent={STATUS_COLOR[post.status]} onClick={onClick}>
      <div className="flex items-start gap-3">
        <PostThumbnail post={post} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="font-bold text-ink truncate">{post.title}</p>
            <Badge color={STATUS_BADGE[post.status]}>
              {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
            </Badge>
          </div>
          {post.caption && (
            <p className="text-sm text-muted mt-1 line-clamp-2">{post.caption}</p>
          )}
          {metric && (
            <p className="text-xs text-muted mt-2">{metric}</p>
          )}
          {post.scheduledAt && post.status === 'scheduled' && (
            <p className="text-xs text-muted mt-1">
              Scheduled {new Date(post.scheduledAt).toLocaleDateString()}
            </p>
          )}
          {post.tiktokUrl && (
            <a
              href={post.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-xs text-primary-dark font-semibold hover:underline mt-1 inline-block"
            >
              Open on TikTok ↗
            </a>
          )}
        </div>
      </div>
    </Card>
  );
}
