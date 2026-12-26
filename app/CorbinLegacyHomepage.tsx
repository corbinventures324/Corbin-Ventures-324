"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import "./corbin-home.css";

const divisions = [
  { name: "Corbin Ventures", mark: "CV", short: "Business ownership & operations", detail: "Operating businesses, entrepreneurship and enterprise building." },
  { name: "Corbin Capital", mark: "CC", short: "Investments & wealth growth", detail: "Investments, real estate, assets and long-term wealth." },
  { name: "Corbin NextGen", mark: "NG", short: "Training, education & lifelong development", detail: "Learning, leadership and practical skills across generations." },
  { name: "Corbin Foundation", mark: "CF", short: "Philanthropy & community impact", detail: "Giving, scholarships and meaningful community investment." },
  { name: "Corbin Family Office", mark: "FO", short: "Financial administration & asset management", detail: "Family financial administration, stewardship and planning." },
  { name: "Corbin Family Council", mark: "FC", short: "Governance, values & legacy preservation", detail: "Family governance, shared standards and continuity." }
];

const ventures = [
  { name: "HiFi Wireless", label: "Technology & mobile services", mark: "H" },
  { name: "Rich City Hoops", label: "Sports, culture & community", mark: "R" },
  { name: "The Sweet Shop", label: "A family-owned treat experience", mark: "S" },
  { name: "Lavender Love", label: "A consumer brand built with care", mark: "L" }
];

