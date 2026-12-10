-- Wish Tree schema
create table public.trees (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  recipient_name text not null check (char_length(recipient_name) between 1 and 40),
  unlock_at timestamptz not null,
  gift_secret text not null unique default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now()
);

create table public.ornaments (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 40),
  style text not null check (style in ('ball','star','bell','candy','heart','snowflake')),
  color text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  slot int not null check (slot between 0 and 39),
  weight int not null default 1 check (weight between 1 and 3),
  created_at timestamptz not null default now(),
  unique (tree_id, slot)
);

create table public.ornament_messages (
  ornament_id uuid primary key references public.ornaments(id) on delete cascade,
  tree_id uuid not null references public.trees(id) on delete cascade,
  message text not null check (char_length(message) between 1 and 280)
);

alter table public.trees enable row level security;
alter table public.ornaments enable row level security;
alter table public.ornament_messages enable row level security;

-- trees: anyone can view, only owner creates/updates
create policy "trees are viewable" on public.trees for select using (true);
create policy "owner creates tree" on public.trees for insert to authenticated with check (owner_id = auth.uid());
create policy "owner updates tree" on public.trees for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- ornaments: anyone can view (no message text here); inserts only via hang_ornament()
create policy "ornaments are viewable" on public.ornaments for select using (true);

-- messages: readable only after the tree's unlock time
create policy "messages readable after unlock" on public.ornament_messages for select using (
  exists (select 1 from public.trees t where t.id = tree_id and t.unlock_at <= now())
);

-- hang an ornament (no login needed); picks a random free slot
create or replace function public.hang_ornament(
  p_tree_id uuid, p_author_name text, p_style text, p_color text, p_message text
) returns public.ornaments
language plpgsql security definer set search_path = public as $$
declare
  v_tree public.trees;
  v_slot int;
  v_row public.ornaments;
begin
  select * into v_tree from public.trees where id = p_tree_id;
  if not found then raise exception 'Tree not found'; end if;
  if v_tree.unlock_at <= now() then raise exception 'This tree is already unwrapped'; end if;

  select s into v_slot from generate_series(0, 39) s
  where s not in (select slot from public.ornaments where tree_id = p_tree_id)
  order by random() limit 1;
  if v_slot is null then raise exception 'This tree is full'; end if;

  insert into public.ornaments (tree_id, author_name, style, color, slot, weight)
  values (p_tree_id, trim(p_author_name), p_style, p_color, v_slot,
          case when char_length(p_message) < 60 then 1 when char_length(p_message) < 150 then 2 else 3 end)
  returning * into v_row;

  insert into public.ornament_messages (ornament_id, tree_id, message)
  values (v_row.id, p_tree_id, trim(p_message));

  return v_row;
end $$;

grant execute on function public.hang_ornament(uuid, text, text, text, text) to anon, authenticated;

-- live updates for new ornaments and unlock changes
alter publication supabase_realtime add table public.ornaments;
alter publication supabase_realtime add table public.trees;
