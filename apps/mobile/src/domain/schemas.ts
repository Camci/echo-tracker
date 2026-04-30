import { z } from 'zod';

export const postStatusSchema = z.enum(['draft', 'scheduled', 'posted']);

export const postInputSchema = z
  .object({
    title: z.string().trim().min(1),
    caption: z.string().optional(),
    tiktokUrl: z.string().url().optional().or(z.literal('')),
    status: postStatusSchema,
    scheduledAt: z.string().datetime().optional(),
    postedAt: z.string().datetime().optional(),
  })
  .refine((value) => value.status !== 'scheduled' || Boolean(value.scheduledAt), {
    message: 'Scheduled posts need a scheduled date.',
    path: ['scheduledAt'],
  });

export const metricsInputSchema = z.object({
  postId: z.string().min(1),
  views: z.number().int().nonnegative(),
  likes: z.number().int().nonnegative(),
  comments: z.number().int().nonnegative(),
  shares: z.number().int().nonnegative(),
  saves: z.number().int().nonnegative(),
  notes: z.string().optional(),
});

export const aiTaskInputSchema = z.object({
  type: z.enum(['caption_helper', 'hashtag_suggestions', 'post_ideas', 'campaign_planner', 'performance_summary', 'anomaly_detection']),
  prompt: z.string().trim().min(8),
});
