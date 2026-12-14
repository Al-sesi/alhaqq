-- ============================================================================
-- Student, parent and teacher portals
-- Students, guardian links, class teachers, results, feedback and ID cards.
-- Run once after schema.sql (it is also appended to schema.sql for new setups).
-- Safe to re-run: tables, indexes, functions and policies are idempotent.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Students (admin-managed record; students can also sign in with a portal PIN)
-- ----------------------------------------------------------------------------
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  admission_no text not null unique,
  first_name text not null,
  middle_name text,
  last_name text not null,
  full_name text generated always as (
    trim(first_name || ' ' || coalesce(middle_name || ' ', '') || last_name)
  ) stored,
  gender text,
  date_of_birth date,
  class_level text not null,
  status text not null default 'active'
    check (status in ('active', 'graduated', 'withdrawn')),
  guardian_name text,
  guardian_phone text,
  guardian_email text,
  address text,
  blood_group text,
  allergies text,
  photo_path text,
  portal_pin_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists students_class_idx on public.students (class_level);
create index if not exists students_status_idx on public.students (status);

-- ----------------------------------------------------------------------------
-- Parent accounts (auth.users) and their children
-- ----------------------------------------------------------------------------
create table if not exists public.parents (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.student_parents (
  student_id uuid not null references public.students (id) on delete cascade,
  parent_id uuid not null references public.parents (user_id) on delete cascade,
  relationship text not null default 'Parent',
  primary key (student_id, parent_id)
);

create index if not exists student_parents_parent_idx
  on public.student_parents (parent_id);

-- ----------------------------------------------------------------------------
-- Teacher accounts (auth.users) and the classes they own
-- ----------------------------------------------------------------------------
create table if not exists public.teachers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  title text,
  created_at timestamptz not null default now()
);

create table if not exists public.teacher_classes (
  teacher_id uuid not null references public.teachers (user_id) on delete cascade,
  class_level text not null,
  primary key (teacher_id, class_level)
);

create index if not exists teacher_classes_class_idx
  on public.teacher_classes (class_level);

-- ----------------------------------------------------------------------------
-- Results: one row per student, term and subject (CA1 20 + CA2 20 + Exam 60)
-- ----------------------------------------------------------------------------
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  session text not null,
  term text not null check (term in ('first', 'second', 'third')),
  class_level text not null,
  subject text not null,
  ca1 numeric(4, 1) not null default 0 check (ca1 >= 0 and ca1 <= 20),
  ca2 numeric(4, 1) not null default 0 check (ca2 >= 0 and ca2 <= 20),
  exam numeric(4, 1) not null default 0 check (exam >= 0 and exam <= 60),
  total numeric(5, 1) generated always as (ca1 + ca2 + exam) stored,
  status text not null default 'draft' check (status in ('draft', 'published')),
  teacher_id uuid references public.teachers (user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, session, term, subject)
);

create index if not exists results_term_idx
  on public.results (session, term, class_level);
create index if not exists results_student_idx
  on public.results (student_id);

-- Term-level report card details (attendance, remarks, publication).
create table if not exists public.result_sheets (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  session text not null,
  term text not null check (term in ('first', 'second', 'third')),
  class_level text not null,
  days_open int check (days_open is null or days_open >= 0),
  days_present int check (days_present is null or days_present >= 0),
  teacher_remark text,
  principal_remark text,
  next_term_begins date,
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (student_id, session, term)
);

create index if not exists result_sheets_term_idx
  on public.result_sheets (session, term, class_level);

