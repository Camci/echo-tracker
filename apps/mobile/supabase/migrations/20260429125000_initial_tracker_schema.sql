create extension if not exists pgcrypto;

do $$ begin
  create type post_status as enum ('draft', 'scheduled', 'posted');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type reminder_type as enum ('scheduled_post', 'metric_update');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type ai_task_type as enum (
    'caption_helper',
    'hashtag_suggestions',
    'post_ideas',
    'campaign_planner',
    'performance_summary',
    'anomaly_detection'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type ai_task_status as enum ('queued', 'running', 'completed', 'failed');
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text not null,
  tiktok_handle text,
  timezone text not null default 'UTC',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name, tiktok_handle, timezone)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'display_name', split_part(coalesce(new.email, ''), '@', 1), 'Creator'),
    nullif(new.raw_user_meta_data->>'tiktok_handle', ''),
    coalesce(new.raw_user_meta_data->>'timezone', 'UTC')
  )
  on conflict (id) do update set
    email = excluded.email,
    display_name = excluded.display_name,
    tiktok_handle = excluded.tiktok_handle,
    timezone = excluded.timezone,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists auth_users_create_profile on auth.users;
create trigger auth_users_create_profile
after insert on auth.users
for each row execute function public.handle_new_user();

insert into public.profiles (id, email, display_name, tiktok_handle, timezone)
select
  users.id,
  coalesce(users.email, ''),
  coalesce(users.raw_user_meta_data->>'display_name', split_part(coalesce(users.email, ''), '@', 1), 'Creator'),
  nullif(users.raw_user_meta_data->>'tiktok_handle', ''),
  coalesce(users.raw_user_meta_data->>'timezone', 'UTC')
from auth.users
on conflict (id) do nothing;

create table if not exists public.content_folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#8C7CF0',
  created_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  folder_id uuid references public.content_folders(id) on delete set null,
  name text not null,
  goal text,
  color text not null default '#FF4D6D',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  campaign_id uuid references public.campaigns(id) on delete set null,
  folder_id uuid references public.content_folders(id) on delete set null,
  title text not null,
  caption text,
  tiktok_url text,
  thumbnail_url text,
  status post_status not null default 'draft',
  scheduled_at timestamptz,
  posted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (status = 'scheduled' and scheduled_at is not null)
    or status <> 'scheduled'
  )
);

create table if not exists public.post_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  views integer not null default 0 check (views >= 0),
  likes integer not null default 0 check (likes >= 0),
  comments integer not null default 0 check (comments >= 0),
  shares integer not null default 0 check (shares >= 0),
  saves integer not null default 0 check (saves >= 0),
  notes text,
  captured_at timestamptz not null default now()
);

create table if not exists public.metric_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  post_metric_id uuid not null references public.post_metrics(id) on delete cascade,
  engagement_rate numeric(8, 5) not null default 0,
  views_delta integer,
  engagement_delta integer,
  captured_at timestamptz not null default now()
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.post_tags (
  post_id uuid not null references public.posts(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (post_id, tag_id)
);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  type reminder_type not null,
  title text not null,
  due_at timestamptz not null,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.ai_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type ai_task_type not null,
  prompt text not null,
  status ai_task_status not null default 'queued',
  result text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_user_status_date_idx on public.posts(user_id, status, scheduled_at, posted_at);
create index if not exists posts_user_campaign_idx on public.posts(user_id, campaign_id);
create index if not exists post_metrics_post_captured_idx on public.post_metrics(post_id, captured_at desc);
create index if not exists metric_snapshots_post_captured_idx on public.metric_snapshots(post_id, captured_at desc);
create index if not exists reminders_user_due_idx on public.reminders(user_id, due_at) where completed_at is null;
create index if not exists campaigns_user_dates_idx on public.campaigns(user_id, starts_at, ends_at);
create unique index if not exists tags_user_lower_name_idx on public.tags(user_id, lower(name));

alter table public.profiles enable row level security;
alter table public.content_folders enable row level security;
alter table public.campaigns enable row level security;
alter table public.posts enable row level security;
alter table public.post_metrics enable row level security;
alter table public.metric_snapshots enable row level security;
alter table public.tags enable row level security;
alter table public.post_tags enable row level security;
alter table public.reminders enable row level security;
alter table public.ai_tasks enable row level security;

drop policy if exists "profiles owner access" on public.profiles;
create policy "profiles owner access" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "folders owner access" on public.content_folders;
create policy "folders owner access" on public.content_folders for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "campaigns owner access" on public.campaigns;
create policy "campaigns owner access" on public.campaigns for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "posts owner access" on public.posts;
create policy "posts owner access" on public.posts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "post metrics owner access" on public.post_metrics;
create policy "post metrics owner access" on public.post_metrics for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "metric snapshots owner access" on public.metric_snapshots;
create policy "metric snapshots owner access" on public.metric_snapshots for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "tags owner access" on public.tags;
create policy "tags owner access" on public.tags for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "post tags owner access" on public.post_tags;
create policy "post tags owner access" on public.post_tags for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "reminders owner access" on public.reminders;
create policy "reminders owner access" on public.reminders for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "ai tasks owner access" on public.ai_tasks;
create policy "ai tasks owner access" on public.ai_tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at before update on public.profiles for each row execute function public.touch_updated_at();
drop trigger if exists campaigns_touch_updated_at on public.campaigns;
create trigger campaigns_touch_updated_at before update on public.campaigns for each row execute function public.touch_updated_at();
drop trigger if exists posts_touch_updated_at on public.posts;
create trigger posts_touch_updated_at before update on public.posts for each row execute function public.touch_updated_at();
drop trigger if exists ai_tasks_touch_updated_at on public.ai_tasks;
create trigger ai_tasks_touch_updated_at before update on public.ai_tasks for each row execute function public.touch_updated_at();
