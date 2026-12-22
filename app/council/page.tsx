import {redirect} from "next/navigation";
import {createClient} from "@/utils/supabase/server";
import CouncilWorkspace,{type GovernanceDocument,type CouncilMeeting,type Consultation,type CouncilResponse} from "./CouncilWorkspace";
const viewRoles=["principal","executive_leadership","family_administrator","governance_administrator"];
export default async function CouncilPage(){
 const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const{data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();if(membership?.status!=="active")redirect("/portal");
 const{data:assignments}=await supabase.from("role_assignments").select("role,expires_at").eq("user_id",user.id);
 const roles=(assignments??[]).filter(a=>!a.expires_at||new Date(a.expires_at).getTime()>Date.now()).map(a=>a.role as string);
 if(!roles.some(r=>viewRoles.includes(r)))redirect("/divisions");
 const isAdmin=roles.some(r=>["principal","family_administrator","governance_administrator"].includes(r));
 const isResponseAdmin=isAdmin;
 const[{data:documents,error:docError},{data:meetings,error:meetingError},{data:consultations,error:consultError},{data:responses,error:responseError}]=await Promise.all([
  supabase.from("family_governance_documents").select("id,document_type,title,version_label,document_status,summary,secure_document_reference,approval_reference,approved_on,created_at").order("created_at",{ascending:false}),
  supabase.from("family_council_meetings").select("id,title,meeting_kind,meeting_status,scheduled_at,location_or_format,agenda,minutes_summary,secure_minutes_reference").order("scheduled_at",{ascending:false}),
  supabase.from("family_council_consultations").select("id,title,question,response_options,consultation_status,opens_at,closes_at").order("created_at",{ascending:false}),
  isResponseAdmin
   ?supabase.from("family_council_responses").select("id,consultation_id,respondent_user_id,selected_option,optional_comment,submitted_at")
   :supabase.from("family_council_responses").select("id,consultation_id,respondent_user_id,selected_option,optional_comment,submitted_at").eq("respondent_user_id",user.id)
 ]);
 const error=docError||meetingError||consultError||responseError;
 return <main className="wrap section cv-interior-page"><div className="eyebrow">CORBIN FAMILY COUNCIL / GOVERNANCE</div><h1>Our voice.<br/><em>Our shared direction.</em></h1><p className="page-lead">A place to organize governing documents, Council meetings, family strategy and structured member feedback—while preserving the distinction between consultation and formally adopted family authority.</p>
 {error?<div className="access-panel"><h2>Council workspace unavailable</h2><p>One or more governance registers could not be loaded under the current access rules.</p></div>:<CouncilWorkspace userId={user.id} documents={(documents??[]) as GovernanceDocument[]} meetings={(meetings??[]) as CouncilMeeting[]} consultations={(consultations??[]).map(c=>({...c,response_options:Array.isArray(c.response_options)?c.response_options:[]})) as Consultation[]} responses={(responses??[]) as CouncilResponse[]} isAdmin={isAdmin} isResponseAdmin={isResponseAdmin}/>}
 </main>;
}
