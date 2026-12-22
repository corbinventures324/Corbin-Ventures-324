-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222150959
-- Name: phase1_require_active_member_relationship_targets


drop policy if exists family_relationships_insert_self_pending on public.family_relationships;
create policy family_relationships_insert_self_pending on public.family_relationships
for insert to authenticated with check (
 created_by=(select auth.uid())
 and person_id=(select auth.uid())
 and status='pending'
 and reviewed_by is null
 and reviewed_at is null
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and exists(select 1 from public.family_memberships target where target.user_id=related_person_id and target.status='active'::public.membership_status)
);

