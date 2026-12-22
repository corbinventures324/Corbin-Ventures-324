-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222151753
-- Name: phase3_require_active_guardian_for_consent_revocation


drop policy if exists nextgen_guardian_consent_revoke_guardian on public.nextgen_guardian_consents;
create policy nextgen_guardian_consent_revoke_guardian on public.nextgen_guardian_consents
for update to authenticated using (
 guardian_user_id=(select auth.uid()) and revoked_at is null
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 guardian_user_id=(select auth.uid()) and revoked_at is not null and revoked_by=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

