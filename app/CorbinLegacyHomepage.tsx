"use client";

import { useState } from "react";
import Link from "next/link";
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
  { slug: "hifi-wireless", name: "HiFi Wireless", label: "Technology and mobile services" },
  { slug: "rich-city-hoops", name: "Rich City Hoops", label: "Sports, leagues, events and RCH TV" },
  { slug: "planet-hiifi", name: "Planet HiiFi", label: "Entertainment, comics and the HiiFiVerse" },
  { slug: "the-sweet-shop", name: "The Sweet Shop", label: "A family-owned treat experience" },
  { slug: "lavender-love", name: "Lavender Love", label: "A consumer brand built with care" }
];
function ArrowUpRight() {
  return <svg viewBox="0 0 24 24" width="17" height="17" fill="none" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
export default function CorbinLegacyHomepage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  return (
    <main className="cl-site">
      <header className="cl-nav">
        <Link href="/" className="cl-brand" aria-label="The Corbin Family Legacy home"><span className="cl-monogram" aria-hidden="true">C</span><span>THE CORBIN<small>FAMILY LEGACY</small></span></Link>
        <button className="cl-menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="cl-main-nav" onClick={() => setMenuOpen(value => !value)}>{menuOpen ? "CLOSE" : "MENU"}<span aria-hidden="true">{menuOpen ? "−" : "+"}</span></button>
        <nav id="cl-main-nav" className={menuOpen ? "cl-links is-open" : "cl-links"} aria-label="Main navigation">
          <a href="#legacy" onClick={closeMenu}>Our Legacy</a><a href="#divisions" onClick={closeMenu}>Six Divisions</a><a href="#portfolio" onClick={closeMenu}>Portfolio</a><a href="#nextgen" onClick={closeMenu}>NextGen</a><Link href="/contact" onClick={closeMenu}>Contact</Link><Link href="/about" onClick={closeMenu}>Our Approach</Link>
        </nav>
        <Link className="cl-family-access" href="/login">FAMILY ACCESS <ArrowUpRight /></Link>
      </header>
      <section className="cl-room" id="legacy" aria-labelledby="cl-hero-title">
        <div className="cl-room-grain" aria-hidden="true" />
        <div className="cl-room-copy"><p className="cl-room-kicker">THE CORBIN FAMILY LEGACY</p><h1 id="cl-hero-title">Building wealth.<br />Building people.<br /><em>Building generations.</em></h1><p className="cl-room-description">A family enterprise grounded in ownership, education, stewardship and shared purpose.</p><div className="cl-room-actions"><Link href="/about" className="cl-primary-action">OUR APPROACH <ArrowUpRight /></Link><Link href="/membership/apply" className="cl-secondary-action">BECOME A MEMBER <ArrowUpRight /></Link></div></div>
        <div className="cl-room-aside" aria-hidden="true"><span className="cl-aside-ring"><span>C</span></span><small>ONE FAMILY · ONE STANDARD · ONE LEGACY</small></div><div className="cl-room-index">01 / A SHARED VISION</div>
      </section>
      <section className="cl-division-section" id="divisions"><div className="cl-section-heading"><div><span className="cl-eyebrow">THE FAMILY ENTERPRISE</span><h2>Built on six pillars.</h2></div><p>Distinct responsibilities. One connected vision for lasting family prosperity.</p></div><div className="cl-division-grid">{divisions.map(item => <Link href="/divisions" className="cl-division-card" key={item.number}><div className="cl-card-meta"><span>{item.number}</span><span>DIVISION</span></div><div className="cl-card-main"><h3>{item.name}</h3><p>{item.short}</p></div><span className="cl-card-link"><span>EXPLORE DIVISION</span><ArrowUpRight /></span></Link>)}</div></section>
      <section className="cl-purpose"><div className="cl-purpose-label"><span className="cl-eyebrow">OUR PURPOSE</span><span>02 / WHY WE BUILD</span></div><div className="cl-purpose-grid"><h2>A legacy is not only what we leave behind. <em>It is what we build forward.</em></h2><div><p>The Corbin Family Legacy and Corbin Ventures are one connected family enterprise. This central platform brings together our divisions, operating ventures and future initiatives under one shared direction.</p><Link className="cl-text-link" href="/about">DISCOVER OUR APPROACH <ArrowUpRight /></Link></div></div></section>
      <section className="cl-portfolio" id="portfolio"><div className="cl-section-heading"><div><span className="cl-eyebrow">THE PORTFOLIO</span><h2>Independent ventures.<br /><em>Shared purpose.</em></h2></div><p>Distinct brands and platforms, connected through one family enterprise. Explore each venture from the central Corbin Legacy website.</p></div><div className="cl-venture-grid">{ventures.map((venture,index)=><Link href={`/portfolio#venture-${venture.slug}`} className="cl-venture-card" key={venture.slug}><span className="cl-venture-number">{String(index+1).padStart(2,"0")}</span><span className="cl-venture-rule" /><small>{venture.label}</small><h3>{venture.name}</h3><span className="cl-venture-link">VIEW VENTURE <ArrowUpRight /></span></Link>)}</div><Link className="cl-text-link" href="/portfolio">VIEW THE COMPLETE PORTFOLIO <ArrowUpRight /></Link></section>
      <section className="cl-nextgen" id="nextgen"><div className="cl-nextgen-art"><span>THE FUTURE IS BUILT</span><strong>NextGen</strong><span>KNOWLEDGE · LEADERSHIP · OPPORTUNITY</span></div><div className="cl-nextgen-copy"><span className="cl-eyebrow">THE NEXT GENERATION</span><h2>Prepare the people who will carry it forward.</h2><p>Corbin NextGen develops knowledge, leadership, financial understanding and practical skills through lifelong, age-appropriate learning.</p><Link href="/nextgen">EXPLORE NEXTGEN <ArrowUpRight /></Link></div></section>
      <section className="cl-standard"><span className="cl-eyebrow">THE CORBIN STANDARD</span><h2>Love. Honor. Respect.<br />Integrity. Family. Loyalty.<br /><em>Ownership. Power. Purpose.</em></h2><p>Our values define how we lead, how we build, how we treat one another and how we represent the family.</p></section>
      <footer className="cl-footer"><div className="cl-footer-brand"><span className="cl-footer-monogram">C</span><span>THE CORBIN FAMILY LEGACY</span></div><p>BUILDING WEALTH. BUILDING PEOPLE. BUILDING GENERATIONS.</p><div><Link href="/about">OUR APPROACH</Link><a href="#divisions">DIVISIONS</a><Link href="/portfolio">VENTURES</Link><Link href="/login">FAMILY ACCESS</Link><Link href="/contact">CONTACT</Link></div><small>© {new Date().getFullYear()} THE CORBIN FAMILY LEGACY. ALL RIGHTS RESERVED.</small></footer>
    </main>
  );
}
