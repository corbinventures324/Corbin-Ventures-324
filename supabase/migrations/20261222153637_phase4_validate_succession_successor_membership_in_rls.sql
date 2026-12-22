-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222153637
-- Name: phase4_validate_succession_successor_membership_in_rls


drop policy if exists succession_plans_insert_admin on public.succession_plans;
create policy succession_plans_insert_admin on public.succession_plans
for insert to authenticated with check (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and plan_status in ('draft','proposed')
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (
  proposed_successor_user_id is null
  or exists(select 1 from public.family_memberships sm where sm.user_id=proposed_successor_user_id and sm.status='active'::public.membership_status)
 )
);
drop policy if exists succession_plans_update_admin on public.succession_plans;
create policy succession_plans_update_admin on public.succession_plans
for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (
  proposed_successor_user_id is null
  or exists(select 1 from public.family_memberships sm where sm.user_id=proposed_successor_user_id and sm.status='active'::public.membership_status)
 )
);

