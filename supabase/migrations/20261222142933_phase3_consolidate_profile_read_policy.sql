-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222142933
-- Name: phase3_consolidate_profile_read_policy


drop policy if exists profiles_select_self on public.profiles;
drop policy if exists profiles_select_member_directory on public.profiles;
drop policy if exists profiles_select_admin_names on public.profiles;
create policy profiles_select_scoped on public.profiles
for select to authenticated
using (
  id = (select auth.uid())
  or (
    directory_visibility = true
    and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active')
  )
  or public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
);

