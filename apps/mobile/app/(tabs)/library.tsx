import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { PostCard } from '@/components/cards';
import { Button, EmptyState, Screen, SegmentedControl, TextField } from '@/components/ui';
import { PostStatus } from '@/domain/types';
import { useMetricActions, useMetrics, usePostActions, usePosts } from '@/hooks/useTrackerData';
import { formatCompactNumber, formatPercent } from '@/utils/format';

const statusOptions: { label: string; value: PostStatus }[] = [
  { label: 'Draft', value: 'draft' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Posted', value: 'posted' },
];

export default function LibraryScreen() {
  const posts = usePosts();
  const metrics = useMetrics();
  const { createPost } = usePostActions();
  const addMetrics = useMetricActions();
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [status, setStatus] = useState<PostStatus>('draft');

  const submitPost = async () => {
    if (!title.trim()) {
      Alert.alert('Add a title', 'A short working title keeps the library easy to scan.');
      return;
    }

    await Haptics.selectionAsync();
    await createPost.mutateAsync({
      title,
      caption,
      status,
      scheduledAt: status === 'scheduled' ? new Date().toISOString() : undefined,
      postedAt: status === 'posted' ? new Date().toISOString() : undefined,
    });
    setTitle('');
    setCaption('');
    setStatus('draft');
  };

  const quickMetricUpdate = async (postId: string) => {
    const current = metrics.data?.[postId];
    await addMetrics.mutateAsync({
      postId,
      views: (current?.views ?? 1000) + 500,
      likes: (current?.likes ?? 80) + 40,
      comments: (current?.comments ?? 5) + 3,
      shares: (current?.shares ?? 3) + 2,
      saves: (current?.saves ?? 8) + 5,
      notes: 'Quick update from library card.',
    });
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return (
    <Screen eyebrow="Post library" title="Large visual post cards" subtitle="Track draft, scheduled, and posted content in one private library.">
      <View style={{ gap: 12 }}>
        <TextField label="Post title" value={title} onChangeText={setTitle} placeholder="e.g. Hook test with three openings" />
        <TextField label="Caption notes" value={caption} onChangeText={setCaption} placeholder="What is this post trying to prove?" />
        <SegmentedControl options={statusOptions} value={status} onChange={setStatus} />
        <Button label="Add post" onPress={submitPost} disabled={createPost.isPending} />
      </View>

      {posts.data?.length ? (
        posts.data.map((post) => {
          const latest = metrics.data?.[post.id];
          const metric = latest ? `${formatCompactNumber(latest.views)} views, ${formatPercent(latest.engagementRate)} ER` : 'Tap to update metrics';
          return (
            <PostCard
              key={post.id}
              post={post}
              metric={metric}
              onPress={() => {
                quickMetricUpdate(post.id);
                router.push(`/post/${post.id}`);
              }}
            />
          );
        })
      ) : (
        <EmptyState title="No posts yet" body="Add your first TikTok idea, draft, or scheduled post to start tracking progress." />
      )}
    </Screen>
  );
}
