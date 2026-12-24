
-- Add a curated financial promotion subtype to the public opportunities directory.
-- The existing public policy still exposes only published, unexpired listings;
-- the existing insert/update policies remain limited to authorized family admins.

alter table public.opportunities
  drop constraint if exists opportunities_listing_kind_check;

alter table public.opportunities
  add constraint opportunities_listing_kind_check
  check (listing_kind in (
    'job','internship','apprenticeship','program',
    'hbcu_event','hbcu_opportunity','college_course','trade_training',
    'business_program','lifelong_learning','youth_program','financial_promotion'
  )) not valid;

alter table public.opportunities
  validate constraint opportunities_listing_kind_check;

with promotions(
  title, summary, description, category, employer, city, region,
  application_url, source_url, source_name, featured, expires_at,
  cost_note, credential, modality, eligibility
) as (
  values
  (
    'Bank of America — Up to $1,000 New Checking Offer',
    'Offer-specific enrollment is required. Open an eligible new personal checking account by January 31, 2027 and receive a bonus based on qualifying direct deposits within 90 days.',
    'Official offer terms list $100 for $2,000–$4,999 in qualifying direct deposits, $300 for $5,000–$9,999, $500 for $10,000–$14,999, and $1,000 for $15,000 or more. Qualifying direct deposits must post within 90 days of account opening. The offer is limited to individuals who received the offer through Bank of America/Merrill communications or the offer webpage and who have not owned or co-owned a Bank of America personal checking account in the prior 12 months. The eligible accounts listed include Advantage SafeBalance, Advantage Plus and Advantage Relationship. Review the full official terms before applying.',
    'Consumer checking promotion',
    'Bank of America',
    null,
    'Eligible U.S. markets',
    'https://resources.bankofamerica.com/private/render-resource/0fd78a653e6640f99b0487a80e76088e',
    'https://resources.bankofamerica.com/private/render-resource/0fd78a653e6640f99b0487a80e76088e',
    'Bank of America',
    true,
    '2027-01-31 23:59:59-05'::timestamptz,
    'Opening deposits vary by account: the official terms list $25 for Advantage SafeBalance and $100 for Advantage Plus and Advantage Relationship. Monthly fees and other account terms may apply. Bonuses may be taxable and may be reported on IRS Form 1099.',
    'New consumer checking account',
    'Direct deposit offer',
    'Offer enrollment required; new eligible personal checking customers only. Existing or recently closed account holders may be excluded. Review the full offer terms and confirm the offer is available to you.'
  ),
  (
    'MidFirst Bank — $350 Houston-Area Checking Offer',
    'A Houston-area consumer checking promotion for eligible new customers. Open by December 31, 2026 and receive at least $1,000 in qualifying direct deposits within 90 days.',
    'MidFirst Bank lists a $350 promotional credit for new consumer checking customers in Arizona, the Tulsa, Oklahoma area and the Houston, Texas area. Qualifying deposits must be electronic deposits of the account owner’s paycheck, pension or government benefits. Transfers between consumer accounts, Zelle, PayPal, Venmo and small-dollar verification transactions do not qualify. The account must remain open and in good standing. Accounts closed within 90 days may forfeit the promotional credit. The bank states the credit is treated as interest and reported on Form 1099-INT.',
    'Consumer checking promotion',
    'MidFirst Bank',
    'Houston',
    'Texas',
    'https://www.midfirst.com/getContentAsset/3b071b95-da5a-4965-8ad0-74a85f825d14/e40d38ea-c2b0-4401-8ee6-14e2652bb813/AZ-MM-Disclosure.pdf?language=en#page=26',
    'https://www.midfirst.com/getContentAsset/3b071b95-da5a-4965-8ad0-74a85f825d14/e40d38ea-c2b0-4401-8ee6-14e2652bb813/AZ-MM-Disclosure.pdf?language=en#page=26',
    'MidFirst Bank',
    true,
    '2026-12-31 23:59:59-05'::timestamptz,
    'Online account opening requires a $100 opening deposit. Account fees and balance requirements vary by product; check the fee schedule. Promotion is limited to one per household.',
    'New consumer checking account',
    'Qualifying direct-deposit offer',
    'Available only in Arizona, Tulsa, Oklahoma area and Houston, Texas area. New consumer checking customers age 17 or older who meet the terms; account approval required.'
  ),
  (
    'U.S. Bank — $400 or $1,200 Business Checking Bonus',
    'A business-account promotion using code Q4DIG26. Open by January 13, 2027; qualifying deposits, maintained balances and six transactions are required.',
    'U.S. Bank lists a $400 Business Essentials bonus with $5,000 in new money, or a $1,200 Platinum Business Checking bonus with $25,000 in new money. The required deposit must be made within 30 days of opening and the same balance maintained through day 60. Six qualifying transactions must post within 60 days. The official terms define which deposits, card purchases, ACH, wires, checks and bill-pay transactions count and exclude certain transfers. Use code Q4DIG26 and review the account pricing before opening.',
    'Business checking promotion',
    'U.S. Bank',
    null,
    'Eligible U.S. Bank markets',
    'https://www.usbank.com/business-banking/banking-products/business-bank-accounts/business-checking-account.html',
    'https://www.usbank.com/splash/business-checking/business-checking-promo-card.html',
    'U.S. Bank',
    true,
    '2027-01-13 23:59:59-05'::timestamptz,
    'A $25 minimum opening deposit is stated. Bonus eligibility depends on maintaining $5,000 or $25,000 in new funds, completing qualifying transactions and meeting account terms. One bonus per business; monthly account fees and other conditions may apply.',
    'Business Essentials or Platinum Business Checking',
    'New-money deposit and qualifying-transaction offer',
    'Eligible new business checking customers in U.S. Bank markets. Promo code Q4DIG26 required. Confirm that the business entity and account meet all current official requirements.'
  ),
  (
    'Truist — Up to $800 Small Business Checking Promotion',
    'Eligible new Truist Simple Business Checking or Dynamic Business Checking accounts may qualify for $400 or $800 through March 24, 2027.',
    'The official Truist offer describes two balance tiers. To earn $400, deposit at least $2,500 within 30 days and maintain a $2,500 current balance from day 30 through day 90. To earn $800, deposit at least $10,000 within 30 days and maintain a $10,000 current balance from day 30 through day 90. Opening dates, account types and detailed eligibility are controlled by the official promotion terms.',
    'Business checking promotion',
    'Truist',
    null,
    'Truist-served markets',
    'https://www.truist.com/small-business',
    'https://www.truist.com/small-business',
    'Truist',
    true,
    '2027-03-24 23:59:59-04'::timestamptz,
    'The qualifying balance must remain in the account for the stated period. Consider account pricing, fees, minimums and how tying up business cash affects operating liquidity.',
    'Simple Business Checking or Dynamic Business Checking',
    'New-money balance offer',
    'New eligible small-business checking customers opening within the promotion window. Geographic, entity and account eligibility restrictions apply.'
  ),
  (
    'PNC — $400 or $1,000 Business Checking Offer',
    'PNC lists a $400 offer for qualifying Business Checking accounts or a $1,000 offer for certain Treasury Enterprise or Analysis Business Checking accounts through December 31, 2026.',
    'The official PNC offer describes a $400 tier for a new Business Checking or Business Checking Plus account. The qualifying account must maintain an average ledger balance of at least $2,000 and complete at least 10 total qualifying transactions during each of the first three statement cycles. A separate $1,000 tier is listed for a new Treasury Enterprise Plan or Analysis Business Checking account with a $30,000 minimum average ledger balance for each of the first three statement cycles. Check the full account and promotional terms.',
    'Business checking promotion',
    'PNC Bank',
    null,
    'PNC-served markets',
    'https://www.pnc.com/en/small-business/banking/business-checking-overview/business-checking-offer.html',
    'https://www.pnc.com/en/small-business/banking/business-checking-overview/business-checking-offer.html',
    'PNC Bank',
    false,
    '2026-12-31 23:59:59-05'::timestamptz,
    'The $400 tier requires at least a $2,000 average ledger balance and 10 qualifying transactions per statement cycle for three cycles. The $1,000 tier requires a $30,000 average ledger balance for three cycles. Monthly fees and account conditions may apply.',
    'Eligible PNC business checking account',
    'Average-ledger-balance and transaction offer',
    'New eligible PNC business checking customers in markets where PNC offers the referenced accounts. Offer subject to account and promotional terms.'
  ),
  (
    'E*TRADE from Morgan Stanley — Brokerage Funding Credit',
    'New eligible brokerage clients can receive a tiered cash credit with promo code OFFER26. Open by February 28, 2027 and fund with at least $1,000 in new funds or securities within 60 days.',
    'E*TRADE’s official brokerage promotion provides cash credits based on the amount of new funds or securities transferred from external accounts within 60 calendar days after opening. The page lists different credit tiers by funding amount. The offer is for a new eligible self-directed brokerage account, is limited by the program’s one-account and new-client rules, and is not a bank deposit bonus. Review investment, custody, sweep, trading, transfer and account fee disclosures as well as the complete promotional terms.',
    'Brokerage account promotion',
    'E*TRADE from Morgan Stanley',
    null,
    'U.S. eligible applicants',
    'https://us.etrade.com/promo/brokerage',
    'https://us.etrade.com/promo/brokerage',
    'E*TRADE from Morgan Stanley',
    true,
    '2027-02-28 23:59:59-05'::timestamptz,
    'Promo code OFFER26. Minimum $1,000 in new funds or securities must be received within 60 days. Cash-credit amounts depend on the funded tier. Market risk applies to securities; a promotional credit does not reduce the risk of loss.',
    'New eligible self-directed brokerage account (non-retirement)',
    'External account transfer or deposit',
    'New E*TRADE clients only under the published account-count and timing rules. Confirm eligibility, offer code and all tier requirements in the current terms.'
  )
)
insert into public.opportunities (
  title, summary, description, category, status, employer, location_type, city, region, country,
  application_url, source_url, source_name, listing_kind, last_verified_at, expires_at,
  featured, cost_note, credential, modality, eligibility
)
select
  p.title, p.summary, p.description, p.category, 'published', p.employer, 'local', p.city, p.region, 'United States',
  p.application_url, p.source_url, p.source_name, 'financial_promotion', now(), p.expires_at,
  p.featured, p.cost_note, p.credential, p.modality, p.eligibility
from promotions p
where not exists (
  select 1 from public.opportunities existing
  where existing.title = p.title
    and existing.employer = p.employer
    and existing.listing_kind = 'financial_promotion'
);
