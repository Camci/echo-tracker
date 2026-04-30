import { useState } from 'react';
import { Alert, View } from 'react-native';

import { CampaignSummaryCard } from '@/components/cards';
import { Button, EmptyState, Screen, TextField } from '@/components/ui';
import { colors } from '@/design/tokens';
import { useCampaignActions, useCampaigns } from '@/hooks/useTrackerData';

export default function CampaignsScreen() {
  const campaigns = useCampaigns();
  const { createCampaign, createFolder } = useCampaignActions();
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');

  const addCampaign = async () => {
    if (!name.trim()) {
      Alert.alert('Name the campaign', 'Campaign cards need a clear label.');
      return;
    }

    const folder = await createFolder.mutateAsync({ name: `${name} folder`, color: colors.lavender });
    await createCampaign.mutateAsync({
      name,
      goal,
      color: colors.primary,
      folderId: folder.id,
      startsAt: new Date().toISOString(),
    });
    setName('');
    setGoal('');
  };

  return (
    <Screen eyebrow="Campaigns" title="Folders with momentum" subtitle="Group posts by launch, series, or experiment and see progress at a glance.">
      <View style={{ gap: 12 }}>
        <TextField label="Campaign name" value={name} onChangeText={setName} placeholder="Summer Launch" />
        <TextField label="Goal" value={goal} onChangeText={setGoal} placeholder="Grow awareness before drop day" />
        <Button label="Create campaign and folder" onPress={addCampaign} disabled={createCampaign.isPending || createFolder.isPending} />
      </View>
      {campaigns.data?.length ? (
        campaigns.data.map((campaign) => <CampaignSummaryCard key={campaign.id} campaign={campaign} />)
      ) : (
        <EmptyState title="No campaigns yet" body="Create a folder-backed campaign to track post count, published progress, and total views." />
      )}
    </Screen>
  );
}
