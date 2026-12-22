-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222152120
-- Name: phase4_family_office_estate_insurance_succession_registers


create table public.estate_documents (
 id uuid primary key default gen_random_uuid(),
 record_owner_user_id uuid not null references auth.users(id) on delete cascade,
 document_type text not null,
 document_title text not null,
 custodian_label text,
 last_reviewed_on date,
 next_review_due date,
 document_reference text,
 record_status text not null default 'planned',
 verification_status text not null default 'unverified',
 evidence_note text,
 created_by uuid references auth.users(id) on delete set null default auth.uid(),
 updated_by uuid references auth.users(id) on delete set null default auth.uid(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint estate_document_type check (document_type in ('will','trust','power_of_attorney','healthcare_directive','beneficiary_designation','deed_title','business_succession','other')),
 constraint estate_document_title check (length(trim(document_title)) between 2 and 180),
 constraint estate_document_status check (record_status in ('planned','on_file','review_needed','archived')),
 constraint estate_document_verification check (verification_status in ('unverified','pending_review','verified','rejected')),
 constraint estate_document_verification_evidence check (verification_status<>'verified' or length(trim(coalesce(evidence_note,'')))>0),
 constraint estate_document_dates check (next_review_due is null or last_reviewed_on is null or next_review_due>=last_reviewed_on)
);
create index estate_documents_owner_idx on public.estate_documents(record_owner_user_id,record_status);
create index estate_documents_created_by_idx on public.estate_documents(created_by);
create index estate_documents_updated_by_idx on public.estate_documents(updated_by);
alter table public.estate_documents enable row level security;
grant select,insert,update on public.estate_documents to authenticated;
create policy estate_documents_read_owner_or_admin on public.estate_documents
for select to authenticated using (
 record_owner_user_id=(select auth.uid())
 or current_user_has_any_role(array['principal','family_administrator','finance_administrator','executive_leadership']::public.portal_role[])
);
create policy estate_documents_insert_admin on public.estate_documents
for insert to authenticated with check (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and verification_status in ('unverified','pending_review')
);
create policy estate_documents_update_admin on public.estate_documents
for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
) with check (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and (verification_status<>'verified' or length(trim(coalesce(evidence_note,'')))>0)
);

create table public.insurance_policies (
 id uuid primary key default gen_random_uuid(),
 policy_owner_user_id uuid not null references auth.users(id) on delete cascade,
 insured_user_id uuid references auth.users(id) on delete set null,
 policy_type text not null,
 carrier_name text,
 policy_reference_last4 text,
 coverage_amount numeric(18,2),
 annual_premium numeric(18,2),
 currency_code char(3) not null default 'USD',
 renewal_date date,
 coverage_start date,
 coverage_end date,
 beneficiary_notes text,
 policy_status text not null default 'unknown',
 verification_status text not null default 'unverified',
 evidence_note text,
 verified_by uuid references auth.users(id) on delete set null,
 verified_at timestamptz,
 created_by uuid references auth.users(id) on delete set null default auth.uid(),
 updated_by uuid references auth.users(id) on delete set null default auth.uid(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint insurance_policy_type check (policy_type in ('life','health','disability','property','liability','key_person','business','other')),
 constraint insurance_policy_type_ref check (policy_reference_last4 is null or policy_reference_last4 ~ '^[A-Za-z0-9]{1,8}$'),
 constraint insurance_policy_money check ((coverage_amount is null or coverage_amount>=0) and (annual_premium is null or annual_premium>=0)),
 constraint insurance_policy_currency check (currency_code ~ '^[A-Z]{3}$'),
 constraint insurance_policy_status check (policy_status in ('unknown','proposed','active','expired','cancelled')),
 constraint insurance_policy_verification check (verification_status in ('unverified','pending_review','verified','rejected')),
 constraint insurance_policy_verify_pair check (
  (verification_status='verified' and verified_by is not null and verified_at is not null and length(trim(coalesce(evidence_note,'')))>0)
  or (verification_status<>'verified' and verified_by is null and verified_at is null)
 ),
 constraint insurance_policy_dates check (coverage_end is null or coverage_start is null or coverage_end>=coverage_start)
);
create index insurance_policies_owner_idx on public.insurance_policies(policy_owner_user_id);
create index insurance_policies_insured_idx on public.insurance_policies(insured_user_id) where insured_user_id is not null;
create index insurance_policies_verified_by_idx on public.insurance_policies(verified_by) where verified_by is not null;
alter table public.insurance_policies enable row level security;
grant select,insert,update on public.insurance_policies to authenticated;
create policy insurance_policies_read_owner_or_admin on public.insurance_policies
for select to authenticated using (
 policy_owner_user_id=(select auth.uid()) or insured_user_id=(select auth.uid())
 or current_user_has_any_role(array['principal','family_administrator','finance_administrator','executive_leadership']::public.portal_role[])
);
create policy insurance_policies_insert_admin on public.insurance_policies
for insert to authenticated with check (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and verification_status in ('unverified','pending_review')
 and verified_by is null and verified_at is null
);
create policy insurance_policies_update_admin on public.insurance_policies
for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
) with check (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and (
  (verification_status<>'verified' and verified_by is null and verified_at is null)
  or (verification_status='verified' and verified_by=(select auth.uid()) and verified_at is not null and length(trim(coalesce(evidence_note,'')))>0
   and current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
 )
);

create table public.succession_plans (
 id uuid primary key default gen_random_uuid(),
 business_entity_id uuid references public.business_entities(id) on delete set null,
 role_or_function text not null,
 current_holder_label text,
 proposed_successor_user_id uuid references auth.users(id) on delete set null,
 proposed_successor_label text,
 readiness_status text not null default 'not_assessed',
 plan_status text not null default 'draft',
 review_due_on date,
 summary text,
 created_by uuid references auth.users(id) on delete set null default auth.uid(),
 updated_by uuid references auth.users(id) on delete set null default auth.uid(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint succession_role_nonempty check (length(trim(role_or_function)) between 2 and 180),
 constraint succession_readiness check (readiness_status in ('not_assessed','early_development','developing','ready','not_applicable')),
 constraint succession_plan_status check (plan_status in ('draft','proposed','under_review','approved_for_planning','archived')),
 constraint succession_successor_shape check (proposed_successor_user_id is null or proposed_successor_label is null)
);
create index succession_plans_entity_idx on public.succession_plans(business_entity_id);
create index succession_plans_successor_idx on public.succession_plans(proposed_successor_user_id) where proposed_successor_user_id is not null;
alter table public.succession_plans enable row level security;
grant select,insert,update on public.succession_plans to authenticated;
create policy succession_plans_read_admin on public.succession_plans
for select to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','finance_administrator','governance_administrator']::public.portal_role[])
);
create policy succession_plans_insert_admin on public.succession_plans
for insert to authenticated with check (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and plan_status in ('draft','proposed')
);
create policy succession_plans_update_admin on public.succession_plans
for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
) with check (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
);

