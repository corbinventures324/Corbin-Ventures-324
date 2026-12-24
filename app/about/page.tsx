import Link from "next/link";

const principles = [
  {
    number: "01",
    title: "Understand the history.",
    copy: "We study the full record of Black American economic life: enterprise, institution-building and community achievement, alongside dispossession, discriminatory systems and the loss of property and opportunity. History is not a limit on what is possible. It is essential context for making informed decisions and protecting what we build."
  },
  {
    number: "02",
    title: "Build a durable foundation.",
    copy: "We prioritize financial stability, responsible debt, clear records, appropriate insurance and a plan for emergencies. Income matters, but lasting wealth also requires ownership, liquidity, disciplined decisions and the ability to withstand setbacks."
  },
  {
    number: "03",
    title: "Own productive assets.",
    copy: "We work toward ownership in businesses, real estate, land, intellectual property and diversified investments. We distinguish a job from an enterprise, revenue from profit, and an asset from an obligation. We favor businesses and investments with sound economics, documented ownership and a credible path to long-term value."
  },
  {
    number: "04",
    title: "Protect and organize what we build.",
    copy: "We use appropriate legal entities, contracts, insurance, accounting, estate documents and succession plans. Structure should serve a real purpose: clarity of ownership, responsible governance, risk management and continuity—not complexity for its own sake."
  },
  {
    number: "05",
    title: "Develop capable stewards.",
    copy: "We treat financial education as a lifelong family practice. Each generation should learn history, money management, business, investing, leadership and responsible decision-making before taking on greater responsibility."
  },
  {
    number: "06",
    title: "Create opportunity beyond ourselves.",
    copy: "We build relationships with educators, entrepreneurs, financial institutions and community organizations. Family progress should create pathways for others through mentorship, education, responsible enterprise and sustained community investment."
  }
];

const generations = [
  {
    label: "THE FOUNDING GENERATION",
    title: "Establish the foundation.",
    copy: "Create the first durable assets, build capable businesses, document ownership, establish sound financial practices and put governance and succession systems in place."
  },
  {
    label: "THE EXPANSION GENERATION",
    title: "Strengthen and expand.",
    copy: "Professionalize operations, diversify assets, develop new leaders, improve the family capital base and extend the reach of the institutions already established."
  },
  {
    label: "THE STEWARDSHIP GENERATION",
    title: "Preserve and advance.",
    copy: "Protect institutional integrity, renew the portfolio, educate future leaders and ensure that the next generation inherits both opportunity and the knowledge to use it responsibly."
  }
];

const pillars = [
  ["Corbin Ventures", "Develops and oversees operating businesses and entrepreneurial opportunities."],
  ["Corbin Capital", "Organizes investment strategy, real estate, land and productive assets."],
  ["Corbin NextGen", "Builds financial capability, education, mentorship and leadership across the lifespan."],
  ["Corbin Foundation", "Coordinates charitable programs, scholarships and community impact."],
  ["Corbin Family Office", "Supports financial administration, records, risk management and continuity planning."],
  ["Corbin Family Council", "Provides a forum for family governance, shared strategy and accountability."]
];

