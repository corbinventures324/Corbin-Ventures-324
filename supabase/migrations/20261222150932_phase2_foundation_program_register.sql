-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222150932
-- Name: phase2_foundation_program_register


create table public.foundation_programs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  program_type text not null default 'other',
  beneficiary_scope text not null default 'community',
  summary text,
  lifecycle_status text not null default 'draft',
  target_budget numeric(18,2),
  currency_code char(3) not null default 'USD',
  starts_on date,
  ends_on date,
  evidence_note text,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  updated_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint foundation_programs_title_nonempty check (length(trim(title)) between 2 and 180),
  constraint foundation_programs_type check (program_type in ('scholarship','community_support','charitable_giving','volunteer','education','other')),
  constraint foundation_programs_scope check (beneficiary_scope in ('community','family','youth','other')),
  constraint foundation_programs_status check (lifecycle_status in ('draft','proposed','active','completed','archived')),
  constraint foundation_programs_budget check (target_budget is null or target_budget >= 0),
  constraint foundation_programs_currency check (currency_code ~ '^[A-Z]{3}$'),
  constraint foundation_programs_dates check (ends_on is null or starts_on is null or ends_on >= starts_on)
);
create index foundation_programs_status_idx on public.foundation_programs(lifecycle_status,program_type);
alter table public.foundation_programs enable row level security;
grant select,insert,update on public.foundation_programs to authenticated;
create policy foundation_programs_authorized_read on public.foundation_programs
for select to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy foundation_programs_authorized_insert on public.foundation_programs
for insert to authenticated with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and lifecycle_status in ('draft','proposed')
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy foundation_programs_authorized_update on public.foundation_programs
for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[])
 and lifecycle_status in ('draft','proposed','active','completed','archived')
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
comment on table public.foundation_programs is 'Foundation program register only; targets and statuses do not represent actual disbursements or confirmed charitable outcomes.';

