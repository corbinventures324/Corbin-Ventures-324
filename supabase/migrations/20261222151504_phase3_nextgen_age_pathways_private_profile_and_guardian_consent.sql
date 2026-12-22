-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222151504
-- Name: phase3_nextgen_age_pathways_private_profile_and_guardian_consent


create table public.private_profile_details (
 user_id uuid primary key references auth.users(id) on delete cascade,
 date_of_birth date,
 phone text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint private_profile_details_dob_not_future check (date_of_birth is null or date_of_birth <= current_date),
 constraint private_profile_details_phone_length check (phone is null or length(trim(phone)) <= 40)
);
alter table public.private_profile_details enable row level security;
grant select,insert,update on public.private_profile_details to authenticated;
create policy private_profile_details_select_self on public.private_profile_details
for select to authenticated using (user_id=(select auth.uid()));
create policy private_profile_details_insert_self on public.private_profile_details
for insert to authenticated with check (user_id=(select auth.uid()));
create policy private_profile_details_update_self on public.private_profile_details
for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
revoke select (date_of_birth,phone) on public.profiles from authenticated;

create table public.nextgen_age_pathways (
 pathway_key text primary key,
 label text not null,
 min_age smallint not null,
 max_age smallint,
 summary text not null,
 development_status text not null default 'planned',
 display_order smallint not null unique,
 constraint nextgen_age_pathway_format check (pathway_key ~ '^[a-z0-9_]+$'),
 constraint nextgen_age_pathway_age check (min_age >= 0 and (max_age is null or max_age >= min_age)),
 constraint nextgen_age_pathway_status check (development_status in ('active','in_development','planned'))
);
insert into public.nextgen_age_pathways(pathway_key,label,min_age,max_age,summary,development_status,display_order) values
('ages_5_8','Ages 5–8',5,8,'Early confidence, curiosity, saving habits, positive routines and introductory money concepts.','in_development',1),
('ages_9_12','Ages 9–12',9,12,'Practical money habits, goal setting, teamwork and the foundations of enterprise.','active',2),
('ages_13_15','Ages 13–15',13,15,'Entrepreneurial thinking, personal responsibility, financial decisions and career awareness.','active',3),
('ages_16_18','Ages 16–18',16,18,'College and career readiness, credit, budgeting, business planning and leadership.','active',4),
('ages_19_22','Ages 19–22',19,22,'Higher education transitions, capital literacy, professional development and business execution.','active',5),
('ages_23_30','Ages 23–30',23,30,'Career advancement, ownership readiness, investment literacy and family enterprise participation.','in_development',6),
('ages_30_plus','Ages 30+',30,null,'Advanced stewardship, governance, leadership, succession and multigenerational continuity.','planned',7)
on conflict(pathway_key) do nothing;
alter table public.nextgen_age_pathways enable row level security;
grant select on public.nextgen_age_pathways to authenticated;
create policy nextgen_age_pathways_active_member_read on public.nextgen_age_pathways
for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

create table public.nextgen_guardian_consents (
 id uuid primary key default gen_random_uuid(),
 learner_user_id uuid not null references auth.users(id) on delete cascade,
 guardian_user_id uuid not null references auth.users(id) on delete cascade,
 consent_scope text[] not null default array['course_enrollment','learning_progress'],
 consent_version text not null,
 consent_statement text not null,
 consented_at timestamptz not null default now(),
 revoked_at timestamptz,
 revoked_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 constraint nextgen_guardian_consent_not_self check (learner_user_id <> guardian_user_id),
 constraint nextgen_guardian_consent_scope check (consent_scope <@ array['course_enrollment','learning_progress','learning_communications']::text[] and cardinality(consent_scope)>0),
 constraint nextgen_guardian_consent_version check (length(trim(consent_version)) between 1 and 30),
 constraint nextgen_guardian_consent_statement check (length(trim(consent_statement)) between 20 and 1200),
 constraint nextgen_guardian_consent_revocation_pair check ((revoked_at is null and revoked_by is null) or (revoked_at is not null and revoked_by is not null))
);
create unique index nextgen_guardian_consent_active_unique on public.nextgen_guardian_consents(learner_user_id,guardian_user_id) where revoked_at is null;
create index nextgen_guardian_consent_guardian_idx on public.nextgen_guardian_consents(guardian_user_id);
create index nextgen_guardian_consent_learner_idx on public.nextgen_guardian_consents(learner_user_id);
alter table public.nextgen_guardian_consents enable row level security;
grant select,insert on public.nextgen_guardian_consents to authenticated;
grant update(revoked_at,revoked_by) on public.nextgen_guardian_consents to authenticated;
create policy nextgen_guardian_consent_read_participants on public.nextgen_guardian_consents
for select to authenticated using (
 guardian_user_id=(select auth.uid()) or learner_user_id=(select auth.uid())
 or current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
);
create policy nextgen_guardian_consent_insert_guardian on public.nextgen_guardian_consents
for insert to authenticated with check (
 guardian_user_id=(select auth.uid())
 and revoked_at is null and revoked_by is null
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and exists(
  select 1 from public.family_relationships fr
  where fr.person_id=(select auth.uid())
   and fr.related_person_id=learner_user_id
   and fr.relationship_type in ('parent','adoptive_parent','guardian')
   and fr.status='confirmed'
 )
);
create policy nextgen_guardian_consent_revoke_guardian on public.nextgen_guardian_consents
for update to authenticated using (
 guardian_user_id=(select auth.uid()) and revoked_at is null
) with check (
 guardian_user_id=(select auth.uid()) and revoked_at is not null and revoked_by=(select auth.uid())
);

drop policy if exists enrollments_insert_self on public.course_enrollments;
create policy enrollments_insert_self on public.course_enrollments
for insert to authenticated with check (
 user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and exists(
  select 1 from public.courses c
  where c.id=course_enrollments.course_id
   and c.status='published'::public.course_status
   and exists(
    select 1 from public.private_profile_details pp
    where pp.user_id=(select auth.uid())
     and extract(year from age(current_date,pp.date_of_birth))::int between c.min_age and c.max_age
     and (
      extract(year from age(current_date,pp.date_of_birth))::int >= 18
      or exists(
       select 1 from public.nextgen_guardian_consents gc
       where gc.learner_user_id=(select auth.uid())
        and gc.revoked_at is null
        and gc.consent_scope @> array['course_enrollment']::text[]
      )
     )
   )
 )
);

