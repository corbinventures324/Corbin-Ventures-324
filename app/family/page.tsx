import {redirect} from "next/navigation";
import {createClient} from "@/utils/supabase/server";
import FamilyRecords,{type Member,type Relationship,type Milestone} from "./FamilyRecords";
const adminRoles=["principal","executive_leadership","family_administrator","governance_administrator"];
export default async function FamilyPage(){
 const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const{data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();if(membership?.status!=="active")redirect("/portal");
 const{data:assignments}=await supabase.from("role_assignments").select("role,expires_at").eq("user_id",user.id);
 const roles=(assignments??[]).filter(a=>!a.expires_at||new Date(a.expires_at).getTime()>Date.now()).map(a=>a.role as string);const canReview=roles.some(r=>adminRoles.includes(r));
 const[{data:members},{data:relationships},{data:milestones}]=await Promise.all([
  supabase.from("profiles").select("id,preferred_name,display_name").order("preferred_name"),
  supabase.from("family_relationships").select("id,person_id,related_person_id,relationship_type,status,notes,created_at").order("created_at",{ascending:false}).limit(150),
  supabase.from("family_milestones").select("id,subject_user_id,title,milestone_type,milestone_date,description,visibility,created_by,created_at").or("visibility.eq.family,created_by.eq."+user.id).order("milestone_date",{ascending:false}).limit(150)
 ]);
 return <main className="wrap section cv-interior-page"><div className="eyebrow">FAMILY COUNCIL / FAMILY CONNECTIONS</div><h1>Know our story.<br/><em>Strengthen our bonds.</em></h1><p className="page-lead">A private space for family-profile connections and personal milestones. These records support communication and continuity; they do not replace legal identity, estate documents or formal governance decisions.</p>
 <FamilyRecords userId={user.id} members={(members??[]) as Member[]} relationships={(relationships??[]) as Relationship[]} milestones={(milestones??[]) as Milestone[]} canReview={canReview}/>
 </main>;
}
