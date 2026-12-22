-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261221212019
-- Name: corbin_ventures_foundation


create extension if not exists pgcrypto;

create schema if not exists private;

create type public.membership_status as enum ('invited','application_pending','under_review','approved','active','suspended','declined','revoked');
create type public.membership_category as enum ('core_corbin','spouse_partner','descendant','extended_family','special_membership');
create type public.portal_role as enum ('principal','executive_leadership','family_administrator','finance_administrator','governance_administrator','family_member','youth_member','business_manager','advisor','nextgen_coordinator');
create type public.course_status as enum ('draft','published','archived');
create type public.enrollment_status as enum ('not_started','in_progress','completed','withdrawn');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferred_name text,
  avatar_path text,
  date_of_birth date,
  phone text,
  city text,
  region text,
  country text,
  bio text,
  interests text[] not null default '{}',
  skills text[] not null default '{}',
  directory_visibility boolean not null default false,
  contact_visibility boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.family_memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category public.membership_category not null,
  status public.membership_status not null default 'application_pending',
  relationship_description text,
  verified_by uuid references public.profiles(id),
  verified_at timestamptz,
  approved_at timestamptz,
  joined_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id)
);

create table public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  applicant_user_id uuid not null references public.profiles(id) on delete cascade,
  requested_category public.membership_category not null,
  relationship_description text not null,
  sponsor_user_id uuid references public.profiles(id),
  status public.membership_status not null default 'application_pending',
  applicant_note text,
  review_note text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.membership_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  category public.membership_category not null,
  invited_by uuid not null references public.profiles(id),
  token_hash text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.role_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.portal_role not null,
  granted_by uuid references public.profiles(id),
  granted_at timestamptz not null default now(),
  expires_at timestamptz,
  unique(user_id, role)
);

create table public.academy_schools (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.academy_schools(id),
  slug text not null unique,
  title text not null,
  summary text not null,
  description text,
  min_age smallint not null check (min_age between 6 and 24),
  max_age smallint not null check (max_age between min_age and 24),
  estimated_hours numeric(6,2),
  status public.course_status not null default 'draft',
  learning_objectives text[] not null default '{}',
  instructor_guide_path text,
  workbook_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  summary text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules(id) on delete cascade,
  title text not null,
  content_markdown text not null default '',
  activity_markdown text,
  duration_minutes integer check (duration_minutes is null or duration_minutes > 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  status public.enrollment_status not null default 'not_started',
  progress_percent numeric(5,2) not null default 0 check (progress_percent between 0 and 100),
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unique(user_id, course_id)
);

create table public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique(user_id, lesson_id)
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location text,
  is_virtual boolean not null default false,
  registration_url text,
  visibility text not null default 'family' check (visibility in ('family','public')),
  status text not null default 'draft' check (status in ('draft','submitted','approved','declined','cancelled')),
  submitted_by uuid references public.profiles(id),
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  audience text not null default 'family' check (audience in ('public','family','nextgen','executive')),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_user_id uuid references public.profiles(id),
  action text not null,
  resource_type text not null,
  resource_id text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index family_memberships_user_status_idx on public.family_memberships(user_id, status);
create index applications_status_idx on public.membership_applications(status, created_at desc);
create index role_assignments_user_idx on public.role_assignments(user_id, role);
create index courses_school_status_idx on public.courses(school_id, status, min_age, max_age);
create index lessons_module_order_idx on public.lessons(module_id, sort_order);
create index enrollments_user_status_idx on public.course_enrollments(user_id, status);
create index events_status_start_idx on public.events(status, starts_at);
create index announcements_audience_status_idx on public.announcements(audience, status, published_at desc);

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'));
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;
revoke all on function private.set_updated_at() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure private.handle_new_user();

do $$
declare t text;
begin
  foreach t in array array['profiles','family_memberships','membership_applications','membership_invitations','role_assignments','academy_schools','courses','course_modules','lessons','course_enrollments','lesson_progress','events','announcements','audit_logs']
  loop
    execute format('create trigger set_updated_at before update on public.%I for each row execute procedure private.set_updated_at()', t);
  end loop;
end $$;

alter table public.profiles enable row level security;
alter table public.family_memberships enable row level security;
alter table public.membership_applications enable row level security;
alter table public.membership_invitations enable row level security;
alter table public.role_assignments enable row level security;
alter table public.academy_schools enable row level security;
alter table public.courses enable row level security;
alter table public.course_modules enable row level security;
alter table public.lessons enable row level security;
alter table public.course_enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.events enable row level security;
alter table public.announcements enable row level security;
alter table public.audit_logs enable row level security;

create policy "profiles_select_self" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_update_self" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "memberships_select_self" on public.family_memberships for select to authenticated using ((select auth.uid()) = user_id);
create policy "applications_select_self" on public.membership_applications for select to authenticated using ((select auth.uid()) = applicant_user_id);
create policy "applications_insert_self" on public.membership_applications for insert to authenticated with check ((select auth.uid()) = applicant_user_id);
create policy "roles_select_self" on public.role_assignments for select to authenticated using ((select auth.uid()) = user_id);

create policy "published_schools_read" on public.academy_schools for select to authenticated using (is_published = true);
create policy "published_courses_read" on public.courses for select to authenticated using (status = 'published');
create policy "published_modules_read" on public.course_modules for select to authenticated using (
  exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
);
create policy "published_lessons_read" on public.lessons for select to authenticated using (
  exists (
    select 1 from public.course_modules m
    join public.courses c on c.id = m.course_id
    where m.id = module_id and c.status = 'published'
  )
);
create policy "enrollments_select_self" on public.course_enrollments for select to authenticated using ((select auth.uid()) = user_id);
create policy "enrollments_insert_self" on public.course_enrollments for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "enrollments_update_self" on public.course_enrollments for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "lesson_progress_select_self" on public.lesson_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "lesson_progress_insert_self" on public.lesson_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "lesson_progress_update_self" on public.lesson_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "approved_public_events_read" on public.events for select to anon, authenticated using (status = 'approved' and visibility = 'public');
create policy "published_public_announcements_read" on public.announcements for select to anon, authenticated using (status = 'published' and audience = 'public');

grant usage on schema public to anon, authenticated;
grant select on public.academy_schools, public.courses, public.course_modules, public.lessons, public.events, public.announcements to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.family_memberships, public.role_assignments to authenticated;
grant select, insert on public.membership_applications to authenticated;
grant select, insert, update on public.course_enrollments, public.lesson_progress to authenticated;

