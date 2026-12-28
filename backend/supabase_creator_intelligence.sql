-- PreYT Creator Intelligence — Supabase Postgres Schema & RLS Policies
-- Ready to apply when Supabase is attached as the durable backing store.

create table if not exists public.creator_channel_data (
  channel_id text primary key,
  title text not null,
  handle text,
  avatar_url text,
  banner_url text,
  country text,
  created_at timestamptz,
  subscriber_count bigint not null default 0,
  total_views bigint not null default 0,
  total_videos integer not null default 0,
  primary_niche text,
  secondary_niches text[] default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.creator_video_data (
  video_id text primary key,
  channel_id text not null references public.creator_channel_data(channel_id) on delete cascade,
  title text not null,
  description text,
  thumbnail_url text,
  published_at timestamptz,
  duration_seconds integer not null default 0,
  format text not null check (format in ('short', 'long')),
  views bigint not null default 0,
  likes bigint not null default 0,
  comments bigint not null default 0,
  engagement_rate numeric(6,2) not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists idx_creator_video_channel_pub
  on public.creator_video_data(channel_id, published_at desc);

create table if not exists public.creator_analysis (
  id text primary key,
  slug text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  channel_id text not null references public.creator_channel_data(channel_id) on delete cascade,
  is_public boolean not null default true,
  overall_score integer not null check (overall_score between 0 and 100),
  grade text not null,
  archetype text not null,
  scores_json jsonb not null,
  dna_json jsonb not null,
  performance_json jsonb not null,
  ai_powered boolean not null default false,
  confidence text not null default 'medium',
  generated_at timestamptz not null default now(),
  data_fresh_until timestamptz not null default (now() + interval '24 hours')
);

create index if not exists idx_creator_analysis_slug on public.creator_analysis(slug);
create index if not exists idx_creator_analysis_channel on public.creator_analysis(channel_id, generated_at desc);

create table if not exists public.creator_competitors (
  analysis_id text not null references public.creator_analysis(id) on delete cascade,
  competitor_channel_id text not null,
  size_ratio_vs_target numeric(8,2),
  relevance_reason text,
  metrics_json jsonb not null,
  primary key (analysis_id, competitor_channel_id)
);

create table if not exists public.creator_competitor_analysis (
  analysis_id text primary key references public.creator_analysis(id) on delete cascade,
  topic_comparisons_json jsonb not null default '[]',
  why_outperforming_json jsonb not null default '[]',
  winning_strategies_json jsonb not null default '[]',
  how_to_beat_json jsonb not null default '[]',
  positioning_summary text
);

create table if not exists public.creator_insights (
  analysis_id text primary key references public.creator_analysis(id) on delete cascade,
  opportunities_json jsonb not null default '[]',
  bottlenecks_json jsonb not null default '[]',
  action_plan_json jsonb not null default '{}'
);

create table if not exists public.creator_report_cards (
  analysis_id text primary key references public.creator_analysis(id) on delete cascade,
  card_image_url text not null,
  headline_strength text,
  headline_weakness text,
  surprise_insight text,
  competitor_position text,
  top_opportunity text,
  created_at timestamptz not null default now()
);

-- Row Level Security: public report cards never expose private user_id or private Studio data
alter table public.creator_channel_data enable row level security;
alter table public.creator_video_data enable row level security;
alter table public.creator_analysis enable row level security;
alter table public.creator_competitors enable row level security;
alter table public.creator_competitor_analysis enable row level security;
alter table public.creator_insights enable row level security;
alter table public.creator_report_cards enable row level security;

create policy "Public read channel metadata"
  on public.creator_channel_data for select using (true);

create policy "Public read public videos"
  on public.creator_video_data for select using (true);

create policy "Public read public creator analyses"
  on public.creator_analysis for select using (is_public = true or auth.uid() = user_id);

create policy "Owner insert creator analysis"
  on public.creator_analysis for insert with check (auth.uid() = user_id or user_id is null);

create policy "Public read competitors for public analyses"
  on public.creator_competitors for select using (
    exists (
      select 1 from public.creator_analysis a
      where a.id = analysis_id and (a.is_public = true or a.user_id = auth.uid())
    )
  );

create policy "Public read competitor analysis"
  on public.creator_competitor_analysis for select using (
    exists (
      select 1 from public.creator_analysis a
      where a.id = analysis_id and (a.is_public = true or a.user_id = auth.uid())
    )
  );

create policy "Public read insights"
  on public.creator_insights for select using (
    exists (
      select 1 from public.creator_analysis a
      where a.id = analysis_id and (a.is_public = true or a.user_id = auth.uid())
    )
  );

create policy "Public read report cards"
  on public.creator_report_cards for select using (
    exists (
      select 1 from public.creator_analysis a
      where a.id = analysis_id and (a.is_public = true or a.user_id = auth.uid())
    )
  );
