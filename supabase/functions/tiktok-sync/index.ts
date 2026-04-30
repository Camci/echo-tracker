// @ts-nocheck
import { corsHeaders, createAdminClient, expiresAt, fetchTikTokProfile, getAuthenticatedUser, jsonResponse, mapPublicConnection, parseScopes, videoFields } from '../_shared/tiktok.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabase = createAdminClient();
    const user = await getAuthenticatedUser(req, supabase);
    const tokenRow = await getTokenRow(supabase, user.id);
    const accessToken = await getUsableAccessToken(supabase, user.id, tokenRow);
    const profile = await fetchTikTokProfile(accessToken);
    const now = new Date().toISOString();

    const { data: connection, error: connectionError } = await supabase
      .from('tiktok_connections')
      .update({
        display_name: profile.display_name,
        username: profile.username,
        avatar_url: profile.avatar_url,
        profile_deep_link: profile.profile_deep_link,
        follower_count: profile.follower_count,
        following_count: profile.following_count,
        likes_count: profile.likes_count,
        video_count: profile.video_count,
        last_synced_at: now,
      })
      .eq('user_id', user.id)
      .select('*')
      .single();

    if (connectionError) {
      throw connectionError;
    }

    const videos = await fetchAllVideos(accessToken);
    let importedPosts = 0;
    let importedMetrics = 0;

    for (const video of videos) {
      const post = await upsertTikTokPost(supabase, user.id, video);
      importedPosts += post.created ? 1 : 0;

      if (hasMetricFields(video)) {
        await insertMetricSnapshot(supabase, user.id, post.id, video);
        importedMetrics += 1;
      }
    }

    return jsonResponse({ connection: mapPublicConnection(connection), importedPosts, importedMetrics });
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'TikTok sync failed.' }, 500);
  }
});

async function getTokenRow(supabase: ReturnType<typeof createAdminClient>, userId: string) {
  const { data, error } = await supabase.schema('private').from('tiktok_connection_tokens').select('*').eq('user_id', userId).single();
  if (error) {
    throw error;
  }

  return data;
}

async function getUsableAccessToken(supabase: ReturnType<typeof createAdminClient>, userId: string, tokenRow: Record<string, unknown>) {
  const expiresAtValue = tokenRow.expires_at ? new Date(tokenRow.expires_at as string).getTime() : 0;
  const refreshAt = Date.now() + 5 * 60 * 1000;

  if (expiresAtValue > refreshAt || !tokenRow.refresh_token) {
    return tokenRow.access_token as string;
  }

  const response = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_key: Deno.env.get('TIKTOK_CLIENT_KEY') ?? '',
      client_secret: Deno.env.get('TIKTOK_CLIENT_SECRET') ?? '',
      grant_type: 'refresh_token',
      refresh_token: tokenRow.refresh_token as string,
    }),
  });

  if (!response.ok) {
    throw new Error(`TikTok token refresh failed: ${await response.text()}`);
  }

  const payload = await response.json();
  const nextExpiresAt = expiresAt(payload.expires_in);
  const scopes = parseScopes(payload.scope).length > 0 ? parseScopes(payload.scope) : tokenRow.scopes;

  const { error: tokenError } = await supabase.schema('private').from('tiktok_connection_tokens').update({
    access_token: payload.access_token,
    refresh_token: payload.refresh_token ?? tokenRow.refresh_token,
    token_type: payload.token_type ?? tokenRow.token_type,
    scopes,
    expires_at: nextExpiresAt,
  }).eq('user_id', userId);

  if (tokenError) {
    throw tokenError;
  }

  await supabase.from('tiktok_connections').update({ scopes, token_expires_at: nextExpiresAt }).eq('user_id', userId);

  return payload.access_token;
}

async function fetchAllVideos(accessToken: string) {
  const videos: Record<string, unknown>[] = [];
  let cursor = 0;
  let hasMore = true;
  let pages = 0;

  while (hasMore && pages < 10) {
    const response = await fetch(`https://open.tiktokapis.com/v2/video/list/?fields=${videoFields.join(',')}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ max_count: 20, cursor }),
    });

    if (!response.ok) {
      throw new Error(`TikTok video list failed: ${await response.text()}`);
    }

    const payload = await response.json();
    videos.push(...(payload.data?.videos ?? []));
    hasMore = Boolean(payload.data?.has_more);
    cursor = payload.data?.cursor ?? cursor;
    pages += 1;
  }

  return videos;
}

async function upsertTikTokPost(supabase: ReturnType<typeof createAdminClient>, userId: string, video: Record<string, unknown>) {
  const videoId = video.id as string;
  const title = ((video.title as string | undefined) || (video.video_description as string | undefined) || 'TikTok video').slice(0, 160);
  const postedAt = typeof video.create_time === 'number' ? new Date(video.create_time * 1000).toISOString() : new Date().toISOString();
  const row = {
    user_id: userId,
    tiktok_video_id: videoId,
    external_source: 'tiktok',
    title,
    caption: video.video_description,
    tiktok_url: video.embed_link,
    thumbnail_url: video.cover_image_url,
    status: 'posted',
    posted_at: postedAt,
  };

  const { data: existing, error: existingError } = await supabase.from('posts').select('id').eq('user_id', userId).eq('tiktok_video_id', videoId).maybeSingle();
  if (existingError) {
    throw existingError;
  }

  if (existing) {
    const { data, error } = await supabase.from('posts').update(row).eq('id', existing.id).select('id').single();
    if (error) {
      throw error;
    }

    return { id: data.id, created: false };
  }

  const { data, error } = await supabase.from('posts').insert(row).select('id').single();
  if (error) {
    throw error;
  }

  return { id: data.id, created: true };
}

function hasMetricFields(video: Record<string, unknown>) {
  return ['view_count', 'like_count', 'comment_count', 'share_count'].some((field) => typeof video[field] === 'number');
}

async function insertMetricSnapshot(supabase: ReturnType<typeof createAdminClient>, userId: string, postId: string, video: Record<string, unknown>) {
  const views = Number(video.view_count ?? 0);
  const likes = Number(video.like_count ?? 0);
  const comments = Number(video.comment_count ?? 0);
  const shares = Number(video.share_count ?? 0);
  const saves = 0;

  const { data: previous } = await supabase.from('post_metrics').select('*').eq('post_id', postId).order('captured_at', { ascending: false }).limit(1).maybeSingle();
  const { data: metric, error: metricError } = await supabase
    .from('post_metrics')
    .insert({ user_id: userId, post_id: postId, views, likes, comments, shares, saves, source: 'tiktok', notes: 'Synced from TikTok.' })
    .select('*')
    .single();

  if (metricError) {
    throw metricError;
  }

  const engagementRate = views > 0 ? (likes + comments + shares + saves) / views : 0;
  const previousEngagement = previous && previous.views > 0 ? (previous.likes + previous.comments + previous.shares + previous.saves) / previous.views : undefined;

  const { error: snapshotError } = await supabase.from('metric_snapshots').insert({
    user_id: userId,
    post_id: postId,
    post_metric_id: metric.id,
    engagement_rate: engagementRate,
    views_delta: previous?.views > 0 ? Math.round(((views - previous.views) / previous.views) * 100) : undefined,
    engagement_delta: previousEngagement && previousEngagement > 0 ? Math.round(((engagementRate - previousEngagement) / previousEngagement) * 100) : undefined,
    captured_at: metric.captured_at,
  });

  if (snapshotError) {
    throw snapshotError;
  }
}
