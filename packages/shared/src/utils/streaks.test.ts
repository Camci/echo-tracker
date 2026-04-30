import { describe, expect, it } from 'vitest';

import { TikTokPost } from '../domain/types';

import { buildMonthCalendar, calculateCurrentSharingStreak, findBestSharingStreak, groupPostedPostsByDay } from './streaks';

const basePost: TikTokPost = {
  id: 'post',
  userId: 'user',
  title: 'Post',
  status: 'posted',
  createdAt: '2026-04-01T12:00:00.000Z',
  updatedAt: '2026-04-01T12:00:00.000Z',
  tags: [],
};

function post(id: string, postedAt: string): TikTokPost {
  return {
    ...basePost,
    id,
    title: id,
    postedAt,
  };
}

describe('streak utilities', () => {
  it('groups only posted TikToks by posted day', () => {
    const groups = groupPostedPostsByDay([
      post('one', '2026-04-03T10:00:00.000Z'),
      post('two', '2026-04-03T18:00:00.000Z'),
      { ...basePost, id: 'draft', status: 'draft', postedAt: undefined },
    ]);

    expect(groups['2026-04-03']).toHaveLength(2);
    expect(Object.keys(groups)).toEqual(['2026-04-03']);
  });

  it('calculates the current sharing streak from today backwards', () => {
    const streak = calculateCurrentSharingStreak(
      [
        post('today', '2026-04-29T10:00:00.000Z'),
        post('yesterday', '2026-04-28T10:00:00.000Z'),
        post('gap', '2026-04-26T10:00:00.000Z'),
      ],
      new Date('2026-04-29T12:00:00.000Z'),
    );

    expect(streak).toBe(2);
  });

  it('finds the best sharing streak for the selected year', () => {
    const best = findBestSharingStreak(
      [
        post('one', '2026-04-01T10:00:00.000Z'),
        post('two', '2026-04-02T10:00:00.000Z'),
        post('three', '2026-04-03T10:00:00.000Z'),
        post('other-year', '2025-04-04T10:00:00.000Z'),
      ],
      2026,
    );

    expect(best.length).toBe(3);
    expect(best.dayKeys).toEqual(['2026-04-01', '2026-04-02', '2026-04-03']);
  });

  it('builds a 7-column month grid with leading and trailing days', () => {
    const grid = buildMonthCalendar([post('shared', '2026-04-03T10:00:00.000Z')], new Date('2026-04-15T12:00:00.000Z'), [
      '2026-04-03',
    ]);

    expect(grid.length % 7).toBe(0);
    expect(grid[0].key).toBe('2026-03-29');
    expect(grid.find((day) => day.key === '2026-04-03')?.isPostedDay).toBe(true);
    expect(grid.find((day) => day.key === '2026-04-03')?.isBestStreakDay).toBe(true);
  });
});
