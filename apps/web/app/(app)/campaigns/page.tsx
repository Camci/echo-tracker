'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { useCampaigns, useCampaignActions } from '@echo/shared';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, EmptyState } from '@/components/ui/Card';
import { CampaignCard } from '@/components/cards/CampaignCard';

const CAMPAIGN_COLORS = ['#8C7CF0', '#49B99E', '#FF4D6D', '#FFB703', '#4E8DF5'];

export default function CampaignsPage() {
  const campaigns = useCampaigns();
  const { createCampaign, createFolder } = useCampaignActions();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const color = CAMPAIGN_COLORS[Math.floor(Math.random() * CAMPAIGN_COLORS.length)];
      const folder = await createFolder.mutateAsync({ name: name.trim(), color });
      await createCampaign.mutateAsync({ name: name.trim(), goal: goal.trim() || undefined, folderId: folder.id, color });
      setName(''); setGoal('');
      setShowCreate(false);
      toast.success('Campaign created');
    } catch {
      toast.error('Failed to create campaign');
    }
  };

  const isPending = createFolder.isPending || createCampaign.isPending;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-dark">Organize</p>
          <h1 className="text-3xl font-extrabold text-ink mt-1">Campaigns</h1>
        </div>
        <Button onClick={() => setShowCreate((v) => !v)} size="sm">
          {showCreate ? 'Cancel' : '+ New campaign'}
        </Button>
      </div>

      {showCreate && (
        <Card eyebrow="New campaign" accent="#8C7CF0">
          <form onSubmit={handleCreate} className="flex flex-col gap-3">
            <Input label="Campaign name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Summer Launch" required />
            <Input label="Goal (optional)" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Reach 100k views" />
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Creating…' : 'Create campaign'}
            </Button>
          </form>
        </Card>
      )}

      {campaigns.data?.length === 0 ? (
        <EmptyState title="No campaigns yet" body="Group your posts into campaigns to track performance." />
      ) : (
        <div className="flex flex-col gap-3">
          {(campaigns.data ?? []).map((c) => <CampaignCard key={c.id} campaign={c} />)}
        </div>
      )}
    </div>
  );
}
