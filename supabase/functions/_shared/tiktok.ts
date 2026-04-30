// @ts-nocheck
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

export const profileFields = [
  'open_id',
  'union_id',
  'avatar_url',
  'display_name',
  'username',
  'profile_deep_link',
  'follower_count',
  'following_count',
  'likes_count',
  'video_count',
];

export const videoFields = ['id', 'title', 'video_description', 'cover_image_url', 'embed_link', 'create_time', 'like_count', 'comment_count', 'share_count', 'view_count'];

export function createAdminClient() {
  return createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));
}

export async function getAuthenticatedUser(req: Request, supabase: ReturnType<typeof createAdminClient>) {
  const authHeader = req.headers.get('Authorization') ?? '';
  const token = authHeader.replace('Bearer ', '');

  if (!token) {
    throw new Error('Missing Authorization header.');
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    throw error ?? new Error('Not signed in.');
  }

  return data.user;
}

export function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

export async function fetchTikTokProfile(accessToken: string) {
  const response = await fetch(`https://open.tiktokapis.com/v2/user/info/?fields=${profileFields.join(',')}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`TikTok user info failed: ${await response.text()}`);
  }

  const payload = await response.json();
  return payload.data?.user ?? payload.data ?? {};
}

export function mapPublicConnection(row: Record<string, unknown>) {
  return {
    userId: row.user_id,
    openId: row.open_id,
    unionId: row.union_id ?? undefined,
    displayName: row.display_name ?? undefined,
    username: row.username ?? undefined,
    avatarUrl: row.avatar_url ?? undefined,
    profileDeepLink: row.profile_deep_link ?? undefined,
    followerCount: row.follower_count ?? undefined,
    followingCount: row.following_count ?? undefined,
    likesCount: row.likes_count ?? undefined,
    videoCount: row.video_count ?? undefined,
    scopes: row.scopes ?? [],
    tokenExpiresAt: row.token_expires_at ?? undefined,
    lastSyncedAt: row.last_synced_at ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function parseScopes(scope: string | string[] | undefined) {
  if (Array.isArray(scope)) {
    return scope;
  }

  return (scope ?? '')
    .split(/[,\s]+/)
    .map((value) => value.trim())
    .filter(Boolean);
}

export function expiresAt(seconds: number | undefined) {
  return seconds ? new Date(Date.now() + seconds * 1000).toISOString() : undefined;
}
