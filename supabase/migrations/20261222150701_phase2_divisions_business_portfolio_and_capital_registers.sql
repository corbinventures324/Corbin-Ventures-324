-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222150701
-- Name: phase2_divisions_business_portfolio_and_capital_registers


create table public.family_divisions (
  division_key text primary key,
  name text not null,
  summary text not null,
  focus_areas text[] not null default '{}',
  display_order integer not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint family_divisions_key_format check (division_key ~ '^[a-z_]+$')
);
insert into public.family_divisions (division_key,name,summary,focus_areas,display_order) values
('corbin_ventures','Corbin Ventures','Business ownership, companies, acquisitions, entrepreneurship and operating performance.',array['Business portfolio','Entrepreneurship','Operating performance','Acquisitions'],1),
('corbin_capital','Corbin Capital','Investment oversight, real estate, land, tangible assets and capital allocation.',array['Investments','Real estate and land','Asset register','Capital planning'],2),
('corbin_nextgen','Corbin NextGen','Education, financial literacy, college planning, scholarships, mentorship and entrepreneurship.',array['Learning pathways','Financial literacy','Scholarships','Mentorship'],3),
('corbin_foundation','Corbin Foundation','Philanthropy, charitable initiatives, community investment and measurable impact.',array['Giving programs','Community impact','Scholarships','Service'],4),
('family_office','Corbin Family Office','Coordinated financial administration, reporting, insurance, estate coordination, risk and succession.',array['Administration','Consolidated reporting','Risk coordination','Succession planning'],5),
('family_council','Corbin Family Council','Family governance, constitution, policies, meetings, strategy and approved decision processes.',array['Governance','Family constitution','Meetings','Strategic planning'],6)
on conflict (division_key) do nothing;

create table public.business_entities (
  id uuid primary key default gen_random_uuid(),
  display_name text not null,
  legal_name text,
  entity_type text not null default 'other',
  division_key text not null default 'corbin_ventures' references public.family_divisions(division_key),
  website_url text,
  jurisdiction text,
  business_status text not null default 'draft',
  verification_status text not null default 'unverified',
  public_summary text,
  private_notes text,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  updated_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_entities_display_name_nonempty check (length(trim(display_name)) between 2 and 160),
  constraint business_entities_entity_type check (entity_type in ('llc','corporation','partnership','sole_proprietorship','nonprofit','trust','holding_company','brand','other')),
  constraint business_entities_business_status check (business_status in ('draft','active','inactive','archived')),
  constraint business_entities_verification_status check (verification_status in ('unverified','pending_review','verified','rejected')),
  constraint business_entities_website_https check (website_url is null or website_url ~ '^https?://')
);

create index business_entities_division_idx on public.business_entities(division_key,business_status);
create index business_entities_verification_idx on public.business_entities(verification_status);

create table public.ownership_interests (
  id uuid primary key default gen_random_uuid(),
  business_entity_id uuid not null references public.business_entities(id) on delete cascade,
  holder_kind text not null,
  holder_user_id uuid references auth.users(id) on delete restrict,
  holder_entity_id uuid references public.business_entities(id) on delete restrict,
  holder_label text,
  ownership_percentage numeric(7,4),
  interest_type text not null default 'equity',
  effective_from date,
  effective_through date,
  verification_status text not null default 'unverified',
  evidence_note text,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ownership_interests_holder_kind check (holder_kind in ('individual','entity','other')),
  constraint ownership_interests_holder_shape check (
    (holder_kind='individual' and holder_user_id is not null and holder_entity_id is null and holder_label is null) or
    (holder_kind='entity' and holder_entity_id is not null and holder_user_id is null and holder_label is null) or
    (holder_kind='other' and holder_user_id is null and holder_entity_id is null and length(trim(coalesce(holder_label,''))) > 0)
  ),
  constraint ownership_interests_percentage check (ownership_percentage is null or ownership_percentage between 0 and 100),
  constraint ownership_interests_type check (interest_type in ('equity','voting','economic','profit_share','units','shares','other')),
  constraint ownership_interests_verification check (verification_status in ('unverified','pending_review','verified','rejected')),
  constraint ownership_interests_review_pair check ((reviewed_by is null and reviewed_at is null) or (reviewed_by is not null and reviewed_at is not null)),
  constraint ownership_interests_not_self check (holder_entity_id is null or holder_entity_id <> business_entity_id),
  constraint ownership_interests_date_order check (effective_through is null or effective_from is null or effective_through >= effective_from)
);
create index ownership_interests_business_idx on public.ownership_interests(business_entity_id,verification_status);
create index ownership_interests_person_idx on public.ownership_interests(holder_user_id) where holder_user_id is not null;

