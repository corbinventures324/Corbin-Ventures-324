import { DivisionTemplate } from "@/components/LegacyDesign";
import {redirect} from "next/navigation";
import {createClient} from "@/utils/supabase/server";
import FoundationWorkspace,{type Program} from "./FoundationWorkspace";
const viewRoles=["principal","executive_leadership","family_administrator","governance_administrator"];
export default async function FoundationPage(){
 const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const{data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();if(membership?.status!=="active")redirect("/portal");
 const{data:assignments}=await supabase.from("role_assignments").select("role,expires_at").eq("user_id",user.id);
 const roles=(assignments??[]).filter(a=>!a.expires_at||new Date(a.expires_at).getTime()>Date.now()).map(a=>a.role as string);
 if(!roles.some(r=>viewRoles.includes(r)))redirect("/divisions");
 const canManage=roles.some(r=>["principal","executive_leadership","family_administrator"].includes(r));
 const{data:programs,error}=await supabase.from("foundation_programs").select("id,title,program_type,beneficiary_scope,summary,lifecycle_status,target_budget,currency_code,starts_on,ends_on").order("created_at",{ascending:false});
 return <><DivisionTemplate index="04" name="Corbin Foundation" eyebrow="PHILANTHROPY & COMMUNITY IMPACT" overview="Organize service, scholarships and community initiatives that reflect the family's values and create measurable public benefit." mandate="Serve communities through responsible giving, education and sustained community partnerships." focus={["Scholarships","Community support","Youth development","Impact reporting"]} previous={{href:"/nextgen",label:"Corbin NextGen"}} next={{href:"/finance/stewardship",label:"Corbin Family Office"}} /><main className="wrap section cv-interior-page"><div className="eyebrow">CORBIN FOUNDATION / IMPACT & STEWARDSHIP</div><h1>Purpose made visible.<br/><em>Impact tracked responsibly.</em></h1><p className="page-lead">Organize scholarships, community support, education initiatives and charitable programs with clear purpose, documented authorization and accountable reporting.</p>
 {error?<div className="access-panel"><h2>Foundation register unavailable</h2><p>Program records could not be loaded.</p></div>:<FoundationWorkspace userId={user.id} programs={(programs??[]) as Program[]} canManage={canManage}/>}
 </main></>;
}
