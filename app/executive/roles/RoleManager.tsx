"use client";
import {useMemo,useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/utils/supabase/client";
export type RoleMember={id:string;name:string};
export type RoleAssignment={id:string;user_id:string;role:string;granted_at:string;expires_at:string|null};
const assignableRoles=[
 ["executive_leadership","Executive leadership"],
 ["family_administrator","Family administrator"],
 ["finance_administrator","Finance administrator"],
 ["governance_administrator","Governance administrator"],
 ["business_manager","Business manager"],
 ["advisor","Advisor"],
 ["nextgen_coordinator","NextGen coordinator"],
 ["youth_member","Youth member"]
] as const;
const label=(v:string)=>v.replaceAll("_"," ");
export default function RoleManager({members,assignments}:{members:RoleMember[];assignments:RoleAssignment[]}){
 const router=useRouter();const[memberId,setMemberId]=useState("");const[role,setRole]=useState<string>("family_administrator");const[expiresOn,setExpiresOn]=useState("");const[busy,setBusy]=useState(false);const[message,setMessage]=useState("");const[error,setError]=useState("");
 const names=useMemo(()=>new Map(members.map(m=>[m.id,m.name])),[members]);
 async function grant(){
  if(!memberId||!role){setError("Select an active family member and a role.");return;}
  setBusy(true);setMessage("");setError("");
  const db=createClient();
  const expires=expiresOn?new Date(expiresOn+"T23:59:59.999Z").toISOString():undefined;
  const roleValue=role as "executive_leadership"|"family_administrator"|"finance_administrator"|"governance_administrator"|"business_manager"|"advisor"|"nextgen_coordinator"|"youth_member";
  const params=expires?{p_user_id:memberId,p_role:roleValue,p_expires_at:expires}:{p_user_id:memberId,p_role:roleValue};
  const{error:e}=await db.rpc("admin_grant_role",params);
  setBusy(false);if(e){setError(e.message||"The role could not be assigned. Confirm the target member is active.");return;}
  setMessage("Role assigned. Access remains subject to active family membership and row-level security.");setExpiresOn("");router.refresh();
 }
 async function revoke(id:string){
  setBusy(true);setMessage("");setError("");const db=createClient();
  const{error:e}=await db.rpc("admin_revoke_role",{p_assignment_id:id});
  setBusy(false);if(e){setError(e.message||"The role could not be revoked.");return;}
  setMessage("Role assignment revoked.");router.refresh();
 }
 const isExpired=(a:RoleAssignment)=>!!a.expires_at&&new Date(a.expires_at).getTime()<=Date.now();
 return <div className="cv-role-manager">
  <div className="cv-finance-scope-note"><span className="eyebrow">PRINCIPAL CONTROL / ROLE GOVERNANCE</span><p>Only the Principal can grant or revoke operational roles. Roles can be assigned only to active family members. The Principal role itself cannot be created, transferred or revoked from this screen; initial and additional Principal provisioning requires a separate controlled administrative action.</p></div>
  <section className="cv-workspace-form cv-role-form"><div className="cv-section-label">ASSIGN AN OPERATIONAL ROLE</div><h2>Grant role access</h2>
   {members.length?<div className="cv-role-form-fields">
    <label>Active family member<select value={memberId} onChange={e=>setMemberId(e.target.value)}><option value="">Select a member</option>{members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
    <label>Role<select value={role} onChange={e=>setRole(e.target.value)}>{assignableRoles.map(([value,name])=><option key={value} value={value}>{name}</option>)}</select></label>
    <label>Optional expiry date<input type="date" value={expiresOn} min={new Date().toISOString().slice(0,10)} onChange={e=>setExpiresOn(e.target.value)}/></label>
    <button type="button" disabled={busy||!memberId} onClick={grant}>{busy?"Saving…":"Grant role"}</button>
   </div>:<p className="cv-member-note">No active family members are available. Approve and activate a family membership before granting operational roles.</p>}
  </section>
  {message?<p role="status" className="cv-success-message">{message}</p>:null}{error?<p role="alert" className="cv-error-message">{error}</p>:null}
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">ROLE ASSIGNMENTS</div><h2>Current access register</h2></div><p>{assignments.length} assignments</p></div>
   {assignments.length?<div className="cv-venture-grid">{assignments.map(a=><article className="cv-register-card" key={a.id}><div className="cv-register-card-top"><span>{label(a.role)}</span><small>{isExpired(a)?"Expired":"Assigned"}</small></div><h3>{names.get(a.user_id)||"Active family member"}</h3><p>Granted {new Date(a.granted_at).toLocaleDateString()}</p>{a.expires_at?<p>Expires {new Date(a.expires_at).toLocaleDateString()}</p>:<p>No expiry date</p>}{a.role!=="principal"?<button className="cv-secondary-button" type="button" disabled={busy} onClick={()=>revoke(a.id)}>Revoke role</button>:<small>Principal role is protected from routine role-management changes.</small>}</article>)}</div>:<div className="cv-empty-register"><h3>No operational roles assigned.</h3><p>After the first Principal account is provisioned, role access can be granted to active family members here.</p></div>}
  </section>
 </div>;
}
