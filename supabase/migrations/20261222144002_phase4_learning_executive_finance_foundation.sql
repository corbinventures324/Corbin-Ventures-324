-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222144002
-- Name: phase4_learning_executive_finance_foundation


-- Corbin Ventures Phase 4: learning progress, executive registers, and separated finance workspace.

-- Strengthen enrollment and lesson progress boundaries.
drop policy if exists enrollments_insert_self on public.course_enrollments;
create policy enrollments_insert_self
on public.course_enrollments for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.family_memberships fm
    where fm.user_id = (select auth.uid()) and fm.status = 'active'
  )
  and exists (
    select 1 from public.courses c
    where c.id = course_id and c.status = 'published'
  )
);

drop policy if exists lesson_progress_insert_self on public.lesson_progress;
create policy lesson_progress_insert_self
on public.lesson_progress for insert to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.family_memberships fm
    where fm.user_id = (select auth.uid()) and fm.status = 'active'
  )
  and exists (
    select 1
    from public.lessons l
    join public.course_modules m on m.id = l.module_id
    join public.courses c on c.id = m.course_id
    join public.course_enrollments ce on ce.course_id = c.id
    where l.id = lesson_id and ce.user_id = (select auth.uid()) and c.status = 'published'
  )
);

drop policy if exists lesson_progress_update_self on public.lesson_progress;
create policy lesson_progress_update_self
on public.lesson_progress for update to authenticated
using (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.family_memberships fm
    where fm.user_id = (select auth.uid()) and fm.status = 'active'
  )
  and exists (
    select 1
    from public.lessons l
    join public.course_modules m on m.id = l.module_id
    join public.courses c on c.id = m.course_id
    join public.course_enrollments ce on ce.course_id = c.id
    where l.id = lesson_id and ce.user_id = (select auth.uid()) and c.status = 'published'
  )
)
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.family_memberships fm
    where fm.user_id = (select auth.uid()) and fm.status = 'active'
  )
  and exists (
    select 1
    from public.lessons l
    join public.course_modules m on m.id = l.module_id
    join public.courses c on c.id = m.course_id
    join public.course_enrollments ce on ce.course_id = c.id
    where l.id = lesson_id and ce.user_id = (select auth.uid()) and c.status = 'published'
  )
);

-- Executive governance decision register.
create table if not exists public.governance_decisions (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 3 and 180),
  summary text not null check (char_length(btrim(summary)) between 3 and 5000),
  decision_area text not null check (char_length(btrim(decision_area)) between 2 and 100),
  status text not null default 'draft' check (status in ('draft','proposed','approved','declined','deferred')),
  decision_owner uuid references auth.users(id) on delete set null,
  created_by uuid not null references auth.users(id) on delete restrict,
  decided_by uuid references auth.users(id) on delete set null,
  decided_at timestamptz,
  review_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.governance_decisions enable row level security;
revoke all on public.governance_decisions from anon;
grant select, insert, update on public.governance_decisions to authenticated;
drop policy if exists governance_decisions_select_authorized on public.governance_decisions;
create policy governance_decisions_select_authorized on public.governance_decisions
for select to authenticated using (
  public.current_user_has_any_role(array['principal','executive_leadership','governance_administrator']::public.portal_role[])
);
drop policy if exists governance_decisions_insert_authorized on public.governance_decisions;
create policy governance_decisions_insert_authorized on public.governance_decisions
for insert to authenticated with check (
  created_by = (select auth.uid())
  and public.current_user_has_any_role(array['principal','executive_leadership','governance_administrator']::public.portal_role[])
);
drop policy if exists governance_decisions_update_authorized on public.governance_decisions;
create policy governance_decisions_update_authorized on public.governance_decisions
for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','governance_administrator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','governance_administrator']::public.portal_role[]));
create index if not exists governance_decisions_status_review_idx on public.governance_decisions(status, review_on);

