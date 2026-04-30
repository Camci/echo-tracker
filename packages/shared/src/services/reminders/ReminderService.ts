import { Reminder } from '../../domain/types';

export interface ReminderService {
  listDueReminders(): Promise<Reminder[]>;
  scheduleMetricReminder(postId: string, dueAt: string): Promise<Reminder>;
  completeReminder(id: string): Promise<void>;
}
