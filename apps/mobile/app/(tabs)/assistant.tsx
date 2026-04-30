import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { DashboardCard } from '@/components/cards';
import { Button, Screen, SegmentedControl, TextField } from '@/components/ui';
import { AiTaskType } from '@/domain/types';
import { colors, spacing, typography } from '@/design/tokens';
import { useAiActions, useAiTasks } from '@/hooks/useTrackerData';

const taskOptions: { label: string; value: AiTaskType }[] = [
  { label: 'Caption', value: 'caption_helper' },
  { label: 'Ideas', value: 'post_ideas' },
  { label: 'Summary', value: 'performance_summary' },
];

export default function AssistantScreen() {
  const tasks = useAiTasks();
  const createTask = useAiActions();
  const [type, setType] = useState<AiTaskType>('caption_helper');
  const [prompt, setPrompt] = useState('Turn my top performer into three follow-up post ideas.');

  const submit = async () => {
    if (!prompt.trim()) {
      Alert.alert('Add a prompt', 'Tell the assistant what planning or analysis help you need.');
      return;
    }

    await createTask.mutateAsync({ type, prompt });
    setPrompt('');
  };

  return (
    <Screen eyebrow="AI workflow" title="Assistant layer" subtitle="Structured AI tasks for captions, hashtags, ideas, planning, summaries, and anomaly detection.">
      <View style={styles.form}>
        <SegmentedControl options={taskOptions} value={type} onChange={setType} />
        <TextField label="Prompt" value={prompt} onChangeText={setPrompt} multiline style={styles.prompt} />
        <Button label="Queue AI task" onPress={submit} disabled={createTask.isPending} />
      </View>
      {(tasks.data ?? []).map((task) => (
        <DashboardCard key={task.id} title={task.type.replaceAll('_', ' ')} eyebrow={task.status} accent={colors.blue}>
          <Text style={styles.promptText}>{task.prompt}</Text>
          {task.result ? <Text style={styles.result}>{task.result}</Text> : null}
        </DashboardCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  prompt: {
    minHeight: 94,
    paddingTop: spacing.md,
  },
  promptText: {
    ...typography.body,
    color: colors.ink,
  },
  result: {
    ...typography.body,
    color: colors.muted,
  },
});
