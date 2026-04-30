// @ts-nocheck
import { corsHeaders, createAdminClient, expiresAt, fetchTikTokProfile, getAuthenticatedUser, jsonResponse, mapPublicConnection, parseScopes } from '../_shared/tiktok.ts';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabase = createAdminClient();
    const user = await getAuthenticatedUser(req, supabase);
    const { code, redirectUri, scopes: requestedScopes } = await req.json();

    if (!code || !redirectUri) {
      return jsonResponse({ error: 'Missing TikTok OAuth code or redirect URI.' }, 400);
    }

    const tokenResponse = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_key: Deno.env.get('TIKTOK_CLIENT_KEY') ?? '',
        client_secret: Deno.env.get('TIKTOK_CLIENT_SECRET') ?? '',
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenResponse.ok) {
      throw new Error(`TikTok token exchange failed: ${await tokenResponse.text()}`);
    }

    const tokenPayload = await tokenResponse.json();
    const grantedScopes = parseScopes(tokenPayload.scope).length > 0 ? parseScopes(tokenPayload.scope) : requestedScopes ?? [];
    const profile = await fetchTikTokProfile(tokenPayload.access_token);
    const tokenExpiresAt = expiresAt(tokenPayload.expires_in);
    const now = new Date().toISOString();

    const { data: connection, error: connectionError } = await supabase
      .from('tiktok_connections')
      .upsert(
        {
          user_id: user.id,
          open_id: profile.open_id ?? tokenPayload.open_id,
          union_id: profile.union_id,
          display_name: profile.display_name,
          username: profile.username,
          avatar_url: profile.avatar_url,
          profile_deep_link: profile.profile_deep_link,
          follower_count: profile.follower_count,
          following_count: profile.following_count,
          likes_count: profile.likes_count,
          video_count: profile.video_count,
          scopes: grantedScopes,
          token_expires_at: tokenExpiresAt,
          last_synced_at: now,
        },
        { onConflict: 'user_id' },
      )
      .select('*')
      .single();

    if (connectionError) {
      throw connectionError;
    }

    const { error: tokenError } = await supabase.schema('private').from('tiktok_connection_tokens').upsert(
      {
        user_id: user.id,
        access_token: tokenPayload.access_token,
        refresh_token: tokenPayload.refresh_token,
        token_type: tokenPayload.token_type,
        scopes: grantedScopes,
        expires_at: tokenExpiresAt,
      },
      { onConflict: 'user_id' },
    );

    if (tokenError) {
      throw tokenError;
    }

    return jsonResponse({ connection: mapPublicConnection(connection), importedPosts: 0, importedMetrics: 0 });
  } catch (error) {
    return jsonResponse({ error: error instanceof Error ? error.message : 'TikTok OAuth failed.' }, 500);
  }
});
