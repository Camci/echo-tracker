import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Button, Screen, TextField } from '@/components/ui';
import { useAuthActions } from '@/hooks/useTrackerData';

export default function ProfileScreen() {
  const [displayName, setDisplayName] = useState('Creator Studio');
  const [tiktokHandle, setTiktokHandle] = useState('@summerstudio');
  const { updateProfile } = useAuthActions();

  const save = async () => {
    try {
      await updateProfile.mutateAsync({
        displayName,
        tiktokHandle,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      router.replace('/(tabs)');
    } catch (error) {
      Alert.alert('Profile failed', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  return (
    <Screen eyebrow="Setup" title="Make the tracker yours" subtitle="This profile powers reminders, dashboard copy, and future AI summaries.">
      <View style={{ gap: 12 }}>
        <TextField label="Display name" value={displayName} onChangeText={setDisplayName} />
        <TextField label="TikTok handle" value={tiktokHandle} onChangeText={setTiktokHandle} autoCapitalize="none" />
        <Button label="Finish setup" onPress={save} disabled={updateProfile.isPending} />
      </View>
    </Screen>
  );
}
