-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222154113
-- Name: phase5_break_role_policy_recursion_with_principal_boolean_helper


create or replace function public.current_user_is_principal()
returns boolean
language sql
stable
security definer
set search_path=pg_catalog,public,auth
as $function$
 select exists(
  select 1 from public.role_assignments ra
  where ra.user_id=auth.uid()
   and ra.role='principal'::public.portal_role
   and (ra.expires_at is null or ra.expires_at>now())
 );
$function$;
revoke all on function public.current_user_is_principal() from public;
grant execute on function public.current_user_is_principal() to authenticated;

drop policy if exists roles_select_self_or_principal on public.role_assignments;
create policy roles_select_self_or_principal on public.role_assignments
for select to authenticated using (
 user_id=(select auth.uid())
 or public.current_user_is_principal()
);

