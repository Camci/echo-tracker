import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { z } from 'zod';

import { Button, Screen, TextField } from '@/components/ui';
import { colors, spacing, typography } from '@/design/tokens';
import { useAuthActions } from '@/hooks/useTrackerData';

const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export default function SignInScreen() {
  const [email, setEmail] = useState('creator@example.com');
  const [password, setPassword] = useState('password123');
  const [isSignUp, setIsSignUp] = useState(false);
  const { signIn, signUp } = useAuthActions();
  const isPending = signIn.isPending || signUp.isPending;

  const submit = async () => {
    const parsed = authSchema.safeParse({ email, password });
    if (!parsed.success) {
      Alert.alert('Check your details', 'Use a valid email and a password with at least 6 characters.');
      return;
    }

    try {
      if (isSignUp) {
        const profile = await signUp.mutateAsync({
          ...parsed.data,
          displayName: 'Creator Studio',
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });
        if (profile) {
          router.replace('/(auth)/profile');
        } else {
          Alert.alert('Check your email', 'Supabase sent a confirmation link. Open it on this phone to finish signing in.');
        }
      } else {
        await signIn.mutateAsync(parsed.data);
        router.replace('/(tabs)');
      }
    } catch (error) {
      Alert.alert('Authentication failed', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  return (
    <Screen eyebrow="Private tracker" title="Your TikTok command center" subtitle="Plan posts, update metrics manually, and see progress without spreadsheet energy.">
      <View style={styles.card}>
        <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry />
        <Button label={isSignUp ? 'Create account' : 'Sign in'} onPress={submit} disabled={isPending} />
        <Button label={isSignUp ? 'I already have an account' : 'Create new account'} variant="secondary" onPress={() => setIsSignUp((value) => !value)} />
        <Text style={styles.note}>Demo mode signs in instantly until Supabase credentials are configured.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  note: {
    ...typography.caption,
    color: colors.muted,
    textAlign: 'center',
  },
});
