-- 1. Reset & Re-create Resources Table (Safest approach for consistent schema)
-- WARNING: This will delete existing data. If you want to keep data, run only the ALTER commands.

-- Create table if not exists
create table if not exists public.resources (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  title text not null,
  description text,
  subject text not null,
  type text not null,
  file_url text,
  is_public boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.resources enable row level security;

-- Clear existing policies to avoid conflicts
drop policy if exists "Public read" on public.resources;
drop policy if exists "Own read" on public.resources;
drop policy if exists "Insert own" on public.resources;
drop policy if exists "Modify own" on public.resources;
drop policy if exists "Delete own" on public.resources;
drop policy if exists "Resources viewable" on public.resources;
drop policy if exists "Authenticated can insert resources" on public.resources;
drop policy if exists "Owner/Admin can update" on public.resources;
drop policy if exists "Owner/Admin can delete" on public.resources;


-- 2. Apply Requested RLS Policies

-- Allow everyone to read public resources
create policy "Public read"
on public.resources
for select
using (is_public = true);

-- Allow users to read their own resources
create policy "Own read"
on public.resources
for select
using (auth.uid() = user_id);

-- Allow insert only if user_id matches auth user
create policy "Insert own"
on public.resources
for insert
with check (auth.uid() = user_id);

-- Allow update/delete only own resources
create policy "Modify own"
on public.resources
for update
using (auth.uid() = user_id);

create policy "Delete own"
on public.resources
for delete
using (auth.uid() = user_id);
