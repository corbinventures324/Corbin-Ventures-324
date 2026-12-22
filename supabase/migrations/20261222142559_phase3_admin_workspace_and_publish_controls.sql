-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222142559
-- Name: phase3_admin_workspace_and_publish_controls


create or replace function public.current_user_has_any_role(p_roles public.portal_role[])
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.role_assignments ra
    where ra.user_id = auth.uid()
      and ra.role = any (p_roles)
      and (ra.expires_at is null or ra.expires_at > now())
  );
$$;
revoke all on function public.current_user_has_any_role(public.portal_role[]) from public, anon;
grant execute on function public.current_user_has_any_role(public.portal_role[]) to authenticated;

drop policy if exists active_members_read_member_events on public.events;
create policy active_members_read_family_events
on public.events for select to authenticated
using (
  status = 'approved' and visibility = 'family'
  and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active')
);
create policy admin_read_all_events on public.events for select to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]));

drop policy if exists active_members_read_member_announcements on public.announcements;
create policy active_members_read_family_announcements
on public.announcements for select to authenticated
using (
  status = 'published' and audience = 'family'
  and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active')
);
create policy admin_read_all_announcements on public.announcements for select to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator','nextgen_coordinator']::public.portal_role[]));

create policy admin_read_membership_applications on public.membership_applications for select to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]));

create policy admin_read_all_courses on public.courses for select to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]));
create policy admin_read_all_course_modules on public.course_modules for select to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]));
create policy admin_read_all_lessons on public.lessons for select to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]));

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text not null,
  description text,
  category text not null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint opportunities_title_nonempty check (length(btrim(title)) > 0),
  constraint opportunities_summary_nonempty check (length(btrim(summary)) > 0)
);
alter table public.opportunities enable row level security;
revoke all on table public.opportunities from anon, authenticated;
grant select on table public.opportunities to authenticated;
create policy active_members_read_published_opportunities
on public.opportunities for select to authenticated
using (
  status = 'published'
  and exists (select 1 from public.family_memberships fm where fm.user_id = (select auth.uid()) and fm.status = 'active')
);
create policy admin_read_opportunities
on public.opportunities for select to authenticated
using (public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]));

create or replace function public.admin_list_membership_applications()
returns table (
  application_id uuid,
  applicant_user_id uuid,
  applicant_name text,
  requested_category text,
  relationship_description text,
  sponsor_name text,
  application_status text,
  applicant_note text,
  review_note text,
  submitted_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]) then
    raise exception 'Not authorized';
  end if;
  return query
    select a.id, a.applicant_user_id,
      coalesce(nullif(p.preferred_name,''), nullif(p.display_name,''), 'Applicant'),
      a.requested_category::text, a.relationship_description,
      coalesce(nullif(sp.preferred_name,''), nullif(sp.display_name,'')),
      a.status::text, a.applicant_note, a.review_note, a.created_at
    from public.membership_applications a
    left join public.profiles p on p.id = a.applicant_user_id
    left join public.profiles sp on sp.id = a.sponsor_user_id
    order by a.created_at desc;
end;
$$;

create or replace function public.admin_list_membership_activation_queue()
returns table (
  member_user_id uuid,
  member_name text,
  member_category text,
  relationship_description text,
  approved_at timestamptz
)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]) then
    raise exception 'Not authorized';
  end if;
  return query
    select fm.user_id,
      coalesce(nullif(p.preferred_name,''), nullif(p.display_name,''), 'Member'),
      fm.category::text, fm.relationship_description, fm.approved_at
    from public.family_memberships fm
    left join public.profiles p on p.id = fm.user_id
    where fm.status = 'approved'
    order by fm.approved_at desc nulls last;
end;
$$;

