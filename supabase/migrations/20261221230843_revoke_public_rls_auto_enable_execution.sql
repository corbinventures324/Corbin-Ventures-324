-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261221230843
-- Name: revoke_public_rls_auto_enable_execution

REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.rls_auto_enable() TO postgres;

