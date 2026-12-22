create table if not exists public.family_archive_items (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 2 and 180),
  description text null check (description is null or char_length(description) <= 4000),
  record_type text not null default 'other' check (record_type in ('photograph','document','letter','obituary','newspaper','certificate','story','other')),
  event_date date null,
  subject_user_id uuid null references public.profiles(id) on delete set null,
  source_label text null check (source_label is null or char_length(source_label) <= 180),
  source_reference text null check (source_reference is null or char_length(source_reference) <= 500),
  visibility text not null default 'family' check (visibility in ('family','administrators')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  storage_path text null,
  original_file_name text null check (original_file_name is null or char_length(original_file_name) <= 255),
  mime_type text null check (mime_type is null or char_length(mime_type) <= 120),
  file_size_bytes bigint null check (file_size_bytes is null or file_size_bytes between 1 and 20971520),
  created_by uuid not null references auth.users(id) on delete restrict,
  reviewed_by uuid null references auth.users(id) on delete set null,
  reviewed_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint family_archive_file_metadata_consistent check (
    (storage_path is null and original_file_name is null and mime_type is null and file_size_bytes is null)
    or (storage_path is not null and original_file_name is not null and mime_type is not null and file_size_bytes is not null)
  )
);
create index if not exists family_archive_items_visibility_status_date_idx on public.family_archive_items (visibility, status, event_date desc);
create index if not exists family_archive_items_subject_user_id_idx on public.family_archive_items (subject_user_id);
create index if not exists family_archive_items_created_by_idx on public.family_archive_items (created_by);
alter table public.family_archive_items enable row level security;
grant select, insert, update, delete on public.family_archive_items to authenticated;
create policy family_archive_items_select_scoped on public.family_archive_items for select to authenticated using (
  exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'::public.membership_status)
  and (created_by = (select auth.uid()) or (status = 'approved' and visibility = 'family') or public.current_user_has_any_role(ARRAY['principal'::public.portal_role,'executive_leadership'::public.portal_role,'family_administrator'::public.portal_role,'governance_administrator'::public.portal_role]))
);
create policy family_archive_items_insert_pending on public.family_archive_items for insert to authenticated with check (
  created_by = (select auth.uid()) and status = 'pending' and reviewed_by is null and reviewed_at is null
  and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'::public.membership_status)
);
create policy family_archive_items_update_admin on public.family_archive_items for update to authenticated using (
  public.current_user_has_any_role(ARRAY['principal'::public.portal_role,'executive_leadership'::public.portal_role,'family_administrator'::public.portal_role,'governance_administrator'::public.portal_role])
  and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'::public.membership_status)
) with check (
  public.current_user_has_any_role(ARRAY['principal'::public.portal_role,'executive_leadership'::public.portal_role,'family_administrator'::public.portal_role,'governance_administrator'::public.portal_role])
  and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'::public.membership_status)
);
create policy family_archive_items_delete_pending_or_admin on public.family_archive_items for delete to authenticated using (
  exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'::public.membership_status)
  and ((created_by = (select auth.uid()) and status = 'pending') or public.current_user_has_any_role(ARRAY['principal'::public.portal_role,'executive_leadership'::public.portal_role,'family_administrator'::public.portal_role,'governance_administrator'::public.portal_role]))
);
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('corbin-family-history','corbin-family-history',false,20971520,array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create policy corbin_family_history_read_scoped on storage.objects for select to authenticated using (
  bucket_id = 'corbin-family-history'
  and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'::public.membership_status)
  and ((storage.foldername(name))[1] = (select auth.uid())::text
    or exists (select 1 from public.family_archive_items item where item.storage_path = objects.name and item.status='approved' and item.visibility='family')
    or public.current_user_has_any_role(ARRAY['principal'::public.portal_role,'executive_leadership'::public.portal_role,'family_administrator'::public.portal_role,'governance_administrator'::public.portal_role]))
);
create policy corbin_family_history_insert_own on storage.objects for insert to authenticated with check (
  bucket_id = 'corbin-family-history' and (storage.foldername(name))[1] = (select auth.uid())::text
  and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'::public.membership_status)
);
create policy corbin_family_history_delete_own_pending_or_admin on storage.objects for delete to authenticated using (
  bucket_id = 'corbin-family-history'
  and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'::public.membership_status)
  and (((storage.foldername(name))[1] = (select auth.uid())::text and exists (
      select 1 from public.family_archive_items item where item.storage_path=objects.name and item.created_by=(select auth.uid()) and item.status='pending'))
    or public.current_user_has_any_role(ARRAY['principal'::public.portal_role,'executive_leadership'::public.portal_role,'family_administrator'::public.portal_role,'governance_administrator'::public.portal_role]))
);