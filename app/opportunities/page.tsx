import Link from "next/link";
import { createClient } from "@/utils/supabase/server";

type SearchParams = Promise<{ q?: string; area?: string; age?: string; kind?: string }>;

const money = (min: number | null, max: number | null, period: string | null) => {
  if (min == null && max == null) return "Pay not listed";
  const amount = min != null && max != null && min !== max ? `$${min.toFixed(2)}–$${max.toFixed(2)}` : `$${(min ?? max ?? 0).toFixed(2)}`;
  return period === "hour" ? `${amount}/hour` : period ? `${amount} / ${period}` : amount;
};

export default async function Opportunities({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: listings, error } = await (supabase as any)
    .from("opportunities")
    .select("id,title,summary,description,category,employer,location_type,city,region,country,min_age,max_age,pay_min,pay_max,pay_period,employment_type,schedule,experience_level,school_friendly,application_url,source_url,source_name,listing_kind,last_verified_at,expires_at,featured")
    .eq("status", "published")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });

  const today = new Date();
  const current = (listings ?? []).filter((item) => !item.expires_at || new Date(item.expires_at) > today);
  const filtered = current.filter((item) => {
    const q = (params.q ?? "").trim().toLowerCase();
    const matchesQuery = !q || [item.title, item.employer, item.summary, item.category, item.city, item.region].some((value) => String(value ?? "").toLowerCase().includes(q));
    const matchesArea = !params.area || params.area === "all" || (params.area === "local" ? item.location_type !== "remote" : item.location_type === "remote");
    const matchesKind = !params.kind || params.kind === "all" || item.listing_kind === params.kind;
    const age = Number(params.age);
    const matchesAge = !params.age || !Number.isFinite(age) || item.min_age == null || item.min_age <= age;
    return matchesQuery && matchesArea && matchesKind && matchesAge;
  });

  return (
    <main className="wrap section cv-opportunities-page">
      <style>{`
        .cv-opportunities-page{max-width:1180px}
        .cv-jobs-hero{margin:30px 0 28px;padding:clamp(26px,5vw,58px);border-radius:24px;background:linear-gradient(135deg,#101e37 0%,#183d66 58%,#24618b 100%);color:#fff;position:relative;overflow:hidden}
        .cv-jobs-hero:after{content:"";position:absolute;width:340px;height:340px;border:1px solid rgba(255,255,255,.16);border-radius:50%;right:-90px;top:-145px;box-shadow:0 0 0 35px rgba(255,255,255,.035),0 0 0 70px rgba(255,255,255,.025)}
        .cv-jobs-hero>*{position:relative;z-index:1}
        .cv-jobs-hero h1{font-size:clamp(2.5rem,6vw,5rem);line-height:.98;letter-spacing:-.055em;max-width:780px;margin:14px 0}
        .cv-jobs-hero p{max-width:650px;color:rgba(255,255,255,.78);font-size:1.05rem;line-height:1.7}
        .cv-jobs-kicker{font-size:.72rem;letter-spacing:.17em;text-transform:uppercase;font-weight:700;color:#9cc6e6}
        .cv-jobs-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:22px 0 34px}
        .cv-jobs-stat{border:1px solid var(--border,#d9dee6);border-radius:16px;padding:18px 20px;background:var(--card,#fff)}
        .cv-jobs-stat strong{display:block;font-size:1.8rem;letter-spacing:-.04em}
        .cv-jobs-stat span{font-size:.82rem;color:var(--muted,#667085)}
        .cv-jobs-filter{display:grid;grid-template-columns:2fr 1fr 1fr 1fr auto;gap:10px;align-items:end;padding:18px;border:1px solid var(--border,#d9dee6);border-radius:18px;margin:18px 0 24px;background:var(--card,#fff)}
        .cv-jobs-filter label{display:grid;gap:7px;font-size:.76rem;font-weight:650;color:var(--muted,#667085)}
        .cv-jobs-filter input,.cv-jobs-filter select{width:100%;min-height:44px;border:1px solid var(--border,#d0d5dd);border-radius:10px;padding:9px 11px;background:transparent;color:inherit}
        .cv-jobs-filter button{min-height:44px;border:0;border-radius:10px;padding:0 20px;background:#173c63;color:#fff;font-weight:700;cursor:pointer}
        .cv-jobs-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
        .cv-job-card{border:1px solid var(--border,#d9dee6);border-radius:18px;padding:22px;background:var(--card,#fff);display:flex;flex-direction:column;min-height:280px}
        .cv-job-top{display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap}
        .cv-job-tag{font-size:.68rem;letter-spacing:.1em;text-transform:uppercase;font-weight:750;color:#28577e}
        .cv-job-featured{font-size:.68rem;padding:5px 9px;border-radius:99px;background:#eaf2f8;color:#244e70}
        .cv-job-card h2{font-size:1.3rem;letter-spacing:-.025em;margin:14px 0 4px}
        .cv-job-employer{font-size:.9rem;font-weight:650;color:var(--muted,#667085)}
        .cv-job-summary{font-size:.92rem;line-height:1.6;margin:14px 0;color:var(--muted,#475467)}
        .cv-job-facts{display:flex;flex-wrap:wrap;gap:7px;margin:4px 0 16px}
        .cv-job-facts span{font-size:.75rem;padding:6px 9px;border-radius:8px;background:var(--surface-secondary,#f2f4f7);color:var(--muted,#475467)}
        .cv-job-bottom{margin-top:auto;padding-top:14px;border-top:1px solid var(--border,#eaecf0);display:flex;justify-content:space-between;align-items:center;gap:12px}
        .cv-job-bottom a{font-weight:700;color:#20577f;text-decoration:none}
        .cv-job-note{font-size:.72rem;color:var(--muted,#667085);line-height:1.5}
        .cv-jobs-safety{margin:28px 0;padding:20px 22px;border-radius:16px;background:var(--surface-secondary,#f2f4f7);font-size:.88rem;line-height:1.65}
        .cv-jobs-empty{padding:42px 20px;text-align:center;border:1px dashed var(--border,#d0d5dd);border-radius:18px}
        @media(max-width:800px){.cv-jobs-filter{grid-template-columns:1fr 1fr}.cv-jobs-filter label:first-child{grid-column:1/-1}.cv-jobs-grid{grid-template-columns:1fr}}
        @media(max-width:520px){.cv-jobs-stats{grid-template-columns:1fr}.cv-jobs-filter{grid-template-columns:1fr}.cv-jobs-filter label:first-child{grid-column:auto}.cv-job-bottom{align-items:flex-start;flex-direction:column}}
      `}</style>
      <div className="eyebrow">CORBIN NEXTGEN / OPPORTUNITIES</div>
      <section className="cv-jobs-hero">
        <div className="cv-jobs-kicker">Career access · First jobs · Early experience</div>
        <h1>Your next opportunity<br/>starts here.</h1>
        <p>A practical job board for students, young adults and recent graduates. Explore local work across Greater Richmond and remote opportunities from employers across the United States.</p>
        <p className="cv-jobs-kicker">Free to browse · No membership required</p>
      </section>

      <section className="cv-jobs-stats" aria-label="Job board coverage">
        <div className="cv-jobs-stat"><strong>{current.length}</strong><span>Current listings and opportunities</span></div>
        <div className="cv-jobs-stat"><strong>Richmond</strong><span>Richmond · Henrico · Chesterfield</span></div>
        <div className="cv-jobs-stat"><strong>Nationwide</strong><span>Remote opportunities across the U.S.</span></div>
      </section>

      <div className="cv-section-label">FIND YOUR STARTING POINT</div>
      <h2>Explore available opportunities.</h2>
      <p className="page-lead">Filter by location, age guidance and opportunity type. Always confirm the live opening and eligibility details with the employer.</p>

      <form className="cv-jobs-filter" method="get">
        <label>Search roles or employers<input name="q" type="search" defaultValue={params.q ?? ""} placeholder="Try retail, customer service, Wawa..." /></label>
        <label>Location<select name="area" defaultValue={params.area ?? "all"}><option value="all">All locations</option><option value="local">Richmond area</option><option value="remote">Remote nationwide</option></select></label>
        <label>Age<select name="age" defaultValue={params.age ?? ""}><option value="">Any age</option><option value="14">14+</option><option value="15">15+</option><option value="16">16+</option><option value="17">17+</option><option value="18">18+</option><option value="21">21+</option></select></label>
        <label>Opportunity<select name="kind" defaultValue={params.kind ?? "all"}><option value="all">All types</option><option value="job">Jobs</option><option value="internship">Internships</option><option value="apprenticeship">Apprenticeships</option><option value="program">Career programs</option></select></label>
        <button type="submit">Search</button>
      </form>

      {error ? <div className="cv-jobs-empty"><h3>Listings are temporarily unavailable.</h3><p>Please try again later.</p></div> : filtered.length ? (
        <div className="cv-jobs-grid">
          {filtered.map((item) => (
            <article className="cv-job-card" key={item.id}>
              <div className="cv-job-top"><span className="cv-job-tag">{item.category} · {item.location_type === "remote" ? "Remote" : "Local"}</span>{item.featured ? <span className="cv-job-featured">Featured</span> : null}</div>
              <h2>{item.title}</h2>
              <div className="cv-job-employer">{item.employer ?? "Employer details in listing"} · {item.city ? `${item.city}, ` : ""}{item.region ?? item.country}</div>
              <p className="cv-job-summary">{item.summary}</p>
              <div className="cv-job-facts">
                <span>{money(item.pay_min, item.pay_max, item.pay_period)}</span>
                {item.employment_type ? <span>{item.employment_type}</span> : null}
                {item.min_age ? <span>Minimum age reported: {item.min_age}</span> : <span>Check age eligibility</span>}
                {item.school_friendly ? <span>Potentially school-friendly</span> : null}
                {item.experience_level ? <span>{item.experience_level}</span> : null}
              </div>
              {item.description ? <p className="cv-job-note">{item.description}</p> : null}
              <div className="cv-job-bottom">
                <span className="cv-job-note">Source: {item.source_name ?? "Employer"} · Source checked {item.last_verified_at ? new Date(item.last_verified_at).toLocaleDateString("en-US") : "date unavailable"}</span>
                <a href={item.application_url ?? item.source_url ?? "#"} target="_blank" rel="noopener noreferrer">View application details ↗</a>
              </div>
            </article>
          ))}
        </div>
      ) : <div className="cv-jobs-empty"><h3>No matching opportunities found.</h3><p>Try broadening your filters or clearing your search.</p></div>}

      <section className="cv-jobs-safety">
        <strong>Before you apply</strong>
        <p>Listings link to employer career pages or third-party job-search sources. A source check is not an employer endorsement or a guarantee that a vacancy remains open. Confirm the role, pay, location, age minimum, schedule and application deadline directly with the employer. Never pay to apply, share banking passwords, or send sensitive identity documents through an unverified contact.</p>
        <p>For applicants under 18, work-hour, task and permit rules may apply. In Virginia, workers under 16 generally need an employment certificate and face additional restrictions. Discuss applications and transportation with a parent or trusted adult.</p>
      </section>
      <p className="cv-job-note">Employers and community organizations interested in sharing legitimate youth-friendly opportunities can contact Corbin Ventures through the official contact channel. All submitted listings should be reviewed before publication.</p>
      <p className="cv-job-note"><Link href="/nextgen">Explore free Corbin NextGen training</Link> to build resume, interview and workplace skills.</p>
    </main>
  );
}
