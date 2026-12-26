import Link from "next/link";
import { PageHeader } from "@/components/LegacyDesign";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

const routes: Record<string,{href:string;label:string}> = {
  corbin_ventures:{href:"/ventures",label:"Open venture register"},
  corbin_capital:{href:"/capital",label:"Open capital center"},
  corbin_nextgen:{href:"/nextgen",label:"Explore learning"},
  corbin_foundation:{href:"/foundation",label:"Open foundation"},
  family_office:{href:"/finance/stewardship",label:"Open Family Office"},
  family_council:{href:"/council",label:"Open family council"}
};

export default async function DivisionsPage() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const {data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();
  if(membership?.status!=="active") redirect("/portal");
  const {data:divisions,error}=await supabase.from("family_divisions").select("division_key,name,summary,focus_areas,display_order").eq("is_active",true).order("display_order");
  const {data:assignments}=await supabase.from("role_assignments").select("role,expires_at").eq("user_id",user.id);
  const roles=(assignments??[]).filter(a=>!a.expires_at||new Date(a.expires_at).getTime()>Date.now()).map(a=>a.role as string);
  const accessible=new Set<string>();
  accessible.add("family_council");
  if(roles.some(r=>["principal","executive_leadership","family_administrator","business_manager"].includes(r))) accessible.add("corbin_ventures");
  if(roles.some(r=>["principal","executive_leadership","family_administrator","finance_administrator"].includes(r))) accessible.add("corbin_capital");
  if(roles.some(r=>["principal","executive_leadership","family_administrator","finance_administrator","governance_administrator"].includes(r))) accessible.add("family_office");
  if(roles.some(r=>["principal","executive_leadership","family_administrator","governance_administrator"].includes(r))) accessible.add("corbin_foundation");
  if(roles.some(r=>["principal","executive_leadership","family_administrator","governance_administrator"].includes(r))) accessible.add("family_council");
  return <main className="wrap section cv-interior-page">
    <PageHeader index="00" eyebrow="THE FAMILY ENTERPRISE" title={<>Six divisions.<br/><em>One coordinated legacy.</em></>} lead="Each division has a defined purpose, its own information boundaries and the responsibilities required to support a multigenerational family enterprise. Family membership alone does not grant ownership, voting or administrative authority." />
    {error?<div className="access-panel"><h2>Division directory unavailable</h2><p>Division information could not be loaded.</p></div>:<div className="cv-member-grid cv-division-grid">
      {(divisions??[]).map((division,index)=>{const route=routes[division.division_key];const allowed=accessible.has(division.division_key)||division.division_key==="corbin_nextgen";return <article className="cv-division-card" key={division.division_key}>
        <span className="eyebrow">{String(index+1).padStart(2,"0")} / DIVISION</span><h2>{division.name}</h2><p>{division.summary}</p>
        <div className="cv-division-focus">{(division.focus_areas??[]).map((item:string)=><span key={item}>{item}</span>)}</div>
        {allowed?<Link href={route.href} className="cv-member-link">{route.label} →</Link>:<span className="cv-division-restricted">Restricted to assigned leadership roles</span>}
      </article>})}
    </div>}
    <p className="cv-member-note">The $100M+ ambition is a long-term target, not a statement of current assets or net worth. Reporting will distinguish verified records, estimates and proposed goals.</p>
  </main>;
}
