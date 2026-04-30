'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  startOfWeek,
  endOfWeek,
  addMonths,
  subMonths,
} from 'date-fns';
import { usePosts, useDueReminders } from '@echo/shared';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const STATUS_DOT: Record<string, string> = {
  posted: '#49B99E',
  scheduled: '#FFB703',
  draft: '#B8AAA0',
};

export default function CalendarPage() {
  const router = useRouter();
  const [current, setCurrent] = useState(new Date());
  const posts = usePosts();
  const reminders = useDueReminders();

  const monthStart = startOfMonth(current);
  const monthEnd = endOfMonth(current);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const postsByDay = useMemo(() => {
    const map = new Map<string, typeof posts.data>();
    (posts.data ?? []).forEach((p) => {
      const d = p.postedAt ?? p.scheduledAt;
      if (!d) return;
      const key = format(new Date(d), 'yyyy-MM-dd');
      map.set(key, [...(map.get(key) ?? []), p]);
    });
    return map;
  }, [posts.data]);

  const remindersByDay = useMemo(() => {
    const map = new Map<string, typeof reminders.data>();
    (reminders.data ?? []).forEach((r) => {
      const key = format(new Date(r.dueAt), 'yyyy-MM-dd');
      map.set(key, [...(map.get(key) ?? []), r]);
    });
    return map;
  }, [reminders.data]);

  const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary-dark">Schedule</p>
        <h1 className="text-3xl font-extrabold text-ink mt-1">Calendar</h1>
      </div>

      <Card>
        {/* Month nav */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => setCurrent((d) => subMonths(d, 1))} className="p-1.5 rounded-md hover:bg-surface-alt transition-colors">
            <ChevronLeft size={18} />
          </button>
          <h2 className="font-extrabold text-ink text-lg">{format(current, 'MMMM yyyy')}</h2>
          <button onClick={() => setCurrent((d) => addMonths(d, 1))} className="p-1.5 rounded-md hover:bg-surface-alt transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 mb-1">
          {WEEKDAYS.map((d) => (
            <div key={d} className="text-center text-xs font-semibold text-muted py-1">{d}</div>
          ))}
        </div>

        {/* Day grid */}
        <div className="grid grid-cols-7 gap-px bg-border">
          {days.map((day) => {
            const key = format(day, 'yyyy-MM-dd');
            const dayPosts = postsByDay.get(key) ?? [];
            const dayReminders = remindersByDay.get(key) ?? [];
            const isToday = isSameDay(day, new Date());
            const isCurrentMonth = isSameMonth(day, current);

            return (
              <div
                key={key}
                className={cn(
                  'bg-surface min-h-[72px] p-1.5 flex flex-col gap-1 cursor-pointer hover:bg-surface-alt transition-colors',
                  !isCurrentMonth && 'opacity-40'
                )}
              >
                <span
                  className={cn(
                    'text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full self-end',
                    isToday ? 'bg-primary text-white' : 'text-ink'
                  )}
                >
                  {format(day, 'd')}
                </span>
                {dayPosts.slice(0, 2).map((p) => (
                  <div
                    key={p.id}
                    onClick={() => router.push(`/post/${p.id}`)}
                    className="flex items-center gap-1 text-[10px] leading-tight rounded px-1 py-0.5 font-medium text-ink overflow-hidden"
                    style={{ backgroundColor: STATUS_DOT[p.status] + '30', borderLeft: `2px solid ${STATUS_DOT[p.status]}` }}
                  >
                    {p.thumbnailUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.thumbnailUrl}
                        alt=""
                        className="w-4 h-4 rounded object-cover shrink-0"
                      />
                    ) : null}
                    <span className="truncate">{p.title}</span>
                  </div>
                ))}
                {dayReminders.slice(0, 1).map((r) => (
                  <div key={r.id} className="text-[10px] rounded px-1 py-0.5 truncate font-medium text-ink bg-amber/20 border-l-2 border-amber">
                    {r.title}
                  </div>
                ))}
                {dayPosts.length + dayReminders.length > 2 && (
                  <span className="text-[9px] text-muted font-semibold">+{dayPosts.length + dayReminders.length - 2} more</span>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {Object.entries({ Posted: '#49B99E', Scheduled: '#FFB703', Draft: '#B8AAA0', Reminder: '#FFB703' }).map(([label, color]) => (
          <div key={label} className="flex items-center gap-1.5 text-xs text-muted">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
}
