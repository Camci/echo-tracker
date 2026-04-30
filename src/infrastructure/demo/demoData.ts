import { addDays, subDays } from 'date-fns';

import { AiTask, Campaign, CampaignSummary, ContentFolder, MetricSnapshot, Profile, Reminder, Tag, TikTokConnection, TikTokPost } from '@/domain/types';

export const demoUserId = 'demo-user';

export const demoProfile: Profile = {
  id: demoUserId,
  email: 'creator@example.com',
  displayName: 'Creator Studio',
  tiktokHandle: '@summerstudio',
  timezone: 'America/New_York',
};

export const demoTikTokConnection: TikTokConnection = {
  userId: demoUserId,
  openId: 'demo-open-id',
  unionId: 'demo-union-id',
  displayName: 'Summer Studio',
  username: 'summerstudio',
  avatarUrl: undefined,
  profileDeepLink: 'https://www.tiktok.com/@summerstudio',
  followerCount: 12800,
  followingCount: 241,
  likesCount: 384000,
  videoCount: 96,
  scopes: ['user.info.basic', 'user.info.profile', 'user.info.stats', 'video.list'],
  tokenExpiresAt: new Date(Date.now() + 86_400_000).toISOString(),
  lastSyncedAt: new Date().toISOString(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const demoFolders: ContentFolder[] = [
  {
    id: 'folder-launch',
    userId: demoUserId,
    name: 'Launch ideas',
    color: '#8C7CF0',
    createdAt: subDays(new Date(), 12).toISOString(),
  },
];

export const demoCampaigns: Campaign[] = [
  {
    id: 'campaign-summer',
    userId: demoUserId,
    folderId: 'folder-launch',
    name: 'Summer Launch',
    goal: 'Build momentum for the product drop',
    color: '#FF4D6D',
    startsAt: subDays(new Date(), 6).toISOString(),
    endsAt: addDays(new Date(), 21).toISOString(),
    createdAt: subDays(new Date(), 10).toISOString(),
  },
];

export const demoTags: Tag[] = [
  { id: 'tag-hooks', userId: demoUserId, name: 'Hooks' },
  { id: 'tag-bts', userId: demoUserId, name: 'BTS' },
];

export const demoPosts: TikTokPost[] = [
  {
    id: 'post-hooks',
    userId: demoUserId,
    campaignId: 'campaign-summer',
    folderId: 'folder-launch',
    title: 'Three hooks that stopped the scroll',
    caption: 'Testing fast cuts against voiceover hooks.',
    status: 'posted',
    scheduledAt: subDays(new Date(), 2).toISOString(),
    postedAt: subDays(new Date(), 2).toISOString(),
    createdAt: subDays(new Date(), 8).toISOString(),
    updatedAt: subDays(new Date(), 1).toISOString(),
    tags: [demoTags[0]],
  },
  {
    id: 'post-pack',
    userId: demoUserId,
    campaignId: 'campaign-summer',
    folderId: 'folder-launch',
    title: 'Behind the scenes packing rush',
    caption: 'Show the messy middle before launch week.',
    status: 'scheduled',
    scheduledAt: addDays(new Date(), 1).toISOString(),
    createdAt: subDays(new Date(), 4).toISOString(),
    updatedAt: subDays(new Date(), 1).toISOString(),
    tags: [demoTags[1]],
  },
  {
    id: 'post-idea',
    userId: demoUserId,
    campaignId: 'campaign-summer',
    title: 'Founder answers the top comment',
    caption: 'Draft an answer to the sizing question.',
    status: 'draft',
    createdAt: subDays(new Date(), 1).toISOString(),
    updatedAt: subDays(new Date(), 1).toISOString(),
    tags: [],
  },
];

export const demoMetrics: MetricSnapshot[] = [
  {
    id: 'metric-hooks',
    userId: demoUserId,
    postId: 'post-hooks',
    views: 24500,
    likes: 1800,
    comments: 156,
    shares: 120,
    saves: 310,
    notes: 'Still climbing.',
    capturedAt: new Date().toISOString(),
    engagementRate: 0.0974,
    viewsDelta: 18,
    engagementDelta: 7,
  },
];

export const demoReminders: Reminder[] = [
  {
    id: 'reminder-hooks',
    userId: demoUserId,
    postId: 'post-hooks',
    type: 'metric_update',
    title: 'Update metrics for hooks test',
    dueAt: new Date().toISOString(),
  },
  {
    id: 'reminder-pack',
    userId: demoUserId,
    postId: 'post-pack',
    type: 'scheduled_post',
    title: 'Post packing rush video',
    dueAt: addDays(new Date(), 1).toISOString(),
  },
];

export const demoAiTasks: AiTask[] = [
  {
    id: 'ai-summary',
    userId: demoUserId,
    type: 'performance_summary',
    prompt: 'Summarize why the hooks test is outperforming average.',
    status: 'completed',
    result: 'High saves and shares suggest the hook examples are useful enough to revisit.',
    createdAt: new Date().toISOString(),
  },
];

export function buildDemoCampaignSummaries(): CampaignSummary[] {
  return demoCampaigns.map((campaign) => {
    const posts = demoPosts.filter((post) => post.campaignId === campaign.id);
    const totalViews = demoMetrics
      .filter((metric) => posts.some((post) => post.id === metric.postId))
      .reduce((sum, metric) => sum + metric.views, 0);

    return {
      ...campaign,
      postCount: posts.length,
      publishedCount: posts.filter((post) => post.status === 'posted').length,
      totalViews,
      completionRate: posts.length === 0 ? 0 : posts.filter((post) => post.status === 'posted').length / posts.length,
    };
  });
}
