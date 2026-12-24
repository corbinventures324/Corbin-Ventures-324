import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import "./wealth-hub.css";

type FinancialPromotion = {
  id: string;
  title: string;
  summary: string;
  description: string | null;
  category: string;
  employer: string | null;
  city: string | null;
  region: string | null;
  application_url: string | null;
  source_url: string | null;
  source_name: string | null;
  last_verified_at: string | null;
  expires_at: string | null;
  featured: boolean;
  cost_note: string | null;
  eligibility: string | null;
  credential: string | null;
  modality: string | null;
};

const institutions = [
  {
    title: "Commercial banks",
    label: "Everyday banking and credit",
    purpose: "Hold deposits, move money, process payroll, provide checking and savings accounts, issue cards, make mortgages and extend business credit.",
    benefits: "Broad product range, payment rails, branches and ATMs, treasury services, merchant services and established lending relationships.",
    tradeoff: "Account fees, minimum balances, overdraft policies, loan pricing and service quality vary widely. A large name does not automatically mean the best fit.",
    question: "What will this account cost in an ordinary month, and what changes if the balance falls?"
  },
  {
    title: "Credit unions",
    label: "Member-owned financial cooperatives",
    purpose: "Provide deposit accounts, cards, auto loans, mortgages and other financial services to members who meet the credit union's membership rules.",
    benefits: "Member ownership, community focus and sometimes competitive deposit rates or loan terms.",
    tradeoff: "Membership eligibility, branch reach, technology and product range vary. Confirm that the credit union is federally insured or understand its state insurance arrangement.",
    question: "Who can join, what is the full fee schedule, and is the institution federally insured by NCUA?"
  },
  {
    title: "Online banks",
    label: "Digital-first deposits",
    purpose: "Offer checking, savings, certificates of deposit and payment services primarily through an app or website.",
    benefits: "Convenient account access and, in some cases, competitive savings yields or low account fees.",
    tradeoff: "Cash deposits, in-person support, ATM access and dispute resolution may be less convenient. Verify which legal bank holds the deposit.",
    question: "Which FDIC-insured bank actually holds the deposit, and how are pass-through deposits titled and recorded?"
  },
  {
    title: "Community development financial institutions",
    label: "Mission-driven capital",
    purpose: "Provide financial services, financial education and financing to communities or borrowers that may be underserved by conventional markets.",
    benefits: "May offer relationship-based underwriting, technical assistance, community lending and support for small businesses or neighborhood projects.",
    tradeoff: "CDFI is a mission certification, not a promise of approval, low rates or deposit insurance. CDFIs include banks, credit unions, loan funds and venture funds.",
    question: "What support comes with the financing, what is the total cost, and is the institution a deposit-taking insured bank or credit union?"
  },
  {
    title: "Brokerage firms",
    label: "Investing and custody",
    purpose: "Provide accounts through which customers can buy and sell securities such as stocks, bonds, mutual funds and exchange-traded funds.",
    benefits: "Access to investment markets, retirement accounts, research, custody, automatic investing and sometimes advisory services.",
    tradeoff: "Account fees, fund expense ratios, cash-sweep rates, margin costs, trading features and investment risk differ. Brokerage investments can lose value.",
    question: "What am I paying in fund expenses, account fees, advice fees, margin interest and cash-sweep opportunity cost?"
  },
  {
    title: "Investment banks",
    label: "Corporate and institutional finance",
    purpose: "Advise companies, governments and institutions on raising capital, issuing debt or equity, mergers, acquisitions, restructurings and other major transactions.",
    benefits: "Capital-markets access, transaction expertise, underwriting, institutional relationships and strategic advice for organizations with complex financing needs.",
    tradeoff: "These services are not the same as opening a personal brokerage account. Engagements can involve substantial fees, minimum transaction sizes, conflicts and sophisticated legal documents.",
    question: "What is the engagement scope, fee structure, underwriting commitment, conflict disclosure and expected outcome?"
  },
  {
    title: "Trust companies and fiduciaries",
    label: "Administration and stewardship",
    purpose: "May act as trustee, executor, custodian or administrator for trusts, estates and certain assets under a legal instrument.",
    benefits: "Continuity, recordkeeping, impartial administration, distribution oversight and specialized fiduciary expertise.",
    tradeoff: "Trustee powers come from the document and applicable law. Fees, investment authority, distribution standards and removal rights must be reviewed carefully.",
    question: "Who owes a fiduciary duty, what discretion do they have, how are fees calculated, and how can the relationship end?"
  },
  {
    title: "Private banks and wealth managers",
    label: "Coordinated advice and lending",
    purpose: "May combine banking, investment management, lending, planning and family-office-style coordination for clients who meet service criteria.",
    benefits: "A coordinated relationship, access to specialists and lending or liquidity solutions that may be difficult to assemble separately.",
    tradeoff: "Minimum assets, bundled product incentives, advisory fees, lending spreads and conflicts can make the total cost difficult to see.",
    question: "Is the adviser acting as a fiduciary, how are they compensated, and what is the all-in annual cost?"
  },
  {
    title: "Business and community lenders",
    label: "Borrowed capital",
    purpose: "Provide term loans, lines of credit, equipment finance, real-estate loans, SBA-backed loans and other forms of business credit.",
    benefits: "Can fund inventory, equipment, working capital, property or expansion without immediately selling ownership.",
    tradeoff: "Debt must be repaid. Collateral, personal guarantees, covenants, variable rates and default remedies can put personal or business assets at risk.",
    question: "What is the APR, total repayment, payment schedule, collateral, personal guarantee and default trigger?"
  },
  {
    title: "Insurance companies",
    label: "Risk transfer",
    purpose: "Pool and transfer defined risks through life, health, disability, property, casualty, liability and other insurance contracts.",
    benefits: "Can protect a household or business from losses that would otherwise be financially devastating, and support continuity planning.",
    tradeoff: "Coverage limits, exclusions, waiting periods, premiums, underwriting and claim conditions matter more than a sales illustration.",
    question: "What exact risk is covered, what is excluded, and what must happen for a claim to be paid?"
  }
];

