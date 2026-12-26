import Link from "next/link";
import { PageHeader, MetalWoodCard, PillarGrid } from "@/components/LegacyDesign";

export default function About() {
  return <main className="wrap section">
    <PageHeader index="01" eyebrow="OUR PHILOSOPHY" title={<>Build a family institution<br /><em>designed to grow beyond us.</em></>} lead="The Corbin Family Legacy exists to make progress more intentional — connecting education, ownership and opportunity in one coordinated multigenerational vision." />
    <section className="interior-feature-row">
      <div><div className="eyebrow">THE CORBIN STANDARD</div><h2>Better every day.<br />Smarter every day.<br /><em>Stronger every generation.</em></h2></div>
      <p>We believe generational strength is built through everyday choices: learning something useful, sharing what we know, making thoughtful decisions and creating opportunities that can outlast us. Our standard is grounded in love, honor, respect, integrity, family, loyalty, ownership, power and purpose.</p>
    </section>
    <section className="interior-feature-row">
      <div><div className="eyebrow">OUR WEALTH PHILOSOPHY</div><h2>Assets, knowledge<br /><em>and continuity.</em></h2></div>
      <p>Generational wealth is more than a balance sheet. It includes ownership, education, relationships, financial capability and the freedom to create opportunity for family and community. It is built carefully, protected responsibly and transferred with knowledge. <Link href="/legacy">Read the full wealth philosophy →</Link></p>
    </section>
    <section className="legacy-approach-section">
      <div className="eyebrow">OUR APPROACH</div><h2>Learn. Build. <em>Opportunity.</em></h2>
      <PillarGrid items={[
        {number:"01 / LEARN",title:"Knowledge creates options.",description:"Build knowledge, practical skills and financial literacy across every generation.",href:"/nextgen"},
        {number:"02 / BUILD",title:"Enterprise creates agency.",description:"Create assets, businesses and organizations that turn capability into durable value.",href:"/ventures"},
        {number:"03 / OPPORTUNITY",title:"Opportunity should travel.",description:"Expand access for family, partners and the communities we serve.",href:"/opportunities"}
      ]}/>
    </section>
    <section className="interior-feature-row">
      <div><div className="eyebrow">THE SIX-DIVISION STRUCTURE</div><h2>One institution.<br /><em>Six clear responsibilities.</em></h2></div>
      <p>Corbin Ventures develops businesses. Corbin Capital oversees investments and assets. Corbin NextGen develops people. Corbin Foundation organizes community impact. The Family Office coordinates administration and continuity. The Family Council stewards shared governance. <Link href="/divisions">Explore the six divisions →</Link></p>
    </section>
  </main>;
}
