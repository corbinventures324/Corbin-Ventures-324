-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222155849
-- Name: phase3_align_admin_rpc_optional_fields_with_generated_types


drop function if exists public.admin_save_event(text,text,text,timestamptz,timestamptz,text,boolean,text,text,uuid);
create function public.admin_save_event(
 p_title text,
 p_description text,
 p_category text,
 p_starts_at timestamptz,
 p_is_virtual boolean,
 p_visibility text,
 p_ends_at timestamptz default null,
 p_location text default null,
 p_registration_url text default null,
 p_event_id uuid default null
)
returns uuid
language plpgsql
set search_path=public,auth
as $function$
declare v_id uuid;
begin
 if not public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]) then
  raise exception 'Not authorized';
 end if;
 if p_visibility not in ('family','public') then raise exception 'Invalid event visibility'; end if;
 if length(btrim(coalesce(p_title,'')))=0 or length(btrim(coalesce(p_description,'')))=0 or length(btrim(coalesce(p_category,'')))=0 then
  raise exception 'Title, description and category are required';
 end if;
 if p_ends_at is not null and p_ends_at<p_starts_at then raise exception 'End time must follow start time'; end if;
 if p_registration_url is not null and btrim(p_registration_url)<>'' and p_registration_url !~* '^https?://' then
  raise exception 'Registration link must use http or https';
 end if;
 if p_event_id is null then
  insert into public.events(title,description,category,starts_at,ends_at,location,is_virtual,registration_url,visibility,status,submitted_by)
  values(left(btrim(p_title),180),p_description,left(btrim(p_category),80),p_starts_at,p_ends_at,nullif(btrim(coalesce(p_location,'')),''),coalesce(p_is_virtual,false),nullif(btrim(coalesce(p_registration_url,'')),''),p_visibility,'draft',auth.uid())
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
$function$;
grant execute on function public.admin_save_event(text,text,text,timestamptz,boolean,text,timestamptz,text,text,uuid) to authenticated;

create or replace function public.admin_save_course(
 p_school_id uuid,p_slug text,p_title text,p_summary text,p_description text,
 p_min_age smallint,p_max_age smallint,p_estimated_hours numeric,
 p_learning_objectives text[],p_status text,p_course_id uuid default null
)
returns uuid language plpgsql set search_path=public,auth as $function$
declare v_id uuid; v_description text; v_hours numeric;
begin
 if not public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]) then raise exception 'Not authorized'; end if;
 if p_min_age<5 or p_max_age>120 or p_max_age<p_min_age then raise exception 'Age range must be within 5–120'; end if;
 if p_status not in ('draft','published','archived') then raise exception 'Invalid course status'; end if;
 if length(btrim(coalesce(p_title,'')))=0 or length(btrim(coalesce(p_slug,'')))=0 or length(btrim(coalesce(p_summary,'')))=0 then raise exception 'Course slug, title and summary are required'; end if;
 if not exists(select 1 from public.academy_schools where id=p_school_id and is_published=true) then raise exception 'Choose a published Academy school'; end if;
 v_description:=nullif(btrim(coalesce(p_description,'')),'');
 v_hours:=nullif(p_estimated_hours,0);
 if p_course_id is null then
  insert into public.courses(school_id,slug,title,summary,description,min_age,max_age,estimated_hours,learning_objectives,status)
  values(p_school_id,lower(regexp_replace(btrim(p_slug),'[^a-zA-Z0-9-]+','-','g')),left(btrim(p_title),180),p_summary,v_description,p_min_age,p_max_age,v_hours,coalesce(p_learning_objectives,'{}'),p_status::public.course_status)
  returning id into v_id;
 else
  update public.courses set school_id=p_school_id,slug=lower(regexp_replace(btrim(p_slug),'[^a-zA-Z0-9-]+','-','g')),title=left(btrim(p_title),180),summary=p_summary,description=v_description,min_age=p_min_age,max_age=p_max_age,estimated_hours=v_hours,learning_objectives=coalesce(p_learning_objectives,'{}'),status=p_status::public.course_status,updated_at=now()
  where id=p_course_id returning id into v_id;
  if v_id is null then raise exception 'Course not found'; end if;
 end if;
 return v_id;
