-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222142913
-- Name: phase3_admin_invoker_rls_hardening


alter function public.current_user_has_any_role(public.portal_role[]) security invoker;
alter function public.admin_list_membership_applications() security invoker;
alter function public.admin_list_membership_activation_queue() security invoker;
alter function public.admin_review_membership_application(uuid,text,text) security invoker;
alter function public.admin_activate_membership(uuid) security invoker;
alter function public.admin_save_announcement(text,text,text,text,uuid) security invoker;
alter function public.admin_save_event(text,text,text,timestamptz,timestamptz,text,boolean,text,text,uuid) security invoker;
alter function public.admin_review_event(uuid,boolean) security invoker;
alter function public.admin_save_course(uuid,text,text,text,text,smallint,smallint,numeric,text[],text,uuid) security invoker;
alter function public.admin_save_module(uuid,text,text,integer,uuid) security invoker;
alter function public.admin_save_lesson(uuid,text,text,text,integer,integer,uuid) security invoker;
alter function public.admin_save_opportunity(text,text,text,text,text,uuid) security invoker;

-- Replace overlapping read policies with a single scoped policy per table.
drop policy if exists applications_select_self on public.membership_applications;
drop policy if exists admin_read_membership_applications on public.membership_applications;
create policy applications_select_self_or_admin on public.membership_applications
for select to authenticated
using (
  applicant_user_id = (select auth.uid())
  or public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
);
create policy admin_update_membership_applications on public.membership_applications
for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]));
grant update on public.membership_applications to authenticated;

drop policy if exists memberships_select_self on public.family_memberships;
create policy memberships_select_self_or_admin on public.family_memberships
for select to authenticated
using (
  user_id = (select auth.uid())
  or public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
);
create policy admin_insert_family_memberships on public.family_memberships
for insert to authenticated
with check (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]));
create policy admin_update_family_memberships on public.family_memberships
for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]));
grant insert, update on public.family_memberships to authenticated;

drop policy if exists published_courses_read on public.courses;
drop policy if exists admin_read_all_courses on public.courses;
create policy courses_read_active_or_admin on public.courses
for select to authenticated
using (
  (status = 'published' and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'))
  or public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
);
create policy admin_insert_courses on public.courses for insert to authenticated
with check (public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]));
create policy admin_update_courses on public.courses for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]));
grant insert, update on public.courses to authenticated;

drop policy if exists published_modules_read on public.course_modules;
drop policy if exists admin_read_all_course_modules on public.course_modules;
create policy modules_read_active_or_admin on public.course_modules
for select to authenticated
using (
  (exists (select 1 from public.courses c where c.id = course_modules.course_id and c.status = 'published')
   and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'))
  or public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
);
create policy admin_insert_course_modules on public.course_modules for insert to authenticated
with check (public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]));
create policy admin_update_course_modules on public.course_modules for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]));
grant insert, update on public.course_modules to authenticated;

drop policy if exists published_lessons_read on public.lessons;
drop policy if exists admin_read_all_lessons on public.lessons;
create policy lessons_read_active_or_admin on public.lessons
for select to authenticated
using (
  (exists (select 1 from public.course_modules m join public.courses c on c.id=m.course_id where m.id=lessons.module_id and c.status='published')
   and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'))
  or public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
);
create policy admin_insert_lessons on public.lessons for insert to authenticated
with check (public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]));
create policy admin_update_lessons on public.lessons for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]));
grant insert, update on public.lessons to authenticated;

drop policy if exists active_members_read_family_events on public.events;
drop policy if exists admin_read_all_events on public.events;
drop policy if exists approved_public_events_read on public.events;
create policy events_read_scoped_authenticated on public.events
for select to authenticated
using (
  (status='approved' and visibility='public')
  or (status='approved' and visibility='family' and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'))
  or public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[])
);
create policy approved_public_events_read_anon on public.events
for select to anon using (status='approved' and visibility='public');
create policy admin_insert_events on public.events for insert to authenticated
with check (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]));
create policy admin_update_events on public.events for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]));
grant insert, update on public.events to authenticated;

drop policy if exists active_members_read_family_announcements on public.announcements;
drop policy if exists admin_read_all_announcements on public.announcements;
drop policy if exists published_public_announcements_read on public.announcements;
create policy announcements_read_scoped_authenticated on public.announcements
for select to authenticated
using (
  (status='published' and audience='public')
  or (status='published' and audience='family' and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'))
  or (status='published' and audience='nextgen' and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active')
      and public.current_user_has_any_role(array['youth_member','nextgen_coordinator','principal','executive_leadership']::public.portal_role[]))
  or (status='published' and audience='executive' and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active')
      and public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]))
  or public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator','nextgen_coordinator']::public.portal_role[])
);
create policy published_public_announcements_read_anon on public.announcements
for select to anon using (status='published' and audience='public');
create policy admin_insert_announcements on public.announcements for insert to authenticated
with check (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','nextgen_coordinator']::public.portal_role[]));
create policy admin_update_announcements on public.announcements for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','nextgen_coordinator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','nextgen_coordinator']::public.portal_role[]));
grant insert, update on public.announcements to authenticated;

drop policy if exists active_members_read_published_opportunities on public.opportunities;
drop policy if exists admin_read_opportunities on public.opportunities;
create policy opportunities_read_scoped on public.opportunities
for select to authenticated
using (
  (status='published' and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'))
  or public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[])
);
create policy admin_insert_opportunities on public.opportunities for insert to authenticated
with check (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]));
create policy admin_update_opportunities on public.opportunities for update to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]))
with check (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]));
grant insert, update on public.opportunities to authenticated;

create policy profiles_select_admin_names on public.profiles
for select to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]));