-- Non-financial enterprise initiative register.
create table if not exists public.enterprise_initiatives (
  id uuid primary key default gen_random_uuid(),
  venture_name text not null check (char_length(btrim(venture_name)) between 2 and 120),
  initiative text not null check (char_length(btrim(initiative)) between 3 and 180),
  objective text not null check (char_length(btrim(objective)) between 3 and 3000),
  status text not null default 'planned' check (status in ('planned','active','paused','completed')),
  owner_user_id uuid references auth.users(id) on delete set null,
  target_date date,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.enterprise_initiatives enable row level security;
revoke all on public.enterprise_initiatives from anon;
grant select, insert, update on public.enterprise_initiatives to authenticated;
drop policy if exists enterprise_initiatives_select_authorized on public.enterprise_initiatives;
create policy enterprise_initiatives_select_authorized on public.enterprise_initiatives
for select to authenticated using (
  public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[])
);
drop policy if exists enterprise_initiatives_insert_authorized on public.enterprise_initiatives;
create policy enterprise_initiatives_insert_authorized on public.enterprise_initiatives
for insert to authenticated with check (
  created_by = (select auth.uid())
  and public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[])
);
drop policy if exists enterprise_initiatives_update_authorized on public.enterprise_initiatives;
create policy enterprise_initiatives_update_authorized on public.enterprise_initiatives
for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]));
create index if not exists enterprise_initiatives_status_target_idx on public.enterprise_initiatives(status, target_date);

-- Restricted enterprise risk register.
create table if not exists public.risk_register (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 3 and 180),
  description text not null check (char_length(btrim(description)) between 3 and 4000),
  risk_category text not null check (char_length(btrim(risk_category)) between 2 and 100),
  severity smallint not null check (severity between 1 and 5),
  likelihood smallint not null check (likelihood between 1 and 5),
  status text not null default 'identified' check (status in ('identified','mitigating','monitoring','accepted','closed')),
  mitigation_plan text,
  owner_user_id uuid references auth.users(id) on delete set null,
  review_on date,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.risk_register enable row level security;
revoke all on public.risk_register from anon;
grant select, insert, update on public.risk_register to authenticated;
drop policy if exists risk_register_select_authorized on public.risk_register;
create policy risk_register_select_authorized on public.risk_register
for select to authenticated using (
  public.current_user_has_any_role(array['principal','executive_leadership','governance_administrator']::public.portal_role[])
);
drop policy if exists risk_register_insert_authorized on public.risk_register;
create policy risk_register_insert_authorized on public.risk_register
for insert to authenticated with check (
  created_by = (select auth.uid())
  and public.current_user_has_any_role(array['principal','executive_leadership','governance_administrator']::public.portal_role[])
);
drop policy if exists risk_register_update_authorized on public.risk_register;
create policy risk_register_update_authorized on public.risk_register
for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','governance_administrator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','governance_administrator']::public.portal_role[]));
create index if not exists risk_register_status_severity_idx on public.risk_register(status, severity desc);