create table public.capital_assets (
  id uuid primary key default gen_random_uuid(),
  asset_name text not null,
  asset_type text not null,
  division_key text not null default 'corbin_capital' references public.family_divisions(division_key),
  related_business_entity_id uuid references public.business_entities(id) on delete set null,
  legal_owner_label text,
  location_label text,
  description text,
  valuation_amount numeric(18,2),
  currency_code char(3) not null default 'USD',
  valuation_status text not null default 'unknown',
  valuation_date date,
  valuation_basis text,
  evidence_note text,
  asset_status text not null default 'unverified',
  acquired_on date,
  disposed_on date,
  created_by uuid references auth.users(id) on delete set null default auth.uid(),
  updated_by uuid references auth.users(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint capital_assets_name_nonempty check (length(trim(asset_name)) between 2 and 180),
  constraint capital_assets_type check (asset_type in ('real_estate','land','business_interest','securities','cash_equivalent','intellectual_property','equipment','vehicle','other')),
  constraint capital_assets_value_nonnegative check (valuation_amount is null or valuation_amount >= 0),
  constraint capital_assets_valuation_status check (valuation_status in ('unknown','proposed','estimated','verified')),
  constraint capital_assets_status check (asset_status in ('unverified','active','restricted','disposed','archived')),
  constraint capital_assets_currency check (currency_code ~ '^[A-Z]{3}$'),
  constraint capital_assets_date_order check (disposed_on is null or acquired_on is null or disposed_on >= acquired_on)
);
create index capital_assets_division_idx on public.capital_assets(division_key,asset_status);
create index capital_assets_business_idx on public.capital_assets(related_business_entity_id);

alter table public.family_divisions enable row level security;
alter table public.business_entities enable row level security;
alter table public.ownership_interests enable row level security;
alter table public.capital_assets enable row level security;

grant select on public.family_divisions to authenticated;
grant select, insert, update on public.business_entities to authenticated;
grant select, insert, update on public.ownership_interests to authenticated;
grant select, insert, update on public.capital_assets to authenticated;

create policy family_divisions_active_member_read on public.family_divisions
for select to authenticated using (
  is_active and exists (
    select 1 from public.family_memberships fm
    where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status
  )
);
create policy family_divisions_admin_manage on public.family_divisions
for all to authenticated
using (current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status))
with check (current_user_has_any_role(array['principal','family_administrator','governance_administrator']::public.portal_role[])
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status));

create policy business_entities_authorized_read on public.business_entities
for select to authenticated using (
  current_user_has_any_role(array['principal','executive_leadership','family_administrator','finance_administrator','business_manager']::public.portal_role[])
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy business_entities_authorized_insert on public.business_entities
for insert to authenticated with check (
  current_user_has_any_role(array['principal','executive_leadership','family_administrator','business_manager']::public.portal_role[])
  and (created_by is null or created_by=(select auth.uid()))
  and verification_status in ('unverified','pending_review')
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy business_entities_authorized_update on public.business_entities
for update to authenticated using (
  current_user_has_any_role(array['principal','executive_leadership','family_administrator','business_manager']::public.portal_role[])
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
  current_user_has_any_role(array['principal','executive_leadership','family_administrator','business_manager']::public.portal_role[])
  and verification_status in ('unverified','pending_review','verified','rejected')
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

create policy ownership_interests_authorized_read on public.ownership_interests
for select to authenticated using (
  current_user_has_any_role(array['principal','executive_leadership','family_administrator','finance_administrator','governance_administrator']::public.portal_role[])
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy ownership_interests_authorized_insert on public.ownership_interests
for insert to authenticated with check (
  current_user_has_any_role(array['principal','executive_leadership','family_administrator','finance_administrator']::public.portal_role[])
  and (created_by is null or created_by=(select auth.uid()))
  and verification_status in ('unverified','pending_review')
  and reviewed_by is null and reviewed_at is null
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy ownership_interests_authorized_update on public.ownership_interests
for update to authenticated using (
  current_user_has_any_role(array['principal','executive_leadership','family_administrator','finance_administrator']::public.portal_role[])
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
  current_user_has_any_role(array['principal','executive_leadership','family_administrator','finance_administrator']::public.portal_role[])
  and (verification_status <> 'verified' or current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[]))
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

create policy capital_assets_authorized_read on public.capital_assets
for select to authenticated using (
  current_user_has_any_role(array['principal','executive_leadership','finance_administrator','family_administrator']::public.portal_role[])
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy capital_assets_authorized_insert on public.capital_assets
for insert to authenticated with check (
  current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[])
  and (created_by is null or created_by=(select auth.uid()))
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);
create policy capital_assets_authorized_update on public.capital_assets
for update to authenticated using (
  current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[])
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
) with check (
  current_user_has_any_role(array['principal','finance_administrator']::public.portal_role[])
  and exists (select 1 from public.family_memberships fm where fm.user_id=(select auth.uid()) and fm.status='active'::public.membership_status)
);

comment on table public.business_entities is 'Entity directory only; an entry does not establish family ownership, control, valuation, revenue, or legal status.';
comment on table public.ownership_interests is 'Explicit ownership-interest register. Only evidence-reviewed records should be marked verified; membership and kinship do not imply ownership.';
comment on table public.capital_assets is 'Capital asset inventory. Values must be evidence-based and explicitly labeled unknown, proposed, estimated, or verified.';

