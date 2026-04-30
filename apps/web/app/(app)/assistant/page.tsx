'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useAiTasks, useAiActions, AiTaskType, AiTaskInput } from '@echo/shared';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { Card, EmptyState } from '@/components/ui/Card';
import { Badge } from '@/components/ui/SegmentedControl';
import { Sparkles, Clock, CheckCircle, XCircle, Loader } from 'lucide-react';

const TASK_TYPES: { type: AiTaskType; label: string; hint: string }[] = [
  { type: 'caption_helper', label: 'Caption helper', hint: 'Describe your post idea…' },
  { type: 'hashtag_suggestions', label: 'Hashtag suggestions', hint: 'Describe your content niche…' },
  { type: 'post_ideas', label: 'Post ideas', hint: 'Describe your audience or theme…' },
  { type: 'campaign_planner', label: 'Campaign planner', hint: 'Describe your campaign goal…' },
  { type: 'performance_summary', label: 'Performance summary', hint: 'Describe what you want to analyze…' },
  { type: 'anomaly_detection', label: 'Anomaly detection', hint: 'Describe your content patterns…' },
];

const STATUS_ICON = {
  queued: Clock,
  running: Loader,
  completed: CheckCircle,
  failed: XCircle,
};

const STATUS_BADGE: Record<string, 'muted' | 'amber' | 'mint' | 'danger'> = {
  queued: 'muted',
  running: 'amber',
  completed: 'mint',
  failed: 'danger',
};

export default function AssistantPage() {
  const tasks = useAiTasks();
  const addTask = useAiActions();
  const [selectedType, setSelectedType] = useState<AiTaskType>('caption_helper');
  const [prompt, setPrompt] = useState('');

  const selected = TASK_TYPES.find((t) => t.type === selectedType)!;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    try {
      await addTask.mutateAsync({ type: selectedType, prompt: prompt.trim() } as AiTaskInput);
      setPrompt('');
      toast.success('AI task queued');
    } catch {
      toast.error('Failed to queue task');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-primary-dark">AI</p>
        <h1 className="text-3xl font-extrabold text-ink mt-1">AI Assistant</h1>
        <p className="text-sm text-muted mt-1">Queue AI tasks to help plan and optimize your content.</p>
      </div>

      <Card accent="#4E8DF5" eyebrow="New task">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-ink">Task type</label>
            <div className="flex flex-wrap gap-2">
              {TASK_TYPES.map(({ type, label }) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`px-3 py-1.5 rounded-pill text-sm font-semibold transition-colors duration-quick ${
                    selectedType === type
                      ? 'bg-ink text-white'
                      : 'bg-surface-alt text-muted hover:text-ink border border-border'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <Textarea
            label="Your prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={selected.hint}
            rows={4}
            required
          />
          <Button type="submit" disabled={addTask.isPending}>
            <Sparkles size={15} className="mr-2" />
            {addTask.isPending ? 'Queuing…' : 'Queue AI task'}
          </Button>
        </form>
      </Card>

      <div className="flex flex-col gap-3">
        <h2 className="font-bold text-ink text-sm uppercase tracking-wider">Task history</h2>
        {(tasks.data ?? []).length === 0 ? (
          <EmptyState title="No tasks yet" body="Queue your first AI task above." />
        ) : (
          (tasks.data ?? []).map((task) => {
            const Icon = STATUS_ICON[task.status];
            return (
              <Card key={task.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2 flex-1 min-w-0">
                    <Icon size={16} className={cn('shrink-0 mt-0.5', task.status === 'running' && 'animate-spin')} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink">
                        {TASK_TYPES.find((t) => t.type === task.type)?.label ?? task.type}
                      </p>
                      <p className="text-xs text-muted mt-0.5 line-clamp-2">{task.prompt}</p>
                      {task.result && (
                        <p className="text-sm text-ink mt-2 whitespace-pre-wrap">{task.result}</p>
                      )}
                    </div>
                  </div>
                  <Badge color={STATUS_BADGE[task.status]}>{task.status}</Badge>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
