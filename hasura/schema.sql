-- Run this in Hasura Console -> SQL
create extension if not exists pgcrypto;

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  title text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.chats(id) on delete cascade,
  sender text not null check (sender in ('user','bot')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists messages_chat_id_idx on public.messages(chat_id);
