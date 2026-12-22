-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222152413
-- Name: phase5_family_council_documents_meetings_nonbinding_consultations


create table public.family_governance_documents (
 id uuid primary key default gen_random_uuid(),
 document_type text not null,
 title text not null,
 version_label text,
 document_status text not null default 'draft',
 summary text,
 secure_document_reference text,
 approval_reference text,
 approved_on date,
 is_binding boolean not null default false,
 created_by uuid references auth.users(id) on delete set null default auth.uid(),
 updated_by uuid references auth.users(id) on delete set null default auth.uid(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint family_governance_doc_type check (document_type in ('family_constitution','bylaws','family_policy','council_charter','strategic_plan','meeting_minutes','other')),
 constraint family_governance_doc_title check (length(trim(title)) between 2 and 180),
 constraint family_governance_doc_status check (document_status in ('draft','proposed','approved','archived')),
 constraint family_governance_doc_nonbinding_default check (is_binding=false),
 constraint family_governance_doc_approval_evidence check (
  (document_status='approved' and length(trim(coalesce(approval_reference,'')))>0 and approved_on is not null)
  or (document_status<>'approved' and approved_on is null)
 )
);
create index family_governance_documents_type_status_idx on public.family_governance_documents(document_type,document_status);
create index family_governance_documents_created_by_idx on public.family_governance_documents(created_by);
create index family_governance_documents_updated_by_idx on public.family_governance_documents(updated_by);
alter table public.family_governance_documents enable row level security;
grant select,insert,update on public.family_governance_documents to authenticated;
create policy family_governance_documents_admin_read on public.family_governance_documents
for select to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy family_governance_documents_admin_insert on public.family_governance_documents
for insert to authenticated with check (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and document_status in ('draft','proposed') and is_binding=false
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy family_governance_documents_admin_update on public.family_governance_documents
for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and is_binding=false
 and ((document_status in ('draft','proposed','archived')) or (document_status='approved' and length(trim(coalesce(approval_reference,'')))>0 and approved_on is not null))
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

create table public.family_council_meetings (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 meeting_kind text not null default 'regular',
 meeting_status text not null default 'planned',
 scheduled_at timestamptz,
 location_or_format text,
 agenda text,
 minutes_summary text,
 secure_minutes_reference text,
 chair_user_id uuid references auth.users(id) on delete set null,
 created_by uuid references auth.users(id) on delete set null default auth.uid(),
 updated_by uuid references auth.users(id) on delete set null default auth.uid(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint family_council_meeting_title check (length(trim(title)) between 2 and 180),
 constraint family_council_meeting_kind check (meeting_kind in ('regular','special','annual','working_session','other')),
 constraint family_council_meeting_status check (meeting_status in ('planned','held','cancelled','archived'))
);
create index family_council_meetings_date_idx on public.family_council_meetings(scheduled_at);
create index family_council_meetings_created_by_idx on public.family_council_meetings(created_by);
create index family_council_meetings_chair_idx on public.family_council_meetings(chair_user_id) where chair_user_id is not null;
alter table public.family_council_meetings enable row level security;
grant select,insert,update on public.family_council_meetings to authenticated;
create policy family_council_meetings_admin_read on public.family_council_meetings
for select to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy family_council_meetings_admin_insert on public.family_council_meetings
for insert to authenticated with check (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy family_council_meetings_admin_update on public.family_council_meetings
for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

create table public.family_council_consultations (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 question text not null,
 response_options jsonb not null,
 consultation_status text not null default 'draft',
 opens_at timestamptz,
 closes_at timestamptz,
 is_binding boolean not null default false,
 created_by uuid references auth.users(id) on delete set null default auth.uid(),
 updated_by uuid references auth.users(id) on delete set null default auth.uid(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint family_council_consultation_title check (length(trim(title)) between 2 and 180),
 constraint family_council_consultation_question check (length(trim(question)) between 5 and 1000),
 constraint family_council_consultation_options check (jsonb_typeof(response_options)='array' and jsonb_array_length(response_options) between 2 and 8),
 constraint family_council_consultation_status check (consultation_status in ('draft','open','closed','archived')),
 constraint family_council_consultation_nonbinding check (is_binding=false),
 constraint family_council_consultation_dates check (closes_at is null or opens_at is null or closes_at>opens_at)
);
create index family_council_consultations_status_idx on public.family_council_consultations(consultation_status,opens_at,closes_at);
create index family_council_consultations_created_by_idx on public.family_council_consultations(created_by);
alter table public.family_council_consultations enable row level security;
grant select,insert,update on public.family_council_consultations to authenticated;
create policy family_council_consultations_member_read on public.family_council_consultations
for select to authenticated using (
 (
  consultation_status='open'
  and (opens_at is null or opens_at<=now())
  and (closes_at is null or closes_at>now())
  and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 )
 or
 (
  current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
  and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 )
);
create policy family_council_consultations_admin_insert on public.family_council_consultations
for insert to authenticated with check (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and consultation_status='draft' and is_binding=false
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy family_council_consultations_admin_update on public.family_council_consultations
for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
 and consultation_status in ('draft','open','closed','archived') and is_binding=false
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

create table public.family_council_responses (
 id uuid primary key default gen_random_uuid(),
 consultation_id uuid not null references public.family_council_consultations(id) on delete cascade,
 respondent_user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 selected_option text not null,
 optional_comment text,
 submitted_at timestamptz not null default now(),
 constraint family_council_response_option_nonempty check (length(trim(selected_option)) between 1 and 300),
 constraint family_council_response_comment check (optional_comment is null or length(optional_comment)<=1000),
 unique(consultation_id,respondent_user_id)
);
create index family_council_responses_consultation_idx on public.family_council_responses(consultation_id);
create index family_council_responses_respondent_idx on public.family_council_responses(respondent_user_id);
alter table public.family_council_responses enable row level security;
grant select,insert on public.family_council_responses to authenticated;
create policy family_council_responses_read_self_or_admin on public.family_council_responses
for select to authenticated using (
 respondent_user_id=(select auth.uid())
 or current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
);
create policy family_council_responses_insert_active_member on public.family_council_responses
for insert to authenticated with check (
 respondent_user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and exists(
  select 1 from public.family_council_consultations c
  where c.id=consultation_id and c.is_binding=false
   and c.consultation_status='open'
   and (c.opens_at is null or c.opens_at<=now())
   and (c.closes_at is null or c.closes_at>now())
   and c.response_options ? selected_option
 )
);
comment on table public.family_governance_documents is 'Family governance document register. No binding status is supported by this system until adopted governance rules are separately approved.';
comment on table public.family_council_consultations is 'Non-binding consultations only. Responses are not votes and do not create legal or governance decisions.';
comment on table public.family_council_responses is 'Individual non-binding consultation responses. Results must not be treated as binding votes.';

