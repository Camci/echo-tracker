import { createClient } from '@supabase/supabase-js';

// Resolve env vars from either Expo (EXPO_PUBLIC_) or Next.js (NEXT_PUBLIC_) prefixes
const supabaseUrl =
  (typeof process !== 'undefined' &&
    (process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)) ||
  undefined;

const supabaseAnonKey =
  (typeof process !== 'undefined' &&
    (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)) ||
  undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project') &&
    !supabaseAnonKey.includes('your-anon-key'),
);

/**
 * SSR-safe storage adapter.
 * - Browser: delegates to localStorage
 * - Server (SSR/Node): in-memory store (sessions are per-request; no window/localStorage)
 * - React Native: this shared client is only used by the web app; the mobile app
 *   has its own client.ts under apps/mobile/src that uses AsyncStorage.
 */
function makeStorage() {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    return localStorage;
  }
  // In-memory fallback for SSR — avoids "window is not defined"
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => { store.set(key, value); },
    removeItem: (key: string) => { store.delete(key); },
  };
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      storage: makeStorage(),
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);
