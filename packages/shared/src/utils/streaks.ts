import { addDays, endOfMonth, format, getDay, isSameDay, isSameMonth, startOfMonth } from 'date-fns';

import { TikTokPost } from '../domain/types';

export type PostsByDay = Record<string, TikTokPost[]>;

export type MonthCalendarDay = {
  date: Date;
  key: string;
  isCurrentMonth: boolean;
  posts: TikTokPost[];
  isPostedDay: boolean;
  isBestStreakDay: boolean;
};

export function getPostShareDate(post: TikTokPost) {
  return post.status === 'posted' && post.postedAt ? new Date(post.postedAt) : null;
}

export function toDayKey(date: Date) {
  return format(date, 'yyyy-MM-dd');
}

export function groupPostedPostsByDay(posts: TikTokPost[]): PostsByDay {
  return posts.reduce<PostsByDay>((groups, post) => {
    const date = getPostShareDate(post);

    if (!date) {
      return groups;
    }

    const key = toDayKey(date);
    groups[key] = [...(groups[key] ?? []), post];
    return groups;
  }, {});
}

export function calculateCurrentSharingStreak(posts: TikTokPost[], now = new Date()) {
  const postedDays = new Set(Object.keys(groupPostedPostsByDay(posts)));
  const cursor = new Date(now);
  let streak = 0;

  while (postedDays.has(toDayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function findBestSharingStreak(posts: TikTokPost[], year = new Date().getFullYear()) {
  const postedDays = Object.keys(groupPostedPostsByDay(posts))
    .filter((key) => new Date(`${key}T00:00:00`).getFullYear() === year)
    .sort();

  let bestLength = 0;
  let bestKeys: string[] = [];
  let currentKeys: string[] = [];

  postedDays.forEach((key) => {
    const previousKey = currentKeys[currentKeys.length - 1];
    const isConsecutive = previousKey ? differenceInDaysFromKeys(key, previousKey) === 1 : false;

    currentKeys = isConsecutive ? [...currentKeys, key] : [key];

    if (currentKeys.length > bestLength) {
      bestLength = currentKeys.length;
      bestKeys = currentKeys;
    }
  });

  return {
    length: bestLength,
    dayKeys: bestKeys,
  };
}

export function buildMonthCalendar(posts: TikTokPost[], monthDate: Date, bestStreakKeys: string[] = []): MonthCalendarDay[] {
  const monthStart = startOfMonth(monthDate);
  const monthEnd = endOfMonth(monthDate);
  const visibleStart = addDays(monthStart, -getDay(monthStart));
  const visibleEnd = addDays(monthEnd, 6 - getDay(monthEnd));
  const groups = groupPostedPostsByDay(posts);
  const bestSet = new Set(bestStreakKeys);
  const days: MonthCalendarDay[] = [];

  let cursor = visibleStart;
  while (cursor <= visibleEnd) {
    const date = new Date(cursor);
    const key = toDayKey(date);
    const dayPosts = groups[key] ?? [];

    days.push({
      date,
      key,
      posts: dayPosts,
      isCurrentMonth: isSameMonth(date, monthDate),
      isPostedDay: dayPosts.length > 0,
      isBestStreakDay: bestSet.has(key),
    });

    cursor = addDays(cursor, 1);
  }

  return days;
}

export function getRecentPostedPosts(posts: TikTokPost[], limit = 3) {
  return posts
    .filter((post) => getPostShareDate(post))
    .sort((a, b) => {
      const aDate = getPostShareDate(a)?.getTime() ?? 0;
      const bDate = getPostShareDate(b)?.getTime() ?? 0;
      return bDate - aDate;
    })
    .slice(0, limit);
}

export function getWeekActivity(posts: TikTokPost[], now = new Date()) {
  const groups = groupPostedPostsByDay(posts);
  const weekStart = addDays(now, -getDay(now));

  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(weekStart, index);
    return {
      key: toDayKey(date),
      label: format(date, 'EEEEE'),
      isToday: isSameDay(date, now),
      posts: groups[toDayKey(date)] ?? [],
    };
  });
}

function differenceInDaysFromKeys(nextKey: string, previousKey: string) {
  const next = new Date(`${nextKey}T00:00:00`);
  const previous = new Date(`${previousKey}T00:00:00`);
  return Math.round((next.getTime() - previous.getTime()) / 86_400_000);
}
