import { describe, expect, it } from 'vitest';

import { calculateEngagementRate, toMetricSnapshot } from './metrics';

describe('metrics utilities', () => {
  it('calculates engagement rate from manual TikTok metrics', () => {
    expect(
      calculateEngagementRate({
        views: 1000,
        likes: 70,
        comments: 10,
        shares: 5,
        saves: 15,
      }),
    ).toBe(0.1);
  });

  it('returns zero engagement when a post has no views', () => {
    expect(
      calculateEngagementRate({
        views: 0,
        likes: 10,
        comments: 1,
        shares: 1,
        saves: 1,
      }),
    ).toBe(0);
  });

  it('creates deltas between metric snapshots', () => {
    const snapshot = toMetricSnapshot(
      {
        id: 'current',
        userId: 'user',
        postId: 'post',
        views: 1500,
        likes: 150,
        comments: 15,
        shares: 15,
        saves: 30,
        capturedAt: new Date().toISOString(),
      },
      {
        id: 'previous',
        userId: 'user',
        postId: 'post',
        views: 1000,
        likes: 80,
        comments: 8,
        shares: 6,
        saves: 6,
        capturedAt: new Date().toISOString(),
      },
    );

    expect(snapshot.viewsDelta).toBe(50);
    expect(snapshot.engagementDelta).toBeGreaterThan(0);
  });
});
