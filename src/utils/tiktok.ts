import { MetricsInput } from '@/repositories/metrics/MetricsRepository';
import { PostInput } from '@/repositories/posts/PostRepository';

export type TikTokVideoApiRecord = {
  id: string;
  title?: string;
  video_description?: string;
  cover_image_url?: string;
  embed_link?: string;
  create_time?: number;
  view_count?: number;
  like_count?: number;
  comment_count?: number;
  share_count?: number;
};

export function mapTikTokVideoToPostInput(video: TikTokVideoApiRecord): PostInput {
  return {
    title: (video.title || video.video_description || 'TikTok video').slice(0, 160),
    caption: video.video_description,
    tiktokUrl: video.embed_link,
    thumbnailUrl: video.cover_image_url,
    status: 'posted',
    postedAt: video.create_time ? new Date(video.create_time * 1000).toISOString() : undefined,
  };
}

export function mapTikTokVideoToMetricsInput(postId: string, video: TikTokVideoApiRecord): MetricsInput {
  return {
    postId,
    views: video.view_count ?? 0,
    likes: video.like_count ?? 0,
    comments: video.comment_count ?? 0,
    shares: video.share_count ?? 0,
    saves: 0,
    notes: 'Synced from TikTok.',
  };
}
