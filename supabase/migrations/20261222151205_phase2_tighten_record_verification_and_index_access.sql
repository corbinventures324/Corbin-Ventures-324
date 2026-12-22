-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222151205
-- Name: phase2_tighten_record_verification_and_index_access


drop policy if exists family_divisions_admin_manage on public.family_divisions;

alter table public.business_entities
  add column verified_by uuid references auth.users(id) on delete set null,
  add column verified_at timestamptz,
  add constraint business_entities_verified_pair check (
    (verification_status='verified' and verified_by is not null and verified_at is not null)
    or (verification_status<>'verified' and verified_by is null and verified_at is null)
  );

alter table public.capital_assets
  add column valuation_verified_by uuid references auth.users(id) on delete set null,
  add column valuation_verified_at timestamptz,
  add constraint capital_assets_verified_pair check (
    (valuation_status='verified' and valuation_verified_by is not null and valuation_verified_at is not null and length(trim(coalesce(evidence_note,'')))>0)
    or (valuation_status<>'verified' and valuation_verified_by is null and valuation_verified_at is null)
  );

drop policy if exists business_entities_authorized_update on public.business_entities;
create policy business_entities_authorized_update on public.business_entities
for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','business_manager']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','business_manager']::public.portal_role[])
 and (
   (verification_status<>'verified' and verified_by is null and verified_at is null)
   or (
     verification_status='verified'
     and verified_by=(select auth.uid())
     and verified_at is not null
     and current_user_has_any_role(array['principal','executive_leadership','family_administrator']::public.portal_role[])
   )
 )
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists ownership_interests_authorized_update on public.ownership_interests;
create policy ownership_interests_authorized_update on public.ownership_interests
for update to authenticated using (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','finance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','executive_leadership','family_administrator','finance_administrator']::public.portal_role[])
 and (
   verification_status<>'verified'
   or (reviewed_by=(select auth.uid()) and reviewed_at is not null and current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
 )
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists capital_assets_authorized_insert on public.capital_assets;
create policy capital_assets_authorized_insert on public.capital_assets
for insert to authenticated with check (
 current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[])
 and (created_by is null or created_by=(select auth.uid()))
 and valuation_status in ('unknown','proposed','estimated')
 and valuation_verified_by is null and valuation_verified_at is null
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

drop policy if exists capital_assets_authorized_update on public.capital_assets;
create policy capital_assets_authorized_update on public.capital_assets
for update to authenticated using (
 current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[])
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
 current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[])
 and (
  (valuation_status<>'verified' and valuation_verified_by is null and valuation_verified_at is null)
  or (valuation_status='verified' and valuation_verified_by=(select auth.uid()) and valuation_verified_at is not null and length(trim(coalesce(evidence_note,'')))>0)
 )
 and exists(select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

create index if not exists business_entities_created_by_idx on public.business_entities(created_by);
create index if not exists business_entities_updated_by_idx on public.business_entities(updated_by);
create index if not exists capital_assets_created_by_idx on public.capital_assets(created_by);
create index if not exists capital_assets_updated_by_idx on public.capital_assets(updated_by);
create index if not exists capital_assets_valuation_verified_by_idx on public.capital_assets(valuation_verified_by);
create index if not exists foundation_programs_created_by_idx on public.foundation_programs(created_by);
create index if not exists foundation_programs_updated_by_idx on public.foundation_programs(updated_by);
create index if not exists ownership_interests_created_by_idx on public.ownership_interests(created_by);
create index if not exists ownership_interests_holder_entity_idx on public.ownership_interests(holder_entity_id) where holder_entity_id is not null;
create index if not exists ownership_interests_reviewed_by_idx on public.ownership_interests(reviewed_by) where reviewed_by is not null;
create index if not exists family_milestones_created_by_idx on public.family_milestones(created_by);
create index if not exists family_relationships_created_by_idx on public.family_relationships(created_by);
create index if not exists family_relationships_reviewed_by_idx on public.family_relationships(reviewed_by) where reviewed_by is not null;

