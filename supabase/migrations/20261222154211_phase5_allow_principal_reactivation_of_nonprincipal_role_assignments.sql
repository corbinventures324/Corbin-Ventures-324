-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222154211
-- Name: phase5_allow_principal_reactivation_of_nonprincipal_role_assignments


grant update on public.role_assignments to authenticated;
drop policy if exists roles_update_principal on public.role_assignments;
create policy roles_update_principal on public.role_assignments
for update to authenticated using (
 public.current_user_is_principal()
 and role<>'principal'::public.portal_role
) with check (
 current_user_has_any_role(array['principal']::public.portal_role[])
 and role in (
  'executive_leadership'::public.portal_role,
  'family_administrator'::public.portal_role,
  'finance_administrator'::public.portal_role,
  'governance_administrator'::public.portal_role,
  'business_manager'::public.portal_role,
  'advisor'::public.portal_role,
  'nextgen_coordinator'::public.portal_role,
  'youth_member'::public.portal_role
 )
 and granted_by=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=role_assignments.user_id and fm.status='active'::public.membership_status)
);

