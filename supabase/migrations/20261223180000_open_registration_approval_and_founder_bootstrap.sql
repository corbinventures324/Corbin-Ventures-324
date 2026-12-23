-- Open account registration while keeping all private access approval-gated.
-- The founding Principal is bootstrapped only after the founder verifies email.

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

create or replace function private.bootstrap_verified_founder()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.email_confirmed_at is null
     and new.email_confirmed_at is not null
     and lower(coalesce(new.email, '')) = 'devaughncorbin@gmail.com' then
    insert into public.family_memberships (
      user_id, category, status, relationship_description,
      verified_by, verified_at, approved_at, joined_at
    )
    values (
      new.id, 'core_corbin'::public.membership_category, 'active'::public.membership_status,
      'Founding Principal account', new.id, now(), now(), now()
    )
    on conflict (user_id) do update
      set category = 'core_corbin'::public.membership_category,
          status = 'active'::public.membership_status,
          verified_by = excluded.verified_by,
          verified_at = excluded.verified_at,
          approved_at = coalesce(public.family_memberships.approved_at, excluded.approved_at),
          joined_at = coalesce(public.family_memberships.joined_at, excluded.joined_at);

    insert into public.role_assignments (user_id, role, granted_by, granted_at)
    values (new.id, 'principal'::public.portal_role, new.id, now())
    on conflict (user_id, role) do nothing;
  end if;

  return new;
end;
$$;

revoke all on function private.bootstrap_verified_founder() from public, anon, authenticated;

drop trigger if exists on_auth_user_confirmed_bootstrap_founder on auth.users;
create trigger on_auth_user_confirmed_bootstrap_founder
  after update of email_confirmed_at on auth.users
  for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function private.bootstrap_verified_founder();