-- ----------------------------------------------------------------------------
-- Parent complaints and reviews about their child
-- ----------------------------------------------------------------------------
create table if not exists public.parent_feedback (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents (user_id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  kind text not null default 'complaint'
    check (kind in ('complaint', 'review')),
  category text,
  subject text not null,
  message text not null,
  rating int check (rating is null or (rating >= 1 and rating <= 5)),
  status text not null default 'new'
    check (status in ('new', 'reviewing', 'resolved')),
  reply text,
  replied_at timestamptz,
  replied_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists parent_feedback_status_idx
  on public.parent_feedback (status, created_at desc);
create index if not exists parent_feedback_parent_idx
  on public.parent_feedback (parent_id);

-- ----------------------------------------------------------------------------
-- Student portal sessions (opaque token; the cookie holds the raw token)
-- ----------------------------------------------------------------------------
create table if not exists public.student_sessions (
  token_hash text primary key,
  student_id uuid not null references public.students (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists student_sessions_expiry_idx
  on public.student_sessions (expires_at);

-- ----------------------------------------------------------------------------
-- Helpers used by RLS and the portals
-- ----------------------------------------------------------------------------
create or replace function public.is_teacher()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.teachers where user_id = auth.uid()
  );
$$;

create or replace function public.teaches_class(p_class text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
      from public.teacher_classes tc
      join public.teachers t on t.user_id = tc.teacher_id
     where t.user_id = auth.uid()
       and t.status = 'active'
       and tc.class_level = p_class
  );
$$;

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

-- Returns the student id only when the admission number and PIN match.
create or replace function public.verify_student_pin(
  p_admission text,
  p_pin text
) returns uuid
language sql
security definer
stable
set search_path = public, extensions
as $$
  select id
    from public.students
   where upper(trim(admission_no)) = upper(trim(p_admission))
     and status = 'active'
     and portal_pin_hash is not null
     and p_pin is not null
     and portal_pin_hash = crypt(p_pin, portal_pin_hash)
   limit 1;
$$;

-- Admin-only: set or reset a student's portal PIN.
create or replace function public.set_student_pin(
  p_student uuid,
  p_pin text
) returns void
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  if not public.is_admin() then
    raise exception 'Not authorised';
  end if;
  if p_pin is null or p_pin !~ '^[0-9]{4,12}$' then
    raise exception 'PIN must be 4 to 12 digits';
  end if;
  update public.students
     set portal_pin_hash = crypt(p_pin, gen_salt('bf'))
   where id = p_student;
  if not found then
    raise exception 'Student not found';
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- updated_at triggers for the new tables
-- ----------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['students', 'results', 'result_sheets', 'parent_feedback'] loop
    execute format('drop trigger if exists trg_touch_%I on public.%I', t, t);
    execute format(
      'create trigger trg_touch_%I before update on public.%I
       for each row execute function public.touch_updated_at()', t, t);
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- Row Level Security
-- ----------------------------------------------------------------------------
alter table public.students enable row level security;
alter table public.parents enable row level security;
alter table public.student_parents enable row level security;
alter table public.teachers enable row level security;
alter table public.teacher_classes enable row level security;
alter table public.results enable row level security;
alter table public.result_sheets enable row level security;
alter table public.parent_feedback enable row level security;
alter table public.student_sessions enable row level security;

-- Students: admins manage; parents read their children; teachers read their classes.
drop policy if exists "admin all students" on public.students;
create policy "admin all students" on public.students
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "parents read students" on public.students;
create policy "parents read students" on public.students
  for select to authenticated
  using (public.parent_has_student(id));

drop policy if exists "teachers read students" on public.students;
create policy "teachers read students" on public.students
  for select to authenticated
  using (public.teaches_class(class_level));

-- Guardians links.
drop policy if exists "admin all student parents" on public.student_parents;
create policy "admin all student parents" on public.student_parents
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "parents read own links" on public.student_parents;
create policy "parents read own links" on public.student_parents
  for select to authenticated
  using (parent_id = auth.uid());

drop policy if exists "teachers read class links" on public.student_parents;
create policy "teachers read class links" on public.student_parents
  for select to authenticated
  using (public.teacher_has_student(student_id));

-- Parent profiles.
drop policy if exists "admin all parents" on public.parents;
create policy "admin all parents" on public.parents
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "parents read self" on public.parents;
create policy "parents read self" on public.parents
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "parents update self" on public.parents;
-- Deliberately no self-update: status and profile edits go through the admin
-- client. A self-update policy let a blocked parent restore their own access.

-- Teacher profiles.
drop policy if exists "admin all teachers" on public.teachers;
create policy "admin all teachers" on public.teachers
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "teachers read self" on public.teachers;
create policy "teachers read self" on public.teachers
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "teachers update self" on public.teachers;
-- No self-update for the same reason: a suspended teacher could re-activate.

-- Class assignments.
drop policy if exists "admin all teacher classes" on public.teacher_classes;
create policy "admin all teacher classes" on public.teacher_classes
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "teachers read own classes" on public.teacher_classes;
create policy "teachers read own classes" on public.teacher_classes
  for select to authenticated
  using (teacher_id = auth.uid());

-- Results: class teachers manage their classes; parents see published rows.
drop policy if exists "admin all results" on public.results;
create policy "admin all results" on public.results
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "teachers manage class results" on public.results;
create policy "teachers manage class results" on public.results
  for all to authenticated
  using (public.teaches_class(class_level))
  with check (public.teaches_class(class_level));

drop policy if exists "parents read published results" on public.results;
create policy "parents read published results" on public.results
  for select to authenticated
  using (status = 'published' and public.parent_has_student(student_id));

-- Result sheets follow the same rules.
drop policy if exists "admin all result sheets" on public.result_sheets;
create policy "admin all result sheets" on public.result_sheets
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "teachers manage class sheets" on public.result_sheets;
create policy "teachers manage class sheets" on public.result_sheets
  for all to authenticated
  using (public.teaches_class(class_level))
  with check (public.teaches_class(class_level));

drop policy if exists "parents read published sheets" on public.result_sheets;
create policy "parents read published sheets" on public.result_sheets
  for select to authenticated
  using (published = true and public.parent_has_student(student_id));

-- Feedback: parents write for their children; admins reply; teachers read their class.
drop policy if exists "admin all parent feedback" on public.parent_feedback;
create policy "admin all parent feedback" on public.parent_feedback
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "parents read own feedback" on public.parent_feedback;
create policy "parents read own feedback" on public.parent_feedback
  for select to authenticated
  using (parent_id = auth.uid());

drop policy if exists "parents create feedback" on public.parent_feedback;
create policy "parents create feedback" on public.parent_feedback
  for insert to authenticated
  with check (parent_id = auth.uid() and public.parent_has_student(student_id));

drop policy if exists "teachers read class feedback" on public.parent_feedback;
create policy "teachers read class feedback" on public.parent_feedback
  for select to authenticated
  using (public.teacher_has_student(student_id));

-- Portal sessions are only used by server-side service-role code.
drop policy if exists "no direct student session access" on public.student_sessions;
create policy "no direct student session access" on public.student_sessions
  for all to anon, authenticated using (false) with check (false);

-- ----------------------------------------------------------------------------
-- Function and table privileges
-- ----------------------------------------------------------------------------
-- PIN verification is called by the server action with the service key only.
revoke execute on function public.verify_student_pin(text, text) from public, anon, authenticated;
grant execute on function public.verify_student_pin(text, text) to service_role;
grant execute on function public.set_student_pin(uuid, text)
  to authenticated, service_role;

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;
grant all on all routines in schema public to anon, authenticated, service_role;
grant select on all tables in schema public to anon, authenticated, service_role;

-- The blanket routine grant above reaches every function, so revoke PIN
-- verification again afterwards: it must stay server-only.
revoke execute on function public.verify_student_pin(text, text) from public, anon, authenticated;
grant execute on function public.verify_student_pin(text, text) to service_role;
