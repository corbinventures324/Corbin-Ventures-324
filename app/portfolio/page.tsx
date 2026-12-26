type VentureWebsite={label:string;url:string};
type PortfolioVenture={number:string;name:string;category:string;description:string;tone:string;descriptor:string;websites?:VentureWebsite[]};
const ventures:PortfolioVenture[]=[
 {number:"01",name:"HiFi Wireless",category:"Technology & connectivity",description:"Mobile technology, devices and connectivity services.",tone:"hifi",descriptor:"CONNECTED BY DESIGN",websites:[{label:"Visit HiFi Da Plug",url:"https://hifidaplug.com"}]},
 {number:"02",name:"Rich City Hoops",category:"Sports, culture & community",description:"Leagues, events, media and community experiences.",tone:"hoops",descriptor:"COMPETITION. CULTURE. COMMUNITY.",websites:[{label:"Visit Rich City Hoops",url:"https://richcityhoops.com"},{label:"Visit Rich City League",url:"https://www.rich-city-league.com"}]},
 {number:"03",name:"Lavender Love",category:"Consumer & lifestyle",description:"A consumer brand concept shaped around care, quality and thoughtful experiences.",tone:"lavender",descriptor:"A MORE THOUGHTFUL EVERYDAY"},
 {number:"04",name:"The Sweet Shop",category:"Consumer & lifestyle",description:"A consumer brand concept centered on craft and shared experiences.",tone:"sweet",descriptor:"MADE TO BE SHARED",websites:[{label:"Visit The Sweet Shop",url:"https://thesweetshoptruck.com"}]}
];
export default function Portfolio(){
 return <main className="wrap section cv-portfolio-page">
  <div className="eyebrow">02 / THE FAMILY PORTFOLIO</div>
  <h1>Independent ventures.<br/><em>Shared direction.</em></h1>
  <p className="page-lead">Each venture has its own identity, audience and operating focus. Together, they contribute to a broader family enterprise built around initiative, learning and long-term value.</p>
  <div className="cv-business-grid">
   {ventures.map(v=><article className={`cv-business-card cv-business-${v.tone}`} key={v.number}>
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
  <p className="cv-member-note">Names shown include active and emerging brand concepts. A listing here does not establish a registered legal entity, verified ownership interest, active operating status or valuation. Formal ownership records are maintained separately and require supporting documentation.</p>
 </main>;
}