-- Financial workspace: personal records are owner-only; family and enterprise records
-- are restricted to Principal / Finance Administrator, with executive leadership read-only.
create table if not exists public.financial_accounts (
  id uuid primary key default gen_random_uuid(),
  scope text not null check (scope in ('personal','family','enterprise')),
  owner_user_id uuid references auth.users(id) on delete cascade,
  account_name text not null check (char_length(btrim(account_name)) between 2 and 120),
  institution_label text,
  account_type text not null default 'other' check (account_type in ('checking','savings','cash','investment','loan','credit','other')),
  currency_code char(3) not null default 'USD',
  opening_balance numeric(14,2) not null default 0,
  is_active boolean not null default true,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint financial_accounts_scope_owner_check check (
    (scope = 'personal' and owner_user_id is not null) or
    (scope in ('family','enterprise') and owner_user_id is null)
  )
);
alter table public.financial_accounts enable row level security;
revoke all on public.financial_accounts from anon;
grant select, insert, update on public.financial_accounts to authenticated;
drop policy if exists financial_accounts_select_scoped on public.financial_accounts;
create policy financial_accounts_select_scoped on public.financial_accounts
for select to authenticated using (
  (scope = 'personal' and owner_user_id = (select auth.uid()))
  or (scope in ('family','enterprise') and public.current_user_has_any_role(array['principal','finance_administrator','executive_leadership']::public.portal_role[]))
);
drop policy if exists financial_accounts_insert_scoped on public.financial_accounts;
create policy financial_accounts_insert_scoped on public.financial_accounts
for insert to authenticated with check (
  created_by = (select auth.uid())
  and (
    (scope = 'personal' and owner_user_id = (select auth.uid()))
    or (scope in ('family','enterprise') and owner_user_id is null
        and public.current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
  )
);
drop policy if exists financial_accounts_update_scoped on public.financial_accounts;
create policy financial_accounts_update_scoped on public.financial_accounts
for update to authenticated
using (
  (scope = 'personal' and owner_user_id = (select auth.uid()))
  or (scope in ('family','enterprise') and public.current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
)
with check (
  (scope = 'personal' and owner_user_id = (select auth.uid()))
  or (scope in ('family','enterprise') and owner_user_id is null
      and public.current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
);
create index if not exists financial_accounts_scope_owner_idx on public.financial_accounts(scope, owner_user_id) where is_active = true;

create table if not exists public.financial_entries (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.financial_accounts(id) on delete cascade,
  entry_date date not null default current_date,
  description text not null check (char_length(btrim(description)) between 2 and 240),
  category text not null check (char_length(btrim(category)) between 2 and 80),
  entry_type text not null check (entry_type in ('income','expense','adjustment')),
  amount numeric(14,2) not null check (amount >= 0),
  memo text,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);
alter table public.financial_entries enable row level security;
revoke all on public.financial_entries from anon;
grant select, insert on public.financial_entries to authenticated;
drop policy if exists financial_entries_select_scoped on public.financial_entries;
create policy financial_entries_select_scoped on public.financial_entries
for select to authenticated using (
  exists (
    select 1 from public.financial_accounts a
    where a.id = account_id
      and (
        (a.scope = 'personal' and a.owner_user_id = (select auth.uid()))
        or (a.scope in ('family','enterprise') and public.current_user_has_any_role(array['principal','finance_administrator','executive_leadership']::public.portal_role[]))
      )
  )
);
drop policy if exists financial_entries_insert_scoped on public.financial_entries;
create policy financial_entries_insert_scoped on public.financial_entries
for insert to authenticated with check (
  created_by = (select auth.uid())
  and exists (
    select 1 from public.financial_accounts a
    where a.id = account_id
      and (
        (a.scope = 'personal' and a.owner_user_id = (select auth.uid()))
        or (a.scope in ('family','enterprise') and public.current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
      )
  )
);
create index if not exists financial_entries_account_date_idx on public.financial_entries(account_id, entry_date desc);

-- Add covering indexes for existing foreign keys identified by the database linter.
create index if not exists announcements_created_by_idx on public.announcements(created_by);
create index if not exists audit_logs_actor_user_id_idx on public.audit_logs(actor_user_id);
create index if not exists course_enrollments_course_id_idx on public.course_enrollments(course_id);
create index if not exists course_modules_course_id_idx on public.course_modules(course_id);
create index if not exists events_approved_by_idx on public.events(approved_by);
create index if not exists events_submitted_by_idx on public.events(submitted_by);
create index if not exists family_memberships_verified_by_idx on public.family_memberships(verified_by);
create index if not exists lesson_progress_lesson_id_idx on public.lesson_progress(lesson_id);
create index if not exists membership_applications_applicant_user_id_idx on public.membership_applications(applicant_user_id);
create index if not exists membership_applications_reviewed_by_idx on public.membership_applications(reviewed_by);
create index if not exists membership_applications_sponsor_user_id_idx on public.membership_applications(sponsor_user_id);
create index if not exists membership_invitations_invited_by_idx on public.membership_invitations(invited_by);
create index if not exists opportunities_created_by_idx on public.opportunities(created_by);
create index if not exists role_assignments_granted_by_idx on public.role_assignments(granted_by);

