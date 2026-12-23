import Link from "next/link";
import Image from "next/image";

type VentureLink = {label:string;url:string};
type Venture = {name:string;type:string;description:string;tone:string;initials:string;links?:VentureLink[]};
const ventures:Venture[]=[
  {name:"HiFi Wireless",type:"Technology",description:"Connectivity, devices and practical technology services.",tone:"hifi",initials:"HIFI",links:[{label:"Visit website",url:"https://www.hifiwireless.net"}]},
  {name:"Rich City Hoops",type:"Sports & culture",description:"A platform for competition, community and the next generation of talent.",tone:"hoops",initials:"RCH",links:[{label:"Rich City Hoops",url:"https://richcityhoops.com"},{label:"Rich City League",url:"https://www.rich-city-league.com"}]},
  {name:"Lavender Love",type:"Consumer brand",description:"A family venture built around care, quality and thoughtful experiences.",tone:"lavender",initials:"LL"},
  {name:"The Sweet Shop",type:"Consumer brand",description:"A playful business concept grounded in craft and shared experience.",tone:"sweet",initials:"SS"}
];
const divisions=[
  {number:"01",name:"Corbin Ventures",copy:"Build and operate businesses, develop brands and pursue responsible entrepreneurship."},
  {number:"02",name:"Corbin Capital",copy:"Coordinate investments, real estate, land, assets and disciplined capital allocation."},
  {number:"03",name:"Corbin NextGen",copy:"Develop financial literacy, education, leadership, mentorship and entrepreneurial skills."},
  {number:"04",name:"Corbin Foundation",copy:"Organize philanthropy, scholarships, community initiatives and measurable impact."},
  {number:"05",name:"Corbin Family Office",copy:"Coordinate financial administration, reporting, risk, insurance and estate planning."},
  {number:"06",name:"Corbin Family Council",copy:"Develop family governance, shared policies, meetings and long-term strategy."}
];
const principles=[
  {number:"01",title:"Knowledge",copy:"Education creates the confidence to make informed decisions and the ability to recognize opportunity."},
  {number:"02",title:"Enterprise",copy:"Ownership turns ideas into value through initiative, discipline and collaboration."},
  {number:"03",title:"Generational progress",copy:"We build systems, relationships and resources that give the next generation a stronger starting point."}
];
const heroImage="https://d8j0ntlcm91z4.cloudfront.net/user_3MABmAJHjVJZ6fQO0DVZrjPoiWZ/hf_20261221_225937_b185006d-a975-4f75-ba5e-3cea780f5d46.c42c0d9efcc2ea401ff38af3ef3106d90f61be023ecaaa2add4cc1b54b673efc.png";

function VentureDetails({venture}:{venture:Venture}){
  return <><div className="cv-venture-art"><span>{venture.initials}</span></div><div className="cv-venture-copy"><small>{venture.type}</small><h3>{venture.name}</h3><p>{venture.description}</p><div className="cv-venture-links">{venture.links?.length?venture.links.map(link=><a className="cv-learn" href={link.url} target="_blank" rel="noopener noreferrer" key={link.url}>{link.label}<span aria-hidden="true">↗</span></a>):<Link className="cv-learn" href="/portfolio">Explore venture <span aria-hidden="true">→</span></Link>}</div></div></>;
}

