-- NOVA multi-conversation history. Additive migration; legacy history is retained.
create table if not exists public.nova_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New chat' check (char_length(title) between 1 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create index if not exists nova_conversations_user_updated_idx
  on public.nova_conversations(user_id, updated_at desc);

create table if not exists public.nova_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.nova_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null check (char_length(content) between 1 and 12000),
  sequence integer not null check (sequence > 0),
  created_at timestamptz not null default now(),
  unique (conversation_id, sequence)
);

create index if not exists nova_messages_conversation_sequence_idx
  on public.nova_messages(conversation_id, sequence);

alter table public.nova_conversations enable row level security;
alter table public.nova_messages enable row level security;

drop policy if exists "Users can read own NOVA conversations" on public.nova_conversations;
create policy "Users can read own NOVA conversations"
  on public.nova_conversations for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create own NOVA conversations" on public.nova_conversations;
create policy "Users can create own NOVA conversations"
  on public.nova_conversations for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own NOVA conversations" on public.nova_conversations;
create policy "Users can update own NOVA conversations"
  on public.nova_conversations for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own NOVA conversations" on public.nova_conversations;
create policy "Users can delete own NOVA conversations"
  on public.nova_conversations for delete to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can read own NOVA messages" on public.nova_messages;
create policy "Users can read own NOVA messages"
  on public.nova_messages for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create own NOVA messages" on public.nova_messages;
create policy "Users can create own NOVA messages"
  on public.nova_messages for insert to authenticated
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.nova_conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );

drop policy if exists "Users can delete own NOVA messages" on public.nova_messages;
create policy "Users can delete own NOVA messages"
  on public.nova_messages for delete to authenticated
  using (auth.uid() = user_id);

create or replace function public.enforce_nova_conversation_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));
  if (select count(*) from public.nova_conversations c where c.user_id = new.user_id) >= 20 then
    raise exception 'NOVA conversation limit reached. Delete an older chat to create a new one.'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

drop trigger if exists nova_conversation_limit_before_insert on public.nova_conversations;
create trigger nova_conversation_limit_before_insert
  before insert on public.nova_conversations
  for each row execute function public.enforce_nova_conversation_limit();

create or replace function public.enforce_nova_message_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  conversation_owner uuid;
  current_count integer;
  next_sequence integer;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.conversation_id::text, 0));
  select c.user_id into conversation_owner
    from public.nova_conversations c where c.id = new.conversation_id;
  if conversation_owner is null or conversation_owner <> new.user_id then
    raise exception 'Conversation does not belong to this user.' using errcode = '42501';
  end if;

  select count(*), coalesce(max(m.sequence), 0) + 1
    into current_count, next_sequence
    from public.nova_messages m where m.conversation_id = new.conversation_id;

  if current_count >= 100 then
    raise exception 'This NOVA conversation has reached 100 messages. Start a new chat.'
      using errcode = 'P0001';
  end if;

  new.sequence := next_sequence;
  return new;
end;
$$;

drop trigger if exists nova_message_limit_before_insert on public.nova_messages;
create trigger nova_message_limit_before_insert
  before insert on public.nova_messages
  for each row execute function public.enforce_nova_message_limit();

create or replace function public.touch_nova_conversation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.nova_conversations
    set updated_at = now(), last_message_at = now()
    where id = new.conversation_id;
  return new;
end;
$$;

drop trigger if exists nova_message_touch_conversation on public.nova_messages;
create trigger nova_message_touch_conversation
  after insert on public.nova_messages
  for each row execute function public.touch_nova_conversation();

-- Migrate the existing one-row-per-user history without deleting or altering it.
insert into public.nova_conversations (user_id, title, created_at, updated_at, last_message_at)
select h.user_id, 'Previous NOVA Chat', h.updated_at, h.updated_at, h.updated_at
from public.nova_chat_history h
where jsonb_array_length(h.messages) > 0
  and not exists (
    select 1 from public.nova_conversations c
    where c.user_id = h.user_id and c.title = 'Previous NOVA Chat'
  );

insert into public.nova_messages (conversation_id, user_id, role, content, sequence, created_at)
select c.id,
       h.user_id,
       m.item->>'role',
       m.item->>'content',
       m.ordinality::integer,
       h.updated_at - ((jsonb_array_length(h.messages) - m.ordinality)::integer * interval '1 second')
from public.nova_chat_history h
join public.nova_conversations c
  on c.user_id = h.user_id and c.title = 'Previous NOVA Chat'
cross join lateral jsonb_array_elements(h.messages) with ordinality as m(item, ordinality)
where m.item->>'role' in ('user','assistant')
  and jsonb_typeof(m.item->'content') = 'string'
  and char_length(m.item->>'content') between 1 and 12000
on conflict (conversation_id, sequence) do nothing;

grant select, insert, update, delete on public.nova_conversations to authenticated;
grant select, insert, delete on public.nova_messages to authenticated;
