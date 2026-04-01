-- Chat Feature Schema

-- 1. Conversations Table
create table if not exists public.conversations (
  id uuid default gen_random_uuid() primary key,
  participant1_id uuid references auth.users not null,
  participant2_id uuid references auth.users not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(participant1_id, participant2_id)
);

-- RLS for Conversations
alter table public.conversations enable row level security;

create policy "Users can view their own conversations"
on public.conversations for select
using (auth.uid() = participant1_id or auth.uid() = participant2_id);

create policy "Users can create conversations"
on public.conversations for insert
with check (auth.uid() = participant1_id or auth.uid() = participant2_id);

-- 2. Messages Table
create table if not exists public.messages (
  id uuid default gen_random_uuid() primary key,
  conversation_id uuid references public.conversations not null,
  sender_id uuid references auth.users not null,
  content text not null,
  is_read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for Messages
alter table public.messages enable row level security;

create policy "Users can view messages in their conversations"
on public.messages for select
using (
  exists (
    select 1 from public.conversations
    where id = conversation_id
    and (participant1_id = auth.uid() or participant2_id = auth.uid())
  )
);

create policy "Users can send messages"
on public.messages for insert
with check (auth.uid() = sender_id);


-- 3. Function to update updated_at on new message
create or replace function public.handle_new_message()
returns trigger as $$
begin
  update public.conversations
  set updated_at = now()
  where id = new.conversation_id;
  return new;
end;
$$ language plpgsql;

create trigger on_new_message
after insert on public.messages
for each row execute procedure public.handle_new_message();
