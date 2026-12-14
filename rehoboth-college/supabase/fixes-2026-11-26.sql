-- ----------------------------------------------------------------------------
-- Production hardening — 2026-11-26
--
-- Safe to run more than once. Applies the fixes found in the pre-production
-- audit without touching any existing rows.
-- ----------------------------------------------------------------------------

-- 1. Portal accounts must not be able to edit their own status.
--    All parent/teacher edits go through the admin client, so the self-update
--    policies were pure attack surface: a blocked parent (or suspended teacher)
--    could PATCH their own row and set status back to 'active'.
drop policy if exists "parents update self" on public.parents;
drop policy if exists "teachers update self" on public.teachers;

-- 2. A blocked parent must lose access immediately, not just in the UI.
--    parent_has_student() backs access to children, results and report sheets.
create or replace function public.parent_has_student(p_student uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
      from public.student_parents sp
      join public.parents p on p.user_id = sp.parent_id
     where sp.parent_id = auth.uid()
       and sp.student_id = p_student
       and p.status = 'active'
  );
$$;

-- 3. Suspended teachers must not read class feedback or guardian links.
create or replace function public.teacher_has_student(p_student uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
      from public.students s
      join public.teacher_classes tc on tc.class_level = s.class_level
      join public.teachers t on t.user_id = tc.teacher_id
     where s.id = p_student
       and t.user_id = auth.uid()
       and t.status = 'active'
  );
$$;

-- 4. Student PIN verification is server-only. Leaving it callable with the
--    public anon key bypassed the attempt limit in the sign-in action.
--    Postgres grants EXECUTE to PUBLIC by default, so PUBLIC must be revoked
--    as well as anon/authenticated.
revoke execute on function public.verify_student_pin(text, text) from public, anon, authenticated;
grant execute on function public.verify_student_pin(text, text) to service_role;

-- 5. Admission numbers: skip numbers that were entered by hand instead of
--    failing the insert with a duplicate-key error.
create or replace function public.set_student_admission_no()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_year text := to_char(now(), 'YYYY');
  v_candidate text;
  v_attempt integer := 0;
begin
  if new.admission_no is null or btrim(new.admission_no) = '' then
    loop
      v_candidate := 'AHS/' || v_year || '/' ||
        lpad(nextval('public.admission_no_seq')::text, 3, '0');
      exit when not exists (
        select 1 from public.students where admission_no = v_candidate
      );
      v_attempt := v_attempt + 1;
      exit when v_attempt >= 1000;
    end loop;
    new.admission_no := v_candidate;
  end if;
  return new;
end $$;

drop trigger if exists trg_student_admission_no on public.students;
create trigger trg_student_admission_no
  before insert on public.students
  for each row execute function public.set_student_admission_no();
