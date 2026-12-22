-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261221232425
-- Name: phase1_member_content_policies

create policy "active_members_read_member_events" on public.events for select to authenticated using (status = 'approved' and visibility = 'members' and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'));
create policy "active_members_read_member_announcements" on public.announcements for select to authenticated using (status = 'published' and audience = 'members' and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'));

