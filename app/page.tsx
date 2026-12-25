import Image from "next/image";
import Link from "next/link";

const mission = [
  ["01", "Build wealth"],
  ["02", "Educate"],
  ["03", "Develop people"],
  ["04", "Give back"],
  ["05", "Preserve legacy"],
  ["06", "Create impact"],
];

const ventures = [
  {
    number: "01",
    name: "HiFi Da Plug",
    category: "Technology & electronics",
    descriptor: "Your plug for all things electronics.",
    copy: "Mobile devices, accessories, audio, gaming and everyday technology.",
    href: "https://www.hifidaplug.com",
    external: true,
    mark: "H",
    tone: "hifi",
  },
  {
    number: "02",
    name: "The Sweet Shop",
    category: "Mobile treats & experiences",
    descriptor: "A little sweetness on the go.",
    copy: "A mobile treat truck bringing sweet treats and a welcoming experience to the community.",
    href: "https://www.thesweetshoptruck.com",
    external: true,
    mark: "S",
    tone: "sweet",
  },
  {
    number: "03",
    name: "Rich City League",
    category: "Sports, culture & community",
    descriptor: "Competition. Culture. Community.",
    copy: "A sports and entertainment platform built around competition, connection and local talent.",
    href: "https://www.rich-city-league.com",
    external: true,
    mark: "R",
    tone: "rich-city",
  },
  {
    number: "04",
    name: "Corbin NextGen",
    category: "Education & development",
    descriptor: "Knowledge for every generation.",
    copy: "Lifelong learning in financial capability, enterprise, leadership and personal development.",
    href: "/nextgen",
    external: false,
    mark: "N",
    tone: "nextgen",
  },
];

const divisions = [
  ["01", "Corbin Ventures", "Enterprise development and the stewardship of operating businesses."],
  ["02", "Corbin Capital", "Investment strategy, real estate and productive assets."],
  ["03", "Corbin NextGen", "Education, leadership and lifelong personal development."],
  ["04", "Corbin Foundation", "Philanthropy, scholarships and community impact."],
  ["05", "Corbin Family Office", "Financial administration, records and continuity planning."],
  ["06", "Corbin Family Council", "Family governance, shared direction and accountability."],
];

function BrandMark() {
  return (
    <Link className="legacy-brand" href="/" aria-label="Corbin Ventures home">
      <span className="legacy-brand-seal">
        <Image src="/corbin-seal-mark.svg" alt="" width={54} height={54} priority />
      </span>
      <span className="legacy-brand-copy">
        <strong>CORBIN VENTURES</strong>
        <small>THE CORBIN FAMILY LEGACY</small>
      </span>
    </Link>
  );
}

function VentureCard({ venture }: { venture: (typeof ventures)[number] }) {
  const content = (
    <>
      <div className="legacy-venture-art">
        <span className="legacy-venture-number">{venture.number} / PORTFOLIO</span>
        <span className="legacy-venture-monogram">{venture.mark}</span>
        <span className="legacy-venture-type">{venture.category}</span>
      </div>
      <div className="legacy-venture-copy">
        <span className="legacy-eyebrow">{venture.descriptor}</span>
        <h3>{venture.name}</h3>
        <p>{venture.copy}</p>
        <span className="legacy-venture-link">
          {venture.external ? "Visit website" : "Explore NextGen"}
          <span aria-hidden="true">↗</span>
        </span>
      </div>
    </>
  );

  return venture.external ? (
    <a className={`legacy-venture-card ${venture.tone}`} href={venture.href} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  ) : (
    <Link className={`legacy-venture-card ${venture.tone}`} href={venture.href}>
      {content}
    </Link>
  );
}

