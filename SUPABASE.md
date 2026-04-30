# Supabase Integration

This app runs in demo mode until valid Supabase values are added to the Expo environment. Use this guide to connect the MVP backend.

## 1. Create A Supabase Project

1. Go to [Supabase](https://supabase.com/) and create a new project.
2. Choose a region close to your users.
3. Save the database password somewhere secure.
4. Wait for the project to finish provisioning.

## 2. Add Expo Environment Values

Create a local `.env` file from `.env.example`:

```bash
cp .env.example .env
```

In Supabase, open `Project Settings -> API`, then copy:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_POSTHOG_KEY=
EXPO_PUBLIC_SENTRY_DSN=
```

Only the URL and anon key are required for the MVP. Restart Expo after changing env values:

```bash
npx expo start -c
```

## 3. Configure Auth Redirect URLs

Supabase email confirmation must be allowed to return to the Expo app. In Supabase, open `Authentication -> URL Configuration`.

Set `Site URL` to:

```text
tiktok-tracker://auth/callback
```

Add these `Redirect URLs` for local Expo development and native builds:

```text
tiktok-tracker://auth/callback
exp://**/--/auth/callback
http://localhost:8081/--/auth/callback
```

If Expo prints a different local URL in your terminal, add the same URL with `/--/auth/callback` at the end.

## 4. Run The Database Migration

Open `SQL Editor` in Supabase and run the SQL from:

```text
supabase/migrations/20260429125000_initial_tracker_schema.sql
```

This creates:

- `profiles`
- `content_folders`
- `campaigns`
- `posts`
- `post_metrics`
- `metric_snapshots`
- `tags`
- `post_tags`
- `reminders`
- `ai_tasks`

It also creates enums, indexes, update triggers, and Row Level Security policies.

The migration also creates a profile trigger on `auth.users`, so signup can wait for email confirmation without the app trying to insert a profile before a session exists.

Run the TikTok sync migration after the initial schema:

```text
supabase/migrations/20260429211000_tiktok_account_sync.sql
```

This adds `tiktok_connections`, TikTok identity columns on posts, metric source tracking, and a private token table used only by Supabase Edge Functions.

## 5. Create Storage Bucket

In Supabase, open `Storage` and create a bucket:

```text
post-thumbnails
```

For the MVP, make it public if you want thumbnail URLs to render directly in the app. If you keep it private later, update `StorageService` to return signed URLs.

## 6. Confirm RLS

In `Authentication -> Policies`, confirm Row Level Security is enabled for the tracker tables. The migration creates owner-only policies so each signed-in user can only access rows where `auth.uid()` matches the row owner.

## 7. Optional Seed Data

The file below contains sample creator data:

```text
supabase/seed.sql
```

It uses `auth.uid()`, so run it only while authenticated in a context where Supabase can resolve the current user. For most manual setup flows, it is easier to use the app in demo mode first or create real rows after signing up.

## 8. Demo Mode Vs Supabase Mode

The app checks these values at startup:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

If they are missing or still contain placeholder values, the app uses local demo services from `src/infrastructure/demo`. Once both values are real, the app switches to Supabase services from `src/infrastructure/supabase`.

## 9. Optional TikTok OAuth Sync

Create a TikTok developer app with Login Kit and Display API access. Configure the redirect URL to match:

```text
tiktok-tracker://auth/tiktok/callback
```

Add public Expo values to `.env`:

```bash
EXPO_PUBLIC_TIKTOK_CLIENT_KEY=your-client-key
EXPO_PUBLIC_TIKTOK_REDIRECT_URI=tiktok-tracker://auth/tiktok/callback
EXPO_PUBLIC_TIKTOK_SCOPES=user.info.basic,user.info.profile,user.info.stats,video.list
```

Keep the TikTok client secret server-side only. Set Supabase Edge Function secrets:

```bash
supabase secrets set TIKTOK_CLIENT_KEY=your-client-key
supabase secrets set TIKTOK_CLIENT_SECRET=your-client-secret
```

Deploy the functions:

```bash
supabase functions deploy tiktok-oauth-exchange
supabase functions deploy tiktok-sync
```

TikTok scope approval controls what can be synced. The app can connect with basic profile access, while follower stats and video metrics require TikTok to approve `user.info.stats` and `video.list`.

## Troubleshooting

If the app still says demo mode, verify `.env` is in the project root and restart Expo with `npx expo start -c`.

If email confirmation opens `localhost`, add the Expo redirect URLs above in Supabase and request a new signup email. Old emails keep their old redirect target.

If sign up fails, confirm the `profiles` table exists and RLS policies were created by the migration.

If images do not show, confirm the `post-thumbnails` bucket exists and is public, or implement signed URL reads for private buckets.

If TikTok connect fails, confirm the redirect URL exactly matches both the TikTok developer app and `EXPO_PUBLIC_TIKTOK_REDIRECT_URI`, and confirm the Edge Function secrets are deployed.

If Metro keeps showing old env values, stop the dev server, run `npx expo start -c`, and reopen the app in Expo Go.