const structures = [
  {
    title: "Sole proprietorship",
    tag: "One owner · simplest start",
    why: "A person operates a business without forming a separate state-law entity. It can be a practical starting point for a small, low-risk activity while the owner tests demand.",
    benefits: "Low formation complexity and direct control. Business income generally flows onto the owner's personal tax return.",
    tradeoffs: "There is no general legal separation between the owner and the business. The owner can be personally responsible for business debts and claims.",
    how: "Check local assumed-name rules, obtain required permits and tax registrations, separate business records, and consider whether an LLC or corporation is warranted before taking on meaningful risk."
  },
  {
    title: "General partnership",
    tag: "Two or more owners",
    why: "Two or more people carry on a business together. It can form through conduct, even where people have not thought carefully about the consequences.",
    benefits: "Shared capital, work, relationships and decision-making. A written agreement can make ownership and operating expectations explicit.",
    tradeoffs: "General partners can have personal liability for partnership obligations and, depending on the facts and law, actions taken by other partners.",
    how: "Write a partnership agreement covering contributions, duties, authority, distributions, tax allocations, exits, disputes, death or disability, and buyout terms. Confirm state registration and tax requirements."
  },
  {
    title: "Limited liability company (LLC)",
    tag: "Flexible ownership and operations",
    why: "An LLC is a state-law entity that can separate business obligations from members' personal affairs in many circumstances, while offering flexible management and tax classification.",
    benefits: "One or more members, member-managed or manager-managed operations, flexible economics and generally limited personal liability for entity obligations when the structure is properly maintained.",
    tradeoffs: "Formation and annual fees, state-specific rules, self-employment or entity taxes depending on classification, and the need to respect the entity as separate. An LLC is not a shield against a member's own misconduct or personal guarantees.",
    how: "Choose the state, check name availability, appoint a registered agent, file Articles of Organization, sign an operating agreement, obtain an EIN when appropriate, open a separate account, register for taxes and permits, and calendar recurring state filings."
  },
  {
    title: "C corporation",
    tag: "Separate share-owned entity",
    why: "A corporation is a separate legal entity owned by shareholders. It can suit businesses that need formal share ownership, multiple investors, stock-based compensation or institutional fundraising.",
    benefits: "Clear share classes and governance, continuity despite ownership changes, and a familiar structure for outside equity investment.",
    tradeoffs: "More governance and recordkeeping, state and federal filings, and potential two-level taxation when corporate earnings are taxed and dividends are taxed to shareholders.",
    how: "File articles of incorporation, appoint directors, adopt bylaws, issue shares properly, maintain minutes and records, obtain an EIN, register for taxes and licenses, and establish a disciplined accounting and compliance calendar."
  },
  {
    title: "S corporation tax election",
    tag: "Tax status · not a separate entity type",
    why: "S corporation status is a federal tax election available to an eligible corporation or eligible entity that elects corporate tax treatment. An LLC may qualify to elect S corporation treatment.",
    benefits: "For eligible businesses, pass-through federal tax treatment may be useful. The business can still be organized under state law as an LLC or corporation.",
    tradeoffs: "Strict shareholder and stock rules, payroll and reasonable-compensation obligations for shareholder-employees, additional returns and administrative cost. It is not automatically cheaper.",
    how: "First establish or confirm an eligible entity and review ownership eligibility, profit, payroll and state tax treatment with a tax professional. Eligible shareholders generally sign and file IRS Form 2553 by the applicable deadline."
  },
  {
    title: "Limited partnership and limited liability partnership",
    tag: "Specialized multi-owner structures",
    why: "A limited partnership generally has at least one general partner and one or more limited partners. An LLP is a partnership form that can provide a liability framework for partners under state law.",
    benefits: "Can separate management roles from passive capital or suit certain professional and investment arrangements.",
    tradeoffs: "State rules differ. A general partner in an LP can carry substantial personal liability, while LLP protection and permitted professions vary by jurisdiction.",
    how: "Use specialist counsel to confirm the appropriate form, prepare a partnership agreement, define management and capital rights, register where required and document distributions and transfer restrictions."
  },
  {
    title: "Nonprofit corporation and charitable foundation",
    tag: "Mission · not family equity",
    why: "A nonprofit corporation is organized for a qualifying purpose rather than to distribute profits to private owners. Federal tax exemption is a separate determination from state incorporation.",
    benefits: "Can organize charitable, educational or community programs, accept certain grants and donations, and create a durable mission-led institution.",
    tradeoffs: "There are no private equity owners entitled to distributions. Private benefit, conflicts, governance, charitable-purpose and reporting rules apply. Incorporation alone does not create federal tax exemption.",
    how: "Form under state nonprofit law, adopt appropriate governing documents, establish an independent and compliant board process, obtain an EIN, and apply to the IRS for recognition under the appropriate exemption section when eligible."
  },
  {
    title: "Holding company with operating subsidiaries",
    tag: "Parent ownership · separate operating businesses",
    why: "A holding company owns interests in other entities or assets. Operating subsidiaries carry on distinct businesses. This can organize ownership, governance, financing, succession and reporting across a portfolio.",
    benefits: "A clear ownership map, separate operating risk areas, centralized oversight and the ability to transfer or finance a subsidiary interest without treating every business as one undifferentiated operation.",
    tradeoffs: "More entities mean more filings, registered agents, accounts, tax returns, contracts and administrative cost. A parent is not automatically protected from its own guarantees, actions or improper commingling.",
    how: "Design the ownership chart first, form each entity for a documented purpose, record ownership correctly, sign operating and intercompany agreements, maintain separate books and bank accounts, insure each operation and review state, tax and beneficial-ownership rules."
  }
];