end;
$function$;

create or replace function public.admin_save_module(
 p_course_id uuid,p_title text,p_summary text,p_sort_order integer,p_module_id uuid default null
)
returns uuid language plpgsql set search_path=public,auth as $function$
declare v_id uuid; v_summary text;
begin
 if not public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]) then raise exception 'Not authorized'; end if;
 if length(btrim(coalesce(p_title,'')))=0 then raise exception 'Module title is required'; end if;
 v_summary:=nullif(btrim(coalesce(p_summary,'')),'');
 if p_module_id is null then
  insert into public.course_modules(course_id,title,summary,sort_order) values(p_course_id,left(btrim(p_title),180),v_summary,greatest(coalesce(p_sort_order,0),0)) returning id into v_id;
 else
  update public.course_modules set course_id=p_course_id,title=left(btrim(p_title),180),summary=v_summary,sort_order=greatest(coalesce(p_sort_order,0),0) where id=p_module_id returning id into v_id;
  if v_id is null then raise exception 'Module not found'; end if;
 end if;
 return v_id;
end;
$function$;

create or replace function public.admin_save_lesson(
 p_module_id uuid,p_title text,p_content_markdown text,p_activity_markdown text,p_duration_minutes integer,p_sort_order integer,p_lesson_id uuid default null
)
returns uuid language plpgsql set search_path=public,auth as $function$
declare v_id uuid; v_activity text;
begin
 if not public.current_user_has_any_role(array['principal','executive_leadership','nextgen_coordinator']::public.portal_role[]) then raise exception 'Not authorized'; end if;
 if length(btrim(coalesce(p_title,'')))=0 then raise exception 'Lesson title is required'; end if;
 v_activity:=nullif(btrim(coalesce(p_activity_markdown,'')),'');
 if p_lesson_id is null then
  insert into public.lessons(module_id,title,content_markdown,activity_markdown,duration_minutes,sort_order)
  values(p_module_id,left(btrim(p_title),180),coalesce(p_content_markdown,''),v_activity,nullif(p_duration_minutes,0),greatest(coalesce(p_sort_order,0),0)) returning id into v_id;
 else
  update public.lessons set module_id=p_module_id,title=left(btrim(p_title),180),content_markdown=coalesce(p_content_markdown,''),activity_markdown=v_activity,duration_minutes=nullif(p_duration_minutes,0),sort_order=greatest(coalesce(p_sort_order,0),0) where id=p_lesson_id returning id into v_id;
  if v_id is null then raise exception 'Lesson not found'; end if;
 end if;
 return v_id;
end;
$function$;

create or replace function public.admin_save_opportunity(
 p_title text,p_summary text,p_description text,p_category text,p_status text,p_opportunity_id uuid default null
)
returns uuid language plpgsql set search_path=public,auth as $function$
declare v_id uuid; v_description text;
begin
 if not public.current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[]) then raise exception 'Not authorized'; end if;
 if p_status not in ('draft','published','archived') then raise exception 'Invalid status'; end if;
 if length(btrim(coalesce(p_title,'')))=0 or length(btrim(coalesce(p_summary,'')))=0 or length(btrim(coalesce(p_category,'')))=0 then raise exception 'Title, summary and category are required'; end if;
 v_description:=nullif(btrim(coalesce(p_description,'')),'');
 if p_opportunity_id is null then
  insert into public.opportunities(title,summary,description,category,status,created_by) values(left(btrim(p_title),180),p_summary,v_description,left(btrim(p_category),80),p_status,auth.uid()) returning id into v_id;
 else
  update public.opportunities set title=left(btrim(p_title),180),summary=p_summary,description=v_description,category=left(btrim(p_category),80),status=p_status,updated_at=now() where id=p_opportunity_id returning id into v_id;
  if v_id is null then raise exception 'Opportunity not found'; end if;
 end if;
 return v_id;
end;
$function$;

