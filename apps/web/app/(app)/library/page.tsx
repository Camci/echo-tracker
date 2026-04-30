'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { usePosts, usePostActions, useMetricActions, PostInput, PostStatus } from '@echo/shared';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Card, EmptyState } from '@/components/ui/Card';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { PostCard } from '@/components/cards/PostCard';

const STATUS_OPTIONS: PostStatus[] = ['draft', 'scheduled', 'posted'];

export default function LibraryPage() {
  const router = useRouter();
  const posts = usePosts();
  const postActions = usePostActions();
  const addMetrics = useMetricActions();

  const [filter, setFilter] = useState<PostStatus | 'all'>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [tiktokUrl, setTiktokUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [status, setStatus] = useState<PostStatus>('draft');
  const [scheduledAt, setScheduledAt] = useState('');

  const filtered = (posts.data ?? []).filter((p) => filter === 'all' || p.status === filter);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      await postActions.createPost.mutateAsync({
        title: title.trim(),
        caption: caption.trim() || undefined,
        tiktokUrl: tiktokUrl.trim() || undefined,
        thumbnailUrl: thumbnailUrl.trim() || undefined,
        status,
        scheduledAt: scheduledAt || undefined,
      } as PostInput);
      setTitle(''); setCaption(''); setTiktokUrl(''); setThumbnailUrl(''); setStatus('draft'); setScheduledAt('');
      setShowCreate(false);
      toast.success('Post created');
    } catch {
      toast.error('Failed to create post');
    }
  };

  const handleQuickMetric = async (postId: string) => {
    try {
      await addMetrics.mutateAsync({ postId, views: 100, likes: 10, comments: 2, shares: 1, saves: 3 });
      toast.success('Metrics updated');
    } catch {
      toast.error('Failed to update metrics');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-dark">Content</p>
          <h1 className="text-3xl font-extrabold text-ink mt-1">Post Library</h1>
        </div>
        <Button onClick={() => setShowCreate((v) => !v)} size="sm">
          {showCreate ? 'Cancel' : '+ Add post'}
        </Button>
      </div>

      {showCreate && (
        <Card eyebrow="New post" title="Add a post" accent="#FF4D6D">
          <form onSubmit={handleCreate} className="flex flex-col gap-3">
            <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post title" required />
            <Textarea label="Caption / notes" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Notes, hashtags…" rows={3} />
            <Input label="TikTok URL" type="url" value={tiktokUrl} onChange={(e) => setTiktokUrl(e.target.value)} placeholder="https://www.tiktok.com/@user/video/…" />
            <Input label="Thumbnail URL" type="url" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} placeholder="https://…" />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-ink">Status</label>
              <SegmentedControl options={STATUS_OPTIONS} value={status} onChange={setStatus} />
            </div>
            {status === 'scheduled' && (
              <Input label="Scheduled date" type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
            )}
            <Button type="submit" disabled={postActions.createPost.isPending} className="mt-1">
              {postActions.createPost.isPending ? 'Creating…' : 'Create post'}
            </Button>
          </form>
        </Card>
      )}

      <SegmentedControl
        options={['all', ...STATUS_OPTIONS] as const as any}
        value={filter}
        onChange={setFilter as any}
      />

      {filtered.length === 0 ? (
        <EmptyState title="No posts yet" body="Create your first post to get started." />
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((post) => (
            <div key={post.id} className="flex flex-col gap-1">
              <PostCard post={post} onClick={() => router.push(`/post/${post.id}`)} />
              <Button variant="ghost" size="sm" onClick={() => handleQuickMetric(post.id)} className="self-start text-xs">
                + Quick metric update
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