const intelligence = [
  {
    title: "Read the money, not the headline",
    copy: "Revenue is not profit. Profit is not cash flow. A business can report profit and still run out of cash if customers pay slowly, debt comes due or inventory ties up cash. Learn the income statement, balance sheet and cash-flow statement together."
  },
  {
    title: "Understand the price of money",
    copy: "APR helps compare borrowing costs; APY reflects the effect of compounding on deposit yields. Compare the full fee schedule, promotional conditions, rate reset rules and total repayment—not just the advertised number."
  },
  {
    title: "Know what you are signing",
    copy: "Look for personal guarantees, collateral, default triggers, automatic renewals, early-termination fees, arbitration clauses, exclusivity, indemnification and who controls the account or intellectual property."
  },
  {
    title: "Use credit with a plan",
    copy: "Credit can create flexibility and support a measured investment, but payments, utilization, interest, debt-to-income and personal guarantees affect future borrowing capacity. Borrow for a defined use with a repayment source—not to imitate wealth."
  },
  {
    title: "Recognize ownership and leverage",
    copy: "Equity is an ownership claim; debt is a repayment obligation. A loan can preserve ownership but creates fixed payments. Selling equity can bring capital and expertise but dilutes control and future economic rights."
  },
  {
    title: "Invest in systems, not excitement",
    copy: "Understand time horizon, diversification, liquidity, fees, taxes and risk before investing. Past returns do not guarantee future results. Do not confuse a promotional credit, a high yield or a popular ticker with a durable investment plan."
  },
  {
    title: "Protect information and identity",
    copy: "Never share one-time passcodes, passwords or full account credentials with someone who contacts you unexpectedly. Independently type the institution's official web address, use a known phone number and verify advisers and firms before transferring money."
  },
  {
    title: "Negotiate the entire relationship",
    copy: "Ask for fee waivers, pricing tiers, service levels, collateral changes, payment timing and written alternatives. Compare more than one provider. The terms after a promotion ends can matter much more than the introductory offer."
  }
];

const steps = [
  "Define the job the institution or structure needs to perform.",
  "Compare at least two providers or structures using the same questions.",
  "Read official pricing, eligibility, risk and termination disclosures.",
  "Verify the bank, credit union, broker, adviser, lender or charity in the appropriate regulator's directory.",
  "Calculate the all-in cost, including taxes, fees, time, reporting and compliance.",
  "Document who owns the account, entity, asset or decision-making authority.",
  "Keep separate records, review statements and calendar deadlines."
];

const bankLinks = [
  { name: "Chase", href: "https://www.chase.com/business", note: "Business checking, cards, lending and treasury services" },
  { name: "Bank of America", href: "https://www.bankofamerica.com/smallbusiness/", note: "Small-business banking and merchant services" },
  { name: "Wells Fargo", href: "https://www.wellsfargo.com/biz/", note: "Business deposits, credit and cash management" },
  { name: "U.S. Bank", href: "https://www.usbank.com/business.html", note: "Business checking, lending and payment tools" },
  { name: "Truist", href: "https://www.truist.com/small-business", note: "Business banking, cards and loans" },
  { name: "PNC", href: "https://www.pnc.com/en/small-business.html", note: "Business deposits, lending and treasury options" }
];

