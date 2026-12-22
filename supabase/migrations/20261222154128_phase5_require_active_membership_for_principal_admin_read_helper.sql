-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222154128
-- Name: phase5_require_active_membership_for_principal_admin_read_helper


create or replace function public.current_user_is_principal()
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

