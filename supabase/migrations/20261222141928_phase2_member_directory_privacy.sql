-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222141928
-- Name: phase2_member_directory_privacy


alter table public.profiles
  alter column directory_visibility set default false;

revoke select on table public.profiles from anon, authenticated;
revoke select (
  id, display_name, preferred_name, avatar_path, date_of_birth, phone,
  city, region, country, bio, interests, skills, directory_visibility,
  contact_visibility, created_at, updated_at
) on table public.profiles from anon, authenticated;

grant select (
  id, display_name, preferred_name, city, region, country, bio,
  interests, skills, directory_visibility
) on table public.profiles to authenticated;

revoke update on table public.profiles from anon, authenticated;
revoke update (
  id, display_name, preferred_name, avatar_path, date_of_birth, phone,
  city, region, country, bio, interests, skills, directory_visibility,
  contact_visibility, created_at, updated_at
) on table public.profiles from anon, authenticated;

grant update (
  display_name, preferred_name, city, region, country, bio,
  interests, skills, directory_visibility
) on table public.profiles to authenticated;

drop policy if exists profiles_select_member_directory on public.profiles;
create policy profiles_select_member_directory
on public.profiles
for select
to authenticated
using (
  directory_visibility = true
  and exists (
    select 1 from public.family_memberships fm
    where fm.user_id = (select auth.uid())
      and fm.status = 'active'
  )
);

create index if not exists profiles_directory_visibility_idx
on public.profiles (directory_visibility, display_name)
where directory_visibility = true;

