import {redirect} from "next/navigation";
import {createClient} from "@/utils/supabase/server";
import GuardianConsentManager,{type GuardianLink,type Consent} from "./GuardianConsentManager";
export default async function GuardianPage(){
 const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const{data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();if(membership?.status!=="active")redirect("/portal");
 const[{data:relationships},{data:consents}]=await Promise.all([
  supabase.from("family_relationships").select("id,related_person_id,relationship_type").eq("person_id",user.id).eq("status","confirmed").in("relationship_type",["child","adopted_child","guardian"]),
  supabase.from("nextgen_guardian_consents").select("id,learner_user_id,consented_at,consent_version,consent_statement,revoked_at").eq("guardian_user_id",user.id).order("consented_at",{ascending:false})
 ]);
 const ids=[...new Set((relationships??[]).map(r=>r.related_person_id))];
 const{data:profiles}=ids.length?await supabase.from("profiles").select("id,preferred_name,display_name").in("id",ids):{data:[]};
 const names=new Map((profiles??[]).map(p=>[p.id,p.preferred_name||p.display_name||"Family learner"]));
 const links=(relationships??[]).map(r=>({...r,display_name:names.get(r.related_person_id)||"Family learner"}));
 return <main className="wrap section cv-interior-page"><div className="eyebrow">CORBIN NEXTGEN / PARENT & GUARDIAN CONTROLS</div><h1>Support their learning.<br/><em>Protect their journey.</em></h1><p className="page-lead">Record and manage consent for a learner&apos;s age-appropriate learning access. Only family relationships confirmed through the family-administration process appear here.</p><GuardianConsentManager guardianUserId={user.id} links={links as GuardianLink[]} consents={(consents??[]) as Consent[]}/></main>;
}
