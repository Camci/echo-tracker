import { Redirect } from 'expo-router';

import { useBootstrapProfile } from '@/hooks/useTrackerData';

export default function Index() {
  const { data: profile, isLoading } = useBootstrapProfile();

  if (isLoading) {
    return null;
  }

  return <Redirect href={profile ? '/(tabs)' : '/(auth)/sign-in'} />;
}