create or replace function public.admin_review_membership_application(
  p_application_id uuid,
  p_decision text,
  p_review_note text default null
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_app public.membership_applications%rowtype;
begin
  if not public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]) then
    raise exception 'Not authorized';
  end if;
  if p_decision not in ('approve','decline') then raise exception 'Decision must be approve or decline'; end if;
  select * into v_app from public.membership_applications where id = p_application_id for update;
  if not found then raise exception 'Application not found'; end if;
  if v_app.status not in ('application_pending','under_review') then raise exception 'Application is not awaiting review'; end if;

  update public.membership_applications
    set status = case when p_decision = 'approve' then 'approved'::public.membership_status else 'declined'::public.membership_status end,
        review_note = nullif(left(coalesce(p_review_note,''),2000),''),
        reviewed_by = auth.uid(),
        reviewed_at = now(),
        updated_at = now()
    where id = p_application_id;

  if p_decision = 'approve' then
    insert into public.family_memberships(user_id, category, status, relationship_description, approved_at)
    values (v_app.applicant_user_id, v_app.requested_category, 'approved', v_app.relationship_description, now())
    on conflict (user_id) do update
      set category = excluded.category,
          status = 'approved',
          relationship_description = excluded.relationship_description,
          approved_at = now(),
          updated_at = now()
      where public.family_memberships.status in ('invited','application_pending','under_review','approved');
    if not found then raise exception 'Existing membership is active or restricted; manual review required'; end if;
  end if;
end;
$$;

create or replace function public.admin_activate_membership(p_member_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[]) then
    raise exception 'Not authorized';
  end if;
  update public.family_memberships
    set status = 'active', verified_by = auth.uid(), verified_at = now(),
        joined_at = coalesce(joined_at, now()), approved_at = coalesce(approved_at, now()), updated_at = now()
    where user_id = p_member_user_id and status = 'approved';
  if not found then raise exception 'No approved membership is awaiting activation'; end if;
end;
$$;

create or replace function public.admin_save_announcement(
  p_title text, p_body text, p_audience text, p_status text, p_announcement_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare v_id uuid;
begin
  if not public.current_user_has_any_role(array['principal','executive_leadership','family_administrator','nextgen_coordinator']::public.portal_role[]) then
    raise exception 'Not authorized';
  end if;
  if p_audience not in ('public','family','nextgen','executive') then raise exception 'Invalid audience'; end if;
  if p_status not in ('draft','published','archived') then raise exception 'Invalid status'; end if;
  if length(btrim(coalesce(p_title,''))) = 0 or length(btrim(coalesce(p_body,''))) = 0 then raise exception 'Title and message are required'; end if;
  if p_announcement_id is null then
    insert into public.announcements(title,body,audience,status,published_at,created_by)
    values (left(btrim(p_title),180),p_body,p_audience,p_status,case when p_status='published' then now() end,auth.uid())
    returning id into v_id;
  else
    update public.announcements set title=left(btrim(p_title),180), body=p_body, audience=p_audience,
      status=p_status, published_at=case when p_status='published' then coalesce(published_at,now()) else null end,
      updated_at=now()
    where id=p_announcement_id returning id into v_id;
    if v_id is null then raise exception 'Announcement not found'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.admin_save_event(
  p_title text, p_description text, p_category text, p_starts_at timestamptz,
  p_ends_at timestamptz, p_location text, p_is_virtual boolean,
  p_registration_url text, p_visibility text, p_event_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare v_id uuid;
begin
  if not public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]) then
    raise exception 'Not authorized';
  end if;
  if p_visibility not in ('family','public') then raise exception 'Invalid event visibility'; end if;
  if length(btrim(coalesce(p_title,'')))=0 or length(btrim(coalesce(p_description,'')))=0 or length(btrim(coalesce(p_category,'')))=0 then
    raise exception 'Title, description and category are required';
  end if;
  if p_ends_at is not null and p_ends_at < p_starts_at then raise exception 'End time must follow start time'; end if;
  if p_registration_url is not null and p_registration_url !~* '^https?://' then raise exception 'Registration link must use http or https'; end if;
  if p_event_id is null then
    insert into public.events(title,description,category,starts_at,ends_at,location,is_virtual,registration_url,visibility,status,submitted_by)
    values (left(btrim(p_title),180),p_description,left(btrim(p_category),80),p_starts_at,p_ends_at,nullif(btrim(coalesce(p_location,'')),''),coalesce(p_is_virtual,false),nullif(btrim(coalesce(p_registration_url,'')),''),p_visibility,'draft',auth.uid())
    returning id into v_id;
  else
    update public.events set title=left(btrim(p_title),180),description=p_description,category=left(btrim(p_category),80),
      starts_at=p_starts_at,ends_at=p_ends_at,location=nullif(btrim(coalesce(p_location,'')),''),
      is_virtual=coalesce(p_is_virtual,false),registration_url=nullif(btrim(coalesce(p_registration_url,'')),''),
      visibility=p_visibility,status='draft',updated_at=now()
    where id=p_event_id returning id into v_id;
    if v_id is null then raise exception 'Event not found'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.admin_review_event(p_event_id uuid, p_approved boolean)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]) then
    raise exception 'Not authorized';
  end if;
  update public.events set status=case when p_approved then 'approved' else 'declined' end,
    approved_by=case when p_approved then auth.uid() else null end,
    approved_at=case when p_approved then now() else null end,
    updated_at=now()
  where id=p_event_id and status in ('draft','submitted');
  if not found then raise exception 'Event is not awaiting approval'; end if;
