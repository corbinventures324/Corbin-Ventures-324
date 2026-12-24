drop policy if exists opportunities_public_read_published on public.opportunities;
drop policy if exists opportunities_admin_read_all on public.opportunities;
create policy opportunities_public_read_published on public.opportunities for select to anon, authenticated
  using (status='published' and (expires_at is null or expires_at > now()));
create policy opportunities_admin_read_all on public.opportunities for select to authenticated
  using (current_user_has_any_role(array['principal'::portal_role,'executive_leadership'::portal_role,'family_administrator'::portal_role]));
