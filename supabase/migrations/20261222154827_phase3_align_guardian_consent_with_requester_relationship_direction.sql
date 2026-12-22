-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222154827
-- Name: phase3_align_guardian_consent_with_requester_relationship_direction


drop policy if exists nextgen_guardian_consent_insert_guardian on public.nextgen_guardian_consents;
create policy nextgen_guardian_consent_insert_guardian on public.nextgen_guardian_consents
for insert to authenticated with check (
 guardian_user_id=(select auth.uid())
 and revoked_at is null and revoked_by is null
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and exists(
  select 1 from public.family_relationships fr
  where fr.person_id=(select auth.uid())
   and fr.related_person_id=learner_user_id
   and fr.relationship_type in ('child','adopted_child','guardian')
   and fr.status='confirmed'
 )
);

