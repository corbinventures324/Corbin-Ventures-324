"use client";

import { useState } from "react";

const pillars = [
  { number: "01", title: "Education & Development", description: "Knowledge, confidence and practical skills that help every generation keep growing." },
  { number: "02", title: "Family Enterprise", description: "A connected ecosystem for family talent, businesses and meaningful opportunity." },
  { number: "03", title: "Financial Empowerment", description: "Financial understanding and responsible planning built around long-term stability." },
];

function VaultDoor({ opening = false }: { opening?: boolean }) {
  return <svg className="vault-art" viewBox="0 0 620 620" role="img" aria-label="A precision-crafted circular steel vault door">
    <defs>
      <radialGradient id="steelFace"><stop offset="0" stopColor="#48545f"/><stop offset=".42" stopColor="#27323c"/><stop offset=".78" stopColor="#111820"/><stop offset="1" stopColor="#68727b"/></radialGradient>
      <linearGradient id="metalRim" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e7d4a6"/><stop offset=".24" stopColor="#877149"/><stop offset=".52" stopColor="#d8c18d"/><stop offset=".8" stopColor="#655236"/><stop offset="1" stopColor="#d5c092"/></linearGradient>
      <radialGradient id="innerFace"><stop stopColor="#202b35"/><stop offset=".74" stopColor="#10171e"/><stop offset="1" stopColor="#46525d"/></radialGradient>
    </defs>
    <circle cx="310" cy="310" r="297" fill="#05080c" stroke="#252c32" strokeWidth="9"/>
    <circle cx="310" cy="310" r="279" fill="url(#metalRim)" stroke="#ebd9ae" strokeWidth="2"/>
    <g className={opening ? "vault-door-leaf is-opening" : "vault-door-leaf"}>
      <circle cx="310" cy="310" r="260" fill="url(#steelFace)" stroke="#0a0f14" strokeWidth="14"/>
      <circle cx="310" cy="310" r="228" fill="url(#innerFace)" stroke="#9e895d" strokeWidth="4"/>
      <circle cx="310" cy="310" r="211" fill="none" stroke="#7c858d" strokeWidth="1.5" strokeDasharray="2 8"/>
      {Array.from({length:12},(_,i)=><g key={i} transform={`rotate(${i*30} 310 310)`}><rect x="299" y="72" width="22" height="49" rx="7" fill="url(#metalRim)" stroke="#151c23" strokeWidth="4"/><circle cx="310" cy="145" r="8" fill="#121920" stroke="#cfb77f" strokeWidth="3"/></g>)}
      <circle cx="310" cy="310" r="117" fill="#0a1118" stroke="url(#metalRim)" strokeWidth="9"/>
      <circle cx="310" cy="310" r="94" fill="none" stroke="#8f7a50" strokeWidth="2"/>
      <path d="M310 234v152M234 310h152M256 256l108 108M364 256 256 364" stroke="#9c8a65" strokeWidth="3" opacity=".7"/>
      <circle cx="310" cy="310" r="38" fill="#111a22" stroke="url(#metalRim)" strokeWidth="6"/>
      <circle cx="310" cy="310" r="12" fill="#d4bd8b"/>
      <path d="M310 272v-24M348 310h24M310 348v24M272 310h-24" stroke="#d4bd8b" strokeWidth="7" strokeLinecap="round"/>
      <circle cx="310" cy="28" r="6" fill="#e1c995"/><circle cx="310" cy="592" r="6" fill="#e1c995"/>
    </g>
  </svg>;
}