end;
$$;

create or replace function public.admin_save_course(
  p_school_id uuid, p_slug text, p_title text, p_summary text, p_description text,
  p_min_age smallint, p_max_age smallint, p_estimated_hours numeric,
  p_learning_objectives text[], p_status text, p_course_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare v_id uuid;
begin
  if not public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]) then
    raise exception 'Not authorized';
  end if;
  if p_min_age < 6 or p_max_age > 24 or p_max_age < p_min_age then raise exception 'Age range must be within 6–24'; end if;
  if p_status not in ('draft','published','archived') then raise exception 'Invalid course status'; end if;
  if length(btrim(coalesce(p_title,'')))=0 or length(btrim(coalesce(p_slug,'')))=0 or length(btrim(coalesce(p_summary,'')))=0 then raise exception 'Course slug, title and summary are required'; end if;
  if not exists(select 1 from public.academy_schools where id=p_school_id and is_published=true) then raise exception 'Choose a published Academy school'; end if;
  if p_course_id is null then
    insert into public.courses(school_id,slug,title,summary,description,min_age,max_age,estimated_hours,learning_objectives,status)
    values(p_school_id,lower(regexp_replace(btrim(p_slug),'[^a-zA-Z0-9-]+','-','g')),left(btrim(p_title),180),p_summary,p_description,p_min_age,p_max_age,p_estimated_hours,coalesce(p_learning_objectives,'{}'),p_status::public.course_status)
    returning id into v_id;
  else
    update public.courses set school_id=p_school_id,slug=lower(regexp_replace(btrim(p_slug),'[^a-zA-Z0-9-]+','-','g')),
      title=left(btrim(p_title),180),summary=p_summary,description=p_description,min_age=p_min_age,max_age=p_max_age,
      estimated_hours=p_estimated_hours,learning_objectives=coalesce(p_learning_objectives,'{}'),status=p_status::public.course_status,updated_at=now()
    where id=p_course_id returning id into v_id;
    if v_id is null then raise exception 'Course not found'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.admin_save_module(p_course_id uuid,p_title text,p_summary text,p_sort_order integer,p_module_id uuid default null)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare v_id uuid;
begin
  if not public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]) then raise exception 'Not authorized'; end if;
  if length(btrim(coalesce(p_title,'')))=0 then raise exception 'Module title is required'; end if;
  if p_module_id is null then
    insert into public.course_modules(course_id,title,summary,sort_order) values(p_course_id,left(btrim(p_title),180),p_summary,greatest(coalesce(p_sort_order,0),0)) returning id into v_id;
  else
    update public.course_modules set course_id=p_course_id,title=left(btrim(p_title),180),summary=p_summary,sort_order=greatest(coalesce(p_sort_order,0),0)
      where id=p_module_id returning id into v_id;
    if v_id is null then raise exception 'Module not found'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.admin_save_lesson(p_module_id uuid,p_title text,p_content_markdown text,p_activity_markdown text,p_duration_minutes integer,p_sort_order integer,p_lesson_id uuid default null)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare v_id uuid;
