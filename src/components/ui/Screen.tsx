import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { layoutStyles } from '@/design/styles';
import { colors, spacing } from '@/design/tokens';
import { appMode } from '@/services/container';

type ScreenProps = PropsWithChildren<{
  eyebrow?: string;
  title: string;
  subtitle?: string;
}>;

export function Screen({ eyebrow, title, subtitle, children }: ScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView style={layoutStyles.screen} contentContainerStyle={[styles.scroll, { paddingTop: insets.top }]}>
      <View style={layoutStyles.header}>
        {eyebrow ? <Text style={layoutStyles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={layoutStyles.title}>{title}</Text>
        {subtitle ? <Text style={layoutStyles.subtitle}>{subtitle}</Text> : null}
        <Text style={styles.mode}>{appMode === 'supabase' ? 'Supabase connected' : 'Demo mode until Supabase env is set'}</Text>
      </View>
      <View style={layoutStyles.content}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: spacing.xxxl,
  },
  mode: {
    color: colors.faint,
    fontSize: 12,
    fontWeight: '700',
  },
});