export default function Home() {
  const [opening, setOpening] = useState(false);
  const [entered, setEntered] = useState(false);
  const unlock = () => {
    if (opening || entered) return;
    setOpening(true);
    window.setTimeout(() => setEntered(true), 1450);
  };

  if (!entered) return <main className={opening ? "vault-entry is-opening" : "vault-entry"}>
    <div className="entry-atmosphere" />
    <header className="entry-header">
      <a className="entry-monogram" href="/">CV</a>
      <span>PRIVATE FAMILY ENTERPRISE</span>
      <span>EST. 2026</span>
    </header>
    <div className="vault-stage">
      <div className="vault-aura" />
      <div className="vault-hinge" />
      <VaultDoor opening={opening}/>
    </div>
    <section className="entry-content">
      <div className="eyebrow">CORBIN VENTURES</div>
      <h1>Built for what<br/><em>comes next.</em></h1>
      <p>A family enterprise shaped by knowledge, ambition and a commitment to generations ahead.</p>
      <button className="unlock-button" onClick={unlock} disabled={opening}>
        <span>{opening ? "OPENING THE VAULT" : "ENTER THE VAULT"}</span>
        <span className="button-line" />
      </button>
      <span className="entry-note">A LEGACY IN MOTION</span>
    </section>
    <footer className="entry-footer"><span>BETTER EVERY DAY. SMARTER EVERY DAY.</span><span>STRONGER EVERY GENERATION.</span></footer>
  </main>;

  return <main className="vault-home">
    <header className="vault-nav">
      <a className="vault-brand" href="/"><span className="brand-seal">CV</span><span>CORBIN VENTURES<small>PRIVATE FAMILY ENTERPRISE</small></span></a>
      <nav aria-label="Main navigation">
        <a href="/about">Our philosophy</a><a href="/portfolio">Portfolio</a><a href="/nextgen">NextGen</a><a href="/events">Gatherings</a><a href="/opportunities">Opportunities</a><a className="access-link" href="/login">Family access</a>
      </nav>
    </header>
    <section className="home-hero">
      <div className="hero-copy">
        <div className="eyebrow">THE CORBIN FAMILY • A LEGACY IN MOTION</div>
        <h1>A stronger future<br/>is a <em>family-built asset.</em></h1>
        <p>We bring people, knowledge and enterprise together to create opportunity that can grow across generations.</p>
        <a className="gold-button" href="/about">Discover our philosophy</a>
      </div>
      <div className="hero-vault"><VaultDoor/><span>ESTABLISHED ON TRUST. BUILT TO ENDURE.</span></div>
      <div className="hero-caption">01 / THE FOUNDATION</div>
    </section>
    <section className="home-intro">
      <div className="eyebrow">THE CORBIN STANDARD</div>
      <h2>Progress is not inherited.<br/><em>It is built, together.</em></h2>
      <p>Corbin Ventures is a family enterprise platform designed to turn shared knowledge into lasting opportunity. Every generation deserves the tools, relationships and room to rise.</p>
    </section>
    <section className="home-pillars">
      <div className="section-heading"><div><div className="eyebrow">INSIDE THE ENTERPRISE</div><h2>Three foundations.<br/><em>One direction.</em></h2></div><span>02 — OUR FOUNDATION</span></div>
      <div className="pillar-grid">{pillars.map(item=><article className="pillar-card" key={item.number}><span className="pillar-number">{item.number}</span><h3>{item.title}</h3><p>{item.description}</p><span className="pillar-rule"/></article>)}</div>
    </section>
    <section className="home-portfolio">
      <div className="eyebrow">THE FAMILY PORTFOLIO</div>
      <h2>Independent ventures.<br/><em>Shared purpose.</em></h2>
      <div className="venture-list">
        <a href="/portfolio"><span>01</span><b>HiFi Wireless</b><small>Technology and connectivity</small><i>Explore</i></a>
        <a href="/portfolio"><span>02</span><b>Rich City Hoops</b><small>Sports, culture and community</small><i>Explore</i></a>
        <a href="/portfolio"><span>03</span><b>Lavender Love</b><small>Family venture</small><i>Explore</i></a>
        <a href="/portfolio"><span>04</span><b>The Sweet Shop</b><small>Family venture</small><i>Explore</i></a>
      </div>
    </section>
    <section className="home-manifesto"><div className="eyebrow">THE WORK CONTINUES</div><h2>Better every day.<br/>Smarter every day.<br/><em>Stronger every generation.</em></h2><a className="gold-button" href="/nextgen">Discover Corbin NextGen</a></section>
    <footer className="vault-footer"><a className="vault-brand" href="/"><span className="brand-seal">CV</span><span>CORBIN VENTURES<small>PRIVATE FAMILY ENTERPRISE</small></span></a><span>BUILDING A LEGACY THAT MOVES FORWARD.</span><span>© {new Date().getFullYear()} CORBIN VENTURES</span></footer>
  </main>;
}
