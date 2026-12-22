"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/utils/supabase/client";

export type Entity={id:string;display_name:string;legal_name:string|null;entity_type:string;division_key:string;website_url:string|null;jurisdiction:string|null;business_status:string;verification_status:string;created_at:string};
export type Interest={business_entity_id:string;holder_kind:string;ownership_percentage:number|string|null;verification_status:string;interest_type:string};
const divisions=[["corbin_ventures","Corbin Ventures"],["corbin_capital","Corbin Capital"],["corbin_foundation","Corbin Foundation"]];
const label=(value:string)=>value.replaceAll("_"," ");
export default function VentureWorkspace({userId,entities,interests,canManage,canReadOwnership}:{userId:string;entities:Entity[];interests:Interest[];canManage:boolean;canReadOwnership:boolean}){
 const router=useRouter();const[busy,setBusy]=useState(false);const[message,setMessage]=useState("");const[error,setError]=useState("");
 async function addEntity(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=event.currentTarget;const data=new FormData(form);setBusy(true);setMessage("");setError("");
  const db=createClient();const{error:e}=await db.from("business_entities").insert({
   display_name:String(data.get("display_name")??"").trim(),
   entity_type:String(data.get("entity_type")??"other"),
   division_key:String(data.get("division_key")??"corbin_ventures"),
   website_url:String(data.get("website_url")??"").trim()||null,
   jurisdiction:String(data.get("jurisdiction")??"").trim()||null,
   business_status:"draft",verification_status:"unverified",created_by:userId,updated_by:userId
  });
  setBusy(false);if(e){setError("The business record was not saved. Confirm the account has portfolio-management access.");return;}
  setMessage("Draft business record created. Legal status and ownership remain unverified.");form.reset();router.refresh();
 }
 const counts=(id:string)=>interests.filter(i=>i.business_entity_id===id);
 return <div className="cv-portfolio-workspace">
  <div className="cv-finance-scope-note"><span className="eyebrow">RECORDING STANDARD</span><p>A brand, business name, family relationship or membership record does not establish legal ownership. Only documented and reviewed ownership interests can be marked verified.</p></div>
  {canManage?<section className="cv-workspace-form cv-venture-form"><div className="cv-section-label">ENTITY REGISTER</div><h2>Add a business or operating brand</h2><p>New entries are stored as draft and unverified. Do not enter ownership percentages until supporting records have been reviewed.</p>
   <form onSubmit={addEntity}>
    <label>Display name<input name="display_name" required minLength={2} maxLength={160} placeholder="Business or brand name"/></label>
    <div className="cv-form-grid"><label>Record type<select name="entity_type">{["llc","corporation","partnership","sole_proprietorship","nonprofit","trust","holding_company","brand","other"].map(x=><option key={x} value={x}>{label(x)}</option>)}</select></label><label>Division<select name="division_key">{divisions.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label></div>
    <label>Official website (optional)<input name="website_url" type="url" maxLength={500} placeholder="https://"/></label>
    <label>Jurisdiction (optional)<input name="jurisdiction" maxLength={120} placeholder="State or country of registration"/></label>
    <button type="submit" disabled={busy}>{busy?"Saving…":"Create draft record"}</button>
   </form>
  </section>:<p className="cv-member-note">Your role allows portfolio visibility, but not creation of business records.</p>}
  {message?<p className="cv-success-message" role="status">{message}</p>:null}{error?<p className="cv-error-message" role="alert">{error}</p>:null}
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">CURRENT REGISTER</div><h2>Business entities and brands</h2></div><p>{entities.length} records · no inferred ownership</p></div>
   {entities.length?<div className="cv-venture-grid">{entities.map(entity=>{const rows=counts(entity.id);const verified=rows.filter(i=>i.verification_status==="verified");return <article className="cv-register-card" key={entity.id}>
    <div className="cv-register-card-top"><span>{label(entity.division_key)}</span><small>{label(entity.business_status)}</small></div>
    <h3>{entity.display_name}</h3>{entity.legal_name&&entity.legal_name!==entity.display_name?<p>Legal name: {entity.legal_name}</p>:null}
    <p>{label(entity.entity_type)} · {entity.jurisdiction||"Jurisdiction not entered"}</p>
    {entity.website_url?<a href={entity.website_url} target="_blank" rel="noreferrer" className="cv-register-link">Official website ↗</a>:null}
    <div className="cv-entity-verification"><span>Entity verification</span><strong>{label(entity.verification_status)}</strong></div>
    {canReadOwnership?<div className="cv-entity-verification"><span>Ownership records</span><strong>{verified.length} verified / {rows.length} total</strong></div>:<p className="cv-member-note">Ownership register is restricted to authorized finance and governance roles.</p>}
   </article>})}</div>:<div className="cv-empty-register"><h3>No business records entered yet.</h3><p>Add only entities or brands that the family has decided belong in the enterprise directory. The system will not assume legal ownership from a name appearing here.</p></div>}
  </section>
  <p className="cv-member-note">This register is not a corporate filing system, legal opinion or valuation report. Confirm entity status and ownership against governing documents before recording verified information.</p>
 </div>;
}
