-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222144905
-- Name: phase4_index_executive_finance_foreign_keys


create index if not exists enterprise_initiatives_created_by_idx on public.enterprise_initiatives(created_by);
create index if not exists enterprise_initiatives_owner_user_id_idx on public.enterprise_initiatives(owner_user_id);
create index if not exists financial_accounts_created_by_idx on public.financial_accounts(created_by);
create index if not exists financial_accounts_owner_user_id_idx on public.financial_accounts(owner_user_id);
create index if not exists financial_entries_created_by_idx on public.financial_entries(created_by);
create index if not exists governance_decisions_created_by_idx on public.governance_decisions(created_by);
create index if not exists governance_decisions_decided_by_idx on public.governance_decisions(decided_by);
create index if not exists governance_decisions_decision_owner_idx on public.governance_decisions(decision_owner);
create index if not exists risk_register_created_by_idx on public.risk_register(created_by);
create index if not exists risk_register_owner_user_id_idx on public.risk_register(owner_user_id);

