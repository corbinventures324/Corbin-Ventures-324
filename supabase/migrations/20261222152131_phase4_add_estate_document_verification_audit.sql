-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222152131
-- Name: phase4_add_estate_document_verification_audit


alter table public.estate_documents
 add column verified_by uuid references auth.users(id) on delete set null,
 add column verified_at timestamptz,
 add constraint estate_document_verified_pair check (
  (verification_status='verified' and verified_by is not null and verified_at is not null and length(trim(coalesce(evidence_note,'')))>0)
  or (verification_status<>'verified' and verified_by is null and verified_at is null)
 );
drop policy if exists estate_documents_update_admin on public.estate_documents;
create policy estate_documents_update_admin on public.estate_documents
for update to authenticated using (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
) with check (
 current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and (
  (verification_status<>'verified' and verified_by is null and verified_at is null)
  or (verification_status='verified' and verified_by=(select auth.uid()) and verified_at is not null and length(trim(coalesce(evidence_note,'')))>0)
 )
);
create index estate_documents_verified_by_idx on public.estate_documents(verified_by) where verified_by is not null;

