import { DivisionTemplate } from "@/components/LegacyDesign";
import {redirect} from "next/navigation";
import {createClient} from "@/utils/supabase/server";
import CapitalWorkspace,{type Asset,type Entity} from "./CapitalWorkspace";
const viewRoles=["principal","executive_leadership","family_administrator","finance_administrator"];
export default async function CapitalPage(){
 const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const{data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();if(membership?.status!=="active")redirect("/portal");
 const{data:assignments}=await supabase.from("role_assignments").select("role,expires_at").eq("user_id",user.id);
 const roles=(assignments??[]).filter(a=>!a.expires_at||new Date(a.expires_at).getTime()>Date.now()).map(a=>a.role as string);
 if(!roles.some(r=>viewRoles.includes(r)))redirect("/divisions");
 const canManage=roles.some(r=>["principal","finance_administrator"].includes(r));
 const canVerify=roles.some(r=>["principal","finance_administrator"].includes(r));
 const[{data:assets,error},{data:entities}]=await Promise.all([
  supabase.from("capital_assets").select("id,asset_name,asset_type,division_key,legal_owner_label,location_label,description,valuation_amount,currency_code,valuation_status,valuation_date,valuation_basis,evidence_note,asset_status,acquired_on,valuation_verified_at").order("asset_name"),
  supabase.from("business_entities").select("id,display_name").order("display_name")
 ]);
 return <><DivisionTemplate index="02" name="Corbin Capital" eyebrow="INVESTMENTS & WEALTH GROWTH" overview="Steward investment and capital resources with a long-term view, evidence-based records and disciplined risk awareness." mandate="Manage and grow the family's capital through strategic investment, asset stewardship and transparent reporting." focus={["Investments & liquidity","Real assets","Valuation records","Risk & verification"]} previous={{href:"/ventures",label:"Corbin Ventures"}} next={{href:"/nextgen",label:"Corbin NextGen"}} /><main className="wrap section cv-interior-page"><div className="eyebrow">CORBIN CAPITAL / RESTRICTED ASSET WORKSPACE</div><h1>Protect capital.<br/><em>Measure what matters.</em></h1><p className="page-lead">Maintain a traceable inventory of real estate, land, investments and other capital assets without overstating value or blending family, business and personal records.</p>
 {error?<div className="access-panel"><h2>Capital register unavailable</h2><p>Asset records could not be loaded under the current role permissions.</p></div>:<CapitalWorkspace userId={user.id} assets={(assets??[]) as Asset[]} entities={(entities??[]) as Entity[]} canManage={canManage} canVerify={canVerify}/>}
 </main></>;
}
