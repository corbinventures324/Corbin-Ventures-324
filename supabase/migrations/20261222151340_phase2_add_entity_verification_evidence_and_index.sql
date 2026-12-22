-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222151340
-- Name: phase2_add_entity_verification_evidence_and_index


create index if not exists business_entities_verified_by_idx on public.business_entities(verified_by) where verified_by is not null;
alter table public.ownership_interests
 add constraint ownership_interests_verified_evidence check (
  verification_status <> 'verified' or length(trim(coalesce(evidence_note,''))) > 0
 );
alter table public.business_entities
 add column verification_note text,
 add constraint business_entities_verified_evidence check (
  verification_status <> 'verified' or length(trim(coalesce(verification_note,''))) > 0
 );
drop policy if exists business_entities_authorized_update on public.business_entities;
create policy business_entities_authorized_update on public.business_entities
for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','business_manager']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','business_manager']::public.portal_role[])
 and (
   (verification_status<>'verified' and verified_by is null and verified_at is null)
   or (
     verification_status='verified'
     and verified_by=(select auth.uid())
     and verified_at is not null
     and length(trim(coalesce(verification_note,'')))>0
     and current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[])
   )
 )
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

