alter table public.opportunities
  add column if not exists employer text,
  add column if not exists location_type text not null default 'local',
  add column if not exists city text,
  add column if not exists region text,
  add column if not exists country text not null default 'United States',
  add column if not exists min_age smallint,
  add column if not exists max_age smallint,
  add column if not exists pay_min numeric(10,2),
  add column if not exists pay_max numeric(10,2),
  add column if not exists pay_period text,
  add column if not exists employment_type text,
  add column if not exists schedule text,
  add column if not exists experience_level text,
  add column if not exists school_friendly boolean not null default false,
  add column if not exists application_url text,
  add column if not exists source_url text,
  add column if not exists source_name text,
  add column if not exists listing_kind text not null default 'job',
  add column if not exists last_verified_at timestamptz,
  add column if not exists expires_at timestamptz,
  add column if not exists featured boolean not null default false;

do $$ begin
  alter table public.opportunities add constraint opportunities_location_type_check check (location_type in ('local','remote','hybrid')) not valid;
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.opportunities add constraint opportunities_listing_kind_check check (listing_kind in ('job','internship','apprenticeship','program')) not valid;
exception when duplicate_object then null; end $$;

drop policy if exists opportunities_read_scoped on public.opportunities;
drop policy if exists opportunities_public_read_published on public.opportunities;
drop policy if exists opportunities_admin_read_all on public.opportunities;
create policy opportunities_public_read_published on public.opportunities for select to anon, authenticated
  using (status='published' and (expires_at is null or expires_at > now()));
create policy opportunities_admin_read_all on public.opportunities for select to authenticated
  using (current_user_has_any_role(array['principal'::portal_role,'executive_leadership'::portal_role,'family_administrator'::portal_role]));
grant select on public.opportunities to anon, authenticated;
