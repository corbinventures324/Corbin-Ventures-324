-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222153909
-- Name: phase1_require_active_membership_for_all_privileged_roles_and_expand_course_rpc


create or replace function public.current_user_has_any_role(p_roles public.portal_role[])
returns boolean
language sql
stable
set search_path=public,auth
as $function$
  select
    exists (
      select 1
      from public.family_memberships fm
      where fm.user_id=auth.uid()
        and fm.status='active'::public.membership_status
    )
    and exists (
      select 1
      from public.role_assignments ra
      where ra.user_id=auth.uid()
        and ra.role=any(p_roles)
        and (ra.expires_at is null or ra.expires_at>now())
    );
$function$;

create or replace function public.admin_save_course(
 p_school_id uuid,
 p_slug text,
 p_title text,
 p_summary text,
 p_description text,
 p_min_age smallint,
 p_max_age smallint,
 p_estimated_hours numeric,
 p_learning_objectives text[],
 p_status text,
 p_course_id uuid default null
)
returns uuid
language plpgsql
set search_path=public,auth
as $function$
declare v_id uuid;
begin
 if not public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]) then
  raise exception 'Not authorized';
 end if;
 if p_min_age<5 or p_max_age>120 or p_max_age<p_min_age then
  raise exception 'Age range must be within 5–120';
 end if;
 if p_status not in ('draft','published','archived') then raise exception 'Invalid course status'; end if;
 if length(btrim(coalesce(p_title,'')))=0 or length(btrim(coalesce(p_slug,'')))=0 or length(btrim(coalesce(p_summary,'')))=0 then
  raise exception 'Course slug, title and summary are required';
 end if;
 if not exists(select 1 from public.academy_schools where id=p_school_id and is_published=true) then
  raise exception 'Choose a published Academy school';
 end if;
 if p_course_id is null then
  insert into public.courses(school_id,slug,title,summary,description,min_age,max_age,estimated_hours,learning_objectives,status)
  values(p_school_id,lower(regexp_replace(btrim(p_slug),'[^a-zA-Z0-9-]+','-','g')),left(btrim(p_title),180),p_summary,p_description,p_min_age,p_max_age,p_estimated_hours,coalesce(p_learning_objectives,'{}'),p_status::public.course_status)
  returning id into v_id;
 else
  update public.courses set school_id=p_school_id,
   slug=lower(regexp_replace(btrim(p_slug),'[^a-zA-Z0-9-]+','-','g')),
   title=left(btrim(p_title),180),summary=p_summary,description=p_description,
   min_age=p_min_age,max_age=p_max_age,estimated_hours=p_estimated_hours,
   learning_objectives=coalesce(p_learning_objectives,'{}'),
   status=p_status::public.course_status,updated_at=now()
  where id=p_course_id returning id into v_id;
  if v_id is null then raise exception 'Course not found'; end if;
 end if;
 return v_id;
end;
$function$;

