"use client";

import { useState } from "react";

const pillars = [
  ["Education & Development", "Building knowledge, confidence and practical skills through Corbin Academy and NextGen learning.", "01"],
  ["Family Enterprise", "Connecting family talent, businesses and opportunities across the Corbin Ventures portfolio.", "02"],
  ["Financial Empowerment", "Creating a stronger foundation through financial education, responsible planning and shared resources.", "03"],
];

function VaultDoor() {
  return <svg className="vault-art" viewBox="0 0 620 620" role="img" aria-label="Ornate circular bank vault door">
    <defs>
      <radialGradient id="steel"><stop offset="0" stopColor="#56616e"/><stop offset=".48" stopColor="#202a35"/><stop offset=".8" stopColor="#101820"/><stop offset="1" stopColor="#77818b"/></radialGradient>
      <linearGradient id="rim" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f4e3b5"/><stop offset=".3" stopColor="#8c7548"/><stop offset=".65" stopColor="#d9c18b"/><stop offset="1" stopColor="#51442e"/></linearGradient>
      <radialGradient id="inner"><stop stopColor="#26323e"/><stop offset=".7" stopColor="#111922"/><stop offset="1" stopColor="#39434c"/></radialGradient>
    </defs>
    <circle cx="310" cy="310" r="296" fill="#05090e" stroke="#1b222b" strokeWidth="8"/>
    <circle cx="310" cy="310" r="278" fill="url(#rim)" stroke="#e4d2a4" strokeWidth="3"/>
    <circle cx="310" cy="310" r="260" fill="url(#steel)" stroke="#0a0e13" strokeWidth="13"/>
    <circle cx="310" cy="310" r="224" fill="url(#inner)" stroke="#a58d5a" strokeWidth="5"/>
    <circle cx="310" cy="310" r="204" fill="none" stroke="#77818a" strokeWidth="2" strokeDasharray="3 8"/>
    {Array.from({length:12},(_,i)=><g key={i} transform={`rotate(${i*30} 310 310)`}><rect x="299" y="75" width="22" height="50" rx="7" fill="url(#rim)" stroke="#171d23" strokeWidth="5"/><circle cx="310" cy="145" r="8" fill="#111820" stroke="#d9c18b" strokeWidth="3"/></g>)}
    <circle cx="310" cy="310" r="116" fill="#0c141d" stroke="url(#rim)" strokeWidth="10"/>
    <circle cx="310" cy="310" r="91" fill="none" stroke="#8b7954" strokeWidth="2"/>
    <path d="M310 235v150M235 310h150M257 257l106 106M363 257 257 363" stroke="#bda777" strokeWidth="5" opacity=".65"/>
    <circle cx="310" cy="310" r="35" fill="#121a23" stroke="#d9c18b" strokeWidth="6"/>
    <circle cx="310" cy="310" r="12" fill="#d9c18b"/>
    <path d="M310 274v-26M346 310h26M310 346v26M274 310h-26" stroke="#d9c18b" strokeWidth="8" strokeLinecap="round"/>
    <g fill="#d8c18c" stroke="#171d23" strokeWidth="3"><circle cx="310" cy="28" r="7"/><circle cx="310" cy="592" r="7"/><circle cx="28" cy="310" r="7"/><circle cx="592" cy="310" r="7"/></g>
  </svg>;
}

