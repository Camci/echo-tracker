import { useLocalSearchParams } from 'expo-router';
import { Alert, View } from 'react-native';

import { MetricDeltaCard, PostCard } from '@/components/cards';
import { Button, EmptyState, Screen } from '@/components/ui';
import { useMetricActions, useMetrics, usePost } from '@/hooks/useTrackerData';
import { formatCompactNumber, formatPercent } from '@/utils/format';

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = usePost(id);
  const metrics = useMetrics();
  const addMetrics = useMetricActions();
  const latest = metrics.data?.[id];

  const updateMetrics = async () => {
    try {
      await addMetrics.mutateAsync({
        postId: id,
        views: (latest?.views ?? 0) + 1000,
        likes: (latest?.likes ?? 0) + 120,
        comments: (latest?.comments ?? 0) + 12,
        shares: (latest?.shares ?? 0) + 8,
        saves: (latest?.saves ?? 0) + 22,
        notes: 'Manual update from detail view.',
      });
    } catch (error) {
      Alert.alert('Metric update failed', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  if (!post.data) {
    return (
      <Screen eyebrow="Post" title="Post detail">
        <EmptyState title="Post not found" body="Return to the library and select another post card." />
      </Screen>
    );
  }

  return (
    <Screen eyebrow="Post detail" title={post.data.title} subtitle="Manual metric tracking and performance history start here.">
      <PostCard post={post.data} />
      <View style={{ gap: 12 }}>
        <MetricDeltaCard title="Views" value={latest ? formatCompactNumber(latest.views) : '0'} delta={latest?.viewsDelta} />
        <MetricDeltaCard title="Engagement rate" value={latest ? formatPercent(latest.engagementRate) : '0%'} delta={latest?.engagementDelta} />
        <Button label="Add quick metric snapshot" onPress={updateMetrics} disabled={addMetrics.isPending} />
      </View>
    </Screen>
  );
}
