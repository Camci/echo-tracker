import { describe, expect, it } from 'vitest';

import { mapTikTokVideoToMetricsInput, mapTikTokVideoToPostInput } from './tiktok';

describe('TikTok API mapping', () => {
  it('maps public TikTok video data into a posted tracker post', () => {
    const post = mapTikTokVideoToPostInput({
      id: 'video-1',
      title: 'Launch recap',
      video_description: 'How launch week went',
      cover_image_url: 'https://example.com/cover.jpg',
      embed_link: 'https://www.tiktok.com/@creator/video/1',
      create_time: Date.UTC(2026, 3, 29, 10, 20, 0) / 1000,
    });

    expect(post).toMatchObject({
      title: 'Launch recap',
      caption: 'How launch week went',
      tiktokUrl: 'https://www.tiktok.com/@creator/video/1',
      thumbnailUrl: 'https://example.com/cover.jpg',
      status: 'posted',
      postedAt: '2026-04-29T10:20:00.000Z',
    });
  });

  it('maps public TikTok counters into metrics with unsupported saves set to zero', () => {
    expect(
      mapTikTokVideoToMetricsInput('post-1', {
        id: 'video-1',
        view_count: 1200,
        like_count: 100,
        comment_count: 12,
        share_count: 8,
      }),
    ).toMatchObject({
      postId: 'post-1',
      views: 1200,
      likes: 100,
      comments: 12,
      shares: 8,
      saves: 0,
    });
  });
});
