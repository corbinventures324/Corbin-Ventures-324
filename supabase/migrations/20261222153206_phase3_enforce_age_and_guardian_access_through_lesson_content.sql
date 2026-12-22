-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222153206
-- Name: phase3_enforce_age_and_guardian_access_through_lesson_content


-- Admin access to unpublished curriculum still requires active family membership.
drop policy if exists courses_read_active_or_admin on public.courses;
create policy courses_read_active_or_admin on public.courses for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (status='published'::public.course_status or current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]))
);
drop policy if exists modules_read_active_or_admin on public.course_modules;
create policy modules_read_active_or_admin on public.course_modules for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (
  exists(select 1 from public.courses c where c.id=course_modules.course_id and c.status='published'::public.course_status)
  or current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
 )
);
drop policy if exists lessons_read_active_or_admin on public.lessons;
create policy lessons_read_active_or_admin on public.lessons for select to authenticated using (
 exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and (
  current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
  or exists(
   select 1
   from public.course_modules m
   join public.courses c on c.id=m.course_id
   join public.private_profile_details pp on pp.user_id=(select auth.uid())
   where m.id=lessons.module_id
    and c.status='published'::public.course_status
    and extract(year from age(current_date,pp.date_of_birth))::int between c.min_age and c.max_age
    and (
      extract(year from age(current_date,pp.date_of_birth))::int>=18
      or exists(
       select 1 from public.nextgen_guardian_consents gc
       where gc.learner_user_id=(select auth.uid())
        and gc.revoked_at is null
        and gc.consent_scope @> array['course_enrollment']::text[]
      )
    )
  )
 )
);

drop policy if exists admin_insert_courses on public.courses;
create policy admin_insert_courses on public.courses for insert to authenticated with check (
 current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists admin_update_courses on public.courses;
create policy admin_update_courses on public.courses for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists admin_insert_course_modules on public.course_modules;
create policy admin_insert_course_modules on public.course_modules for insert to authenticated with check (
 current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists admin_update_course_modules on public.course_modules;
create policy admin_update_course_modules on public.course_modules for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists admin_insert_lessons on public.lessons;
create policy admin_insert_lessons on public.lessons for insert to authenticated with check (
 current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists admin_update_lessons on public.lessons;
create policy admin_update_lessons on public.lessons for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists enrollments_select_self on public.course_enrollments;
create policy enrollments_select_self on public.course_enrollments for select to authenticated using (
 user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
drop policy if exists enrollments_update_self on public.course_enrollments;
create policy enrollments_update_self on public.course_enrollments for update to authenticated using (
 user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and exists(
  select 1 from public.courses c
  join public.private_profile_details pp on pp.user_id=(select auth.uid())
  where c.id=course_enrollments.course_id and c.status='published'::public.course_status
   and extract(year from age(current_date,pp.date_of_birth))::int between c.min_age and c.max_age
   and (extract(year from age(current_date,pp.date_of_birth))::int>=18 or exists(
    select 1 from public.nextgen_guardian_consents gc
    where gc.learner_user_id=(select auth.uid()) and gc.revoked_at is null and gc.consent_scope @> array['course_enrollment']::text[]
   ))
 )
);

drop policy if exists lesson_progress_insert_self on public.lesson_progress;
create policy lesson_progress_insert_self on public.lesson_progress for insert to authenticated with check (
 user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and exists(
  select 1
  from public.lessons l
  join public.course_modules m on m.id=l.module_id
  join public.courses c on c.id=m.course_id
  join public.course_enrollments ce on ce.course_id=c.id and ce.user_id=(select auth.uid())
  join public.private_profile_details pp on pp.user_id=(select auth.uid())
  where l.id=lesson_progress.lesson_id and c.status='published'::public.course_status
   and extract(year from age(current_date,pp.date_of_birth))::int between c.min_age and c.max_age
   and (extract(year from age(current_date,pp.date_of_birth))::int>=18 or exists(
    select 1 from public.nextgen_guardian_consents gc
    where gc.learner_user_id=(select auth.uid()) and gc.revoked_at is null and gc.consent_scope @> array['course_enrollment']::text[]
   ))
 )
);
drop policy if exists lesson_progress_update_self on public.lesson_progress;
create policy lesson_progress_update_self on public.lesson_progress for update to authenticated using (
 user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and exists(
  select 1 from public.lessons l
  join public.course_modules m on m.id=l.module_id
  join public.courses c on c.id=m.course_id
  join public.course_enrollments ce on ce.course_id=c.id and ce.user_id=(select auth.uid())
  join public.private_profile_details pp on pp.user_id=(select auth.uid())
  where l.id=lesson_progress.lesson_id and c.status='published'::public.course_status
   and extract(year from age(current_date,pp.date_of_birth))::int between c.min_age and c.max_age
   and (extract(year from age(current_date,pp.date_of_birth))::int>=18 or exists(
    select 1 from public.nextgen_guardian_consents gc
    where gc.learner_user_id=(select auth.uid()) and gc.revoked_at is null and gc.consent_scope @> array['course_enrollment']::text[]
   ))
 )
) with check (
 user_id=(select auth.uid())
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
 and exists(
  select 1 from public.lessons l
  join public.course_modules m on m.id=l.module_id
  join public.courses c on c.id=m.course_id
  join public.course_enrollments ce on ce.course_id=c.id and ce.user_id=(select auth.uid())
  join public.private_profile_details pp on pp.user_id=(select auth.uid())
  where l.id=lesson_progress.lesson_id and c.status='published'::public.course_status
   and extract(year from age(current_date,pp.date_of_birth))::int between c.min_age and c.max_age
   and (extract(year from age(current_date,pp.date_of_birth))::int>=18 or exists(
    select 1 from public.nextgen_guardian_consents gc
    where gc.learner_user_id=(select auth.uid()) and gc.revoked_at is null and gc.consent_scope @> array['course_enrollment']::text[]
   ))
 )
);

