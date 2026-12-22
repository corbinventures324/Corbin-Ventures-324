-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222150218
-- Name: phase1_family_identity_relationships_and_milestones


alter table public.profiles
  add column if not exists generation_label text,
  add column if not exists family_branch text;

alter table public.profiles
  add constraint profiles_generation_label_length
  check (generation_label is null or char_length(generation_label) <= 80) not valid;
alter table public.profiles
  add constraint profiles_family_branch_length
  check (family_branch is null or char_length(family_branch) <= 120) not valid;

create table if not exists public.family_relationships (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.profiles(id) on delete cascade,
  related_person_id uuid not null references public.profiles(id) on delete cascade,
  relationship_type text not null check (relationship_type in ('parent','child','spouse','sibling','grandparent','grandchild','aunt_uncle','niece_nephew','cousin','adoptive_parent','adopted_child','guardian','other')),
  status text not null default 'pending' check (status in ('pending','confirmed','declined')),
  notes text,
  created_by uuid not null references auth.users(id),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint family_relationships_distinct_people check (person_id <> related_person_id),
  constraint family_relationships_notes_length check (notes is null or char_length(notes) <= 1000)
);
create unique index if not exists family_relationships_unique_pair
  on public.family_relationships(person_id,related_person_id,relationship_type);
create index if not exists family_relationships_related_person_idx
  on public.family_relationships(related_person_id,status);
alter table public.family_relationships enable row level security;

drop policy if exists family_relationships_read_participants_or_admin on public.family_relationships;
create policy family_relationships_read_participants_or_admin
on public.family_relationships for select to authenticated
using (
  person_id = (select auth.uid()) or related_person_id = (select auth.uid())
  or public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
);

drop policy if exists family_relationships_insert_self_pending on public.family_relationships;
create policy family_relationships_insert_self_pending
on public.family_relationships for insert to authenticated
with check (
  created_by = (select auth.uid())
  and person_id = (select auth.uid())
  and status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
  and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active')
);

drop policy if exists family_relationships_review_admin on public.family_relationships;
create policy family_relationships_review_admin
on public.family_relationships for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]));

create table if not exists public.family_milestones (
  id uuid primary key default gen_random_uuid(),
  subject_user_id uuid references public.profiles(id) on delete set null,
  title text not null check (char_length(title) between 1 and 180),
  milestone_type text not null check (milestone_type in ('birth','education','career','business','service','family','other')),
  milestone_date date,
  description text,
  visibility text not null default 'private' check (visibility in ('private','family')),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint family_milestones_description_length check (description is null or char_length(description) <= 3000)
);
create index if not exists family_milestones_subject_date_idx
  on public.family_milestones(subject_user_id,milestone_date);
alter table public.family_milestones enable row level security;

drop policy if exists family_milestones_read_scoped on public.family_milestones;
create policy family_milestones_read_scoped
on public.family_milestones for select to authenticated
using (
  created_by = (select auth.uid())
  or (visibility='family' and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'))
  or public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
);
drop policy if exists family_milestones_insert_self on public.family_milestones;
create policy family_milestones_insert_self
on public.family_milestones for insert to authenticated
with check (
  created_by=(select auth.uid())
  and (subject_user_id is null or subject_user_id=(select auth.uid()))
  and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active')
);
drop policy if exists family_milestones_update_admin on public.family_milestones;
create policy family_milestones_update_admin
on public.family_milestones for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]));

comment on table public.family_relationships is 'Family relationship claims. Membership, legal ownership, voting eligibility and inheritance rights are separate concepts and are not inferred from these records.';
comment on table public.family_milestones is 'Private family history and milestone records. Visibility is controlled separately from legal status.';