const brokerageLinks = [
  { name: "Fidelity", href: "https://www.fidelity.com/", note: "Brokerage, retirement and investment education" },
  { name: "Charles Schwab", href: "https://www.schwab.com/", note: "Brokerage, retirement and banking services" },
  { name: "Vanguard", href: "https://investor.vanguard.com/", note: "Investment accounts and fund information" },
  { name: "E*TRADE", href: "https://us.etrade.com/", note: "Self-directed brokerage and retirement accounts" }
];

const investmentBankLinks = [
  { name: "J.P. Morgan", href: "https://www.jpmorgan.com/investment-banking", note: "Mergers and acquisitions, capital markets and corporate finance" },
  { name: "Goldman Sachs", href: "https://www.goldmansachs.com/what-we-do/investment-banking", note: "Corporate advisory, M&A and capital solutions" },
  { name: "Morgan Stanley", href: "https://www.morganstanley.com/what-we-do/investment-banking/", note: "Investment banking, capital raising and strategic advisory" }
];

function dateLabel(value: string | null) {
  if (!value) return "Date not listed";
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default async function LegacyWealthPage() {
  const supabase = await createClient();
  const now = new Date().toISOString();
  // The generated database type file predates the expanded opportunity metadata columns.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: promotionData, error: promotionError } = await (supabase as any)
    .from("opportunities")
    .select("id,title,summary,description,category,employer,city,region,application_url,source_url,source_name,last_verified_at,expires_at,featured,cost_note,eligibility,credential,modality")
    .eq("status", "published")
    .eq("listing_kind", "financial_promotion")
    .gt("expires_at", now)
    .order("featured", { ascending: false })
    .order("expires_at", { ascending: true });

  const promotions = (promotionData ?? []) as FinancialPromotion[];

  return (
    <main className="wrap section cv-interior-page cv-legacy-page cv-wealth-hub">
      <div className="eyebrow">THE CORBIN FAMILY LEGACY / GENERATIONAL WEALTH</div>
      <header className="cv-wealth-hero">
        <div className="cv-wealth-kicker">CAPITAL · KNOWLEDGE · OWNERSHIP · STEWARDSHIP</div>
        <h1>Build a family that<br /><em>understands the money.</em></h1>
        <p>Generational wealth is more than what we leave behind. It is the ability to recognize opportunity, understand institutions, structure ownership, protect resources, ask sharper questions and make sound decisions across a lifetime.</p>
        <div className="cv-wealth-hero-actions">
          <a href="#wealth-promotions">Explore current promotions</a>
          <a href="#financial-institutions">Understand financial institutions</a>
          <a href="#business-structures">Learn business structures</a>
        </div>
        <div className="cv-wealth-hero-foot"><span>THE CORBIN STANDARD</span><span>FINANCIAL FLUENCY IS FAMILY INFRASTRUCTURE.</span></div>
      </header>

      <section className="cv-wealth-manifesto">
        <div>
          <div className="cv-section-label">THE CORBIN EDGE</div>
          <h2>Sharper by design.<br /><span>Prepared in real life.</span></h2>
        </div>
        <p>We want family members who can read a balance sheet and read a room. Who understand contracts and understand people. Who know how to build credit, negotiate a fee, recognize a bad deal, compare a lender, structure a company and protect a family asset. Academic knowledge should meet common sense, practical judgment and the confidence to ask one more question before signing.</p>
      </section>

      <nav className="cv-wealth-jump-nav" aria-label="Generational wealth resource sections">
        <a href="#wealth-promotions">Promotions</a>
        <a href="#financial-institutions">Institutions</a>
        <a href="#business-structures">Business structures</a>
        <a href="#financial-fluency">Financial fluency</a>
        <a href="#family-playbook">Family playbook</a>
        <a href="#official-tools">Official tools</a>
      </nav>

      <section className="cv-wealth-section" id="wealth-promotions">
        <div className="cv-section-heading">
          <div><div className="cv-section-label">01 / BANKING, BROKERAGE AND CAPITAL OFFERS</div><h2>Promotions worth examining.</h2></div>
          <p>Offers can be useful when they fit a financial plan already in motion. They are not a reason to open an account, borrow money or move emergency savings by themselves.</p>
        </div>
        <div className="cv-wealth-disclosure">
          <strong>Read the terms before chasing the bonus.</strong>
          <p>Compare required balances, direct-deposit rules, transaction counts, monthly fees, early-closure penalties, account minimums, taxes and how long money must stay put. A promotional reward can be smaller than the cost of qualifying. The provider&apos;s official terms control.</p>
          <small>Listings are checked against the provider source and automatically disappear after the recorded expiration date. Provider terms can change before that date.</small>
        </div>
        {promotionError ? (
          <div className="cv-wealth-empty"><h3>Promotions are temporarily unavailable.</h3><p>Use the institution links below and verify current terms directly with the provider.</p></div>
        ) : promotions.length ? (
          <div className="cv-promotion-grid">
            {promotions.map((offer) => (
              <article className="cv-promotion-card" key={offer.id}>
                <div className="cv-promotion-top"><span>{offer.category}</span>{offer.featured ? <span className="cv-promotion-featured">Featured</span> : null}</div>
                <h3>{offer.title}</h3>
                <div className="cv-promotion-provider">{offer.employer ?? offer.source_name ?? "Financial institution"}{offer.city || offer.region ? " · " + [offer.city, offer.region].filter(Boolean).join(", ") : " · " + (offer.region ?? "See eligibility")}</div>
                <p>{offer.summary}</p>
                {offer.description ? <details className="cv-promotion-details"><summary>Read offer requirements</summary><p>{offer.description}</p></details> : null}
                {offer.eligibility ? <p className="cv-promotion-fine"><strong>Eligibility:</strong> {offer.eligibility}</p> : null}
                {offer.cost_note ? <p className="cv-promotion-fine"><strong>Money and fees:</strong> {offer.cost_note}</p> : null}
                <div className="cv-promotion-meta"><span>Expires {dateLabel(offer.expires_at)}</span><span>Checked {dateLabel(offer.last_verified_at)}</span></div>
                <a className="cv-wealth-link" href={offer.application_url ?? offer.source_url ?? "#"} target="_blank" rel="noopener noreferrer">Review official offer terms <span aria-hidden="true">↗</span></a>
              </article>
            ))}
          </div>
        ) : (
          <div className="cv-wealth-empty"><h3>No active promotions are listed right now.</h3><p>Offers are added only when current provider terms can be verified. The institution directories below remain available year-round.</p></div>
        )}
        <p className="cv-wealth-note">A cash bonus may be taxable. Brokerage credits are not deposit insurance and do not protect investments from market losses. No institution pays Corbin Ventures for placement in this directory.</p>
      </section>

      <section className="cv-wealth-section" id="financial-institutions">
        <div className="cv-section-heading">
          <div><div className="cv-section-label">02 / KNOW THE INSTITUTION</div><h2>Different institutions.<br />Different jobs.</h2></div>
          <p>A sophisticated financial life is not built by collecting accounts. It is built by matching the right institution to the purpose, understanding the protections and knowing who is responsible for what.</p>
        </div>
        <div className="cv-institution-grid">
          {institutions.map((item, index) => (
            <article className="cv-institution-card" key={item.title}>
              <div className="cv-institution-number">{String(index + 1).padStart(2, "0")}</div>
              <div className="cv-institution-label">{item.label}</div>
              <h3>{item.title}</h3>
              <p>{item.purpose}</p>
              <div className="cv-institution-insight"><strong>Potential benefit</strong><span>{item.benefits}</span></div>
              <div className="cv-institution-insight"><strong>What to watch</strong><span>{item.tradeoff}</span></div>
              <div className="cv-institution-question"><strong>Ask this:</strong> {item.question}</div>
            </article>
          ))}
        </div>

        <div className="cv-wealth-callout cv-institution-distinction">
          <div className="cv-section-label">IMPORTANT DISTINCTION</div>
          <h3>Investment banking is not the same as brokerage investing.</h3>
          <p>An investment bank typically helps companies, governments and institutions raise capital, issue securities, finance major transactions or complete mergers and acquisitions. A brokerage firm gives individuals and institutions accounts to buy, sell and hold securities. A private bank or wealth manager may provide yet another set of services. Know which service is being offered before you agree to a fee or transfer assets.</p>
        </div>

        <div className="cv-provider-directory">
          <div className="cv-directory-column">
            <div className="cv-section-label">BUSINESS BANKING PROVIDERS</div>
            <h3>Compare the actual account terms.</h3>
            {bankLinks.map((item) => <a href={item.href} target="_blank" rel="noopener noreferrer" key={item.name}><span><strong>{item.name}</strong><small>{item.note}</small></span><span aria-hidden="true">↗</span></a>)}
          </div>
          <div className="cv-directory-column">
            <div className="cv-section-label">BROKERAGE AND RETIREMENT PROVIDERS</div>
            <h3>Study the fees and the service.</h3>
            {brokerageLinks.map((item) => <a href={item.href} target="_blank" rel="noopener noreferrer" key={item.name}><span><strong>{item.name}</strong><small>{item.note}</small></span><span aria-hidden="true">↗</span></a>)}
          </div>
          <div className="cv-directory-column">
            <div className="cv-section-label">INVESTMENT BANKING & CAPITAL MARKETS</div>
            <h3>Explore institutional finance.</h3>
            <p>These firms advise corporations, institutions and governments on capital raising, mergers, acquisitions and major transactions. They are not ordinary personal brokerage accounts or consumer checking promotions.</p>
            {investmentBankLinks.map((item) => <a href={item.href} target="_blank" rel="noopener noreferrer" key={item.name}><span><strong>{item.name}</strong><small>{item.note}</small></span><span aria-hidden="true">↗</span></a>)}
          </div>
        </div>

        <div className="cv-wealth-section-sub">
          <div className="cv-section-label">WHAT PROTECTS THE ACCOUNT?</div>
          <h3>Learn the difference between deposit insurance and investor protection.</h3>
          <div className="cv-protection-grid">
            <article><strong>FDIC</strong><h4>Bank deposits</h4><p>Standard coverage is generally up to $250,000 per depositor, per FDIC-insured bank, per ownership category. The rules aggregate eligible deposits by ownership category at the same bank.</p><a href="https://www.fdic.gov/resources/deposit-insurance/" target="_blank" rel="noopener noreferrer">Understand FDIC coverage ↗</a></article>
            <article><strong>NCUA</strong><h4>Federally insured credit unions</h4><p>Share insurance generally covers up to $250,000 for individual accounts at a federally insured credit union, subject to the ownership-category rules.</p><a href="https://ncua.gov/consumers/share-insurance-coverage" target="_blank" rel="noopener noreferrer">Understand NCUA coverage ↗</a></article>
            <article><strong>SIPC</strong><h4>Brokerage custody failures</h4><p>SIPC protection can help restore missing customer cash and securities if a SIPC-member brokerage fails, up to $500,000 including a $250,000 cash limit. It does not reimburse market losses or guarantee investment value.</p><a href="https://www.sipc.org/for-investors/what-sipc-protects" target="_blank" rel="noopener noreferrer">Understand SIPC protection ↗</a></article>
          </div>
        </div>
      </section>

      <section className="cv-wealth-section" id="business-structures">
        <div className="cv-section-heading">
          <div><div className="cv-section-label">03 / OWNERSHIP AND BUSINESS ARCHITECTURE</div><h2>Choose the structure.<br />Understand the responsibility.</h2></div>
          <p>The legal structure affects ownership, liability, taxation, governance, fundraising and succession. Choose it because it solves a defined problem—not because a video says every entrepreneur needs the same entity.</p>
        </div>
        <div className="cv-structure-primer">
          <strong>Three ideas must stay separate.</strong>
          <p><b>Legal entity:</b> the organization created under state law. <b>Tax classification:</b> how the IRS treats it for federal tax purposes. <b>Operating system:</b> the agreements, controls, banking, records and people that actually run it. An LLC is an entity; S corporation is usually a tax election; a holding company is a role one or more entities can perform.</p>
        </div>
        <div className="cv-structure-grid">
          {structures.map((item, index) => (
            <article className="cv-structure-card" key={item.title}>
              <div className="cv-structure-head"><span>{String(index + 1).padStart(2, "0")}</span><small>{item.tag}</small></div>
              <h3>{item.title}</h3>
              <p>{item.why}</p>
              <details>
                <summary>Benefits, trade-offs and how to apply</summary>
                <div className="cv-structure-detail"><strong>Potential benefits</strong><p>{item.benefits}</p></div>
                <div className="cv-structure-detail"><strong>Responsibilities and trade-offs</strong><p>{item.tradeoffs}</p></div>
                <div className="cv-structure-detail"><strong>How to establish or evaluate it</strong><p>{item.how}</p></div>
              </details>
            </article>
          ))}
        </div>

        <div className="cv-wealth-callout">
          <div className="cv-section-label">A HOLDING COMPANY IN PRACTICE</div>
          <h3>Parent ownership is a system, not a magic shield.</h3>
          <p>A family holding company can own membership interests or shares in separate operating businesses. Each subsidiary should have a documented purpose, accurate ownership records, its own books and bank accounts, appropriate contracts, insurance and state filings. The parent should document capital contributions, loans, distributions, intellectual-property arrangements and management authority. Guarantees, commingling, direct misconduct and inadequate separation can create exposure. The architecture should be reviewed by business counsel and a tax professional before assets or ownership are moved.</p>
          <div className="cv-entity-flow"><div><span>01</span><strong>Family ownership</strong><small>Governance and succession decisions</small></div><i aria-hidden="true">↓</i><div><span>02</span><strong>Holding company</strong><small>Owns documented equity interests</small></div><i aria-hidden="true">↓</i><div className="cv-entity-subs"><article><strong>Operating company A</strong><small>Its own business, books and risk</small></article><article><strong>Operating company B</strong><small>Its own business, books and risk</small></article><article><strong>Asset or property entity</strong><small>Separate purpose and records</small></article></div></div>
        </div>

        <div className="cv-wealth-section-sub">
          <div className="cv-section-label">A PRACTICAL FORMATION SEQUENCE</div>
          <h3>From idea to a properly maintained entity.</h3>
          <div className="cv-formation-steps">
            <article><span>01</span><div><strong>Write the purpose and ownership plan</strong><p>Identify the owners, contributions, decision rights, risk, activity and intended long-term role.</p></div></article>
            <article><span>02</span><div><strong>Compare the state-law and tax options</strong><p>Review liability, tax treatment, investors, licensing, expected income, payroll and future transfers with qualified advisers.</p></div></article>
            <article><span>03</span><div><strong>File with the correct state authority</strong><p>Check name availability, registered-agent rules, formation documents, foreign qualification and state-specific annual filings.</p></div></article>
            <article><span>04</span><div><strong>Adopt the governing documents</strong><p>Use an operating agreement, bylaws, shareholder agreement, partnership agreement or board policies to define authority and economics.</p></div></article>
            <article><span>05</span><div><strong>Obtain tax registrations and an EIN</strong><p>Apply directly through the IRS when appropriate. The IRS EIN application is free; avoid sites charging to submit it for you.</p></div></article>
            <article><span>06</span><div><strong>Separate the money and records</strong><p>Open entity accounts, set bookkeeping rules, document transactions and keep personal and business funds separate.</p></div></article>
            <article><span>07</span><div><strong>Maintain the institution</strong><p>Track annual reports, taxes, insurance, licenses, payroll, contracts, minutes, ownership changes and succession documents.</p></div></article>
          </div>
          <div className="cv-wealth-resource-links">
            <a href="https://www.sba.gov/business-guide/launch-your-business/choose-business-structure" target="_blank" rel="noopener noreferrer">SBA: compare business structures ↗</a>
            <a href="https://www.irs.gov/businesses/small-businesses-self-employed/limited-liability-company-llc" target="_blank" rel="noopener noreferrer">IRS: LLC tax classifications ↗</a>
            <a href="https://www.irs.gov/businesses/small-businesses-self-employed/s-corporations" target="_blank" rel="noopener noreferrer">IRS: S corporation eligibility ↗</a>
            <a href="https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number" target="_blank" rel="noopener noreferrer">IRS: get an EIN for free ↗</a>
            <a href="https://www.scc.virginia.gov/businesses/forms-and-fees/virginia-limited-liability-companies/" target="_blank" rel="noopener noreferrer">Virginia SCC: LLC formation and fees ↗</a>
            <a href="https://www.sos.state.tx.us/corp/index.shtml" target="_blank" rel="noopener noreferrer">Texas Secretary of State: business organizations ↗</a>
            <a href="https://www.irs.gov/forms-pubs/about-form-1023" target="_blank" rel="noopener noreferrer">IRS: apply for 501(c)(3) recognition ↗</a>
          </div>
        </div>
      </section>

      <section className="cv-wealth-section" id="financial-fluency">
        <div className="cv-section-heading">
          <div><div className="cv-section-label">04 / PRACTICAL FINANCIAL INTELLIGENCE</div><h2>Learn to spot the details<br />other people overlook.</h2></div>
          <p>Fluency means understanding the language, seeing the incentives, checking the math and knowing when to slow down. The goal is judgment—not simply memorizing financial terms.</p>
        </div>
        <div className="cv-intelligence-grid">
          {intelligence.map((item, index) => <article key={item.title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{item.title}</h3><p>{item.copy}</p></article>)}
        </div>
        <div className="cv-wealth-callout cv-street-check">
          <div className="cv-section-label">THE STREET-SMART CHECK</div>
          <h3>Before money, identity or signature changes hands:</h3>
          <div className="cv-check-grid">
            <p><b>Verify independently.</b> Use the official regulator or provider website, not the link in an unexpected text or social message.</p>
            <p><b>Slow down pressure.</b> A legitimate lender or adviser should allow you to review documents and compare terms.</p>
            <p><b>Get it in writing.</b> Record the rate, fees, collateral, guarantees, ownership, deadlines and who has authority.</p>
            <p><b>Protect your access.</b> Never disclose passwords, full credentials or one-time security codes to an unsolicited caller.</p>
          </div>
        </div>
      </section>

      <section className="cv-wealth-section" id="family-playbook">
        <div className="cv-section-heading">
          <div><div className="cv-section-label">05 / THE CORBIN FAMILY PLAYBOOK</div><h2>Turn knowledge into habits.</h2></div>
          <p>Financial sophistication grows through repetition, practical responsibility and conversations across generations. Every learner can begin at an appropriate level and continue building capability.</p>
        </div>
        <div className="cv-family-practices">
          {steps.map((item, index) => <article key={item}><span>{String(index + 1).padStart(2, "0")}</span><p>{item}</p></article>)}
        </div>
        <div className="cv-family-learning">
          <div><div className="cv-section-label">LEARN · PRACTICE · STEWARD</div><h3>Build knowledge at every age.</h3><p>Use Corbin NextGen to study money, entrepreneurship, ownership, business operations and family stewardship. The academy is designed as a public, lifelong learning resource; its age ranges are starting points, not ceilings.</p></div>
          <Link href="/nextgen">Explore Corbin NextGen courses ↗</Link>
        </div>
      </section>

      <section className="cv-wealth-section" id="official-tools">
        <div className="cv-section-heading">
          <div><div className="cv-section-label">06 / REGULATORS, REGISTRIES AND RESEARCH</div><h2>Verify before you trust.</h2></div>
          <p>Use primary sources to confirm that an institution exists, a professional is registered, a business is properly filed or a funding opportunity is legitimate.</p>
        </div>
        <div className="cv-official-tools">
          <a href="https://banks.data.fdic.gov/bankfind-suite/banksearch" target="_blank" rel="noopener noreferrer"><strong>FDIC BankFind</strong><span>Check whether a bank is FDIC-insured and review its public profile.</span><small>Bank verification ↗</small></a>
          <a href="https://ncua.gov/consumers" target="_blank" rel="noopener noreferrer"><strong>NCUA consumer resources</strong><span>Learn about credit-union share insurance and membership.</span><small>Credit-union verification ↗</small></a>
          <a href="https://brokercheck.finra.org/" target="_blank" rel="noopener noreferrer"><strong>FINRA BrokerCheck</strong><span>Research brokers, brokerage firms and certain investment professionals.</span><small>Broker verification ↗</small></a>
          <a href="https://adviserinfo.sec.gov/" target="_blank" rel="noopener noreferrer"><strong>SEC Investment Adviser Public Disclosure</strong><span>Review investment adviser registration and disclosure information.</span><small>Adviser verification ↗</small></a>
          <a href="https://www.cdfifund.gov/programs-training/certification/cdfi" target="_blank" rel="noopener noreferrer"><strong>Treasury CDFI Fund</strong><span>Understand CDFI certification and find the list of certified institutions.</span><small>Community finance ↗</small></a>
          <a href="https://www.sba.gov/loans/lender-match" target="_blank" rel="noopener noreferrer"><strong>SBA Lender Match</strong><span>Find potential SBA-participating lenders and compare offers.</span><small>Business financing ↗</small></a>
          <a href="https://www.treasurydirect.gov/marketable-securities/treasury-bills/" target="_blank" rel="noopener noreferrer"><strong>TreasuryDirect</strong><span>Learn how Treasury bills work and review official auction information.</span><small>Government securities ↗</small></a>
          <a href="https://www.federalreserve.gov/releases/z1/dataviz/dfa/" target="_blank" rel="noopener noreferrer"><strong>Federal Reserve Distributional Financial Accounts</strong><span>Study household balance sheets, wealth distribution and long-run trends.</span><small>Economic research ↗</small></a>
        </div>
      </section>

      <section className="cv-legacy-section cv-wealth-legacy">
        <div className="cv-section-label">07 / WHAT WE ARE BUILDING TOWARD</div>
        <h2>Wealth is continuity.</h2>
        <p>A paid-off home, a funded investment account, a well-run business, intellectual property, an education, a trusted professional network or the knowledge to make sound decisions can all become part of a family legacy. The defining feature is not only the size of an asset. It is whether resources, responsibility and opportunity can endure and reach the next generation.</p>
        <div className="cv-legacy-asset-grid">
          <article className="cv-legacy-card"><span>01</span><h3>Financial capital</h3><p>Cash reserves, savings, investment accounts, bonds, retirement assets and documented ownership interests.</p></article>
          <article className="cv-legacy-card"><span>02</span><h3>Real and productive assets</h3><p>Homes, land, rental property, equipment, operating businesses and intellectual property.</p></article>
          <article className="cv-legacy-card"><span>03</span><h3>Knowledge and networks</h3><p>Education, skills, financial fluency, relationships, mentoring, work experience and reputation.</p></article>
          <article className="cv-legacy-card"><span>04</span><h3>Governance and continuity</h3><p>Clear ownership records, succession plans, family policies, estate documents and trusted administration.</p></article>
        </div>
        <div className="cv-legacy-practice-list">
          <article><span>01</span><div><h3>Transfer during life</h3><p>Help fund education, seed an account, teach a younger relative or support a documented business purpose. Record the source, recipient and terms of significant transfers.</p></div></article>
          <article><span>02</span><div><h3>Plan for incapacity and death</h3><p>Coordinate wills, trusts, beneficiary designations, deeds, business agreements and administration so assets have a clear destination and responsible steward.</p></div></article>
          <article><span>03</span><div><h3>Prepare the next steward</h3><p>Teach budgeting, credit, investing, business operations, risk, governance and decision-making before transferring responsibility.</p></div></article>
          <article><span>04</span><div><h3>Keep opportunity moving</h3><p>Use scholarships, internships, mentorship, business exposure and structured support to help each generation build its own assets.</p></div></article>
        </div>
        <div className="cv-wealth-resource-links">
          <a href="https://www.irs.gov/businesses/small-businesses-self-employed/frequently-asked-questions-on-gift-taxes" target="_blank" rel="noopener noreferrer">IRS gift-tax guidance ↗</a>
          <a href="https://www.consumerfinance.gov/consumer-tools/" target="_blank" rel="noopener noreferrer">Consumer Financial Protection Bureau tools ↗</a>
          <Link href="/divisions">Explore the six family divisions →</Link>
          <Link href="/portfolio">Explore the venture portfolio →</Link>
        </div>
      </section>

      <section className="cv-wealth-closing">
        <div className="cv-section-label">THE CORBIN COMMITMENT</div>
        <h2>Not just wealth to inherit.<br /><em>Wisdom to manage it.</em></h2>
        <p>Our goal is a family institution where people can build, question, learn, protect, lead and pass knowledge forward. The resource center will evolve as financial products, laws, providers and family needs change.</p>
      </section>

      <p className="cv-legacy-disclaimer">Educational information only. This directory is not a recommendation, endorsement, offer to sell a security or individualized legal, tax, banking, credit or investment advice. Products, promotions, laws and eligibility can change. Confirm official terms and consult appropriately qualified professionals before acting. Corbin Ventures does not receive compensation for the listings shown here.</p>
    </main>
  );
}
