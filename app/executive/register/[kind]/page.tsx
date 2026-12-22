import {notFound,redirect} from "next/navigation";import {createClient} from "@/utils/supabase/server";import ExecutiveRegister from "../../ExecutiveRegister";
const configs={
 governance:{roles:["principal","executive_leadership","governance_administrator"],table:"governance_decisions",title:"Governance",heading:"Decisions with accountability.",lead:"Maintain a clear record of proposals, decisions, owners and review dates. This is a working register, not a substitute for a formally adopted governance policy."},
 enterprise:{roles:["principal","executive_leadership","family_administrator"],table:"enterprise_initiatives",title:"Enterprise oversight",heading:"Turn priorities into progress.",lead:"Track initiatives across the portfolio without mixing operating updates with family or personal financial records."},
 risk:{roles:["principal","executive_leadership","governance_administrator"],table:"risk_register",title:"Risk & controls",heading:"See risk early. Respond clearly.",lead:"Record material risks, ownership, mitigation and review dates. Severity and likelihood are working ratings, not a substitute for a formal risk methodology."}
} as const;
export default async function ExecutiveRegisterPage({params}:{params:Promise<{kind:string}>}) {
 const{kind}=await params;if(!(kind in configs))notFound();const config=configs[kind as keyof typeof configs];
 const supabase=await createClient();const{data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const{data:membership}=await supabase.from("family_memberships").select("status").eq("user_id",user.id).maybeSingle();if(membership?.status!=="active")redirect("/portal");
 const{data:assignments}=await supabase.from("role_assignments").select("role,expires_at").eq("user_id",user.id);
 const roles=(assignments??[]).filter(a=>!a.expires_at||new Date(a.expires_at).getTime()>Date.now()).map(a=>a.role as string);
 if(!roles.some(r=>(config.roles as readonly string[]).includes(r)))redirect("/executive");
 let items;
 if(kind==="governance"){const result=await supabase.from("governance_decisions").select("*").order("created_at",{ascending:false}).limit(100);items=result.data;}
 else if(kind==="enterprise"){const result=await supabase.from("enterprise_initiatives").select("*").order("created_at",{ascending:false}).limit(100);items=result.data;}
 else{const result=await supabase.from("risk_register").select("*").order("created_at",{ascending:false}).limit(100);items=result.data;}
 return <main className="wrap section cv-interior-page"><div className="eyebrow">EXECUTIVE HQ / {config.title.toUpperCase()}</div><h1>{config.heading}</h1><p className="page-lead">{config.lead}</p><ExecutiveRegister kind={kind as "governance"|"enterprise"|"risk"} userId={user.id} items={(items??[]) as unknown as Record<string,string|number|null>[]}/></main>;
}
