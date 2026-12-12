-- ExportHunter AI: run once in Supabase > SQL Editor. Safe to re-run.
-- The app uses the anon key on the server only. RLS allows INSERT and nothing else,
-- so a leaked anon key cannot read, change or delete saved searches and leads.

create table if not exists public.searches (
  id uuid primary key,
  product text not null check (char_length(product) between 2 and 120),
  country text not null check (char_length(country) between 2 and 60),
  company text check (char_length(company) <= 80),
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  search_id uuid not null references public.searches (id) on delete cascade,
  url text not null check (char_length(url) <= 2048),
  company text,
  city text,
  country text,
  sells text,
  email text,
  phone text,
  is_buyer boolean,
  fit_score integer check (fit_score between 0 and 100),
  why_fit text,
  created_at timestamptz not null default now()
);

create index if not exists leads_search_id_idx on public.leads (search_id);

alter table public.searches enable row level security;
alter table public.leads enable row level security;

drop policy if exists "anon can insert searches" on public.searches;
create policy "anon can insert searches" on public.searches for insert to anon with check (true);

drop policy if exists "anon can insert leads" on public.leads;
create policy "anon can insert leads" on public.leads for insert to anon with check (true);

revoke all on public.searches, public.leads from anon;
grant insert on public.searches, public.leads to anon;
