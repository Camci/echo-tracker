insert into public.content_folders (id, user_id, name, color)
values ('10000000-0000-0000-0000-000000000001', auth.uid(), 'Launch ideas', '#8C7CF0');

insert into public.campaigns (id, user_id, folder_id, name, goal, color, starts_at, ends_at)
values (
  '20000000-0000-0000-0000-000000000001',
  auth.uid(),
  '10000000-0000-0000-0000-000000000001',
  'Summer Launch',
  'Build momentum for the new product drop',
  '#FF4D6D',
  now() - interval '7 days',
  now() + interval '21 days'
);

insert into public.posts (id, user_id, campaign_id, folder_id, title, caption, status, scheduled_at, posted_at)
values
  (
    '30000000-0000-0000-0000-000000000001',
    auth.uid(),
    '20000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'Three hooks that stopped the scroll',
    'Testing fast cuts against voiceover hooks.',
    'posted',
    now() - interval '2 days',
    now() - interval '2 days'
  ),
  (
    '30000000-0000-0000-0000-000000000002',
    auth.uid(),
    '20000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'Behind the scenes packing rush',
    'Show the messy middle before launch week.',
    'scheduled',
    now() + interval '1 day',
    null
  );

insert into public.post_metrics (user_id, post_id, views, likes, comments, shares, saves, notes, captured_at)
values
  (auth.uid(), '30000000-0000-0000-0000-000000000001', 20700, 1430, 121, 88, 220, 'Strong hook retention.', now() - interval '1 day'),
  (auth.uid(), '30000000-0000-0000-0000-000000000001', 24500, 1800, 156, 120, 310, 'Still climbing.', now());

insert into public.reminders (user_id, post_id, type, title, due_at)
values
  (auth.uid(), '30000000-0000-0000-0000-000000000001', 'metric_update', 'Update Summer Launch metrics', now()),
  (auth.uid(), '30000000-0000-0000-0000-000000000002', 'scheduled_post', 'Post packing rush video', now() + interval '1 day');
