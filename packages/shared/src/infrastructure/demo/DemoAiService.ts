import { AiTask } from '../../domain/types';
import { AiService, AiTaskInput } from '../../services/ai/AiService';

import { demoAiTasks, demoUserId } from './demoData';

export class DemoAiService implements AiService {
  private tasks = [...demoAiTasks];

  async createTask(input: AiTaskInput): Promise<AiTask> {
    const task: AiTask = {
      id: `ai-${Date.now()}`,
      userId: demoUserId,
      type: input.type,
      prompt: input.prompt,
      status: 'queued',
      createdAt: new Date().toISOString(),
      result: 'Queued for the AI assistant workflow.',
    };

    this.tasks = [task, ...this.tasks];
    return task;
  }

  async listTasks() {
    return this.tasks;
  }
}
