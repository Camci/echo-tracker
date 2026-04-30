create schema if not exists private;

alter table public.posts add column if not exists tiktok_video_id text;
alter table public.posts add column if not exists external_source text not null default 'manual';
alter table public.post_metrics add column if not exists source text not null default 'manual';

alter table public.posts drop constraint if exists posts_external_source_check;
alter table public.posts add constraint posts_external_source_check check (external_source in ('manual', 'tiktok'));
alter table public.post_metrics drop constraint if exists post_metrics_source_check;
alter table public.post_metrics add constraint post_metrics_source_check check (source in ('manual', 'tiktok'));

create table if not exists public.tiktok_connections (
  user_id uuid primary key references auth.users(id) on delete cascade,
  open_id text not null,
  union_id text,
  display_name text,
  username text,
  avatar_url text,
  profile_deep_link text,
  follower_count integer check (follower_count is null or follower_count >= 0),
  following_count integer check (following_count is null or following_count >= 0),
  likes_count integer check (likes_count is null or likes_count >= 0),
  video_count integer check (video_count is null or video_count >= 0),
  scopes text[] not null default '{}',
  token_expires_at timestamptz,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (open_id)
);

create table if not exists private.tiktok_connection_tokens (
  user_id uuid primary key references public.tiktok_connections(user_id) on delete cascade,
  access_token text not null,
  refresh_token text,
  token_type text,
  scopes text[] not null default '{}',
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

revoke all on schema private from anon, authenticated;
revoke all on all tables in schema private from anon, authenticated;

create unique index if not exists posts_user_tiktok_video_id_idx on public.posts(user_id, tiktok_video_id) where tiktok_video_id is not null;
create index if not exists tiktok_connections_updated_idx on public.tiktok_connections(updated_at desc);
create index if not exists post_metrics_source_captured_idx on public.post_metrics(source, captured_at desc);

alter table public.tiktok_connections enable row level security;

drop policy if exists "tiktok connections owner access" on public.tiktok_connections;
create policy "tiktok connections owner access" on public.tiktok_connections for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop trigger if exists tiktok_connections_touch_updated_at on public.tiktok_connections;
create trigger tiktok_connections_touch_updated_at before update on public.tiktok_connections for each row execute function public.touch_updated_at();

drop trigger if exists tiktok_connection_tokens_touch_updated_at on private.tiktok_connection_tokens;
create trigger tiktok_connection_tokens_touch_updated_at before update on private.tiktok_connection_tokens for each row execute function public.touch_updated_at();