export default function Home(){
 return <main className="cv-modern">
  <header className="cv-topbar">
   <Link className="cv-wordmark" href="/" aria-label="The Corbin Family Legacy home"><span className="cv-mark"><Image src="/corbin-seal-mark.svg" alt="" width={52} height={52} priority /></span><span>THE CORBIN FAMILY LEGACY</span></Link>
   <nav aria-label="Main navigation"><Link href="/about">Our approach</Link><Link href="/legacy">Generational wealth</Link><Link href="/portfolio">Ventures</Link><Link href="/nextgen">NextGen</Link><Link href="/events">Events</Link><Link href="/opportunities">Opportunities</Link><Link className="cv-nav-access" href="/login">Family access</Link></nav>
  </header>
  <section className="cv-hero">
   <div className="cv-hero-copy"><div className="cv-eyebrow">A MULTIGENERATIONAL FAMILY INSTITUTION</div><h1>Build what<br/>moves us <span>forward.</span></h1><p>Education. Enterprise. Opportunity. One family. One vision. Multiple generations. A legacy beyond our lifetime.</p><div className="cv-actions"><Link className="cv-button" href="/about">Discover the family legacy</Link><Link className="cv-text-link" href="/portfolio">Explore the portfolio</Link></div></div>
   <div className="cv-hero-visual cv-hero-photo" style={{backgroundImage:`linear-gradient(180deg,rgba(13,18,23,.04) 35%,rgba(13,18,23,.62) 100%),url("${heroImage}")`}} role="img" aria-label="Contemporary luxury headquarters atrium with glass, stone and natural light"><div className="cv-visual-caption">THE CORBIN FAMILY LEGACY <span>EST. 2026</span></div></div>
   <div className="cv-hero-foot"><span>BETTER EVERY DAY. SMARTER EVERY DAY.</span><span>STRONGER EVERY GENERATION.</span></div>
  </section>
  <section className="cv-statement"><div className="cv-section-label">THE BIGGER PICTURE</div><div><h2>More than a portfolio.<br/><span>A platform for progress.</span></h2><p>The Corbin Family Legacy brings family development, independent ventures and shared opportunity into one long-term vision. Six coordinated divisions give the family a clear structure for learning, building, stewarding resources and preparing future generations.</p></div></section>
  <section className="cv-legacy-teaser"><div><div className="cv-section-label">WHAT WE MEAN BY GENERATIONAL WEALTH</div><h2>Not just an inheritance.<br/><span>A stronger starting point.</span></h2></div><p>Homes. Investments. Businesses. Education. Knowledge. The Corbin Family Legacy is built around creating, protecting and transferring resources and opportunity—not simply accumulating a number.</p><Link className="cv-text-link" href="/legacy">Explore our wealth philosophy →</Link></section>
  <section className="cv-principles"><div className="cv-section-head"><div><div className="cv-section-label">WHAT GUIDES US</div><h2>Built on what matters.</h2></div><p>Strong institutions are defined by the principles they put into practice.</p></div><div className="cv-principle-grid">{principles.map(p=><article className="cv-principle" key={p.number}><span>{p.number}</span><h3>{p.title}</h3><p>{p.copy}</p></article>)}</div></section>
  <section className="cv-divisions-overview"><div className="cv-section-head"><div><div className="cv-section-label">THE FAMILY INSTITUTION</div><h2>Six divisions.<br/>One coordinated legacy.</h2></div><p>Each division has a defined responsibility. Together, they connect people, enterprise, stewardship and governance across generations.</p></div><div className="cv-division-overview-grid">{divisions.map(d=><article className="cv-public-division" key={d.number}><span>{d.number} / DIVISION</span><h3>{d.name}</h3><p>{d.copy}</p></article>)}</div><p className="cv-division-ownership-note">Family participation, legal ownership, employment, voting eligibility and inheritance are separate matters. The platform keeps those records distinct.</p></section>
  <section className="cv-portfolio"><div className="cv-section-head"><div><div className="cv-section-label">THE PORTFOLIO</div><h2>Independent ventures.<br/>One shared standard.</h2></div><p>Each venture has its own identity and direction, supported by a common commitment to quality, growth and meaningful work.</p></div>
   <div className="cv-venture-grid">{ventures.map(v=><article className={"cv-venture "+v.tone} key={v.name}><VentureDetails venture={v}/></article>)}</div>
   <Link className="cv-all-link" href="/portfolio">View all ventures</Link>
  </section>
  <section className="cv-nextgen"><div className="cv-nextgen-visual"><div className="cv-nextgen-type">NEXT<br/>GEN</div><div className="cv-nextgen-line"/></div><div className="cv-nextgen-copy"><div className="cv-section-label">THE FUTURE STARTS EARLY</div><h2>Give the next generation more to build on.</h2><p>Corbin NextGen is designed to develop financial understanding, entrepreneurial thinking, leadership and practical life skills through structured learning.</p><Link className="cv-button cv-button-light" href="/nextgen">Explore NextGen</Link></div></section>
  <section className="cv-closing"><div className="cv-section-label">THE CORBIN STANDARD</div><h2>Better every day.<br/>Smarter every day.<br/><span>Stronger every generation.</span></h2><Link href="/login">Enter the family environment</Link></section>
  <footer className="cv-footer"><Link className="cv-wordmark" href="/"><span className="cv-mark">C</span><span>THE CORBIN FAMILY LEGACY</span></Link><span>BUILDING A STRONGER FOUNDATION FOR WHAT COMES NEXT.</span><span>© {new Date().getFullYear()} THE CORBIN FAMILY LEGACY</span></footer>
 </main>;
}
