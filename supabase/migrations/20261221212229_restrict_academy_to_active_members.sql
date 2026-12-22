-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261221212229
-- Name: restrict_academy_to_active_members


drop policy if exists published_schools_read on public.academy_schools;
drop policy if exists published_courses_read on public.courses;
drop policy if exists published_modules_read on public.course_modules;
drop policy if exists published_lessons_read on public.lessons;
drop policy if exists enrollments_select_self on public.course_enrollments;
drop policy if exists enrollments_insert_self on public.course_enrollments;
drop policy if exists enrollments_update_self on public.course_enrollments;
drop policy if exists lesson_progress_select_self on public.lesson_progress;
drop policy if exists lesson_progress_insert_self on public.lesson_progress;
drop policy if exists lesson_progress_update_self on public.lesson_progress;

create policy published_schools_read on public.academy_schools for select to authenticated
using (is_published = true and exists (
  select 1 from public.family_memberships fm
  where fm.user_id = (select auth.uid()) and fm.status = 'active'
));
create policy published_courses_read on public.courses for select to authenticated
using (status = 'published' and exists (
  select 1 from public.family_memberships fm
  where fm.user_id = (select auth.uid()) and fm.status = 'active'
));
create policy published_modules_read on public.course_modules for select to authenticated
using (
  exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
  and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active')
);
create policy published_lessons_read on public.lessons for select to authenticated
using (
  exists (
    select 1 from public.course_modules m
    join public.courses c on c.id = m.course_id
    where m.id = module_id and c.status = 'published'
  )
  and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active')
);
create policy enrollments_select_self on public.course_enrollments for select to authenticated
using ((select auth.uid()) = user_id and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'));
create policy enrollments_insert_self on public.course_enrollments for insert to authenticated
with check ((select auth.uid()) = user_id and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'));
create policy enrollments_update_self on public.course_enrollments for update to authenticated
using ((select auth.uid()) = user_id and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'))
with check ((select auth.uid()) = user_id and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'));
create policy lesson_progress_select_self on public.lesson_progress for select to authenticated
using ((select auth.uid()) = user_id and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'));
create policy lesson_progress_insert_self on public.lesson_progress for insert to authenticated
with check ((select auth.uid()) = user_id and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'));
create policy lesson_progress_update_self on public.lesson_progress for update to authenticated
using ((select auth.uid()) = user_id and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'))
with check ((select auth.uid()) = user_id and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active'));

