-- Subject order, textbook and price for each class subject.
-- Safe to re-run: columns are added only when missing, and no subject rows are deleted, replaced or re-seeded.

alter table public.class_subjects add column if not exists position integer;
alter table public.class_subjects add column if not exists textbook text;
alter table public.class_subjects add column if not exists price numeric(12, 2);

-- Give existing rows a place (1, 2, 3 ...) from the order they were added.
with ranked as (
  select
    class_slug,
    subject,
    row_number() over (partition by class_slug order by created_at, subject) as pos
  from public.class_subjects
  where position is null
)
update public.class_subjects cs
set position = ranked.pos
from ranked
where cs.class_slug = ranked.class_slug
  and cs.subject = ranked.subject
  and cs.position is null;
