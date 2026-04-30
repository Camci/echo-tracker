import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/design/tokens';
import { supabase } from '@/infrastructure/supabase/client';
import { services } from '@/services/container';
import { useSessionStore } from '@/state/sessionStore';

export default function AuthCallbackScreen() {
  const url = Linking.useURL();
  const setProfile = useSessionStore((state) => state.setProfile);
  const [message, setMessage] = useState('Confirming your email...');

  useEffect(() => {
    async function completeAuth() {
      if (!url) {
        return;
      }

      const parsed = Linking.parse(url);
      const hashParams = parseHashParams(url);
      const code = getStringParam(parsed.queryParams?.code) ?? hashParams.code;
      const accessToken = getStringParam(parsed.queryParams?.access_token) ?? hashParams.access_token;
      const refreshToken = getStringParam(parsed.queryParams?.refresh_token) ?? hashParams.refresh_token;

      try {
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            throw error;
          }
        } else if (accessToken && refreshToken) {
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (error) {
            throw error;
          }
        }

        const profile = await services.auth.getCurrentProfile();
        setProfile(profile);
        router.replace(profile ? '/(tabs)' : '/(auth)/profile');
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Email confirmation failed. Please try signing in again.');
      }
    }

    completeAuth();
  }, [setProfile, url]);

  return (
    <View style={styles.screen}>
      <ActivityIndicator color={colors.primary} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

function getStringParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseHashParams(url: string) {
  const hash = url.split('#')[1];
  if (!hash) {
    return {} as Record<string, string>;
  }

  return Object.fromEntries(new URLSearchParams(hash));
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
    backgroundColor: colors.background,
  },
  message: {
    ...typography.body,
    color: colors.muted,
    textAlign: 'center',
  },
});
