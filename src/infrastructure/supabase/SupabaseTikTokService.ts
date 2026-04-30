import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { TikTokConnectResult, TikTokService, TikTokSyncResult } from '@/services/tiktok/TikTokService';

import { supabase } from './client';
import { mapTikTokConnection } from './mappers';

const DEFAULT_SCOPES = ['user.info.basic', 'user.info.profile', 'user.info.stats', 'video.list'];

export class SupabaseTikTokService implements TikTokService {
  async getConnection() {
    const { data, error } = await supabase.from('tiktok_connections').select(publicConnectionFields).maybeSingle();
    if (error) {
      throw error;
    }

    return data ? mapTikTokConnection(data) : null;
  }

  async connect(): Promise<TikTokConnectResult> {
    const clientKey = process.env.EXPO_PUBLIC_TIKTOK_CLIENT_KEY;
    const redirectUri = getRedirectUri();
    const scopes = getRequestedScopes();

    if (!clientKey) {
      throw new Error('Missing EXPO_PUBLIC_TIKTOK_CLIENT_KEY');
    }

    const state = createState();
    const authUrl = buildAuthorizeUrl({ clientKey, redirectUri, scopes, state });
    const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

    if (result.type !== 'success') {
      throw new Error('TikTok connection was cancelled.');
    }

    const parsed = Linking.parse(result.url);
    const returnedState = getStringParam(parsed.queryParams?.state);
    const error = getStringParam(parsed.queryParams?.error);
    const code = getStringParam(parsed.queryParams?.code);

    if (error) {
      throw new Error(error);
    }

    if (!code || returnedState !== state) {
      throw new Error('TikTok authorization failed.');
    }

    const { data, error: exchangeError } = await supabase.functions.invoke<TikTokConnectResult>('tiktok-oauth-exchange', {
      body: { code, redirectUri, scopes },
    });

    if (exchangeError) {
      throw exchangeError;
    }

    if (!data?.connection) {
      throw new Error('TikTok connection did not return a profile.');
    }

    return data;
  }

  async sync(): Promise<TikTokSyncResult> {
    const { data, error } = await supabase.functions.invoke<TikTokSyncResult>('tiktok-sync');
    if (error) {
      throw error;
    }

    if (!data?.connection) {
      throw new Error('TikTok sync did not return a connection.');
    }

    return data;
  }

  async disconnect() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      throw new Error('Not signed in');
    }

    const { error } = await supabase.from('tiktok_connections').delete().eq('user_id', userData.user.id);
    if (error) {
      throw error;
    }
  }
}

const publicConnectionFields = [
  'user_id',
  'open_id',
  'union_id',
  'display_name',
  'username',
  'avatar_url',
  'profile_deep_link',
  'follower_count',
  'following_count',
  'likes_count',
  'video_count',
  'scopes',
  'token_expires_at',
  'last_synced_at',
  'created_at',
  'updated_at',
].join(',');

function getRedirectUri() {
  return process.env.EXPO_PUBLIC_TIKTOK_REDIRECT_URI || Linking.createURL('/auth/tiktok/callback');
}

function getRequestedScopes() {
  return (process.env.EXPO_PUBLIC_TIKTOK_SCOPES?.split(',') ?? DEFAULT_SCOPES).map((scope) => scope.trim()).filter(Boolean);
}

function buildAuthorizeUrl(input: { clientKey: string; redirectUri: string; scopes: string[]; state: string }) {
  const params = new URLSearchParams({
    client_key: input.clientKey,
    response_type: 'code',
    scope: input.scopes.join(','),
    redirect_uri: input.redirectUri,
    state: input.state,
  });

  return `https://www.tiktok.com/v2/auth/authorize/?${params.toString()}`;
}

function createState() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getStringParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
