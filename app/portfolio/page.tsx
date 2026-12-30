type VentureWebsite={label:string;url:string};
type PortfolioVenture={number:string;slug:string;name:string;category:string;description:string;tone:string;descriptor:string;websites?:VentureWebsite[]};
const ventures:PortfolioVenture[]=[
 {number:"01",slug:"hifi-wireless",name:"HiFi Wireless",category:"Technology & connectivity",description:"Mobile technology, devices, connectivity and customer services.",tone:"hifi",descriptor:"CONNECTED BY DESIGN",websites:[{label:"Visit HiFi Da Plug",url:"https://hifidaplug.com"}]},
 {number:"02",slug:"rich-city-hoops",name:"Rich City Hoops",category:"Sports, culture & community",description:"The family sports and entertainment platform, bringing together Rich City League, RCH Runs, events, original content and RCH TV. RCH TV is a media division of Rich City Hoops, not a separate family venture.",tone:"hoops",descriptor:"COMPETITION. CULTURE. COMMUNITY.",websites:[{label:"Visit Rich City Hoops",url:"https://richcityhoops.com"},{label:"Visit Rich City League",url:"https://www.rich-city-league.com"}]},
 {number:"03",slug:"planet-hiifi",name:"Planet HiiFi",category:"Entertainment, comics & digital media",description:"The creative universe behind HiiFiVerse: original worlds, characters, comics, stories and interactive entertainment.",tone:"hifi",descriptor:"A UNIVERSE OF POSSIBILITIES",websites:[{label:"Explore HiiFiVerse",url:"https://hiiifiverse.com"}]},
 {number:"04",slug:"the-sweet-shop",name:"The Sweet Shop",category:"Consumer & lifestyle",description:"A family-owned mobile treat experience built around craft, celebration and shared moments.",tone:"sweet",descriptor:"MADE TO BE SHARED",websites:[{label:"Visit The Sweet Shop",url:"https://thesweetshoptruck.com"}]},
 {number:"05",slug:"lavender-love",name:"Lavender Love",category:"Consumer & lifestyle",description:"An emerging consumer brand concept shaped around care, quality and thoughtful experiences.",tone:"lavender",descriptor:"A MORE THOUGHTFUL EVERYDAY"}
];
export default function Portfolio(){
 return <main className="wrap section cv-portfolio-page">
  <div className="eyebrow">02 / THE FAMILY PORTFOLIO</div>
  <h1>Independent ventures.<br/><em>Shared direction.</em></h1>
  <p className="page-lead">The Corbin Family Legacy and Corbin Ventures are one family enterprise. This central portfolio brings together operating ventures and creative platforms; individual brands may maintain their own public-facing destinations without becoming separate Corbin family websites.</p>
  <div className="cv-business-grid">
   {ventures.map(v=><article id={`venture-${v.slug}`} className={`cv-business-card cv-business-${v.tone}`} key={v.slug}>
    <div className="cv-business-art">
     <span className="cv-business-descriptor">{v.descriptor}</span>
     <span className="cv-business-number" aria-label={`Venture ${Number(v.number)}`}>{v.number}</span>
    </div>
    <div className="cv-business-info">
     <div className="eyebrow">{v.category}</div>
     <h2>{v.name}</h2>
     <p>{v.description}</p>
     {v.websites?.length?<div className="cv-business-links" aria-label={`${v.name} websites`}>
      {v.websites.map(site=><a className="cv-business-link" href={site.url} target="_blank" rel="noopener noreferrer" key={site.url}>{site.label}</a>)}
     </div>:<span className="cv-business-status">Public website link pending</span>}
    </div>
   </article>)}
  </div>
  <section className="cv-portfolio-principle">
   <span>THE PORTFOLIO STANDARD</span>
   <p>Distinct brands. Responsible ownership. A shared commitment to quality and forward progress.</p>
  </section>
  <p className="cv-member-note">The Black Intelligence Network and Richland Professional Services are planned additions to this portfolio and will be listed when their public websites and launch details are ready. Names shown include active and emerging brand concepts. A listing here does not establish a registered legal entity, verified ownership interest, active operating status or valuation. Formal ownership records are maintained separately and require supporting documentation.</p>
 </main>;
}
