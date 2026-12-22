drop policy if exists corbin_family_history_delete_own_pending_or_admin on storage.objects;
create policy corbin_family_history_delete_own_pending_or_admin
on storage.objects for delete to authenticated
using (
  bucket_id = 'corbin-family-history'
  and exists (select 1 from public.family_memberships fm
    where fm.user_id = (select auth.uid()) and fm.status = 'active'::public.membership_status)
  and (
    (
      (storage.foldername(name))[1] = (select auth.uid())::text
      and (
        not exists (select 1 from public.family_archive_items item where item.storage_path = objects.name)
        or exists (select 1 from public.family_archive_items item
          where item.storage_path = objects.name
            and item.created_by = (select auth.uid())
            and item.status = 'pending')
      )
    )
    or public.current_user_has_any_role(ARRAY[
      'principal'::public.portal_role,
      'executive_leadership'::public.portal_role,
      'family_administrator'::public.portal_role,
      'governance_administrator'::public.portal_role
    ])
  )
);