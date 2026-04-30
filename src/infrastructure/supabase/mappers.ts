import { Campaign, CampaignSummary, ContentFolder, MetricSnapshot, PostMetrics, Profile, Reminder, TikTokConnection, TikTokPost } from '@/domain/types';

export function mapProfile(row: Record<string, any>): Profile {
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    tiktokHandle: row.tiktok_handle ?? undefined,
    timezone: row.timezone,
  };
}

export function mapTikTokConnection(row: Record<string, any>): TikTokConnection {
  return {
    userId: row.user_id,
    openId: row.open_id,
    unionId: row.union_id ?? undefined,
    displayName: row.display_name ?? undefined,
    username: row.username ?? undefined,
    avatarUrl: row.avatar_url ?? undefined,
    profileDeepLink: row.profile_deep_link ?? undefined,
    followerCount: row.follower_count ?? undefined,
    followingCount: row.following_count ?? undefined,
    likesCount: row.likes_count ?? undefined,
    videoCount: row.video_count ?? undefined,
    scopes: row.scopes ?? [],
    tokenExpiresAt: row.token_expires_at ?? undefined,
    lastSyncedAt: row.last_synced_at ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapFolder(row: Record<string, any>): ContentFolder {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    color: row.color,
    createdAt: row.created_at,
  };
}

export function mapCampaign(row: Record<string, any>): Campaign {
  return {
    id: row.id,
    userId: row.user_id,
    folderId: row.folder_id ?? undefined,
    name: row.name,
    goal: row.goal ?? undefined,
    color: row.color,
    startsAt: row.starts_at ?? undefined,
    endsAt: row.ends_at ?? undefined,
    createdAt: row.created_at,
  };
}

export function mapCampaignSummary(row: Record<string, any>): CampaignSummary {
  return {
    ...mapCampaign(row),
    postCount: row.post_count ?? 0,
    publishedCount: row.published_count ?? 0,
    totalViews: row.total_views ?? 0,
    completionRate: row.post_count ? (row.published_count ?? 0) / row.post_count : 0,
  };
}

export function mapPost(row: Record<string, any>): TikTokPost {
  return {
    id: row.id,
    userId: row.user_id,
    campaignId: row.campaign_id ?? undefined,
    folderId: row.folder_id ?? undefined,
    title: row.title,
    caption: row.caption ?? undefined,
    tiktokUrl: row.tiktok_url ?? undefined,
    thumbnailUrl: row.thumbnail_url ?? undefined,
    status: row.status,
    scheduledAt: row.scheduled_at ?? undefined,
    postedAt: row.posted_at ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    tags: row.tags ?? [],
  };
}

export function mapMetrics(row: Record<string, any>): PostMetrics {
  return {
    id: row.id,
    userId: row.user_id,
    postId: row.post_id,
    views: row.views,
    likes: row.likes,
    comments: row.comments,
    shares: row.shares,
    saves: row.saves,
    notes: row.notes ?? undefined,
    capturedAt: row.captured_at,
  };
}

export function mapSnapshot(row: Record<string, any>, metrics?: PostMetrics): MetricSnapshot {
  const base = metrics ?? mapMetrics(row);

  return {
    ...base,
    engagementRate: Number(row.engagement_rate ?? 0),
    viewsDelta: row.views_delta ?? undefined,
    engagementDelta: row.engagement_delta ?? undefined,
  };
}

export function mapReminder(row: Record<string, any>): Reminder {
  return {
    id: row.id,
    userId: row.user_id,
    postId: row.post_id ?? undefined,
    type: row.type,
    title: row.title,
    dueAt: row.due_at,
    completedAt: row.completed_at ?? undefined,
  };
}
