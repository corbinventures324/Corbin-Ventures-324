-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222142120
-- Name: phase2_finalize_profile_column_permissions


revoke all privileges on table public.profiles from anon, authenticated;
revoke insert (
  id, display_name, preferred_name, avatar_path, date_of_birth, phone,
  city, region, country, bio, interests, skills, directory_visibility,
  contact_visibility, created_at, updated_at
) on table public.profiles from anon, authenticated;
revoke references (
  id, display_name, preferred_name, avatar_path, date_of_birth, phone,
  city, region, country, bio, interests, skills, directory_visibility,
  contact_visibility, created_at, updated_at
) on table public.profiles from anon, authenticated;
grant select (
  id, display_name, preferred_name, city, region, country, bio,
  interests, skills, directory_visibility
) on table public.profiles to authenticated;
grant update (
  display_name, preferred_name, city, region, country, bio,
  interests, skills, directory_visibility
) on table public.profiles to authenticated;

