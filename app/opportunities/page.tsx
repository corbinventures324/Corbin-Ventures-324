import Link from "next/link";
import { createClient } from "@/utils/supabase/server";

type SearchParamValue = string | string[] | undefined;
type SearchParams = Promise<{ q?: SearchParamValue; area?: SearchParamValue; age?: SearchParamValue; kind?: SearchParamValue }>;

type Opportunity = {
  id: string;
  title: string;
  summary: string;
  description: string | null;
  category: string;
  employer: string | null;
  location_type: "local" | "remote" | "hybrid";
  city: string | null;
  region: string | null;
  country: string | null;
  min_age: number | null;
  max_age: number | null;
  pay_min: number | null;
  pay_max: number | null;
  pay_period: string | null;
  employment_type: string | null;
  schedule: string | null;
  experience_level: string | null;
  school_friendly: boolean;
  application_url: string | null;
  source_url: string | null;
  source_name: string | null;
  listing_kind: string;
  last_verified_at: string | null;
  expires_at: string | null;
  featured: boolean;
  starts_on: string | null;
  ends_on: string | null;
  deadline_on: string | null;
  cost_min: number | null;
  cost_max: number | null;
  cost_note: string | null;
  credential: string | null;
  modality: string | null;
  eligibility: string | null;
};

const money = (min: number | null, max: number | null, period: string | null) => {
  if (min == null && max == null) return "Pay not listed";
  const amount = min != null && max != null && min !== max
    ? `$${min.toFixed(2)}–$${max.toFixed(2)}`
    : `$${(min ?? max ?? 0).toFixed(2)}`;
  return period === "hour" ? `${amount}/hour` : period ? `${amount} / ${period}` : amount;
};

const formatCost = (min: number | null, max: number | null) => {
  if (min == null && max == null) return null;
  if (min != null && max != null && min !== max) return `$${min.toLocaleString("en-US")}–$${max.toLocaleString("en-US")}`;
  return `$${(min ?? max ?? 0).toLocaleString("en-US")}`;
};

