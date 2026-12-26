import { DivisionTemplate } from "@/components/LegacyDesign";
import {redirect} from "next/navigation";
import {createClient} from "@/utils/supabase/server";
import CouncilWorkspace,{type CouncilDocument,type CouncilMeeting,type Consultation,type Response} from "./CouncilWorkspace";
import GovernanceOverview from "./GovernanceOverview";
import "./governance-overview.css";
const viewRoles=["principal","executive_leadership","family_administrator","governance_administrator"];
export default async function CouncilPage(){
 const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const{data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();if(membership?.status!=="active")redirect("/portal");
 const{data:assignments}=await supabase.from("role_assignments").select("role,expires_at").eq("user_id",user.id);
 const roles=(assignments??[]).filter(a=>!a.expires_at||new Date(a.expires_at).getTime()>Date.now()).map(a=>a.role as string);
 const canManage=roles.some(r=>viewRoles.includes(r));
 const canApprove=roles.some(r=>["principal","governance_administrator"].includes(r));
 const canViewResults=canManage;
 const[{data:documents,error:docError},{data:meetings,error:meetingError},{data:consultations,error:consultationError},{data:responses,error:responseError}]=await Promise.all([
  supabase.from("council_documents").select("id,document_type,title,version_number,summary,full_text,document_status,effective_on,review_due_on,approved_at,approval_reference").order("document_type").order("version_number",{ascending:false}),
  supabase.from("council_meetings").select("id,title,meeting_type,meeting_status,starts_at,ends_at,location_label,agenda,minutes_summary,visibility").order("starts_at",{ascending:false}),
  supabase.from("council_consultations").select("id,title,question,response_options,consultation_status,opens_at,closes_at,results_summary").order("created_at",{ascending:false}),
  supabase.from("council_consultation_responses").select("id,consultation_id,respondent_user_id,response_value,comments,submitted_at")
 ]);
 const error=docError||meetingError||consultationError||responseError;
 return <><DivisionTemplate index="06" name="Corbin Family Council" eyebrow="GOVERNANCE, STEWARDSHIP & ALIGNMENT" overview="Provide the governing structure that supports shared direction, constitutional stewardship and long-term family alignment." mandate="Uphold the family constitution, oversee governance and guide the institution's long-term strategic direction." focus={["Governance & policy","Family alignment","Strategic stewardship","Leadership continuity"]} previous={{href:"/finance/stewardship",label:"Corbin Family Office"}} next={{href:"/divisions",label:"All divisions"}} /><main className="wrap section cv-interior-page"><div className="eyebrow">CORBIN FAMILY COUNCIL / GOVERNANCE & STRATEGY</div><h1>Governance.<br/><em>Built for generations.</em></h1><p className="page-lead">The institutional workspace for family governance, constitutional records, meetings, committee work and long-term leadership continuity.</p>
  <GovernanceOverview/>
  {error?<div className="access-panel"><h2>Council workspace unavailable</h2><p>One or more governance records could not be loaded under the current permissions.</p></div>:<CouncilWorkspace userId={user.id} documents={(documents??[]) as CouncilDocument[]} meetings={(meetings??[]) as CouncilMeeting[]} consultations={(consultations??[]) as Consultation[]} responses={(responses??[]) as Response[]} canManage={canManage} canApprove={canApprove} canViewResults={canViewResults}/>}
 </main></>;
}