export default function Home() {
  return (
    <main className="legacy-home" id="top">
      <header className="legacy-header">
        <BrandMark />
        <nav className="legacy-main-nav" aria-label="Main navigation">
          <Link href="/#about">About</Link>
          <Link href="/about">Our approach</Link>
          <Link href="/portfolio">Ventures</Link>
          <Link href="/opportunities">Opportunities</Link>
          <Link href="/nextgen">NextGen</Link>
          <Link href="/foundation">Foundation</Link>
          <Link href="/announcements">News</Link>
        </nav>
        <details className="legacy-mobile-menu">
          <summary>Menu</summary>
          <nav aria-label="Mobile main navigation">
            <Link href="/#about">About</Link>
            <Link href="/about">Our approach</Link>
            <Link href="/portfolio">Ventures</Link>
            <Link href="/opportunities">Opportunities</Link>
            <Link href="/nextgen">NextGen</Link>
            <Link href="/foundation">Foundation</Link>
            <Link href="/announcements">News</Link>
          </nav>
        </details>
        <Link className="legacy-portal-link" href="/login">Member portal <span aria-hidden="true">↗</span></Link>
      </header>

      <section className="legacy-hero">
        <div
          className="legacy-hero-image"
          role="img"
          aria-label="A formal family portrait representing a multigenerational Black family and its shared legacy"
        />
        <div className="legacy-hero-overlay" />
        <div className="legacy-hero-content">
          <div className="legacy-eyebrow">A MULTIGENERATIONAL FAMILY INSTITUTION</div>
          <h1>A Black Family Enterprise for <em>Generational Wealth.</em></h1>
          <p>
            Built on ownership. Guided by education. Strengthened by family.
            Designed to create opportunity that reaches beyond our lifetime.
          </p>
          <div className="legacy-hero-actions">
            <Link className="legacy-button" href="/about">Our approach <span aria-hidden="true">↗</span></Link>
            <Link className="legacy-outline-link" href="/portfolio">Explore our ventures <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <div className="legacy-hero-caption">
          <span>LOVE · HONOR · RESPECT · INTEGRITY</span>
          <span>OWNERSHIP · STEWARDSHIP · LEGACY</span>
        </div>
        <div className="legacy-hero-index">THE CORBIN FAMILY LEGACY <span>01 — 06</span></div>
      </section>

      <section className="legacy-mission-ribbon" aria-label="Our mission">
        {mission.map(([number, label]) => (
          <div className="legacy-mission-item" key={number}>
            <span>{number}</span>
            <strong>{label}</strong>
          </div>
        ))}
      </section>

      <section className="legacy-introduction" id="about">
        <div className="legacy-section-index">
          <span className="legacy-eyebrow">THE BIGGER PICTURE</span>
          <span className="legacy-index-number">01 / OUR VISION</span>
        </div>
        <div className="legacy-intro-copy">
          <h2>More than a business portfolio. <em>A family institution.</em></h2>
          <p>
            Corbin Ventures exists to help build a stronger foundation for the
            generations that follow. Our vision brings enterprise, capital,
            education, family development and responsible stewardship into one
            coordinated direction.
          </p>
          <p>
            We believe the most enduring legacy is not simply what a family
            accumulates. It is what each generation learns to build, protect,
            improve and pass forward.
          </p>
          <Link className="legacy-text-link" href="/about">Discover the Corbin approach <span>→</span></Link>
        </div>
      </section>

      <section className="legacy-approach">
        <div className="legacy-section-heading">
          <div>
            <span className="legacy-eyebrow">A STANDARD FOR GENERATIONS</span>
            <h2>Our approach is rooted in <em>purpose.</em></h2>
          </div>
          <p>
            Lasting wealth is built with intention—and sustained by people who
            understand the responsibility that comes with it.
          </p>
        </div>
        <div className="legacy-approach-grid">
          <article><span>01</span><h3>Build wealth</h3><p>Create productive assets, responsible businesses and a foundation that can withstand change.</p></article>
          <article><span>02</span><h3>Educate</h3><p>Make knowledge, financial understanding and cultural history part of lifelong family practice.</p></article>
          <article><span>03</span><h3>Develop people</h3><p>Prepare capable leaders, thoughtful decision-makers and confident stewards at every age.</p></article>
          <article><span>04</span><h3>Give back</h3><p>Use enterprise, relationships and resources to create meaningful opportunity beyond ourselves.</p></article>
        </div>
      </section>

      <section className="legacy-ventures" id="ventures">
        <div className="legacy-section-heading">
          <div>
            <span className="legacy-eyebrow">THE FAMILY PORTFOLIO</span>
            <h2>Independent ventures. <em>Shared direction.</em></h2>
          </div>
          <p>
            Distinct brands with their own purpose, identity and operating focus.
            Explore the businesses and programs connected to our broader vision.
          </p>
        </div>
        <div className="legacy-venture-grid">
          {ventures.map((venture) => <VentureCard key={venture.number} venture={venture} />)}
        </div>
        <Link className="legacy-all-ventures" href="/portfolio">View the family portfolio <span>→</span></Link>
      </section>

      <section className="legacy-divisions">
        <div className="legacy-section-heading">
          <div>
            <span className="legacy-eyebrow">THE FAMILY INSTITUTION</span>
            <h2>Six divisions. <em>One legacy.</em></h2>
          </div>
          <p>
            Each division has a distinct responsibility, connected by a common
            commitment to family progress and accountable stewardship.
          </p>
        </div>
        <div className="legacy-division-grid">
          {divisions.map(([number, name, copy]) => (
            <article key={number}>
              <span>{number} / DIVISION</span>
              <h3>{name}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
        <p className="legacy-disclaimer">
          Family participation, legal ownership, employment, voting eligibility
          and inheritance are separate matters. Each is documented through the
          appropriate records and governing processes.
        </p>
      </section>

      <section className="legacy-closing">
        <div className="legacy-closing-mark">C</div>
        <span className="legacy-eyebrow">THE CORBIN STANDARD</span>
        <h2>Legacy. Ownership. <em>Opportunity.</em></h2>
        <p>
          Love. Honor. Respect. Integrity. Family. Loyalty. Ownership. Power.
          A standard of excellence carried forward through action.
        </p>
        <Link className="legacy-button" href="/about">Read our family approach <span>↗</span></Link>
      </section>

      <footer className="legacy-footer">
        <BrandMark />
        <span>BUILDING A STRONGER FOUNDATION FOR WHAT COMES NEXT.</span>
        <span>© {new Date().getFullYear()} CORBIN VENTURES LLC</span>
      </footer>
    </main>
  );
}
