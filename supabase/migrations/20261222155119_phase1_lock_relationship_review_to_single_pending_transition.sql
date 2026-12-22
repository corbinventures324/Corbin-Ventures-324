-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222155119
-- Name: phase1_lock_relationship_review_to_single_pending_transition


drop policy if exists family_relationships_review_admin on public.family_relationships;
create policy family_relationships_review_admin on public.family_relationships
for update to authenticated
using (
 status='pending'
 and current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
)
with check (
 status in ('confirmed','declined')
 and reviewed_by=(select auth.uid())
 and reviewed_at is not null
 and current_user_has_any_role(array['principal','executive_leadership','family_administrator','governance_administrator']::public.portal_role[])
);

