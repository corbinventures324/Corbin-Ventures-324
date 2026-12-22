-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222152709
-- Name: phase5_membership_boundaries_and_council_immutability


-- Re-establish an active-membership boundary for all interactive family records.
drop policy if exists financial_accounts_select_scoped on public.financial_accounts;
create policy financial_accounts_select_scoped on public.financial_accounts for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (
  (scope='personal' and owner_user_id=(select auth.uid()))
  or (scope in ('family','enterprise') and current_user_has_any_role(array['principal','finance_administrator','executive_leadership']::public.portal_role[]))
 )
);
drop policy if exists financial_accounts_insert_scoped on public.financial_accounts;
create policy financial_accounts_insert_scoped on public.financial_accounts for insert to authenticated with check (
 created_by=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (
  (scope='personal' and owner_user_id=(select auth.uid()))
  or (scope in ('family','enterprise') and owner_user_id is null and current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
 )
);
drop policy if exists financial_accounts_update_scoped on public.financial_accounts;
create policy financial_accounts_update_scoped on public.financial_accounts for update to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (
  (scope='personal' and owner_user_id=(select auth.uid()))
  or (scope in ('family','enterprise') and current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
 )
) with check (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (
  (scope='personal' and owner_user_id=(select auth.uid()))
  or (scope in ('family','enterprise') and owner_user_id is null and current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
 )
);

drop policy if exists financial_entries_select_scoped on public.financial_entries;
create policy financial_entries_select_scoped on public.financial_entries for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and exists(select 1 from public.financial_accounts a where a.id=account_id and (
  (a.scope='personal' and a.owner_user_id=(select auth.uid()))
  or (a.scope in ('family','enterprise') and current_user_has_any_role(array['principal','finance_administrator','executive_leadership']::public.portal_role[]))
 ))
);
drop policy if exists financial_entries_insert_scoped on public.financial_entries;
create policy financial_entries_insert_scoped on public.financial_entries for insert to authenticated with check (
 created_by=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and exists(select 1 from public.financial_accounts a where a.id=account_id and (
  (a.scope='personal' and a.owner_user_id=(select auth.uid()))
  or (a.scope in ('family','enterprise') and current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
 ))
);

drop policy if exists family_relationships_read_participants_or_admin on public.family_relationships;
create policy family_relationships_read_participants_or_admin on public.family_relationships for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (
  person_id=(select auth.uid()) or related_person_id=(select auth.uid())
  or current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 )
);
drop policy if exists family_relationships_review_admin on public.family_relationships;
create policy family_relationships_review_admin on public.family_relationships for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
revoke update on public.family_relationships from authenticated;
grant update(status,reviewed_by,reviewed_at) on public.family_relationships to authenticated;

drop policy if exists family_milestones_read_scoped on public.family_milestones;
create policy family_milestones_read_scoped on public.family_milestones for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (
  created_by=(select auth.uid())
  or visibility='family'
  or current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 )
);
drop policy if exists family_milestones_update_admin on public.family_milestones;
create policy family_milestones_update_admin on public.family_milestones for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists private_profile_details_select_self on public.private_profile_details;
create policy private_profile_details_select_self on public.private_profile_details for select to authenticated using (
 user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists private_profile_details_insert_self on public.private_profile_details;
create policy private_profile_details_insert_self on public.private_profile_details for insert to authenticated with check (
 user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists private_profile_details_update_self on public.private_profile_details;
create policy private_profile_details_update_self on public.private_profile_details for update to authenticated using (
 user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

-- Require active membership for privileged Family Office and Family Council access too.
drop policy if exists estate_documents_read_owner_or_admin on public.estate_documents;
create policy estate_documents_read_owner_or_admin on public.estate_documents for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (record_owner_user_id=(select auth.uid()) or current_user_has_any_role(array['principal','family_administrator','finance_administrator','executive_leadership']::public.portal_role[]))
);
drop policy if exists estate_documents_insert_admin on public.estate_documents;
create policy estate_documents_insert_admin on public.estate_documents for insert to authenticated with check (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and verification_status in ('unverified','pending_review')
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists estate_documents_update_admin on public.estate_documents;
create policy estate_documents_update_admin on public.estate_documents for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and ((verification_status<>'verified' and verified_by is null and verified_at is null)
  or (verification_status='verified' and verified_by=(select auth.uid()) and verified_at is not null and length(trim(coalesce(evidence_note,'')))>0)
 )
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists insurance_policies_read_owner_or_admin on public.insurance_policies;
create policy insurance_policies_read_owner_or_admin on public.insurance_policies for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (policy_owner_user_id=(select auth.uid()) or insured_user_id=(select auth.uid()) or current_user_has_any_role(array['principal','family_administrator','finance_administrator','executive_leadership']::public.portal_role[]))
);
drop policy if exists insurance_policies_insert_admin on public.insurance_policies;
create policy insurance_policies_insert_admin on public.insurance_policies for insert to authenticated with check (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and verification_status in ('unverified','pending_review') and verified_by is null and verified_at is null
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists insurance_policies_update_admin on public.insurance_policies;
create policy insurance_policies_update_admin on public.insurance_policies for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and ((verification_status<>'verified' and verified_by is null and verified_at is null)
  or (verification_status='verified' and verified_by=(select auth.uid()) and verified_at is not null and length(trim(coalesce(evidence_note,'')))>0 and current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
 )
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists succession_plans_read_admin on public.succession_plans;
create policy succession_plans_read_admin on public.succession_plans for select to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','finance_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists succession_plans_insert_admin on public.succession_plans;
create policy succession_plans_insert_admin on public.succession_plans for insert to authenticated with check (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and plan_status in ('draft','proposed')
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists succession_plans_update_admin on public.succession_plans;
create policy succession_plans_update_admin on public.succession_plans for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists nextgen_guardian_consent_read_participants on public.nextgen_guardian_consents;
create policy nextgen_guardian_consent_read_participants on public.nextgen_guardian_consents for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (guardian_user_id=(select auth.uid()) or learner_user_id=(select auth.uid()) or current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]))
);

-- Membership-gate the Family Council tables.
drop policy if exists council_documents_read_active on public.council_documents;
create policy council_documents_read_active on public.council_documents for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (document_status='approved' or current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]))
);
drop policy if exists council_documents_insert_governance on public.council_documents;
create policy council_documents_insert_governance on public.council_documents for insert to authenticated with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and (submitted_by is null or submitted_by=(select auth.uid())) and document_status in ('draft','under_review')
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists council_documents_update_governance on public.council_documents;
create policy council_documents_update_governance on public.council_documents for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and ((document_status<>'approved' and approved_by is null and approved_at is null)
  or (document_status='approved' and approved_by=(select auth.uid()) and approved_at is not null and current_user_has_any_role(array['principal','governance_administrator']::public.portal_role[]))
 )
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists council_meetings_read_scope on public.council_meetings;
create policy council_meetings_read_scope on public.council_meetings for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]) or visibility='family')
);
drop policy if exists council_meetings_insert_governance on public.council_meetings;
create policy council_meetings_insert_governance on public.council_meetings for insert to authenticated with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists council_meetings_update_governance on public.council_meetings;
create policy council_meetings_update_governance on public.council_meetings for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists council_consultations_read on public.council_consultations;
create policy council_consultations_read on public.council_consultations for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (consultation_status='published' or current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]))
);
drop policy if exists council_consultations_insert_governance on public.council_consultations;
create policy council_consultations_insert_governance on public.council_consultations for insert to authenticated with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid())) and consultation_status='draft'
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists council_consultations_update_governance on public.council_consultations;
create policy council_consultations_update_governance on public.council_consultations for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and ((consultation_status<>'published' and published_by is null and published_at is null)
  or (consultation_status='published' and published_by=(select auth.uid()) and published_at is not null))
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists council_responses_read_self_or_governance on public.council_consultation_responses;
create policy council_responses_read_self_or_governance on public.council_consultation_responses for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (respondent_user_id=(select auth.uid()) or current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]))
);

-- Once a consultation is published, its question, choices and window cannot be silently rewritten.
create or replace function public.prevent_published_consultation_edits()
returns trigger language plpgsql set search_path=public as $$
begin
 if old.consultation_status='published' and (
  new.title is distinct from old.title
  or new.question is distinct from old.question
  or new.response_options is distinct from old.response_options
  or new.opens_at is distinct from old.opens_at
  or new.closes_at is distinct from old.closes_at
 ) then
  raise exception 'Published consultation wording, choices and dates are immutable. Close it and create a new version.';
 end if;
 return new;
end;
$$;
drop trigger if exists council_consultation_immutable_after_publish on public.council_consultations;
create trigger council_consultation_immutable_after_publish before update on public.council_consultations
for each row execute function public.prevent_published_consultation_edits();

-- Keep privileged document approval traceable to a recorded family decision or legal adoption reference.
alter table public.council_documents add column approval_reference text;
alter table public.council_documents add constraint council_document_approval_reference_required
check (document_status<>'approved' or length(trim(coalesce(approval_reference,'')))>=4);

