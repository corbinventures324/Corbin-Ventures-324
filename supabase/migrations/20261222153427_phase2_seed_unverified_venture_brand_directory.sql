-- Recovered verbatim from the Supabase migration ledger.
-- Version: 20261222153427
-- Name: phase2_seed_unverified_venture_brand_directory


insert into public.business_entities(display_name,entity_type,division_key,website_url,business_status,verification_status,public_summary)
select v.display_name,'brand','corbin_ventures',v.website_url,'draft','unverified',v.summary
from (values
 ('HiFi Wireless','https://www.hifiwireless.net','Wireless retail and mobile services brand. Legal entity and ownership records not yet verified in this register.'),
 ('Rich City Hoops','https://richcityhoops.com','Basketball community, league and media platform brand. Legal entity and ownership records not yet verified in this register.'),
 ('Lavender Love',null,'Proposed family enterprise brand. Legal entity and ownership records not yet verified in this register.'),
 ('The Sweet Shop',null,'Proposed family enterprise brand. Legal entity and ownership records not yet verified in this register.')
) as v(display_name,website_url,summary)
where not exists(select 1 from public.business_entities b where lower(b.display_name)=lower(v.display_name));

