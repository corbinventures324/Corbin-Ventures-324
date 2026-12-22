-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222143109
-- Name: phase3_secure_member_application_submission


revoke insert on table public.membership_applications from anon, authenticated;
grant insert (
  applicant_user_id,
  requested_category,
  relationship_description,
  sponsor_user_id,
  applicant_note
) on table public.membership_applications to authenticated;

