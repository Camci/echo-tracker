import { Reminder } from '../../domain/types';
import { ReminderService } from '../../services/reminders/ReminderService';

import { demoReminders, demoUserId } from './demoData';

export class DemoReminderService implements ReminderService {
  private reminders = [...demoReminders];

  async listDueReminders() {
    const now = Date.now();
    return this.reminders.filter((reminder) => !reminder.completedAt && new Date(reminder.dueAt).getTime() <= now);
  }

  async scheduleMetricReminder(postId: string, dueAt: string): Promise<Reminder> {
    const reminder: Reminder = {
      id: `reminder-${Date.now()}`,
      userId: demoUserId,
      postId,
      type: 'metric_update',
      title: 'Update post metrics',
      dueAt,
    };

    this.reminders = [reminder, ...this.reminders];
    return reminder;
  }

  async completeReminder(id: string) {
    this.reminders = this.reminders.map((reminder) =>
      reminder.id === id ? { ...reminder, completedAt: new Date().toISOString() } : reminder,
    );
  }
}
