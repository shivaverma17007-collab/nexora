-- NOVA chat history: one private, durable conversation per authenticated user.
-- Additive migration; existing data is untouched.
create table if not exists public.nova_chat_history (
  user_id uuid primary key references auth.users(id) on delete cascade,
  messages jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  constraint nova_chat_history_messages_is_array check (jsonb_typeof(messages) = 'array')
);
alter table public.nova_chat_history enable row level security;
drop policy if exists "Users can read own NOVA history" on public.nova_chat_history;
create policy "Users can read own NOVA history" on public.nova_chat_history for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can insert own NOVA history" on public.nova_chat_history;
create policy "Users can insert own NOVA history" on public.nova_chat_history for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can update own NOVA history" on public.nova_chat_history;
create policy "Users can update own NOVA history" on public.nova_chat_history for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.nova_chat_history to authenticated;
