-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222154331
-- Name: phase5_move_principal_rls_helper_to_private_schema


drop policy if exists roles_select_self_or_principal on public.role_assignments;
drop policy if exists roles_update_principal on public.role_assignments;

create schema if not exists private;
revoke all on schema private from public,anon;
grant usage on schema private to authenticated;

create or replace function private.current_user_is_principal()
returns boolean
language sql
stable
security definer
set search_path=pg_catalog,public,auth
as $function$
 select
  exists(select 1 from public.family_memberships fm where fm.user_id=auth.uid() and fm.status='active'::public.membership_status)
  and exists(select 1 from public.role_assignments ra where ra.user_id=auth.uid() and ra.role='principal'::public.portal_role and (ra.expires_at is null or ra.expires_at>now()));
$function$;
revoke all on function private.current_user_is_principal() from public,anon;
grant execute on function private.current_user_is_principal() to authenticated;

create policy roles_select_self_or_principal on public.role_assignments
for select to authenticated using (
 user_id=(select auth.uid())
 or private.current_user_is_principal()
);
create policy roles_update_principal on public.role_assignments
for update to authenticated using (
 private.current_user_is_principal()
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
drop function if exists public.current_user_is_principal();

