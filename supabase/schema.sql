-- AstroGlow PostgreSQL / Supabase Schema
-- Run this in Supabase SQL Editor to enable full cloud persistence & Auth.

create extension if not exists "uuid-ossp";

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  preferred_language text not null default 'ta' check (preferred_language in ('ta', 'en')),
  subscription_tier text not null default 'free' check (subscription_tier in ('free', 'gold', 'pro')),
  chart_style text not null default 'south' check (chart_style in ('south', 'north')),
  notifications_enabled boolean not null default true,
  daily_reminder_time text default '07:00',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Saved Birth Details / Charts
create table if not exists public.birth_charts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Primary Chart',
  is_primary boolean not null default false,
  full_name text not null,
  birth_date date not null,
  birth_time time not null,
  birth_place text not null,
  country text not null default 'India',
  latitude double precision not null,
  longitude double precision not null,
  timezone text not null,
  gender text check (gender in ('male', 'female', 'other', '')),
  rasi_index integer,
  nakshatra_index integer,
  pada integer,
  lagna_index integer,
  chart_snapshot jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Saved Astrology Reports (Kundli, Marriage Match, Horoscope Snapshots)
create table if not exists public.saved_reports (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  report_type text not null check (report_type in ('kundli', 'compatibility', 'dasha', 'horoscope', 'ai_chat')),
  title text not null,
  language text not null default 'ta',
  payload jsonb not null,
  created_at timestamptz not null default now()
);

-- 4. Astro AI Conversations
create table if not exists public.chat_messages (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  language text not null default 'ta',
  chart_context_hash text,
  created_at timestamptz not null default now()
);

-- 5. Reminders & Alerts
create table if not exists public.reminders (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reminder_type text not null check (reminder_type in ('daily_horoscope', 'rahu_kalam', 'dasha_shift', 'festival', 'muhurtham')),
  title text not null,
  scheduled_for timestamptz,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.birth_charts enable row level security;
alter table public.saved_reports enable row level security;
alter table public.chat_messages enable row level security;
alter table public.reminders enable row level security;

-- Policies
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users manage own charts" on public.birth_charts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own reports" on public.saved_reports
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own messages" on public.chat_messages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own reminders" on public.reminders
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 6. AI Output Reports / Moderation Log (Google Play Generative AI policy compliance)
create table if not exists public.ai_reports (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete set null,
  message_id text not null,
  reason text not null check (reason in ('inaccurate', 'inappropriate', 'vague', 'other')),
  details text,
  created_at timestamptz not null default now()
);

alter table public.ai_reports enable row level security;

create policy "Users can submit AI reports" on public.ai_reports
  for insert with check (auth.uid() = user_id or user_id is null);
