import { AiTask, AiTaskType } from '../../domain/types';

export type AiTaskInput = {
  type: AiTaskType;
  prompt: string;
};

export interface AiService {
  createTask(input: AiTaskInput): Promise<AiTask>;
  listTasks(): Promise<AiTask[]>;
}