begin
  if not public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]) then raise exception 'Not authorized'; end if;
  if length(btrim(coalesce(p_title,'')))=0 then raise exception 'Lesson title is required'; end if;
  if p_lesson_id is null then
    insert into public.lessons(module_id,title,content_markdown,activity_markdown,duration_minutes,sort_order)
    values(p_module_id,left(btrim(p_title),180),coalesce(p_content_markdown,''),p_activity_markdown,nullif(p_duration_minutes,0),greatest(coalesce(p_sort_order,0),0))
    returning id into v_id;
  else
    update public.lessons set module_id=p_module_id,title=left(btrim(p_title),180),content_markdown=coalesce(p_content_markdown,''),
      activity_markdown=p_activity_markdown,duration_minutes=nullif(p_duration_minutes,0),sort_order=greatest(coalesce(p_sort_order,0),0)
    where id=p_lesson_id returning id into v_id;
    if v_id is null then raise exception 'Lesson not found'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.admin_save_opportunity(
  p_title text,p_summary text,p_description text,p_category text,p_status text,p_opportunity_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare v_id uuid;
begin
  if not public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]) then raise exception 'Not authorized'; end if;
  if p_status not in ('draft','published','archived') then raise exception 'Invalid status'; end if;
  if length(btrim(coalesce(p_title,'')))=0 or length(btrim(coalesce(p_summary,'')))=0 or length(btrim(coalesce(p_category,'')))=0 then raise exception 'Title, summary and category are required'; end if;
  if p_opportunity_id is null then
    insert into public.opportunities(title,summary,description,category,status,created_by)
    values(left(btrim(p_title),180),p_summary,p_description,left(btrim(p_category),80),p_status,auth.uid()) returning id into v_id;
  else
    update public.opportunities set title=left(btrim(p_title),180),summary=p_summary,description=p_description,
      category=left(btrim(p_category),80),status=p_status,updated_at=now()
    where id=p_opportunity_id returning id into v_id;
    if v_id is null then raise exception 'Opportunity not found'; end if;
  end if;
  return v_id;
end;
$$;

revoke all on function public.admin_list_membership_applications() from public,anon;
revoke all on function public.admin_list_membership_activation_queue() from public,anon;
revoke all on function public.admin_review_membership_application(uuid,text,text) from public,anon;
revoke all on function public.admin_activate_membership(uuid) from public,anon;
revoke all on function public.admin_save_announcement(text,text,text,text,uuid) from public,anon;
revoke all on function public.admin_save_event(text,text,text,timestamptz,timestamptz,text,boolean,text,text,uuid) from public,anon;
revoke all on function public.admin_review_event(uuid,boolean) from public,anon;
revoke all on function public.admin_save_course(uuid,text,text,text,text,smallint,smallint,numeric,text[],text,uuid) from public,anon;
revoke all on function public.admin_save_module(uuid,text,text,integer,uuid) from public,anon;
revoke all on function public.admin_save_lesson(uuid,text,text,text,integer,integer,uuid) from public,anon;
revoke all on function public.admin_save_opportunity(text,text,text,text,text,uuid) from public,anon;
grant execute on function public.admin_list_membership_applications() to authenticated;
grant execute on function public.admin_list_membership_activation_queue() to authenticated;
grant execute on function public.admin_review_membership_application(uuid,text,text) to authenticated;
grant execute on function public.admin_activate_membership(uuid) to authenticated;
grant execute on function public.admin_save_announcement(text,text,text,text,uuid) to authenticated;
grant execute on function public.admin_save_event(text,text,text,timestamptz,timestamptz,text,boolean,text,text,uuid) to authenticated;
grant execute on function public.admin_review_event(uuid,boolean) to authenticated;
grant execute on function public.admin_save_course(uuid,text,text,text,text,smallint,smallint,numeric,text[],text,uuid) to authenticated;
grant execute on function public.admin_save_module(uuid,text,text,integer,uuid) to authenticated;
grant execute on function public.admin_save_lesson(uuid,text,text,text,integer,integer,uuid) to authenticated;
grant execute on function public.admin_save_opportunity(text,text,text,text,text,uuid) to authenticated;

