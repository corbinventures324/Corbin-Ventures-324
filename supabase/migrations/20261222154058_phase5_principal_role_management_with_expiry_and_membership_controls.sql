-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222154058
-- Name: phase5_principal_role_management_with_expiry_and_membership_controls


drop policy if exists roles_select_self on public.role_assignments;
create policy roles_select_self_or_principal on public.role_assignments
for select to authenticated using (
 user_id=(select auth.uid())
 or current_user_has_any_role(array['principal']::public.portal_role[])
);

grant insert,delete on public.role_assignments to authenticated;

drop policy if exists roles_insert_principal on public.role_assignments;
create policy roles_insert_principal on public.role_assignments
for insert to authenticated with check (
 current_user_has_any_role(array['principal']::public.portal_role[])
 and granted_by=(select auth.uid())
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
 and exists(select 1 from public.family_memberships fm where fm.user_id=role_assignments.user_id and fm.status='active'::public.membership_status)
);

drop policy if exists roles_delete_principal on public.role_assignments;
create policy roles_delete_principal on public.role_assignments
for delete to authenticated using (
 current_user_has_any_role(array['principal']::public.portal_role[])
 and role<>'principal'::public.portal_role
);

create or replace function public.admin_grant_role(
 p_user_id uuid,
 p_role public.portal_role,
 p_expires_at timestamptz default null
)
returns uuid
language plpgsql
set search_path=public,auth
as $function$
declare v_id uuid;
begin
 if not public.current_user_has_any_role(array['principal']::public.portal_role[]) then
  raise exception 'Only the Principal may assign operational roles';
 end if;
 if p_role not in (
  'executive_leadership'::public.portal_role,
  'family_administrator'::public.portal_role,
  'finance_administrator'::public.portal_role,
  'governance_administrator'::public.portal_role,
  'business_manager'::public.portal_role,
  'advisor'::public.portal_role,
  'nextgen_coordinator'::public.portal_role,
  'youth_member'::public.portal_role
 ) then
  raise exception 'This role cannot be assigned through the routine role manager';
 end if;
 if p_expires_at is not null and p_expires_at<=now() then
  raise exception 'Role expiry must be in the future';
 end if;
 if not exists(select 1 from public.family_memberships fm where fm.user_id=p_user_id and fm.status='active'::public.membership_status) then
  raise exception 'Roles can only be assigned to active family members';
 end if;
 insert into public.role_assignments(user_id,role,granted_by,granted_at,expires_at)
 values(p_user_id,p_role,auth.uid(),now(),p_expires_at)
 on conflict(user_id,role) do update
 set granted_by=excluded.granted_by,granted_at=excluded.granted_at,expires_at=excluded.expires_at
 returning id into v_id;
 return v_id;
end;
$function$;

create or replace function public.admin_revoke_role(p_assignment_id uuid)
returns void
language plpgsql
set search_path=public,auth
as $function$
begin
 if not public.current_user_has_any_role(array['principal']::public.portal_role[]) then
  raise exception 'Only the Principal may revoke operational roles';
 end if;
 delete from public.role_assignments
 where id=p_assignment_id
 and role<>'principal'::public.portal_role;
 if not found then raise exception 'Role assignment was not found or cannot be revoked through this workflow'; end if;
end;
$function$;

grant execute on function public.admin_grant_role(uuid,public.portal_role,timestamptz) to authenticated;
grant execute on function public.admin_revoke_role(uuid) to authenticated;

