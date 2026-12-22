-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222153741
-- Name: phase2_lock_verified_business_capital_and_stewardship_records


drop policy if exists business_entities_authorized_update on public.business_entities;
create policy business_entities_authorized_update on public.business_entities
for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','business_manager']::public.portal_role[])
 and verification_status in ('unverified','pending_review','rejected')
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','business_manager']::public.portal_role[])
 and (
  (verification_status<>'verified' and verified_by is null and verified_at is null)
  or (
    verification_status='verified' and verified_by=(select auth.uid()) and verified_at is not null
    and length(trim(coalesce(verification_note,'')))>0
    and current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[])
  )
 )
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists ownership_interests_authorized_update on public.ownership_interests;
create policy ownership_interests_authorized_update on public.ownership_interests
for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','finance_administrator']::public.portal_role[])
 and verification_status<>'verified'
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','finance_administrator']::public.portal_role[])
 and (
  (verification_status<>'verified' and reviewed_by is null and reviewed_at is null)
  or (verification_status='verified' and reviewed_by=(select auth.uid()) and reviewed_at is not null
   and length(trim(coalesce(evidence_note,'')))>0
   and current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
 )
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists capital_assets_authorized_update on public.capital_assets;
create policy capital_assets_authorized_update on public.capital_assets
for update to authenticated using (
 current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[])
 and valuation_status<>'verified'
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[])
 and (
  (valuation_status<>'verified' and valuation_verified_by is null and valuation_verified_at is null)
  or (valuation_status='verified' and valuation_verified_by=(select auth.uid()) and valuation_verified_at is not null
   and valuation_amount is not null and valuation_date is not null
   and length(trim(coalesce(valuation_basis,'')))>0 and length(trim(coalesce(evidence_note,'')))>0)
 )
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists estate_documents_update_admin on public.estate_documents;
create policy estate_documents_update_admin on public.estate_documents
for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and verification_status<>'verified'
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and (
  (verification_status<>'verified' and verified_by is null and verified_at is null)
  or (verification_status='verified' and verified_by=(select auth.uid()) and verified_at is not null and length(trim(coalesce(evidence_note,'')))>0)
 )
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists insurance_policies_update_admin on public.insurance_policies;
create policy insurance_policies_update_admin on public.insurance_policies
for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and verification_status<>'verified'
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and (
  (verification_status<>'verified' and verified_by is null and verified_at is null)
  or (verification_status='verified' and verified_by=(select auth.uid()) and verified_at is not null
   and length(trim(coalesce(evidence_note,'')))>0
   and current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
 )
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

comment on table public.business_entities is 'Entity directory only. Client-verified entity rows are immutable; corrections require privileged review so the evidence record cannot silently drift.';
comment on table public.ownership_interests is 'Explicit ownership-interest register. Verified rows are immutable through client RLS; changes require a controlled privileged correction process.';
comment on table public.capital_assets is 'Capital asset inventory. Verified valuation rows are immutable through client RLS; updated appraisals require a controlled privileged correction process.';