export default function Home() {
  const [open, setOpen] = useState(false);
  return <main className={open ? "site-shell unlocked" : "site-shell"}>
    {!open && <section className="vault-entry">
      <div className="vault-grain" />
      <div className="entry-top"><span className="entry-mark">CV</span><span>PRIVATE FAMILY ENTERPRISE</span><span>EST. 2026</span></div>
      <div className="vault-stage"><div className="vault-glow"/><VaultDoor/></div>
      <div className="entry-copy"><div className="eyebrow">CORBIN VENTURES • SECURE ACCESS</div><h1>Generational wealth.<br/><em>Built with intention.</em></h1><p>Beyond this door is a legacy of knowledge, enterprise and opportunity.</p><button className="unlock-button" onClick={()=>setOpen(true)}><span className="button-icon">✣</span> UNLOCK THE VAULT <span className="button-arrow">↗</span></button><button className="skip-entry" onClick={()=>setOpen(true)}>ENTER WEBSITE</button></div>
      <div className="entry-bottom"><span>BETTER EVERY DAY. SMARTER EVERY DAY.</span><span>STRONGER EVERY GENERATION.</span></div>
    </section>}
    {open && <>
      <header className="vault-nav"><a className="vault-brand" href="/"> <span className="brand-seal">CV</span><span>CORBIN <b>VENTURES</b><small>FAMILY ENTERPRISE</small></span></a><nav><a href="/about">THE MISSION</a><a href="/portfolio">PORTFOLIO</a><a href="/nextgen">NEXTGEN</a><a href="/events">GATHERINGS</a><a href="/opportunities">OPPORTUNITIES</a><a className="access-link" href="/login">FAMILY ACCESS ↗</a></nav></header>
      <section className="vault-hero"><div className="hero-metal"/><div className="hero-copy"><div className="eyebrow">THE CORBIN FAMILY • A LEGACY IN MOTION</div><h1>Open the door<br/>to <em>what’s possible.</em></h1><p>We build the knowledge, enterprises and opportunities that help every generation move forward with purpose.</p><a className="gold-button" href="/about">EXPLORE OUR PURPOSE <span>↗</span></a></div><div className="hero-seal"><VaultDoor/><span>TRUST • VISION • LEGACY</span></div><div className="hero-index">01 / THE FOUNDATION</div></section>
      <section className="vault-intro"><div className="eyebrow">OUR OPERATING PRINCIPLE</div><h2>Progress is not inherited.<br/><em>It is built, together.</em></h2><p>Corbin Ventures is a family enterprise designed to turn shared knowledge into lasting opportunity. Every generation deserves the tools, relationships and room to rise.</p></section>
      <section className="vault-pillars"><div className="section-heading"><div><div className="eyebrow">INSIDE THE VAULT</div><h2>Three pillars. <em>One purpose.</em></h2></div><span>02 — OUR FOUNDATION</span></div><div className="vault-grid">{pillars.map(([h,p,n])=><article className="vault-card" key={n}><div className="card-top"><span>CV / {n}</span><span>✣</span></div><div className="card-number">{n}</div><h3>{h}</h3><p>{p}</p><span className="card-rule"/></article>)}</div></section>
      <section className="vault-portfolio"><div className="eyebrow">THE FAMILY ENTERPRISE</div><h2>Different ventures.<br/><em>Shared direction.</em></h2><div className="venture-list"><a href="/portfolio"><span>01</span><b>HiFi Wireless</b><small>Technology & connectivity</small><i>↗</i></a><a href="/portfolio"><span>02</span><b>Rich City Hoops</b><small>Sports, culture & community</small><i>↗</i></a><a href="/portfolio"><span>03</span><b>Lavender Love</b><small>Family venture</small><i>↗</i></a><a href="/portfolio"><span>04</span><b>The Sweet Shop</b><small>Family venture</small><i>↗</i></a></div></section>
      <section className="vault-manifesto"><div className="eyebrow">THE CORBIN STANDARD</div><h2>Better every day.<br/>Smarter every day.<br/><em>Stronger every generation.</em></h2><a className="gold-button" href="/nextgen">DISCOVER CORBIN NEXTGEN ↗</a></section>
      <footer className="vault-footer"><a className="vault-brand" href="/"><span className="brand-seal">CV</span><span>CORBIN <b>VENTURES</b><small>FAMILY ENTERPRISE</small></span></a><span>BUILDING A LEGACY THAT MOVES FORWARD.</span><span>© {new Date().getFullYear()} CORBIN VENTURES</span></footer>
    </>}
  </main>;
}
