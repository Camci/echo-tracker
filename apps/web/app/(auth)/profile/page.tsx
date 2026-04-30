'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useAuthActions } from '@echo/shared';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';

export default function ProfilePage() {
  const router = useRouter();
  const { updateProfile } = useAuthActions();
  const [displayName, setDisplayName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfile.mutateAsync({ displayName });
      router.push('/dashboard');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save profile');
    }
  };

  return (
    <Card title="Set up your profile" eyebrow="Almost there">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Display name"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Creator Studio"
          required
        />
        <Button type="submit" disabled={updateProfile.isPending} className="w-full mt-2">
          {updateProfile.isPending ? 'Saving…' : 'Continue'}
        </Button>
      </form>
    </Card>
  );
}
