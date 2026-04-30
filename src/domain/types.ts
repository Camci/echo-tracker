export type PostStatus = 'draft' | 'scheduled' | 'posted';
export type ReminderType = 'scheduled_post' | 'metric_update';
export type AiTaskType =
  | 'caption_helper'
  | 'hashtag_suggestions'
  | 'post_ideas'
  | 'campaign_planner'
  | 'performance_summary'
  | 'anomaly_detection';

export type Profile = {
  id: string;
  email: string;
  displayName: string;
  tiktokHandle?: string;
  timezone: string;
};

export type TikTokConnection = {
  userId: string;
  openId: string;
  unionId?: string;
  displayName?: string;
  username?: string;
  avatarUrl?: string;
  profileDeepLink?: string;
  followerCount?: number;
  followingCount?: number;
  likesCount?: number;
  videoCount?: number;
  scopes: string[];
  tokenExpiresAt?: string;
  lastSyncedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type ContentFolder = {
  id: string;
  userId: string;
  name: string;
  color: string;
  createdAt: string;
};

export type Campaign = {
  id: string;
  userId: string;
  folderId?: string;
  name: string;
  goal?: string;
  color: string;
  startsAt?: string;
  endsAt?: string;
  createdAt: string;
};

export type Tag = {
  id: string;
  userId: string;
  name: string;
};

export type TikTokPost = {
  id: string;
  userId: string;
  campaignId?: string;
  folderId?: string;
  title: string;
  caption?: string;
  tiktokUrl?: string;
  thumbnailUrl?: string;
  status: PostStatus;
  scheduledAt?: string;
  postedAt?: string;
  createdAt: string;
  updatedAt: string;
  tags: Tag[];
};

export type PostMetrics = {
  id: string;
  userId: string;
  postId: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  notes?: string;
  capturedAt: string;
};

export type MetricSnapshot = PostMetrics & {
  engagementRate: number;
  viewsDelta?: number;
  engagementDelta?: number;
};

export type Reminder = {
  id: string;
  userId: string;
  postId?: string;
  type: ReminderType;
  title: string;
  dueAt: string;
  completedAt?: string;
};

export type AiTask = {
  id: string;
  userId: string;
  type: AiTaskType;
  prompt: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  result?: string;
  createdAt: string;
};

export type DashboardSummary = {
  plannedThisWeek: number;
  postedThisWeek: number;
  remainingThisWeek: number;
  needsUpdateCount: number;
  currentStreak: number;
  topPost?: TikTokPost;
  topPostMetrics?: MetricSnapshot;
  totalViews: number;
  engagementRate: number;
};

export type CampaignSummary = Campaign & {
  postCount: number;
  publishedCount: number;
  totalViews: number;
  completionRate: number;
};
