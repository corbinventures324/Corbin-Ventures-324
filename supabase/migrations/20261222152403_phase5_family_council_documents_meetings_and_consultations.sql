-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222152403
-- Name: phase5_family_council_documents_meetings_and_consultations


create table public.council_documents (
 id uuid primary key default gen_random_uuid(),
 document_type text not null,
 title text not null,
 version_number integer not null default 1,
 summary text not null,
 full_text text,
 document_status text not null default 'draft',
 submitted_by uuid references auth.users(id) on delete set null default auth.uid(),
 approved_by uuid references auth.users(id) on delete set null,
 approved_at timestamptz,
 effective_on date,
 review_due_on date,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint council_document_type check (document_type in ('constitution','bylaw','policy','charter','resolution','minutes','other')),
 constraint council_document_title check (length(trim(title)) between 2 and 180),
 constraint council_document_summary check (length(trim(summary)) between 2 and 1200),
 constraint council_document_version check (version_number > 0),
 constraint council_document_status check (document_status in ('draft','under_review','approved','superseded','archived')),
 constraint council_document_approval_pair check (
  (document_status='approved' and approved_by is not null and approved_at is not null)
  or (document_status<>'approved' and approved_by is null and approved_at is null)
 ),
 constraint council_document_review_order check (review_due_on is null or effective_on is null or review_due_on>=effective_on)
);
create unique index council_documents_type_version_idx on public.council_documents(document_type,title,version_number);
create index council_documents_status_idx on public.council_documents(document_status,document_type);
alter table public.council_documents enable row level security;
grant select,insert,update on public.council_documents to authenticated;
create policy council_documents_read_active on public.council_documents
for select to authenticated using (
 (document_status='approved' and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status))
 or current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
);
create policy council_documents_insert_governance on public.council_documents
for insert to authenticated with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and (submitted_by is null or submitted_by=(select auth.uid()))
 and document_status in ('draft','under_review')
);
create policy council_documents_update_governance on public.council_documents
for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and (
  (document_status<>'approved' and approved_by is null and approved_at is null)
  or (document_status='approved' and approved_by=(select auth.uid()) and approved_at is not null
    and current_user_has_any_role(array['principal','governance_administrator']::public.portal_role[]))
 )
);

create table public.council_meetings (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 meeting_type text not null default 'regular',
 meeting_status text not null default 'proposed',
 starts_at timestamptz,
 ends_at timestamptz,
 location_label text,
 agenda text,
 minutes_summary text,
 visibility text not null default 'council',
 created_by uuid references auth.users(id) on delete set null default auth.uid(),
 updated_by uuid references auth.users(id) on delete set null default auth.uid(),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint council_meeting_title check (length(trim(title)) between 2 and 180),
 constraint council_meeting_type check (meeting_type in ('regular','special','annual','working_session','other')),
 constraint council_meeting_status check (meeting_status in ('proposed','scheduled','completed','cancelled')),
 constraint council_meeting_visibility check (visibility in ('council','family','leadership')),
 constraint council_meeting_dates check (ends_at is null or starts_at is null or ends_at>=starts_at)
);
create index council_meetings_date_idx on public.council_meetings(starts_at,meeting_status);
create index council_meetings_created_by_idx on public.council_meetings(created_by);
alter table public.council_meetings enable row level security;
grant select,insert,update on public.council_meetings to authenticated;
create policy council_meetings_read_scope on public.council_meetings
for select to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 or (visibility='family' and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status))
);
create policy council_meetings_insert_governance on public.council_meetings
for insert to authenticated with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
);
create policy council_meetings_update_governance on public.council_meetings
for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
);

create table public.council_consultations (
 id uuid primary key default gen_random_uuid(),
 title text not null,
 question text not null,
 response_options text[] not null default array['support','oppose','abstain'],
 consultation_status text not null default 'draft',
 opens_at timestamptz,
 closes_at timestamptz,
 results_summary text,
 created_by uuid references auth.users(id) on delete set null default auth.uid(),
 published_by uuid references auth.users(id) on delete set null,
 published_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint council_consultation_title check (length(trim(title)) between 2 and 180),
 constraint council_consultation_question check (length(trim(question)) between 2 and 1200),
 constraint council_consultation_options check (cardinality(response_options) between 2 and 8),
 constraint council_consultation_status check (consultation_status in ('draft','published','closed','archived')),
 constraint council_consultation_publish_pair check (
  (consultation_status='published' and published_by is not null and published_at is not null)
  or (consultation_status<>'published' and published_by is null and published_at is null)
 ),
 constraint council_consultation_dates check (closes_at is null or opens_at is null or closes_at>opens_at)
);
create index council_consultations_status_idx on public.council_consultations(consultation_status,opens_at,closes_at);
create index council_consultations_created_by_idx on public.council_consultations(created_by);
alter table public.council_consultations enable row level security;
grant select,insert,update on public.council_consultations to authenticated;
create policy council_consultations_read on public.council_consultations
for select to authenticated using (
 (consultation_status='published' and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status))
 or current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
);
create policy council_consultations_insert_governance on public.council_consultations
for insert to authenticated with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and consultation_status='draft'
);
create policy council_consultations_update_governance on public.council_consultations
for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
 and (
  (consultation_status<>'published' and published_by is null and published_at is null)
  or (consultation_status='published' and published_by=(select auth.uid()) and published_at is not null)
 )
);

create table public.council_consultation_responses (
 id uuid primary key default gen_random_uuid(),
 consultation_id uuid not null references public.council_consultations(id) on delete cascade,
 respondent_user_id uuid not null references auth.users(id) on delete cascade,
 response_value text not null,
 comments text,
 submitted_at timestamptz not null default now(),
 constraint council_response_value check (length(trim(response_value)) between 1 and 80),
 constraint council_response_comments check (comments is null or length(comments)<=1200),
 unique(consultation_id,respondent_user_id)
);
create index council_consultation_responses_respondent_idx on public.council_consultation_responses(respondent_user_id,submitted_at);
alter table public.council_consultation_responses enable row level security;
grant select,insert on public.council_consultation_responses to authenticated;
create policy council_responses_read_self_or_governance on public.council_consultation_responses
for select to authenticated using (
 respondent_user_id=(select auth.uid())
 or current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
);
create policy council_responses_insert_active_member on public.council_consultation_responses
for insert to authenticated with check (
 respondent_user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and exists(
  select 1 from public.council_consultations c
  where c.id=consultation_id
   and c.consultation_status='published'
   and (c.opens_at is null or c.opens_at<=now())
   and (c.closes_at is null or c.closes_at>=now())
   and response_value=any(c.response_options)
 )
);
comment on table public.council_consultation_responses is 'Non-binding family consultation responses only. These records do not constitute a legal vote, quorum, membership entitlement or transfer of authority.';

