"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import "./corbin-home.css";

const divisions = [
  { number: "01", name: "Corbin Ventures", short: "Business ownership and operations" },
  { number: "02", name: "Corbin Capital", short: "Investments and wealth growth" },
  { number: "03", name: "Corbin NextGen", short: "Education and lifelong development" },
  { number: "04", name: "Corbin Foundation", short: "Philanthropy and community impact" },
  { number: "05", name: "Corbin Family Office", short: "Financial administration" },
  { number: "06", name: "Corbin Family Council", short: "Governance and continuity" }
];

const ventures = [
  { name: "HiFi Wireless", label: "Technology and mobile services" },
  { name: "Rich City Hoops", label: "Sports, culture and community" },
  { name: "The Sweet Shop", label: "A family-owned treat experience" },
  { name: "Lavender Love", label: "A consumer brand built with care" }
];

function ArrowUpRight({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function CorbinLegacyHomepage() {
  const [phase, setPhase] = useState("gate");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (phase !== "unlock") return;
    const timer = window.setTimeout(() => setPhase("inside"), 900);
    return () => window.clearTimeout(timer);
  }, [phase]);

  return (
    <main className="cl-site">
      {phase === "gate" && (
        <section className="cl-gate" aria-label="The Corbin Legacy entrance">
          <div className="cl-gate-top">
            <Image src="/corbin-seal-mark.svg" alt="Corbin Legacy seal" width={48} height={48} priority />
            <span>THE CORBIN FAMILY LEGACY</span>
          </div>
          <div className="cl-gate-layout">
            <div className="cl-gate-copy">
              <div className="cl-overline">A FAMILY ENTERPRISE</div>
              <h1>The Corbin<br /><em>Legacy.</em></h1>
              <p className="cl-gate-description">Built with purpose.<br />Strengthened by generations.</p>
              <button type="button" className="cl-enter" onClick={() => setPhase("unlock")}>ENTER THE LEGACY <ArrowRight /></button>
            </div>
            <div className="cl-gate-visual" aria-hidden="true">
              <div className="cl-gate-monogram"><span>C</span></div>
              <div className="cl-gate-image-caption">EST. IN FAMILY · BUILT FOR GENERATIONS</div>
            </div>
          </div>
          <div className="cl-gate-foot"><span>ONE FAMILY</span><i /><span>ONE STANDARD</span><i /><span>ONE LEGACY</span></div>
        </section>
      )}

      {phase === "unlock" && (
        <section className="cl-unlock" aria-label="Entering the Corbin Legacy">
          <div className="cl-unlock-frame" />
          <Image src="/corbin-seal-mark.svg" alt="" width={86} height={86} priority />
          <p>WELCOME TO THE CORBIN LEGACY</p>
          <span>ONE FAMILY · ONE STANDARD · ONE LEGACY</span>
        </section>
      )}

      {phase === "inside" && (
        <div className="cl-interior">
          <header className="cl-nav">
            <Link href="/" className="cl-brand" aria-label="Corbin Legacy home">
              <Image src="/corbin-seal-mark.svg" alt="" width={48} height={48} priority />
              <span>THE CORBIN<small>FAMILY LEGACY</small></span>
            </Link>
            <button className="cl-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="cl-main-nav" onClick={() => setMenuOpen(v => !v)}>{menuOpen ? "CLOSE" : "MENU"}</button>
            <nav id="cl-main-nav" className={menuOpen ? "cl-links is-open" : "cl-links"} aria-label="Main navigation">
              <Link href="/about" onClick={() => setMenuOpen(false)}>Our Legacy</Link>
              <Link href="/divisions" onClick={() => setMenuOpen(false)}>Divisions</Link>
              <Link href="/nextgen" onClick={() => setMenuOpen(false)}>NextGen</Link>
              <Link href="/portfolio" onClick={() => setMenuOpen(false)}>Ventures</Link>
              <Link href="/opportunities" onClick={() => setMenuOpen(false)}>Resources</Link>
            </nav>
            <Link className="cl-family-access" href="/login">Family Access</Link>
          </header>

          <section className="cl-room" aria-label="The Corbin Legacy">
            <div className="cl-room-geometry" aria-hidden="true"><span /><span /><span /></div>
            <div className="cl-room-copy">
              <p className="cl-room-kicker">THE CORBIN FAMILY LEGACY</p>
              <h1>Building wealth.<br />Building people.<br /><em>Building generations.</em></h1>
              <p className="cl-room-description">A family enterprise grounded in ownership, education, stewardship and shared purpose.</p>
              <div className="cl-room-actions"><Link href="/about">OUR APPROACH <ArrowUpRight /></Link><Link href="/membership/apply">BECOME A MEMBER <ArrowUpRight /></Link></div>
            </div>
            <div className="cl-room-index">01 / A SHARED VISION</div>
          </section>

          <section className="cl-division-section">
            <div className="cl-section-heading"><div><span className="cl-eyebrow">THE FAMILY ENTERPRISE</span><h2>Built on six pillars.</h2></div><p>Distinct responsibilities. One connected vision for lasting family prosperity.</p></div>
            <div className="cl-division-grid">
              {divisions.map(item => <Link href="/divisions" className="cl-division-card" key={item.number}>
                <div className="cl-card-meta"><span>{item.number}</span><span>DIVISION</span></div>
                <div className="cl-card-main"><h3>{item.name}</h3><p>{item.short}</p></div>
                <span className="cl-card-link"><span>EXPLORE</span><ArrowUpRight /></span>
              </Link>)}
            </div>
          </section>

          <section className="cl-purpose">
            <div className="cl-purpose-label"><span className="cl-eyebrow">OUR PURPOSE</span><span>02 / WHY WE BUILD</span></div>
            <div className="cl-purpose-grid">
              <h2>A legacy is not only what we leave behind. <em>It is what we build forward.</em></h2>
              <div><p>The Corbin Family Legacy is a multigenerational family enterprise connecting ownership, education, stewardship, philanthropy and governance. We are creating the structure, knowledge and opportunity that allow each generation to begin stronger than the last.</p><Link className="cl-text-link" href="/about">DISCOVER OUR APPROACH <ArrowUpRight /></Link></div>
            </div>
          </section>

          <section className="cl-portfolio">
            <div className="cl-section-heading"><div><span className="cl-eyebrow">THE PORTFOLIO</span><h2>Independent ventures.<br /><em>Shared purpose.</em></h2></div><p>Distinct brands, united by a shared standard of excellence, ownership and meaningful work.</p></div>
            <div className="cl-venture-grid">
              {ventures.map((venture, index) => <Link href="/portfolio" className="cl-venture-card" key={venture.name}>
                <span className="cl-venture-number">0{index + 1}</span><span className="cl-venture-rule" /><small>{venture.label}</small><h3>{venture.name}</h3><span className="cl-venture-link">VIEW VENTURE <ArrowUpRight /></span>
              </Link>)}
            </div>
          </section>

          <section className="cl-nextgen">
            <div className="cl-nextgen-art"><span>THE FUTURE IS BUILT</span><strong>NextGen</strong><span>KNOWLEDGE · LEADERSHIP · OPPORTUNITY</span></div>
            <div className="cl-nextgen-copy"><span className="cl-eyebrow">THE NEXT GENERATION</span><h2>Prepare the people who will carry it forward.</h2><p>Corbin NextGen develops knowledge, leadership, financial understanding and practical skills through lifelong, age-appropriate learning.</p><Link href="/nextgen">EXPLORE NEXTGEN <ArrowUpRight /></Link></div>
          </section>

          <section className="cl-standard"><span className="cl-eyebrow">THE CORBIN STANDARD</span><h2>Love. Honor. Respect.<br />Integrity. Family. Loyalty.<br /><em>Ownership. Power. Purpose.</em></h2><p>Our values define how we lead, how we build, how we treat one another and how we represent the family.</p></section>
          <footer className="cl-footer"><div className="cl-footer-brand"><Image src="/corbin-seal-mark.svg" alt="" width={42} height={42} /><span>THE CORBIN FAMILY LEGACY</span></div><p>BUILDING WEALTH. BUILDING PEOPLE. BUILDING GENERATIONS.</p><div><Link href="/about">OUR APPROACH</Link><Link href="/portfolio">VENTURES</Link><Link href="/login">FAMILY ACCESS</Link></div><small>© {new Date().getFullYear()} THE CORBIN FAMILY LEGACY. ALL RIGHTS RESERVED.</small></footer>
        </div>
      )}
    </main>
  );
}
