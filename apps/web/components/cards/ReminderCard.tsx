'use client';

import { Reminder } from '@echo/shared';
import { Card } from '@/components/ui/Card';
import { Bell } from 'lucide-react';

export function ReminderCard({ reminders }: { reminders: Reminder[] }) {
  if (reminders.length === 0) return null;
  return (
    <Card accent="#FFB703" eyebrow="Due soon" title={`${reminders.length} reminder${reminders.length !== 1 ? 's' : ''}`}>
      <ul className="flex flex-col gap-2">
        {reminders.slice(0, 3).map((r) => (
          <li key={r.id} className="flex items-start gap-2 text-sm text-muted">
            <Bell size={14} className="shrink-0 mt-0.5 text-amber" />
            <span>{r.title}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