export default function About() {
  return (
    <main className="wrap section">
      <Link href="/">Return to The Corbin Family Legacy</Link>

      <div className="eyebrow">OUR APPROACH / A LONG VIEW</div>
      <h1>We are building more than wealth. We are building the capacity to carry it forward.</h1>
      <p className="page-lead">
        The Corbin Family Legacy is grounded in a simple conviction: lasting progress comes from combining ownership, education, sound institutions and responsible stewardship. Our aim is to help each generation begin with a stronger foundation—and leave the next with even greater opportunity.
      </p>

      <section className="interior-feature-row">
        <div>
          <div className="eyebrow">OUR POINT OF VIEW</div>
          <h2>From individual success<br /><em>to enduring ownership.</em></h2>
        </div>
        <p>
          A high income is not, by itself, generational wealth. Wealth becomes more durable when income is converted into productive assets, ownership is clearly documented, risks are managed, knowledge is shared and leadership can continue beyond one individual. We focus on the systems that make that possible.
        </p>
      </section>

      <section className="interior-feature-row">
        <div>
          <div className="eyebrow">HISTORY AS CONTEXT</div>
          <h2>Know what came before.<br /><em>Build with intention.</em></h2>
        </div>
        <p>
          The history of Black America includes extraordinary entrepreneurship, mutual aid, land ownership, education and institution-building. It also includes enslavement, exclusion from financial opportunity, discriminatory lending, racial violence, displacement and the destruction or loss of Black-owned property and businesses. We study both realities. The lesson is not to build from fear, but to understand why ownership, clear title, diversified assets, legal protection, strong records and resilient institutions matter.
        </p>
      </section>

      <section className="interior-feature-row">
        <div>
          <div className="eyebrow">THE CORBIN STANDARD</div>
          <h2>What it means<br /><em>to be a Corbin.</em></h2>
        </div>
        <p>
          Being a Corbin is more than carrying a family name. It means carrying a responsibility: to treat one another with love, uphold our word, respect the dignity of others, protect the family bond and contribute something meaningful to the generations that follow. Our name should stand for character before status, service alongside success, and the discipline to do what is right even when no one is watching.
        </p>
      </section>

      <section className="interior-feature-row">
        <div>
          <div className="eyebrow">OUR FAMILY VALUES</div>
          <h2>The principles<br /><em>that hold us together.</em></h2>
        </div>
        <p>
          These values are not slogans or privileges reserved for a few. They are standards every member is encouraged to practice, teach and pass forward. They shape how we treat family, how we conduct business, how we resolve disagreements and how we represent the Corbin name in the world.
        </p>
      </section>

      <section className="interior-grid">
        <article className="interior-card">
          <span>01 / LOVE</span>
          <h3>Lead with love.</h3>
          <p>Show genuine care, compassion and patience. Make room for one another, protect the well-being of the family and let love guide our actions without excusing harmful behavior.</p>
        </article>
        <article className="interior-card">
          <span>02 / HONOR</span>
          <h3>Keep your word.</h3>
          <p>Act in a way that brings dignity to the family name. Be accountable for your choices, recognize those who came before us and do not trade principle for convenience.</p>
        </article>
        <article className="interior-card">
          <span>03 / RESPECT</span>
          <h3>Recognize every person&apos;s dignity.</h3>
          <p>Listen, speak thoughtfully, respect differences and treat elders, children, relatives, partners and neighbors with consideration. Respect is earned through conduct and given through basic human dignity.</p>
        </article>
        <article className="interior-card">
          <span>04 / INTEGRITY</span>
          <h3>Do right when it is difficult.</h3>
          <p>Be truthful, transparent and consistent. Keep family and business dealings ethical, own mistakes, honor commitments and never use the family name to excuse wrongdoing.</p>
        </article>
        <article className="interior-card">
          <span>05 / FAMILY</span>
          <h3>Protect the bond. Build the future.</h3>
          <p>Make time for one another, preserve our stories and traditions, support each other&apos;s growth and create a family culture where every generation has a place and a responsibility.</p>
        </article>
        <article className="interior-card">
          <span>06 / LOYALTY</span>
          <h3>Stand together with principle.</h3>
          <p>Be dependable and present through both achievement and hardship. Loyalty means honest support and accountability—not silence, blind allegiance or protecting conduct that harms others.</p>
        </article>
        <article className="interior-card">
          <span>07 / OWNERSHIP</span>
          <h3>Take responsibility. Build assets.</h3>
          <p>Own our decisions, our education and our future. Pursue businesses, property, knowledge and productive assets, while understanding that ownership brings duties to manage, protect and develop what we hold.</p>
        </article>
        <article className="interior-card">
          <span>08 / POWER</span>
          <h3>Build power with purpose.</h3>
          <p>We understand power as the ability to shape our future through knowledge, economic ownership, strong institutions, collective action and capable leadership. Power is not domination; it is agency, protection and the capacity to create opportunity.</p>
        </article>
      </section>

      <section className="interior-feature-row">
        <div>
          <div className="eyebrow">BLACK EXCELLENCE</div>
          <h2>Excellence is a practice.<br /><em>Progress is shared.</em></h2>
        </div>
        <p>
          We honor the breadth of Black achievement and the generations who built businesses, schools, professional networks, cultural institutions, movements and communities—often while facing barriers designed to limit their opportunity. Black excellence, to us, is not perfection or comparison. It is the pursuit of knowledge, mastery, creativity, self-determination and meaningful contribution, while opening doors for others.
        </p>
      </section>

      <section className="interior-grid">
        <article className="interior-card">
          <span>EDUCATION & WISDOM</span>
          <h3>Stay curious. Become capable.</h3>
          <p>Value learning at every age, financial literacy, critical thinking, cultural knowledge and the wisdom to make informed decisions.</p>
        </article>
        <article className="interior-card">
          <span>DISCIPLINE & RESILIENCE</span>
          <h3>Prepare, persist and adapt.</h3>
          <p>Practice consistency, patience and courage. Learn from setbacks without allowing them to define the limits of our future.</p>
        </article>
        <article className="interior-card">
          <span>SELF-DETERMINATION</span>
          <h3>Shape our own direction.</h3>
          <p>Develop the confidence, skills and resources to make independent choices, create opportunity and participate fully in decisions that affect our lives.</p>
        </article>
        <article className="interior-card">
          <span>ENTREPRENEURSHIP & INNOVATION</span>
          <h3>Create, solve and build.</h3>
          <p>Encourage enterprise, invention, professional excellence and the thoughtful use of technology to solve real problems and create lasting value.</p>
        </article>
        <article className="interior-card">
          <span>CULTURE & IDENTITY</span>
          <h3>Know our story. Carry it forward.</h3>
          <p>Honor Black history, heritage, art, traditions and contributions while making space for new ideas and the voices of future generations.</p>
        </article>
        <article className="interior-card">
          <span>SERVICE & COLLECTIVE UPLIFT</span>
          <h3>Make progress reach further.</h3>
          <p>Mentor, collaborate, invest in community and use our skills and resources to help create opportunity beyond our immediate household.</p>
        </article>
      </section>

      <section className="interior-grid">
        <article className="interior-card">
          <span>HISTORY</span>
          <h3>Learn from achievement and adversity.</h3>
          <p>We preserve family and community history, examine the forces that shaped access to wealth, and recognize the people and institutions that created opportunity.</p>
        </article>
        <article className="interior-card">
          <span>OWNERSHIP</span>
          <h3>Build assets that can endure.</h3>
          <p>We value businesses, property, investments, intellectual property, education and relationships that can create lasting economic and human value.</p>
        </article>
        <article className="interior-card">
          <span>STEWARDSHIP</span>
          <h3>Prepare people, not just paperwork.</h3>
          <p>We believe every generation should understand the responsibilities that come with ownership and have the skills to lead with integrity.</p>
        </article>
      </section>

      <section className="interior-feature-row">
        <div>
          <div className="eyebrow">THE WAY WE WORK</div>
          <h2>Six principles.<br /><em>One disciplined approach.</em></h2>
        </div>
        <p>
          We do not measure progress only by a headline net-worth number. We look at the quality of the assets, the strength of the operating systems, the clarity of ownership, the resilience of the family balance sheet and the readiness of the people entrusted to lead.
        </p>
      </section>

      <section className="interior-grid">
        {principles.map((item) => (
          <article className="interior-card" key={item.number}>
            <span>{item.number} / OUR PRINCIPLES</span>
            <h3>{item.title}</h3>
            <p>{item.copy}</p>
          </article>
        ))}
      </section>

      <section className="interior-feature-row">
        <div>
          <div className="eyebrow">THE FAMILY ENTERPRISE</div>
          <h2>One family vision.<br /><em>Distinct responsibilities.</em></h2>
        </div>
        <p>
          The family platform connects six complementary divisions. Each has a defined purpose, while ownership, authority and legal responsibility remain documented in the appropriate governing records. The structure is designed to coordinate family progress—not to imply that every division is a separate legal entity or that family membership automatically confers business ownership.
        </p>
      </section>

      <section className="interior-grid">
        {pillars.map(([name, copy], index) => (
          <article className="interior-card" key={name}>
            <span>{String(index + 1).padStart(2, "0")} / FAMILY DIVISION</span>
            <h3>{name}</h3>
            <p>{copy}</p>
          </article>
        ))}
      </section>

      <section className="interior-feature-row">
        <div>
          <div className="eyebrow">A THREE-GENERATION HORIZON</div>
          <h2>Build for the people<br /><em>who come after us.</em></h2>
        </div>
        <p>
          We plan beyond a single founder, business cycle or decade. The roles of each generation will differ, but the responsibility remains connected: create a foundation, strengthen it, and pass forward both opportunity and the ability to steward it.
        </p>
      </section>

      <section className="interior-grid">
        {generations.map((item, index) => (
          <article className="interior-card" key={item.label}>
            <span>{String(index + 1).padStart(2, "0")} / {item.label}</span>
            <h3>{item.title}</h3>
            <p>{item.copy}</p>
          </article>
        ))}
      </section>

      <section className="interior-feature-row">
        <div>
          <div className="eyebrow">WHAT WE MEASURE</div>
          <h2>Progress must be<br /><em>visible and accountable.</em></h2>
        </div>
        <div>
          <p>Our long-term measures include:</p>
          <ul>
            <li>Financial resilience, liquidity and responsible debt levels.</li>
            <li>Documented ownership and diversified productive assets.</li>
            <li>Healthy business cash flow and credible succession plans.</li>
            <li>Education, mentorship and demonstrated leadership capability.</li>
            <li>Clear governance, reliable records and responsible community impact.</li>
          </ul>
        </div>
      </section>

      <section className="interior-feature-row">
        <div>
          <div className="eyebrow">OUR COMMITMENT</div>
          <h2>Not simply something<br /><em>to inherit. Something to steward.</em></h2>
        </div>
        <p>
          We are not pursuing wealth for status or accumulation alone. We are working toward a family institution that can create opportunity, preserve knowledge, protect what has been built and contribute meaningfully to the communities around us. Every generation should have the tools to build—and the responsibility to leave the foundation stronger.
        </p>
      </section>

      <div className="interior-feature-row">
        <div>
          <div className="eyebrow">CONTINUE THE JOURNEY</div>
          <h2>Learn. Build. Protect.<br /><em>Pass it forward.</em></h2>
        </div>
        <div>
          <p>Explore the educational resources and family divisions that put this approach into practice.</p>
          <p><Link href="/legacy">Explore the Generational Wealth resource center →</Link></p>
          <p><Link href="/divisions">Explore the six family divisions →</Link></p>
          <p><Link href="/nextgen">Explore Corbin NextGen →</Link></p>
        </div>
      </div>

      <p className="cv-legacy-disclaimer">
        The Corbin Family Legacy describes a long-term family vision, not a representation of current family wealth, assets, ownership, legal status or guaranteed outcomes. Educational content is general information, not individualized legal, tax, accounting, insurance or investment advice. Legal structures, financial decisions and transfers should be reviewed with appropriately qualified professionals.
      </p>
    </main>
  );
}
