-- Publish results: the administrator or the class teacher can publish and
-- unpublish results. Safe to re-run.

-- Publish or unpublish one result.
create or replace function public.set_result_published(
  result_uuid uuid,
  published_input boolean
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  result_class text;
begin
  select class_id into result_class from public.results where id = result_uuid;
  if result_class is null then
    raise exception 'Result not found.';
  end if;
  if not (public.can_edit() or public.staff_class_teacher(result_class)) then
    raise exception 'Only the administrator or the class teacher of this class can publish results.';
  end if;

  update public.results
  set published = coalesce(published_input, false)
  where id = result_uuid;
end;
$$;

-- Publish or unpublish every result for one class, session and term.
-- Returns the number of results that changed.
create or replace function public.publish_class_results(
  class_input text,
  session_input text,
  term_input text,
  published_input boolean default true
)
returns integer
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  slug text := lower(replace(trim(coalesce(class_input, '')), ' ', '-'));
  target boolean := coalesce(published_input, true);
  changed integer := 0;
begin
  if not (public.can_edit() or public.staff_class_teacher(class_input)) then
    raise exception 'Only the administrator or the class teacher of this class can publish results.';
  end if;
  if nullif(trim(coalesce(session_input, '')), '') is null
     or nullif(trim(coalesce(term_input, '')), '') is null then
    raise exception 'Choose a session and term first.';
  end if;

  update public.results
  set published = target
  where lower(replace(trim(class_id), ' ', '-')) = slug
    and session = trim(session_input)
    and term = trim(term_input)
    and published is distinct from target;
  get diagnostics changed = row_count;
  return changed;
end;
$$;

revoke all on function public.set_result_published(uuid, boolean) from public;
grant execute on function public.set_result_published(uuid, boolean) to authenticated;

revoke all on function public.publish_class_results(text, text, text, boolean) from public;
grant execute on function public.publish_class_results(text, text, text, boolean) to authenticated;