const formatDate = (value: string | null) => {
  if (!value) return null;
  return new Date(`${value}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const kindLabels: Record<string, string> = {
  job: "Employment",
  internship: "Internship",
  apprenticeship: "Apprenticeship",
  program: "Career Program",
  hbcu_event: "HBCU Visit / Event",
  hbcu_opportunity: "HBCU Opportunity",
  college_course: "College Course",
  trade_training: "Trade & Technical Training",
  business_program: "Business & Entrepreneurship",
  lifelong_learning: "Lifelong Learning",
  youth_program: "Youth & Family Development",
};

const kindLabel = (kind: string) => kindLabels[kind] ?? "Opportunity";

export default async function Opportunities({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const firstParam = (value: SearchParamValue) => Array.isArray(value) ? value[0] ?? "" : value ?? "";
  const searchQuery = firstParam(params.q).trim();
  const areaFilter = firstParam(params.area);
  const ageFilter = firstParam(params.age);
  const kindFilter = firstParam(params.kind) || "all";
  const supabase = await createClient();
  // The generated Supabase type has not yet been regenerated for the opportunity metadata columns.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: listingsData, error } = await (supabase as any)
    .from("opportunities")
    .select("id,title,summary,description,category,employer,location_type,city,region,country,min_age,max_age,pay_min,pay_max,pay_period,employment_type,schedule,experience_level,school_friendly,application_url,source_url,source_name,listing_kind,last_verified_at,expires_at,featured,starts_on,ends_on,deadline_on,cost_min,cost_max,cost_note,credential,modality,eligibility")
    .eq("status", "published")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });

  const listings = (listingsData ?? []) as Opportunity[];
  const today = new Date();
  const current = listings.filter((item) => item.listing_kind !== "financial_promotion" && (!item.expires_at || new Date(item.expires_at) > today));
  const filtered = current.filter((item) => {
    const q = searchQuery.toLowerCase();
    const matchesQuery = !q || [
      item.title, item.employer, item.summary, item.description, item.category,
      item.city, item.region, item.credential, item.eligibility,
    ].some((value) => String(value ?? "").toLowerCase().includes(q));
    const matchesArea = !areaFilter || areaFilter === "all"
      || (areaFilter === "local" ? item.location_type !== "remote" : item.location_type === "remote");
    const kind = kindFilter;
    const matchesKind = kind === "all"
      || (kind === "career" ? ["job", "internship"].includes(item.listing_kind)
      : kind === "hbcu" ? ["hbcu_event", "hbcu_opportunity"].includes(item.listing_kind)
      : kind === "trades" ? ["trade_training", "apprenticeship"].includes(item.listing_kind)
      : kind === "business" ? item.listing_kind === "business_program"
      : kind === "lifelong" ? item.listing_kind === "lifelong_learning"
      : kind === "youth" ? item.listing_kind === "youth_program"
      : item.listing_kind === kind);
    const age = Number(ageFilter);
    const matchesAge = !ageFilter || !Number.isFinite(age)
      || ((item.min_age == null || item.min_age <= age) && (item.max_age == null || item.max_age >= age));
    return matchesQuery && matchesArea && matchesKind && matchesAge;
  });

  const hbcuCount = current.filter((item) => ["hbcu_event", "hbcu_opportunity"].includes(item.listing_kind)).length;
  const learningCount = current.filter((item) => ["college_course", "trade_training"].includes(item.listing_kind)).length;
  const communityCount = current.filter((item) => ["business_program", "lifelong_learning", "youth_program"].includes(item.listing_kind)).length;

  return (
    <main className="wrap section cv-opportunities-page">
      <style>{`
        .cv-opportunities-page{max-width:1180px}
        .cv-jobs-hero{margin:30px 0 28px;padding:clamp(26px,5vw,58px);border-radius:24px;background:linear-gradient(135deg,#101e37 0%,#183d66 58%,#24618b 100%);color:#fff;position:relative;overflow:hidden}
        .cv-jobs-hero:after{content:"";position:absolute;width:340px;height:340px;border:1px solid rgba(255,255,255,.16);border-radius:50%;right:-90px;top:-145px;box-shadow:0 0 0 35px rgba(255,255,255,.035),0 0 0 70px rgba(255,255,255,.025)}
        .cv-jobs-hero>*{position:relative;z-index:1}
        .cv-jobs-hero h1{font-size:clamp(2.5rem,6vw,5rem);line-height:.98;letter-spacing:-.055em;max-width:850px;margin:14px 0}
        .cv-jobs-hero p{max-width:700px;color:rgba(255,255,255,.78);font-size:1.05rem;line-height:1.7}
        .cv-jobs-kicker{font-size:.72rem;letter-spacing:.17em;text-transform:uppercase;font-weight:700;color:#9cc6e6}
        .cv-jobs-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:22px 0 34px}
        .cv-jobs-stat{border:1px solid var(--border,#d9dee6);border-radius:16px;padding:18px 20px;background:var(--card,#fff)}
        .cv-jobs-stat strong{display:block;font-size:1.8rem;letter-spacing:-.04em}
        .cv-jobs-stat span{font-size:.82rem;color:var(--muted,#667085)}
        .cv-opportunity-paths{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:18px 0 30px}
        .cv-opportunity-path{display:flex;flex-direction:column;gap:8px;min-height:128px;padding:18px;border:1px solid var(--border,#d9dee6);border-radius:16px;background:var(--card,#fff);color:inherit;text-decoration:none;transition:transform .18s ease,border-color .18s ease}
        .cv-opportunity-path:hover{transform:translateY(-2px);border-color:#7fa5c3}
        .cv-opportunity-path strong{font-size:1rem;letter-spacing:-.02em}
        .cv-opportunity-path span{font-size:.82rem;line-height:1.5;color:var(--muted,#667085)}
        .cv-jobs-filter{display:grid;grid-template-columns:2fr 1fr 1fr 1.3fr auto;gap:10px;align-items:end;padding:18px;border:1px solid var(--border,#d9dee6);border-radius:18px;margin:18px 0 24px;background:var(--card,#fff)}
        .cv-jobs-filter label{display:grid;gap:7px;font-size:.76rem;font-weight:650;color:var(--muted,#667085)}
        .cv-jobs-filter input,.cv-jobs-filter select{width:100%;min-height:44px;border:1px solid var(--border,#d0d5dd);border-radius:10px;padding:9px 11px;background:transparent;color:inherit}
        .cv-jobs-filter button{min-height:44px;border:0;border-radius:10px;padding:0 20px;background:#173c63;color:#fff;font-weight:700;cursor:pointer}
        .cv-jobs-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
        .cv-job-card{border:1px solid var(--border,#d9dee6);border-radius:18px;padding:22px;background:var(--card,#fff);display:flex;flex-direction:column;min-height:300px}
        .cv-job-top{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
        .cv-job-tag{font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;font-weight:750;color:#28577e}
        .cv-job-featured{font-size:.68rem;padding:5px 9px;border-radius:99px;background:#eaf2f8;color:#244e70}
        .cv-job-card h2{font-size:1.3rem;letter-spacing:-.025em;margin:14px 0 4px}
        .cv-job-employer{font-size:.9rem;font-weight:650;color:var(--muted,#667085)}
        .cv-job-summary{font-size:.92rem;line-height:1.6;margin:14px 0;color:var(--muted,#475467)}
        .cv-job-facts{display:flex;flex-wrap:wrap;gap:7px;margin:4px 0 16px}
        .cv-job-facts span{font-size:.75rem;padding:6px 9px;border-radius:8px;background:var(--surface-secondary,#f2f4f7);color:var(--muted,#475467)}
        .cv-job-details{font-size:.82rem;line-height:1.6;color:var(--muted,#475467);margin:0 0 14px}
        .cv-job-bottom{margin-top:auto;padding-top:14px;border-top:1px solid var(--border,#eaecf0);display:flex;justify-content:space-between;align-items:center;gap:12px}
        .cv-job-bottom a{font-weight:700;color:#20577f;text-decoration:none}
        .cv-job-note{font-size:.72rem;color:var(--muted,#667085);line-height:1.5}
        .cv-jobs-safety{margin:28px 0;padding:20px 22px;border-radius:16px;background:var(--surface-secondary,#f2f4f7);font-size:.88rem;line-height:1.65}
        .cv-jobs-empty{padding:42px 20px;text-align:center;border:1px dashed var(--border,#d0d5dd);border-radius:18px}
        @media(max-width:900px){.cv-jobs-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.cv-opportunity-paths{grid-template-columns:repeat(2,minmax(0,1fr))}.cv-jobs-filter{grid-template-columns:1fr 1fr}.cv-jobs-filter label:first-child{grid-column:1/-1}.cv-jobs-grid{grid-template-columns:1fr}}
        @media(max-width:520px){.cv-jobs-stats{grid-template-columns:1fr}.cv-opportunity-paths{grid-template-columns:1fr 1fr}.cv-jobs-filter{grid-template-columns:1fr}.cv-jobs-filter label:first-child{grid-column:auto}.cv-job-bottom{align-items:flex-start;flex-direction:column}}
      `}</style>

      <div className="eyebrow">CORBIN NEXTGEN / OPPORTUNITIES</div>
      <section className="cv-jobs-hero">
        <div className="cv-jobs-kicker">Learning · Education · Careers · Lifelong growth</div>
        <h1>Every generation deserves a next step.</h1>
        <p>Explore work, HBCU access, college courses and skilled-trade training in one place. Find campus opportunities across Virginia, local courses throughout Greater Richmond, and remote career options nationwide. Whether someone is choosing a first career, returning to school, changing industries or earning a new credential, Corbin NextGen is a resource for every stage of life.</p>
        <p className="cv-jobs-kicker">Free to explore · Open to all ages · Eligibility varies by opportunity</p>
      </section>

      <section className="cv-jobs-stats" aria-label="Opportunity coverage">
        <div className="cv-jobs-stat"><strong>{current.length}</strong><span>Current opportunities and learning resources</span></div>
        <div className="cv-jobs-stat"><strong>{hbcuCount}</strong><span>HBCU visits, events and access programs</span></div>
        <div className="cv-jobs-stat"><strong>{learningCount}</strong><span>College courses and technical training resources</span></div>
        <div className="cv-jobs-stat"><strong>{communityCount}</strong><span>Business, lifelong learning and youth resources</span></div>
      </section>

      <div className="cv-section-label">EXPLORE BY PATHWAY</div>
      <h2>Find the next opportunity.</h2>
      <p className="page-lead">The directory is designed for the entire family, from early learning through later-life education. Provider age or eligibility requirements belong to the organization, not Corbin NextGen. Browse freely and confirm requirements before registering.</p>

      <nav className="cv-opportunity-paths" aria-label="Opportunity pathways">
        <Link className="cv-opportunity-path" href="/opportunities?kind=career">
          <strong>Jobs & Internships</strong>
          <span>First jobs, career moves, paid internships and remote roles.</span>
        </Link>
        <Link className="cv-opportunity-path" href="/opportunities?kind=hbcu">
          <strong>HBCU Access</strong>
          <span>Open houses, campus visits, admissions and college-preparation programs.</span>
        </Link>
        <Link className="cv-opportunity-path" href="/opportunities?kind=college_course">
          <strong>College Courses</strong>
          <span>Local college programs, continuing education and professional courses.</span>
        </Link>
        <Link className="cv-opportunity-path" href="/opportunities?kind=trades">
          <strong>Skilled Trades</strong>
          <span>Hands-on training, certifications and earn-while-you-learn pathways.</span>
        </Link>
        <Link className="cv-opportunity-path" href="/opportunities?kind=business">
          <strong>Business & Entrepreneurship</strong>
          <span>Free advising, business workshops, mentorship and startup resources.</span>
        </Link>
        <Link className="cv-opportunity-path" href="/opportunities?kind=lifelong">
          <strong>Lifelong Learning</strong>
          <span>Continuing education, enrichment and learning at every adult stage.</span>
        </Link>
        <Link className="cv-opportunity-path" href="/opportunities?kind=youth">
          <strong>Youth & Family Development</strong>
          <span>Hands-on youth programs, leadership and family learning experiences.</span>
        </Link>
      </nav>

      <div className="cv-section-label">SEARCH THE DIRECTORY</div>
      <form className="cv-jobs-filter" method="get">
        <label>Search opportunities<input name="q" type="search" defaultValue={searchQuery} placeholder="Try Hampton, Excel, electrical, fiber optics..." /></label>
        <label>Location<select name="area" defaultValue={areaFilter || "all"}><option value="all">All locations</option><option value="local">In person / Virginia</option><option value="remote">Remote nationwide</option></select></label>
        <label>Age guidance<input name="age" type="number" min="5" max="120" defaultValue={ageFilter} placeholder="Any age (5–120)" /></label>
        <label>Pathway<select name="kind" defaultValue={kindFilter}><option value="all">All pathways</option><option value="career">Jobs & internships</option><option value="job">Jobs only</option><option value="internship">Internships</option><option value="apprenticeship">Apprenticeships</option><option value="program">Career programs</option><option value="hbcu">HBCU access & events</option><option value="college_course">College courses</option><option value="trades">Skilled trades & training</option><option value="business">Business & entrepreneurship</option><option value="lifelong">Lifelong learning</option><option value="youth">Youth & family development</option></select></label>
        <button type="submit">Search</button>
      </form>

      {error ? <div className="cv-jobs-empty"><h3>Opportunities are temporarily unavailable.</h3><p>Please try again later.</p></div> : filtered.length ? (
        <div className="cv-jobs-grid">
          {filtered.map((item) => {
            const pay = item.pay_min != null || item.pay_max != null ? money(item.pay_min, item.pay_max, item.pay_period) : null;
            const cost = formatCost(item.cost_min, item.cost_max);
            const dateRange = item.starts_on && item.ends_on
              ? `${formatDate(item.starts_on)} – ${formatDate(item.ends_on)}`
              : formatDate(item.starts_on);
            const destination = item.application_url ?? item.source_url;
            const location = item.location_type === "remote"
              ? "Remote · Nationwide"
              : [item.city, item.region].filter(Boolean).join(", ") || item.country || "Location provided by source";
            return (
              <article className="cv-job-card" key={item.id}>
                <div className="cv-job-top">
                  <span className="cv-job-tag">{kindLabel(item.listing_kind)} · {item.category}</span>
                  {item.featured ? <span className="cv-job-featured">Featured</span> : null}
                </div>
                <h2>{item.title}</h2>
                <div className="cv-job-employer">{item.employer ?? "Provider details in listing"} · {location}</div>
                <p className="cv-job-summary">{item.summary}</p>
                <div className="cv-job-facts">
                  {pay ? <span>{pay}</span> : null}
                  {cost ? <span>Published cost range: {cost}</span> : null}
                  {dateRange ? <span>{dateRange}</span> : null}
                  {item.deadline_on ? <span>Deadline: {formatDate(item.deadline_on)}</span> : null}
                  {item.min_age ? <span>Provider minimum age: {item.min_age}+</span> : null}
                  {item.max_age ? <span>Provider maximum age: {item.max_age}</span> : null}
                  {item.employment_type ? <span>{item.employment_type}</span> : null}
                  {item.schedule ? <span>{item.schedule}</span> : null}
                  {item.experience_level ? <span>{item.experience_level}</span> : null}
                  {item.modality ? <span>{item.modality}</span> : null}
                  {item.school_friendly ? <span>May fit around school</span> : null}
                </div>
                {item.description ? <p className="cv-job-details">{item.description}</p> : null}
                {item.eligibility ? <p className="cv-job-details"><strong>Eligibility:</strong> {item.eligibility}</p> : null}
                {item.cost_note ? <p className="cv-job-details"><strong>Cost & funding:</strong> {item.cost_note}</p> : null}
                {item.credential ? <p className="cv-job-details"><strong>Credential / outcome:</strong> {item.credential}</p> : null}
                <div className="cv-job-bottom">
                  <span className="cv-job-note">Source: {item.source_name ?? "Provider"} · Checked {item.last_verified_at ? new Date(item.last_verified_at).toLocaleDateString("en-US") : "date unavailable"}</span>
                  {destination ? <a href={destination} target="_blank" rel="noopener noreferrer">View official details</a> : <span className="cv-job-note">Contact the provider for current details</span>}
                </div>
              </article>
            );
          })}
        </div>
      ) : <div className="cv-jobs-empty"><h3>No matching opportunities found.</h3><p>Try broadening your filters or clearing your search.</p></div>}

      <section className="cv-jobs-safety">
        <strong>Use the source before making a decision</strong>
        <p>Listings link to official provider pages or employer career sources. A source check is not an endorsement or a guarantee that registration, a vacancy or a seat remains available. Confirm dates, tuition, financial aid, credentials, eligibility and application requirements directly with the institution or employer.</p>
        <p>For applicants under 18, work-hour, task and permit rules may apply. In Virginia, workers under 16 generally need an employment certificate and face additional restrictions. Discuss applications, campus visits and transportation with a parent or trusted adult.</p>
      </section>
      <p className="cv-job-note">Corbin NextGen is a free public resource for the entire Corbin family and community. Age recommendations are guidance only; the provider sets actual admissions, work, funding and training eligibility.</p>
      <p className="cv-job-note"><Link href="/nextgen">Explore free Corbin NextGen learning and development</Link>.</p>
    </main>
  );
}
