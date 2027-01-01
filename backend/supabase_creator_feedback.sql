-- PreYT In-Dashboard Creator Feedback — Durable Supabase Table
-- Run once in Supabase SQL Editor so feedback persists permanently
-- across Vercel serverless cold starts and appears in /dashboard/admin.

create table if not exists public.dashboard_feedback (
  id text primary key,
  placement text not null default 'topbar_quick',
  sentiment text not null default 'helpful',
  reasons text[] not null default '{}',
  message text not null default '',
  contact_opt_in boolean not null default false,
  contact_email text,
  channel_handle text,
  author_name text,
  user_id text,
  page_path text,
  context_label text,
  ip_address text,
  country text,
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  admin_notes text,
  email_delivered boolean not null default false,
  email_provider text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_dashboard_feedback_created
  on public.dashboard_feedback (created_at desc);

create index if not exists idx_dashboard_feedback_status
  on public.dashboard_feedback (status, created_at desc);

-- Lock down table: only server routes using SUPABASE_SERVICE_ROLE_KEY may read/write.
alter table public.dashboard_feedback enable row level security;
revoke all on table public.dashboard_feedback from anon, authenticated;
