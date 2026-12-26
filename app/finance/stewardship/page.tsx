import { DivisionTemplate } from "@/components/LegacyDesign";
import {redirect} from "next/navigation";
import {createClient} from "@/utils/supabase/server";
import StewardshipWorkspace,{type FamilyMember,type BusinessEntity,type EstateRecord,type InsurancePolicy,type SuccessionPlan} from "./StewardshipWorkspace";
const viewRoles=["principal","executive_leadership","family_administrator","finance_administrator","governance_administrator"];
export default async function StewardshipPage(){
 const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const{data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();if(membership?.status!=="active")redirect("/portal");
 const{data:assignments}=await supabase.from("role_assignments").select("role,expires_at").eq("user_id",user.id);
 const roles=(assignments??[]).filter(a=>!a.expires_at||new Date(a.expires_at).getTime()>Date.now()).map(a=>a.role as string);
 if(!roles.some(r=>viewRoles.includes(r)))redirect("/finance");
 const canManage=roles.some(r=>["principal","family_administrator","finance_administrator"].includes(r));
 const canVerify=roles.some(r=>["principal","finance_administrator"].includes(r));
 const canManageSuccession=roles.some(r=>["principal","family_administrator","governance_administrator"].includes(r));
 const[{data:profiles},{data:entities},{data:documents,error:docError},{data:policies,error:policyError},{data:plans,error:planError}]=await Promise.all([
  supabase.from("profiles").select("id,display_name,preferred_name").order("preferred_name"),
  supabase.from("business_entities").select("id,display_name").order("display_name"),
  supabase.from("estate_documents").select("id,record_owner_user_id,document_type,document_title,custodian_label,last_reviewed_on,next_review_due,document_reference,record_status,verification_status,evidence_note,verified_at,storage_object_path,original_file_name,mime_type,file_size_bytes").order("next_review_due",{ascending:true}),
  supabase.from("insurance_policies").select("id,policy_owner_user_id,insured_user_id,policy_type,carrier_name,policy_reference_last4,coverage_amount,annual_premium,currency_code,renewal_date,coverage_start,coverage_end,beneficiary_notes,policy_status,verification_status,evidence_note,verified_at").order("renewal_date",{ascending:true}),
  supabase.from("succession_plans").select("id,business_entity_id,role_or_function,current_holder_label,proposed_successor_user_id,proposed_successor_label,readiness_status,plan_status,review_due_on,summary").order("review_due_on",{ascending:true})
 ]);
 const members=(profiles??[]).map(p=>({id:p.id,name:p.preferred_name||p.display_name||"Family member"}));
 const error=docError||policyError||planError;
 return <><DivisionTemplate index="05" name="Corbin Family Office" eyebrow="FINANCIAL ADMINISTRATION & CONTINUITY" overview="Coordinate financial stewardship, family records and continuity planning with discretion, clear processes and responsible oversight." mandate="Manage family finances, records, estate planning coordination and long-term administrative continuity." focus={["Financial administration","Estate & risk planning","Succession coordination","Records & review"]} previous={{href:"/foundation",label:"Corbin Foundation"}} next={{href:"/council",label:"Corbin Family Council"}} /><main className="wrap section cv-interior-page"><div className="eyebrow">CORBIN FAMILY OFFICE / STEWARDSHIP</div><h1>Protect what matters.<br/><em>Prepare what comes next.</em></h1><p className="page-lead">Coordinate important family documents, insurance metadata and continuity planning through controlled records and review dates. Sensitive documents remain in an approved secure vault—not in ordinary notes or public links.</p>
 {error?<div className="access-panel"><h2>Stewardship workspace unavailable</h2><p>One or more restricted registers could not be loaded under the current role permissions.</p></div>:<StewardshipWorkspace userId={user.id} members={members as FamilyMember[]} entities={(entities??[]) as BusinessEntity[]} documents={(documents??[]) as EstateRecord[]} policies={(policies??[]) as InsurancePolicy[]} plans={(plans??[]) as SuccessionPlan[]} canManage={canManage} canVerify={canVerify} canManageSuccession={canManageSuccession}/>}
 </main></>;
}
