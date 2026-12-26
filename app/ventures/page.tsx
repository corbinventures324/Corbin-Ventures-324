import { DivisionTemplate } from "@/components/LegacyDesign";
import {redirect} from "next/navigation";
import {createClient} from "@/utils/supabase/server";
import VentureWorkspace,{type Entity,type Interest,type MemberOption} from "./VentureWorkspace";
const viewRoles=["principal","executive_leadership","family_administrator","finance_administrator","business_manager"];
const manageRoles=["principal","executive_leadership","family_administrator","business_manager"];
const ownershipReadRoles=["principal","executive_leadership","family_administrator","finance_administrator","governance_administrator"];
const ownershipWriteRoles=["principal","executive_leadership","family_administrator","finance_administrator"];
export default async function VenturesPage(){
 const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const{data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();if(membership?.status!=="active")redirect("/portal");
 const{data:assignments}=await supabase.from("role_assignments").select("role,expires_at").eq("user_id",user.id);
 const roles=(assignments??[]).filter(a=>!a.expires_at||new Date(a.expires_at).getTime()>Date.now()).map(a=>a.role as string);
 if(!roles.some(r=>viewRoles.includes(r)))redirect("/divisions");
 const canReadOwnership=roles.some(r=>ownershipReadRoles.includes(r));
 const canManageOwnership=roles.some(r=>ownershipWriteRoles.includes(r));
 const canVerifyEntity=roles.some(r=>["principal","executive_leadership","family_administrator"].includes(r));
 const canVerifyOwnership=roles.some(r=>["principal","finance_administrator"].includes(r));
 const[{data:entities,error},{data:interests},{data:members}]=await Promise.all([
  supabase.from("business_entities").select("id,display_name,legal_name,entity_type,division_key,website_url,jurisdiction,business_status,verification_status,verification_note,created_at").order("display_name"),
  canReadOwnership?supabase.from("ownership_interests").select("id,business_entity_id,holder_kind,holder_user_id,holder_entity_id,holder_label,ownership_percentage,verification_status,interest_type,evidence_note,reviewed_at"):Promise.resolve({data:[]}),
  supabase.from("profiles").select("id,display_name,preferred_name").order("preferred_name"),
 ]);
 return <><DivisionTemplate index="01" name="Corbin Ventures" eyebrow="BUSINESS OWNERSHIP & ENTERPRISE GROWTH" overview="Build, acquire and scale businesses that create long-term value, durable jobs and opportunity across the family portfolio." mandate="Develop a diverse, sustainable portfolio of operating and emerging ventures with clear accountability, documented ownership and disciplined management." focus={["Business development","Operations & management","Portfolio expansion","Ownership records"]} previous={{href:"/divisions",label:"All divisions"}} next={{href:"/capital",label:"Corbin Capital"}} /><main className="wrap section cv-interior-page"><div className="eyebrow">CORBIN VENTURES / RESTRICTED PORTFOLIO WORKSPACE</div><h1>Build enterprises.<br/><em>Document ownership.</em></h1><p className="page-lead">Maintain the business directory, distinguish operating brands from registered legal entities and keep evidence-based ownership information separate from family membership.</p>
 {error?<div className="access-panel"><h2>Portfolio register unavailable</h2><p>Current permissions do not allow the portfolio records to be loaded.</p></div>:<VentureWorkspace userId={user.id} entities={(entities??[]) as Entity[]} interests={(interests??[]) as Interest[]} members={(members??[]) as MemberOption[]} canManage={roles.some(r=>manageRoles.includes(r))} canReadOwnership={canReadOwnership} canManageOwnership={canManageOwnership} canVerifyEntity={canVerifyEntity} canVerifyOwnership={canVerifyOwnership}/>}
 </main></>;
}
