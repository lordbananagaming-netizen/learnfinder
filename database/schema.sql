
-- 1. Curated learning resource catalog
create table if not exists public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  url text not null,
  topic text not null,
  difficulty text not null,
  resource_type text not null,
  created_at timestamptz not null default now()
);

-- 2. Each request made by a student
create table if not exists public.recommendation_sessions (
  id uuid primary key default gen_random_uuid(),
  user_key text not null,
  topic text not null,
  experience_level text not null,
  learning_preference text not null,
  learning_goal text,
  created_at timestamptz not null default now()
);

-- 3. Resources selected by AI for each request
create table if not exists public.recommendation_items (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null
    references public.recommendation_sessions(id)
    on delete cascade,
  resource_id uuid not null
    references public.learning_resources(id),
  rank integer not null,
  ai_explanation text not null,
  unique (session_id, resource_id),
  unique (session_id, rank)
);

-- 4. Resources bookmarked by a student
create table if not exists public.saved_resources (
  id uuid primary key default gen_random_uuid(),
  user_key text not null,
  resource_id uuid not null
    references public.learning_resources(id)
    on delete cascade,
  saved_at timestamptz not null default now(),
  unique (user_key, resource_id)
);

-- Helpful indexes for common lookups
create index if not exists idx_sessions_user
  on public.recommendation_sessions(user_key);

create index if not exists idx_items_session
  on public.recommendation_items(session_id);

create index if not exists idx_saved_user
  on public.saved_resources(user_key);

-- Enable Row Level Security on all tables.
-- Our backend will access them using its private service-role key.
alter table public.learning_resources
  enable row level security;

alter table public.recommendation_sessions
  enable row level security;

alter table public.recommendation_items
  enable row level security;

alter table public.saved_resources
  enable row level security;
