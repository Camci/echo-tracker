'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { toast } from 'sonner';
import { usePost, usePostActions, useMetricActions, useMetrics, PostStatus } from '@echo/shared';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Card, EmptyState } from '@/components/ui/Card';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Badge } from '@/components/ui/SegmentedControl';
import { formatCompactNumber, formatPercent } from '@echo/shared';
import { ArrowLeft } from 'lucide-react';

const STATUS_OPTIONS: PostStatus[] = ['draft', 'scheduled', 'posted'];
const STATUS_BADGE: Record<string, 'muted' | 'amber' | 'mint'> = { draft: 'muted', scheduled: 'amber', posted: 'mint' };

export default function PostDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const post = usePost(id);
  const { updatePost } = usePostActions();
  const addMetrics = useMetricActions();
  const allMetrics = useMetrics();

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [status, setStatus] = useState<PostStatus>('draft');
  const [views, setViews] = useState('');
  const [likes, setLikes] = useState('');
  const [comments, setComments] = useState('');
  const [shares, setShares] = useState('');
  const [saves, setSaves] = useState('');

  const p = post.data;
  const snapshot = p ? allMetrics.data?.[p.id] : undefined;

  const startEdit = () => {
    if (!p) return;
    setTitle(p.title);
    setCaption(p.caption ?? '');
    setStatus(p.status);
    setEditing(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updatePost.mutateAsync({ id, input: { title, caption: caption || undefined, status } });
      setEditing(false);
      toast.success('Post updated');
    } catch {
      toast.error('Failed to update post');
    }
  };

  const handleAddMetrics = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addMetrics.mutateAsync({
        postId: id,
        views: Number(views) || 0,
        likes: Number(likes) || 0,
        comments: Number(comments) || 0,
        shares: Number(shares) || 0,
        saves: Number(saves) || 0,
      });
      setViews(''); setLikes(''); setComments(''); setShares(''); setSaves('');
      toast.success('Metrics saved');
    } catch {
      toast.error('Failed to save metrics');
    }
  };

  if (post.isLoading) {
    return <div className="flex items-center justify-center h-40 text-muted text-sm">Loading…</div>;
  }
  if (!p) {
    return <EmptyState title="Post not found" body="This post doesn't exist." />;
  }

  return (
    <div className="flex flex-col gap-4">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm font-semibold text-primary-dark hover:underline self-start">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-dark">Post</p>
          <h1 className="text-2xl font-extrabold text-ink mt-1 leading-tight">{p.title}</h1>
          {p.caption && <p className="text-sm text-muted mt-1">{p.caption}</p>}
        </div>
        <Badge color={STATUS_BADGE[p.status]}>{p.status}</Badge>
      </div>

      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={startEdit}>Edit post</Button>
      </div>

      {editing && (
        <Card accent="#FF4D6D" eyebrow="Edit post">
          <form onSubmit={handleUpdate} className="flex flex-col gap-3">
            <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <Textarea label="Caption" value={caption} onChange={(e) => setCaption(e.target.value)} rows={3} />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-ink">Status</label>
              <SegmentedControl options={STATUS_OPTIONS} value={status} onChange={setStatus} />
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={updatePost.isPending}>
                {updatePost.isPending ? 'Saving…' : 'Save'}
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Current metrics */}
      {snapshot && (
        <Card accent="#49B99E" eyebrow="Latest metrics">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              ['Views', formatCompactNumber(snapshot.views)],
              ['Likes', formatCompactNumber(snapshot.likes)],
              ['Comments', formatCompactNumber(snapshot.comments)],
              ['Shares', formatCompactNumber(snapshot.shares)],
              ['Saves', formatCompactNumber(snapshot.saves)],
              ['Engagement', formatPercent(snapshot.engagementRate)],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col gap-0.5">
                <span className="text-xs text-muted">{label}</span>
                <span className="text-xl font-extrabold text-ink">{value}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Add metrics form */}
      <Card accent="#8C7CF0" eyebrow="Log metrics" title="Add a metric snapshot">
        <form onSubmit={handleAddMetrics} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              ['Views', views, setViews],
              ['Likes', likes, setLikes],
              ['Comments', comments, setComments],
              ['Shares', shares, setShares],
              ['Saves', saves, setSaves],
            ].map(([label, val, setter]) => (
              <Input
                key={label as string}
                label={label as string}
                type="number"
                min="0"
                value={val as string}
                onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                placeholder="0"
              />
            ))}
          </div>
          <Button type="submit" disabled={addMetrics.isPending}>
            {addMetrics.isPending ? 'Saving…' : 'Save metrics'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
