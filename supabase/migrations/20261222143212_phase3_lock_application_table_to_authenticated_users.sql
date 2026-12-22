-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222143212
-- Name: phase3_lock_application_table_to_authenticated_users


revoke all privileges on table public.membership_applications from anon;
revoke insert (sponsor_user_id) on table public.membership_applications from authenticated;
grant insert (
  applicant_user_id,
  requested_category,
  relationship_description,
  applicant_note
) on table public.membership_applications to authenticated;

