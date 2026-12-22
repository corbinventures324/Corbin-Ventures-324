-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222153113
-- Name: phase5_consolidate_council_on_existing_governance_schema


do $$
begin
 if (select count(*) from public.family_governance_documents)>0
   or (select count(*) from public.family_council_meetings)>0
   or (select count(*) from public.family_council_consultations)>0
   or (select count(*) from public.family_council_responses)>0 then
   raise exception 'Refusing to remove non-empty family Council tables.';
 end if;
end $$;

drop table public.family_council_responses;
drop table public.family_council_consultations;
drop table public.family_council_meetings;
drop table public.family_governance_documents;

comment on table public.council_documents is 'Family Council governing document register. Approval metadata is tracked separately from legal validity; full adoption process must follow the approved family governance framework.';
comment on table public.council_consultations is 'Family Council consultations are informational family feedback, not binding votes or resolutions.';
comment on table public.council_consultation_responses is 'Individual responses to family consultations; response counts do not establish quorum or binding voting authority.';

