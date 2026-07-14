-- Run this once in Supabase Dashboard > SQL Editor.
-- This enables public visitors to read and submit birthday messages and optional photos.

create extension if not exists pgcrypto;

create table if not exists public.birthday_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  message text not null check (char_length(btrim(message)) between 1 and 1000),
  wish text check (wish is null or char_length(btrim(wish)) between 1 and 600),
  photo_url text not null default '',
  created_at timestamptz not null default now()
);

-- Adds the wish field when the table was created by an earlier version of this setup.
alter table public.birthday_messages add column if not exists wish text;

-- Make the new field available to Supabase's API immediately.
notify pgrst, 'reload schema';

alter table public.birthday_messages enable row level security;
grant usage on schema public to anon;
grant select, insert on public.birthday_messages to anon;

drop policy if exists "Anyone can read birthday messages" on public.birthday_messages;
create policy "Anyone can read birthday messages"
on public.birthday_messages for select to anon using (true);

drop policy if exists "Anyone can leave a birthday message" on public.birthday_messages;
create policy "Anyone can leave a birthday message"
on public.birthday_messages for insert to anon with check (true);

insert into storage.buckets (id, name, public)
values ('birthday-messages', 'birthday-messages', true)
on conflict (id) do update set public = true;

drop policy if exists "Anyone can view birthday photos" on storage.objects;
create policy "Anyone can view birthday photos"
on storage.objects for select to anon using (bucket_id = 'birthday-messages');

drop policy if exists "Anyone can upload birthday photos" on storage.objects;
create policy "Anyone can upload birthday photos"
on storage.objects for insert to anon with check (bucket_id = 'birthday-messages');

do $$
begin
  alter publication supabase_realtime add table public.birthday_messages;
exception
  when duplicate_object then null;
end $$;
