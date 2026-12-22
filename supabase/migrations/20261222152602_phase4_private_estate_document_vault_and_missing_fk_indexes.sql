-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222152602
-- Name: phase4_private_estate_document_vault_and_missing_fk_indexes


create index if not exists council_consultations_published_by_idx on public.council_consultations(published_by) where published_by is not null;
create index if not exists council_documents_approved_by_idx on public.council_documents(approved_by) where approved_by is not null;
create index if not exists council_documents_submitted_by_idx on public.council_documents(submitted_by) where submitted_by is not null;
create index if not exists council_meetings_updated_by_idx on public.council_meetings(updated_by) where updated_by is not null;
create index if not exists family_council_consultations_updated_by_idx on public.family_council_consultations(updated_by) where updated_by is not null;
create index if not exists family_council_meetings_updated_by_idx on public.family_council_meetings(updated_by) where updated_by is not null;
create index if not exists insurance_policies_created_by_idx on public.insurance_policies(created_by) where created_by is not null;
create index if not exists insurance_policies_updated_by_idx on public.insurance_policies(updated_by) where updated_by is not null;
create index if not exists nextgen_guardian_consents_revoked_by_idx on public.nextgen_guardian_consents(revoked_by) where revoked_by is not null;
create index if not exists succession_plans_created_by_idx on public.succession_plans(created_by) where created_by is not null;
create index if not exists succession_plans_updated_by_idx on public.succession_plans(updated_by) where updated_by is not null;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('corbin-family-vault','corbin-family-vault',false,10485760,array['application/pdf'])
on conflict(id) do update set public=false,file_size_limit=10485760,allowed_mime_types=array['application/pdf'];

alter table public.estate_documents
 add column storage_object_path text,
 add column original_file_name text,
 add column mime_type text,
 add column file_size_bytes bigint,
 add constraint estate_document_storage_shape check (
  (storage_object_path is null and original_file_name is null and mime_type is null and file_size_bytes is null)
  or
  (storage_object_path is not null and original_file_name is not null and mime_type='application/pdf' and file_size_bytes between 1 and 10485760)
 ),
 add constraint estate_document_storage_bucket_path check (
  storage_object_path is null or storage_object_path ~ '^estate/[0-9a-fA-F-]{36}/[0-9a-fA-F-]{36}-[A-Za-z0-9._-]+$'
 );
create unique index estate_documents_storage_path_unique on public.estate_documents(storage_object_path) where storage_object_path is not null;

create policy corbin_family_vault_admin_read on storage.objects
for select to authenticated using (
 bucket_id='corbin-family-vault'
 and (storage.foldername(name))[1]='estate'
 and current_user_has_any_role(array['principal','executive_leadership','family_administrator','finance_administrator','governance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy corbin_family_vault_admin_insert on storage.objects
for insert to authenticated with check (
 bucket_id='corbin-family-vault'
 and (storage.foldername(name))[1]='estate'
 and (storage.foldername(name))[2] is not null
 and current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy corbin_family_vault_admin_delete on storage.objects
for delete to authenticated using (
 bucket_id='corbin-family-vault'
 and (storage.foldername(name))[1]='estate'
 and current_user_has_any_role(array['principal','family_administrator','finance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

