import { ReminderService } from '../../services/reminders/ReminderService';

import { supabase } from './client';
import { mapReminder } from './mappers';

export class SupabaseReminderService implements ReminderService {
  async listDueReminders() {
    const { data, error } = await supabase
      .from('reminders')
      .select('*')
      .is('completed_at', null)
      .lte('due_at', new Date().toISOString())
      .order('due_at', { ascending: true });

    if (error) {
      throw error;
    }

    return (data ?? []).map(mapReminder);
  }

  async scheduleMetricReminder(postId: string, dueAt: string) {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      throw new Error('Not signed in');
    }

    const { data, error } = await supabase
      .from('reminders')
      .insert({
        user_id: userData.user.id,
        post_id: postId,
        type: 'metric_update',
        title: 'Update post metrics',
        due_at: dueAt,
      })
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    return mapReminder(data);
  }

  async completeReminder(id: string) {
    const { error } = await supabase.from('reminders').update({ completed_at: new Date().toISOString() }).eq('id', id);
    if (error) {
      throw error;
    }
  }
}
