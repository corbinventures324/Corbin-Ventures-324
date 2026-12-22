import {redirect} from "next/navigation";
import {createClient} from "@/utils/supabase/server";
import RoleManager,{type RoleAssignment,type RoleMember} from "./RoleManager";
export default async function RolesPage(){
 const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const{data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();if(membership?.status!=="active")redirect("/portal");
 const{data:assignments}=await supabase.from("role_assignments").select("role,expires_at").eq("user_id",user.id);
 const roles=(assignments??[]).filter(a=>!a.expires_at||new Date(a.expires_at).getTime()>Date.now()).map(a=>a.role as string);
 if(!roles.includes("principal"))redirect("/executive");
 const[{data:members,error:memberError},{data:roleRows,error:roleError}]=await Promise.all([
  supabase.from("family_memberships").select("user_id").eq("status","active").order("joined_at",{ascending:true}),
  supabase.from("role_assignments").select("id,user_id,role,granted_at,expires_at").order("granted_at",{ascending:false})
 ]);
 const ids=[...new Set((members??[]).map(m=>m.user_id))];
 const{data:profiles}=ids.length?await supabase.from("profiles").select("id,preferred_name,display_name").in("id",ids):{data:[]};
 const names=new Map((profiles??[]).map(p=>[p.id,p.preferred_name||p.display_name||"Family member"]));
 const error=memberError||roleError;
 return <main className="wrap section cv-interior-page"><div className="eyebrow">THE CORBIN FAMILY LEGACY / PRINCIPAL CONTROL</div><h1>Grant responsibility.<br/><em>Protect authority.</em></h1><p className="page-lead">Manage operational access after family membership is active. A role assignment is not legal ownership, inheritance, employment or an independent governance mandate.</p>
 {error?<div className="access-panel"><h2>Role register unavailable</h2><p>Role assignments could not be loaded under the current account.</p></div>:<RoleManager members={(members??[]).map(m=>({id:m.user_id,name:names.get(m.user_id)||"Family member"})) as RoleMember[]} assignments={(roleRows??[]) as RoleAssignment[]}/>}
 </main>;
}
