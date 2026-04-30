import { Image, StyleSheet, Text, View } from 'react-native';

import { TikTokPost } from '@/domain/types';
import { colors, radius, spacing, typography } from '@/design/tokens';

import { DashboardCard } from './DashboardCard';

type PostCardProps = {
  post: TikTokPost;
  metric?: string;
  onPress?: () => void;
};

const statusColors = {
  draft: colors.faint,
  scheduled: colors.amber,
  posted: colors.mint,
};

export function PostCard({ post, metric, onPress }: PostCardProps) {
  return (
    <DashboardCard accent={statusColors[post.status]} onPress={onPress}>
      <View style={styles.row}>
        <View style={styles.thumbnail}>
          {post.thumbnailUrl ? <Image source={{ uri: post.thumbnailUrl }} style={styles.image} /> : <Text style={styles.thumbnailText}>TikTok</Text>}
        </View>
        <View style={styles.body}>
          <View style={styles.statusRow}>
            <View style={[styles.dot, { backgroundColor: statusColors[post.status] }]} />
            <Text style={styles.status}>{post.status}</Text>
          </View>
          <Text style={styles.title}>{post.title}</Text>
          {post.caption ? <Text style={styles.caption} numberOfLines={2}>{post.caption}</Text> : null}
          {metric ? <Text style={styles.metric}>{metric}</Text> : null}
        </View>
      </View>
    </DashboardCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  thumbnail: {
    width: 92,
    height: 122,
    borderRadius: radius.md,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  thumbnailText: {
    ...typography.caption,
    color: colors.white,
  },
  body: {
    flex: 1,
    gap: spacing.sm,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  status: {
    ...typography.caption,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  title: {
    ...typography.cardTitle,
    color: colors.ink,
  },
  caption: {
    ...typography.body,
    color: colors.muted,
  },
  metric: {
    ...typography.caption,
    color: colors.primaryDark,
  },
});
