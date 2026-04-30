import { ReminderCard } from '@/components/cards';
import { MonthlySharingCalendar } from '@/components/calendar';
import { EmptyState, Screen } from '@/components/ui';
import { useDueReminders, usePosts } from '@/hooks/useTrackerData';

export default function CalendarScreen() {
  const posts = usePosts();
  const reminders = useDueReminders();
  const planned = (posts.data ?? [])
    .filter((post) => post.scheduledAt || post.postedAt)
    .sort((a, b) => new Date(a.scheduledAt ?? a.postedAt ?? a.createdAt).getTime() - new Date(b.scheduledAt ?? b.postedAt ?? b.createdAt).getTime());

  return (
    <Screen eyebrow="Calendar" title="Plan the next publish" subtitle="A card-based content calendar for scheduled posts, posted dates, and daily reminders.">
      <ReminderCard reminders={reminders.data ?? []} />
      {planned.length ? (
        <MonthlySharingCalendar posts={planned} />
      ) : (
        <EmptyState title="Nothing scheduled" body="Schedule a post from the library to start building your weekly content calendar." />
      )}
    </Screen>
  );
}