export default function CorbinLegacyHomepage() {
  const [phase, setPhase] = useState("gate");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (phase !== "unlock") return;
    const timer = window.setTimeout(() => setPhase("inside"), 1900);
    return () => window.clearTimeout(timer);
  }, [phase]);

  return (
    <main className="cl-site">
      {phase === "gate" && (
        <section className="cl-gate" aria-label="The Corbin Legacy vault entrance">
          <div className="cl-gate-atmosphere" />
          <div className="cl-gate-door" aria-hidden="true" />
          <div className="cl-gate-copy">
            <div className="cl-overline">A FAMILY ENTERPRISE</div>
            <h1>THE<br />CORBIN<br />LEGACY</h1>
            <p>A FAMILY ENTERPRISE<br />BUILT FOR<br />GENERATIONS</p>
            <button type="button" className="cl-enter" onClick={() => setPhase("unlock")}>ENTER THE VAULT</button>
          </div>
          <div className="cl-gate-foot">ONE FAMILY <span /> ONE STANDARD <span /> ONE LEGACY</div>
        </section>
      )}

      {phase === "unlock" && (
        <section className="cl-unlock" aria-label="Vault unlocking sequence">
          <div className="cl-unlock-image" />
          <div className="cl-unlock-caption">ACCESS GRANTED <span /> ENTERING THE CORBIN LEGACY</div>
        </section>
      )}

      {phase === "inside" && (
        <div className="cl-interior">
          <header className="cl-nav">
            <Link href="/" className="cl-brand" aria-label="Corbin Legacy home">
              <Image src="/corbin-seal-mark.svg" alt="" width={58} height={58} priority />
              <span>CORBIN<small>LEGACY</small></span>
            </Link>
            <button className="cl-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="cl-main-nav" onClick={() => setMenuOpen(v => !v)}>{menuOpen ? "CLOSE" : "MENU"}</button>
            <nav id="cl-main-nav" className={menuOpen ? "cl-links is-open" : "cl-links"} aria-label="Main navigation">
              <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
              <Link href="/about" onClick={() => setMenuOpen(false)}>Our Legacy</Link>
              <Link href="/divisions" onClick={() => setMenuOpen(false)}>Divisions</Link>
              <Link href="/nextgen" onClick={() => setMenuOpen(false)}>Training Hub</Link>
              <Link href="/opportunities" onClick={() => setMenuOpen(false)}>Resources</Link>
              <Link href="/membership/apply" onClick={() => setMenuOpen(false)}>Membership</Link>
            </nav>
            <Link className="cl-family-access" href="/login">Family Access</Link>
          </header>

          <section className="cl-room" aria-label="The Corbin Legacy homepage">
            <div className="cl-room-art" aria-hidden="true" />
            <div className="cl-room-live-copy">
              <p>THE CORBIN LEGACY</p>
              <h1>BUILDING WEALTH<br />BUILDING PEOPLE<br />BUILDING GENERATIONS</h1>
              <div>BUSINESS <i /> EDUCATION <i /> FAMILY <i /> COMMUNITY <i /> LEGACY</div>
              <span><Link href="/about">OUR APPROACH</Link><Link href="/membership/apply">BECOME A MEMBER</Link></span>
            </div>
            <h1 className="cl-sr-only">The Corbin Legacy — Building Wealth, Building People, Building Generations</h1>
            <Link className="cl-hotspot cl-hotspot-approach" href="/about" aria-label="Our approach" />
            <Link className="cl-hotspot cl-hotspot-member" href="/membership/apply" aria-label="Become a member" />
          </section>

          <section className="cl-division-showcase" aria-label="Our six divisions">
            <h2 className="cl-sr-only">Our divisions</h2>
            <div className="cl-division-art" aria-hidden="true" />
            <div className="cl-division-hotspots">
              {divisions.map((division, index) => (
                <Link key={division.name} href="/divisions" aria-label={division.name + ": " + division.detail} title={division.name} />
              ))}
            </div>
            <div className="cl-division-mobile">
              {divisions.map((division, index) => (
                <Link href="/divisions" className="cl-division-card" key={division.name}>
                  <div className="cl-division-card-top"><span>0{index + 1}</span><small>DIVISION</small></div>
                  <span className="cl-division-mark" aria-hidden="true">{division.mark}</span>
                  <h3>{division.name}</h3>
                  <p>{division.short}</p>
                  <b>EXPLORE DIVISION <i aria-hidden="true">↗</i></b>
                </Link>
              ))}
            </div>
          </section>

          <section className="cl-purpose">
            <div className="cl-section-kicker">THE PURPOSE <span /> ONE FAMILY. ONE VISION.</div>
            <div className="cl-purpose-grid">
              <h2>A legacy is not<br />what we leave behind.<br /><em>It is what we build forward.</em></h2>
              <div>
                <p>The Corbin Family Legacy is a multigenerational family enterprise built to connect ownership, education, stewardship, philanthropy and governance. We are creating the structure, knowledge and opportunity that allow each generation to begin stronger than the last.</p>
                <Link className="cl-text-link" href="/about">DISCOVER OUR APPROACH <span>↗</span></Link>
              </div>
            </div>
          </section>

          <section className="cl-portfolio">
            <div className="cl-section-kicker">THE PORTFOLIO <span /> INDEPENDENT VENTURES. SHARED PURPOSE.</div>
            <div className="cl-portfolio-heading">
              <h2>Enterprise with<br /><em>purpose and direction.</em></h2>
              <p>Distinct brands. A shared standard of excellence, ownership and meaningful work.</p>
            </div>
            <div className="cl-venture-grid">
              {ventures.map(venture => (
                <Link href="/portfolio" className="cl-venture-card" key={venture.name}>
                  <span>{venture.mark}</span>
                  <small>{venture.label}</small>
                  <h3>{venture.name}</h3>
                  <b>VIEW VENTURE ↗</b>
                </Link>
              ))}
            </div>
          </section>

          <section className="cl-nextgen">
            <div className="cl-nextgen-mark"><span>THE FUTURE IS BUILT</span><strong>NEXT<br />GEN</strong></div>
            <div className="cl-nextgen-copy">
              <div className="cl-section-kicker">THE NEXT GENERATION</div>
              <h2>Prepare the people<br />who will carry it forward.</h2>
              <p>Corbin NextGen develops knowledge, leadership, financial understanding and practical skills through lifelong, age-appropriate learning.</p>
              <Link href="/nextgen">ENTER THE TRAINING HUB <span>↗</span></Link>
            </div>
          </section>

          <section className="cl-standard">
            <div className="cl-section-kicker">THE CORBIN STANDARD</div>
            <h2>LOVE. HONOR. RESPECT.<br />INTEGRITY. FAMILY. LOYALTY.<br /><em>OWNERSHIP. POWER. PURPOSE.</em></h2>
            <p>Our values are expectations for how we lead, how we build, how we treat one another and how we represent the family.</p>
          </section>

          <footer className="cl-footer">
            <div className="cl-footer-brand"><Image src="/corbin-seal-mark.svg" alt="" width={54} height={54} /><span>THE CORBIN LEGACY</span></div>
            <p>BUILDING WEALTH. BUILDING PEOPLE. BUILDING GENERATIONS.</p>
            <div><Link href="/about">OUR APPROACH</Link><Link href="/portfolio">VENTURES</Link><Link href="/login">FAMILY ACCESS</Link></div>
            <small>© {new Date().getFullYear()} THE CORBIN FAMILY LEGACY. ALL RIGHTS RESERVED.</small>
          </footer>
        </div>
      )}
    </main>
  );
}
