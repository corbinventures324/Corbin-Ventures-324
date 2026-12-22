-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222154809
-- Name: phase1_grant_profile_generation_and_branch_columns


grant select(generation_label,family_branch) on public.profiles to authenticated;
grant update(generation_label,family_branch) on public.profiles to authenticated;

