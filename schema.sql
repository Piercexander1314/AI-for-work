-- Run inside your Supabase SQL editor
create table if not exists public.users (
  id uuid primary key default auth.uid(),
  email text unique not null,
  role text not null default 'user',
  status text not null default 'active' check (status in ('active','paused','deactivated')),
  usage_count integer default 0,
  last_sign_in_at timestamptz default now()
);

create table if not exists public.agents (
  id uuid primary key default gen_random_uuid(),
  kind text not null unique,
  display_name text not null,
  prompt text not null,
  is_enabled boolean default true,
  updated_at timestamptz default now()
);

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  agent_kind text not null,
  title text,
  created_at timestamptz default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references public.chats(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text check (role in ('user','agent')),
  content text not null,
  created_at timestamptz default now()
);

-- Seed default agents
insert into public.agents (kind, display_name, prompt, is_enabled)
values
  ('research', 'Research Agent', 'You are a research assistant...', true),
  ('code', 'Code Agent', 'You are a coding copilot...', true),
  ('seo', 'SEO Agent', 'You are an SEO strategist...', true)
on conflict (kind) do nothing;

-- RLS
alter table public.users enable row level security;
alter table public.chats enable row level security;
alter table public.messages enable row level security;
alter table public.agents enable row level security;

-- policies
create policy "users: self read" on public.users for select using (auth.uid() = id);
create policy "users: self insert" on public.users for insert with check (auth.uid() = id);
create policy "users: admin manage" on public.users
  for all
  using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'))
  with check (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));

create policy "chats: owner read" on public.chats for select using (auth.uid() = user_id);
create policy "chats: owner insert" on public.chats for insert with check (auth.uid() = user_id);

create policy "messages: owner read" on public.messages for select using (auth.uid() = user_id);
create policy "messages: owner insert" on public.messages for insert with check (auth.uid() = user_id);

-- agents: readable by all authenticated; updates reserved for a future admin role check
create policy "agents: read" on public.agents for select using (true);
create policy "agents: admin write" on public.agents
  for all
  using (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'))
  with check (exists (select 1 from public.users u where u.id = auth.uid() and u.role = 'admin'));
