"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

const divisions = [
  ["01","Corbin Ventures","Business ownership, operations and entrepreneurship."],
  ["02","Corbin Capital","Investments, real estate, assets and wealth growth."],
  ["03","Corbin NextGen","Education, training and lifelong development."],
  ["04","Corbin Foundation","Philanthropy, scholarships and community impact."],
  ["05","Corbin Family Office","Financial administration and asset stewardship."],
  ["06","Corbin Family Council","Governance, values and legacy preservation."]
];
const ventures = [
  ["HiFi Wireless","Technology and mobile services","HIFI"],
  ["Rich City Hoops","Sports, culture and community","RCH"],
  ["The Sweet Shop","A family-owned treat experience","SS"],
  ["Lavender Love","A consumer brand built with care","LL"]
];

export default function Home() {
  const [entered, setEntered] = useState(false);
  return <main className="legacy-site">
    {!entered && <section className="vault-gate" aria-label="Enter the Corbin family vault">
      <div className="gate-grain" />
      <div className="gate-copy">
        <div className="gate-kicker">A PRIVATE FAMILY INSTITUTION</div>
        <Image src="/corbin-seal-mark.svg" alt="Corbin family seal" width={104} height={104} priority className="gate-seal"/>
        <p className="gate-overline">WELCOME TO</p>
        <h1>THE CORBIN<br/>FAMILY LEGACY</h1>
        <p className="gate-description">A family enterprise built for generations.</p>
        <button className="unlock-button" onClick={() => setEntered(true)}><span>UNLOCK THE VAULT</span><i aria-hidden="true"/></button>
        <p className="gate-footnote">ONE FAMILY · ONE VISION · MULTIPLE GENERATIONS</p>
      </div>
      <div className="vault-door" aria-hidden="true"><div className="door-ring ring-one"/><div className="door-ring ring-two"/><div className="door-center"><span className="door-hub">C</span><span className="door-wordmark">CORBIN<br/>LEGACY</span></div><div className="door-spoke spoke-a"/><div className="door-spoke spoke-b"/><div className="door-spoke spoke-c"/><div className="door-spoke spoke-d"/><div className="door-bolts">{Array.from({length:16},(_,i)=><b key={i}/>)}</div></div>
      <div className="gate-bottom"><span>ESTABLISHED ON PRINCIPLE</span><span>BUILT TO OUTLAST US</span></div>
    </section>}
    <div className={entered ? "vault-interior is-entered" : "vault-interior"} aria-hidden={!entered}>
      <header className="vault-nav">
        <Link href="/" className="vault-brand"><Image src="/corbin-seal-mark.svg" alt="" width={54} height={54}/><span>THE CORBIN<small>FAMILY LEGACY</small></span></Link>
        <nav aria-label="Main navigation"><Link href="/about">Our Legacy</Link><Link href="/divisions">Divisions</Link><Link href="/nextgen">Training Hub</Link><Link href="/opportunities">Opportunities</Link><Link href="/events">Gatherings</Link><Link href="/portfolio">Ventures</Link></nav>
        <Link className="family-access" href="/login">Family Access</Link>
      </header>
      <section className="vault-home-hero">
        <div className="vault-hero-frame">
          <div className="hero-crest"><Image src="/corbin-seal-mark.svg" alt="Corbin family seal" width={82} height={82}/></div>
          <p className="gold-eyebrow">THE CORBIN FAMILY LEGACY</p>
          <h2>BUILDING WEALTH.<br/>BUILDING PEOPLE.<br/><em>BUILDING GENERATIONS.</em></h2>
          <p className="hero-pillars">BUSINESS <i/> EDUCATION <i/> FAMILY <i/> COMMUNITY <i/> LEGACY</p>
          <div className="hero-actions"><Link href="/about" className="gold-button">OUR APPROACH</Link><Link href="/membership" className="outline-button">BECOME A MEMBER</Link></div>
        </div>
        <div className="floor-seal"><Image src="/corbin-seal-mark.svg" alt="" width={116} height={116}/></div>
        <div className="hero-edge-label">A FOUNDATION FOR THE FUTURE</div>
      </section>
      <section className="vault-intro section-pad">
        <div className="section-index">01 / THE PURPOSE</div>
        <div className="intro-content"><p className="gold-eyebrow">ONE FAMILY. ONE VISION.</p><h2>A legacy is not<br/>what we leave behind.<br/><em>It is what we build forward.</em></h2><p className="intro-body">The Corbin Family Legacy is a multigenerational family enterprise designed to connect ownership, education, stewardship, philanthropy and governance. We are building the structure, knowledge and opportunity that allow each generation to begin stronger than the last.</p><Link href="/about" className="text-gold-link">DISCOVER OUR APPROACH <span>→</span></Link></div>
      </section>
      <section className="division-section section-pad">
        <div className="section-heading"><div><div className="section-index">02 / THE INSTITUTION</div><h2>Six divisions.<br/><em>One enduring purpose.</em></h2></div><p>Distinct responsibilities. Shared standards. A coordinated family vision.</p></div>
        <div className="division-grid">{divisions.map(([number,name,description])=><Link href="/divisions" className="division-card" key={number}><span className="division-number">{number} / DIVISION</span><div className="division-symbol">{number==="01"?"▥":number==="02"?"◇":number==="03"?"▤":number==="04"?"✧":number==="05"?"◈":"⌂"}</div><h3>{name}</h3><p>{description}</p><span className="division-explore">EXPLORE DIVISION <b>↗</b></span></Link>)}</div>
      </section>
      <section className="venture-section section-pad"><div className="section-heading"><div><div className="section-index">03 / THE PORTFOLIO</div><h2>Enterprise with<br/><em>purpose and direction.</em></h2></div><p>Independent ventures, connected by a shared commitment to excellence, ownership and meaningful work.</p></div><div className="venture-grid">{ventures.map(([name,kind,mark])=><article className="venture-card" key={name}><div className="venture-monogram">{mark}</div><div className="venture-info"><span>{kind}</span><h3>{name}</h3><Link href="/portfolio">VIEW VENTURE <b>↗</b></Link></div></article>)}</div></section>
      <section className="nextgen-feature"><div className="nextgen-architecture"><span>THE FUTURE IS BUILT</span><strong>NEXT<br/>GEN</strong></div><div className="nextgen-message"><div className="section-index">04 / THE NEXT GENERATION</div><h2>Prepare the people<br/>who will carry it forward.</h2><p>Corbin NextGen develops knowledge, leadership, financial understanding and practical skills through lifelong, age-appropriate learning.</p><Link href="/nextgen" className="gold-button">ENTER THE TRAINING HUB</Link></div></section>
      <section className="legacy-values section-pad"><div className="section-index">05 / THE CORBIN STANDARD</div><h2>LOVE. HONOR. RESPECT.<br/>INTEGRITY. FAMILY. LOYALTY.<br/><em>OWNERSHIP. POWER. PURPOSE.</em></h2><p>Our values are not decoration. They are expectations for how we lead, how we build, how we treat one another and how we represent the family.</p></section>
      <footer className="vault-footer"><div className="footer-brand"><Image src="/corbin-seal-mark.svg" alt="" width={62} height={62}/><span>THE CORBIN FAMILY LEGACY</span></div><p>BUILDING WEALTH. BUILDING PEOPLE. BUILDING GENERATIONS.</p><div className="footer-links"><Link href="/about">OUR APPROACH</Link><Link href="/portfolio">VENTURES</Link><Link href="/login">FAMILY ACCESS</Link></div><small>© {new Date().getFullYear()} THE CORBIN FAMILY LEGACY. ALL RIGHTS RESERVED.</small></footer>
    </div>
  </main>;
}
