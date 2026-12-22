-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222151957
-- Name: phase2_require_full_valuation_evidence_for_verification


alter table public.capital_assets drop constraint if exists capital_assets_verified_pair;
alter table public.capital_assets add constraint capital_assets_verified_pair check (
 (valuation_status='verified'
   and valuation_verified_by is not null
   and valuation_verified_at is not null
   and valuation_amount is not null
   and valuation_date is not null
   and length(trim(coalesce(valuation_basis,'')))>0
   and length(trim(coalesce(evidence_note,'')))>0)
 or
 (valuation_status<>'verified' and valuation_verified_by is null and valuation_verified_at is null)
);

