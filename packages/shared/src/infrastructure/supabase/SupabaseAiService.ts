import { AiTask } from '../../domain/types';
import { AiService, AiTaskInput } from '../../services/ai/AiService';

import { supabase } from './client';

export class SupabaseAiService implements AiService {
  async createTask(input: AiTaskInput): Promise<AiTask> {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      throw new Error('Not signed in');
    }

    const { data, error } = await supabase
      .from('ai_tasks')
      .insert({ user_id: userData.user.id, type: input.type, prompt: input.prompt })
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    return mapAiTask(data);
  }

  async listTasks() {
    const { data, error } = await supabase.from('ai_tasks').select('*').order('created_at', { ascending: false });
    if (error) {
      throw error;
    }

    return (data ?? []).map(mapAiTask);
  }
}

function mapAiTask(row: Record<string, any>): AiTask {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    prompt: row.prompt,
    status: row.status,
    result: row.result ?? undefined,
    createdAt: row.created_at,
  };
}
