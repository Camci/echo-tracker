import { describe, expect, it } from 'vitest';

import { aiTaskInputSchema, metricsInputSchema, postInputSchema } from './schemas';

describe('domain schemas', () => {
  it('requires scheduled posts to include a scheduled date', () => {
    expect(postInputSchema.safeParse({ title: 'Launch teaser', status: 'scheduled' }).success).toBe(false);
    expect(
      postInputSchema.safeParse({
        title: 'Launch teaser',
        status: 'scheduled',
        scheduledAt: new Date().toISOString(),
      }).success,
    ).toBe(true);
  });

  it('rejects negative manual metrics', () => {
    expect(
      metricsInputSchema.safeParse({
        postId: 'post',
        views: -1,
        likes: 0,
        comments: 0,
        shares: 0,
        saves: 0,
      }).success,
    ).toBe(false);
  });

  it('validates structured AI assistant tasks', () => {
    expect(aiTaskInputSchema.safeParse({ type: 'post_ideas', prompt: 'Give me five follow-up ideas' }).success).toBe(true);
  });
});
