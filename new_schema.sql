-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.resources enable row level security;

-- 1. Update Profiles Table (Add role and stats)
alter table public.profiles 
add column if not exists role text default 'student' check (role in ('student', 'admin')),
add column if not exists total_uploads int default 0,
add column if not exists total_downloads int default 0;

-- 2. Update Resources Table (Add stats and privacy)
alter table public.resources 
add column if not exists downloads_count int default 0,
add column if not exists is_public boolean default true,
add column if not exists tags text[],
add column if not exists avg_rating numeric(3,2) default 0.00;

-- 3. Create Bookmarks Table
create table if not exists public.bookmarks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  resource_id uuid references public.resources(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, resource_id)
);
alter table public.bookmarks enable row level security;

-- 4. Create Ratings Table
create table if not exists public.ratings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  resource_id uuid references public.resources(id) on delete cascade not null,
  stars int check (stars >= 1 and stars <= 5) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, resource_id)
);
alter table public.ratings enable row level security;

-- 5. Create Comments Table
create table if not exists public.comments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  resource_id uuid references public.resources(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table public.comments enable row level security;

-- ==========================================
-- RLS POLICIES
-- ==========================================

-- PROFILES
create policy "Public profiles are viewable by everyone" 
on public.profiles for select using (true);

create policy "Users can update own profile" 
on public.profiles for update using (auth.uid() = id);

-- RESOURCES
-- View: Public resources OR Own resources OR Admin
create policy "Resources viewable" 
on public.resources for select 
using (is_public = true or auth.uid() = user_id or (select role from public.profiles where id = auth.uid()) = 'admin');

-- Insert: Authenticated only
create policy "Authenticated can insert resources" 
on public.resources for insert 
with check (auth.role() = 'authenticated');

-- Update/Delete: Own resources OR Admin
create policy "Owner/Admin can update" 
on public.resources for update 
using (auth.uid() = user_id or (select role from public.profiles where id = auth.uid()) = 'admin');

create policy "Owner/Admin can delete" 
on public.resources for delete 
using (auth.uid() = user_id or (select role from public.profiles where id = auth.uid()) = 'admin');

-- BOOKMARKS, RATINGS, COMMENTS
-- Select: Visible to everyone (or restricted if needed)
create policy "Social interactions viewable" on public.bookmarks for select using (true);
create policy "Social interactions viewable" on public.ratings for select using (true);
create policy "Social interactions viewable" on public.comments for select using (true);

-- Insert/Update/Delete: Own only
create policy "Manage own bookmarks" on public.bookmarks for all using (auth.uid() = user_id);
create policy "Manage own ratings" on public.ratings for all using (auth.uid() = user_id);
create policy "Manage own comments" on public.comments for all using (auth.uid() = user_id);

-- ==========================================
-- FUNCTIONS
-- ==========================================

-- Increment Download Counter
create or replace function increment_downloads(row_id uuid)
returns void as $$
begin
  update public.resources 
  set downloads_count = downloads_count + 1 
  where id = row_id;
end;
$$ language plpgsql security definer;
