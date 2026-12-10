-- Public "Toronto Builders" tree shown on the home page, with sample wishes
insert into public.trees (id, owner_id, recipient_name, unlock_at)
select '70707070-2026-4000-8000-000000000001', id, 'Toronto Builders', '2026-12-24 18:00:00-05'
from auth.users order by created_at limit 1
on conflict (id) do nothing;

select public.hang_ornament('70707070-2026-4000-8000-000000000001', 'Maya', 'ball', '#c94c4c', 'May your 2027 ship on time and your bugs fix themselves.');
select public.hang_ornament('70707070-2026-4000-8000-000000000001', 'Dev', 'star', '#d9a441', 'A cozy winter and one big idea that finally clicks.');
select public.hang_ornament('70707070-2026-4000-8000-000000000001', 'Priya', 'heart', '#e07a8a', 'More time with the people who make you laugh.');
select public.hang_ornament('70707070-2026-4000-8000-000000000001', 'Sam', 'bell', '#9cc5ec', 'Green builds, quiet pagers, and lots of snow days.');
select public.hang_ornament('70707070-2026-4000-8000-000000000001', 'Léa', 'candy', '#f2a7b5', 'Warm coffee, good friends, and a launch you are proud of.');
select public.hang_ornament('70707070-2026-4000-8000-000000000001', 'Omar', 'snowflake', '#8fb9a8', 'Peace, health, and a little more sleep.');
select public.hang_ornament('70707070-2026-4000-8000-000000000001', 'Grace', 'ball', '#c3b1e1', 'That the thing you built today grows into something big.');
select public.hang_ornament('70707070-2026-4000-8000-000000000001', 'Kenji', 'star', '#4f8a63', 'Kindness from strangers and courage for new things.');
select public.hang_ornament('70707070-2026-4000-8000-000000000001', 'Ana', 'heart', '#c94c4c', 'Toronto, thanks for building with us. See you next year!');
