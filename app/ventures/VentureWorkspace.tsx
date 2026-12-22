"use client";
import {useMemo,useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/utils/supabase/client";

export type Entity={id:string;display_name:string;legal_name:string|null;entity_type:string;division_key:string;website_url:string|null;jurisdiction:string|null;business_status:string;verification_status:string;verification_note:string|null;created_at:string};
export type Interest={id:string;business_entity_id:string;holder_kind:string;holder_user_id:string|null;holder_entity_id:string|null;holder_label:string|null;ownership_percentage:number|string|null;verification_status:string;interest_type:string;evidence_note:string|null;reviewed_at:string|null};
export type MemberOption={id:string;display_name:string|null;preferred_name:string|null};
const divisions=[["corbin_ventures","Corbin Ventures"],["corbin_capital","Corbin Capital"],["corbin_foundation","Corbin Foundation"]];
const label=(value:string)=>value.replaceAll("_"," ");
export default function VentureWorkspace({userId,entities,interests,members,canManage,canReadOwnership,canManageOwnership,canVerifyEntity,canVerifyOwnership}:{userId:string;entities:Entity[];interests:Interest[];members:MemberOption[];canManage:boolean;canReadOwnership:boolean;canManageOwnership:boolean;canVerifyEntity:boolean;canVerifyOwnership:boolean}){
 const router=useRouter();const[busy,setBusy]=useState(false);const[message,setMessage]=useState("");const[error,setError]=useState("");const[holderKind,setHolderKind]=useState("individual");const[ownershipEvidence,setOwnershipEvidence]=useState<Record<string,string>>({});const[entityEvidence,setEntityEvidence]=useState<Record<string,string>>({});
 const names=useMemo(()=>new Map(members.map(m=>[m.id,m.preferred_name||m.display_name||"Family member"])),[members]);
 const entityNames=useMemo(()=>new Map(entities.map(e=>[e.id,e.display_name])),[entities]);
 async function addEntity(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=event.currentTarget;const data=new FormData(form);setBusy(true);setMessage("");setError("");
  const db=createClient();const{error:e}=await db.from("business_entities").insert({
   display_name:String(data.get("display_name")??"").trim(),legal_name:String(data.get("legal_name")??"").trim()||null,
   entity_type:String(data.get("entity_type")??"other"),division_key:String(data.get("division_key")??"corbin_ventures"),
   website_url:String(data.get("website_url")??"").trim()||null,jurisdiction:String(data.get("jurisdiction")??"").trim()||null,
   business_status:"draft",verification_status:"unverified",created_by:userId,updated_by:userId
  });
  setBusy(false);if(e){setError("The business record was not saved. Confirm the account has portfolio-management access.");return;}
  setMessage("Draft business record created. Legal status and ownership remain unverified.");form.reset();router.refresh();
 }
 async function addOwnership(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=event.currentTarget;const data=new FormData(form);const kind=String(data.get("holder_kind"));const pct=String(data.get("ownership_percentage")??"").trim();
  setBusy(true);setMessage("");setError("");const db=createClient();
  const{error:e}=await db.from("ownership_interests").insert({
   business_entity_id:String(data.get("business_entity_id")),holder_kind:kind,
   holder_user_id:kind==="individual"?String(data.get("holder_user_id")):null,
   holder_entity_id:kind==="entity"?String(data.get("holder_entity_id")):null,
   holder_label:kind==="other"?String(data.get("holder_label")??"").trim():null,
   ownership_percentage:pct?Number(pct):null,interest_type:String(data.get("interest_type")??"equity"),
   verification_status:"pending_review",evidence_note:String(data.get("evidence_note")??"").trim()||null,created_by:userId
  });
  setBusy(false);if(e){setError("The ownership record could not be added. Check that the holder and business are different and that your role permits ownership entry.");return;}
  setMessage("Ownership interest submitted as pending review. It is not treated as verified ownership.");form.reset();setHolderKind("individual");router.refresh();
 }
 async function verifyEntity(id:string){
  const note=entityEvidence[id]?.trim();if(!note){setError("Add the evidence reference before verifying this entity.");return;}
  setBusy(true);setMessage("");setError("");const db=createClient();const{error:e}=await db.from("business_entities").update({verification_status:"verified",verified_by:userId,verified_at:new Date().toISOString(),verification_note:note,updated_by:userId}).eq("id",id);
  setBusy(false);if(e){setError("The entity could not be verified. Confirm your reviewer role and evidence details.");return;}setMessage("Entity verification recorded with an audit reference.");router.refresh();
 }
 async function verifyOwnership(id:string){
  const note=ownershipEvidence[id]?.trim();if(!note){setError("Add the supporting document or evidence reference before verifying ownership.");return;}
  setBusy(true);setMessage("");setError("");const db=createClient();const{error:e}=await db.from("ownership_interests").update({verification_status:"verified",reviewed_by:userId,reviewed_at:new Date().toISOString(),evidence_note:note}).eq("id",id);
  setBusy(false);if(e){setError("The ownership interest could not be verified. Only the Principal or Finance Administrator can complete this review.");return;}setMessage("Ownership interest verified and reviewer details recorded.");router.refresh();
 }
 const counts=(id:string)=>interests.filter(i=>i.business_entity_id===id);
 const holderName=(i:Interest)=>i.holder_kind==="individual"?(names.get(i.holder_user_id||"")||"Directory member"):i.holder_kind==="entity"?(entityNames.get(i.holder_entity_id||"")||"Related entity"):(i.holder_label||"Other holder");
 return <div className="cv-portfolio-workspace">
  <div className="cv-finance-scope-note"><span className="eyebrow">RECORDING STANDARD</span><p>A brand, business name, family relationship or membership record does not establish legal ownership. Only documented and reviewed ownership interests can be marked verified. Percentages remain blank until supported by records.</p></div>
  {canManage?<section className="cv-workspace-form cv-venture-form"><div className="cv-section-label">ENTITY REGISTER</div><h2>Add a business or operating brand</h2><p>New entries are stored as draft and unverified. Add a legal name only when it is confirmed from official records.</p>
   <form onSubmit={addEntity}>
    <label>Display name<input name="display_name" required minLength={2} maxLength={160} placeholder="Business or brand name"/></label>
    <label>Legal name (optional)<input name="legal_name" maxLength={180} placeholder="Exact registered name, if confirmed"/></label>
    <div className="cv-form-grid"><label>Record type<select name="entity_type">{["llc","corporation","partnership","sole_proprietorship","nonprofit","trust","holding_company","brand","other"].map(x=><option key={x} value={x}>{label(x)}</option>)}</select></label><label>Division<select name="division_key">{divisions.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select></label></div>
    <label>Official website (optional)<input name="website_url" type="url" maxLength={500} placeholder="https://"/></label>
    <label>Jurisdiction (optional)<input name="jurisdiction" maxLength={120} placeholder="State or country of registration"/></label>
    <button type="submit" disabled={busy}>{busy?"Saving…":"Create draft record"}</button>
   </form>
  </section>:<p className="cv-member-note">Your role allows portfolio visibility, but not creation of business records.</p>}
  {canManageOwnership?<section className="cv-workspace-form cv-ownership-form"><div className="cv-section-label">OWNERSHIP INTEREST REGISTER</div><h2>Record a potential ownership interest</h2><p>Create a pending-review record from source documents. A record here is not confirmed until an authorized reviewer verifies it.</p>
   <form onSubmit={addOwnership}>
    <label>Business or asset-holding entity<select name="business_entity_id" required defaultValue=""><option value="" disabled>Select a business</option>{entities.map(e=><option key={e.id} value={e.id}>{e.display_name}</option>)}</select></label>
    <label>Holder type<select name="holder_kind" value={holderKind} onChange={e=>setHolderKind(e.target.value)}><option value="individual">Individual family member</option><option value="entity">Business or legal entity</option><option value="other">Other holder</option></select></label>
    {holderKind==="individual"?<label>Individual holder<select name="holder_user_id" required defaultValue=""><option value="" disabled>Select a directory-visible member</option>{members.map(m=><option key={m.id} value={m.id}>{m.preferred_name||m.display_name||"Family member"}</option>)}</select></label>:null}
    {holderKind==="entity"?<label>Entity holder<select name="holder_entity_id" required defaultValue=""><option value="" disabled>Select a related entity</option>{entities.map(e=><option key={e.id} value={e.id}>{e.display_name}</option>)}</select></label>:null}
    {holderKind==="other"?<label>Holder description<input name="holder_label" required minLength={1} maxLength={180} placeholder="Documented holder name or category"/></label>:null}
    <div className="cv-form-grid"><label>Interest type<select name="interest_type">{["equity","voting","economic","profit_share","units","shares","other"].map(v=><option key={v} value={v}>{label(v)}</option>)}</select></label><label>Percentage (optional)<input name="ownership_percentage" type="number" min="0" max="100" step="0.0001" placeholder="Leave blank if unknown"/></label></div>
    <label>Evidence reference (optional at submission)<textarea name="evidence_note" rows={2} maxLength={1200} placeholder="Document title, filing, agreement date or secure file reference"/></label>
    <button type="submit" disabled={busy||entities.length===0}>{busy?"Submitting…":"Submit for ownership review"}</button>
   </form>
  </section>:null}
  {message?<p className="cv-success-message" role="status">{message}</p>:null}{error?<p className="cv-error-message" role="alert">{error}</p>:null}
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">CURRENT REGISTER</div><h2>Business entities and brands</h2></div><p>{entities.length} records · no inferred ownership</p></div>
   {entities.length?<div className="cv-venture-grid">{entities.map(entity=><article className="cv-register-card" key={entity.id}>
    <div className="cv-register-card-top"><span>{label(entity.division_key)}</span><small>{label(entity.business_status)}</small></div>
    <h3>{entity.display_name}</h3>{entity.legal_name&&entity.legal_name!==entity.display_name?<p>Legal name: {entity.legal_name}</p>:null}
    <p>{label(entity.entity_type)} · {entity.jurisdiction||"Jurisdiction not entered"}</p>
    {entity.website_url?<a href={entity.website_url} target="_blank" rel="noreferrer" className="cv-register-link">Official website ↗</a>:null}
    <div className="cv-entity-verification"><span>Entity verification</span><strong>{label(entity.verification_status)}</strong></div>
    {entity.verification_note?<small>Evidence: {entity.verification_note}</small>:null}
    {canVerifyEntity&&entity.verification_status!=="verified"?<div className="cv-verify-panel"><label>Evidence reference for entity verification<textarea rows={2} value={entityEvidence[entity.id]||""} onChange={e=>setEntityEvidence(v=>({...v,[entity.id]:e.target.value}))}/></label><button type="button" disabled={busy||!entityEvidence[entity.id]?.trim()} onClick={()=>verifyEntity(entity.id)}>Verify entity record</button></div>:null}
    {canReadOwnership?<div className="cv-entity-verification"><span>Ownership records</span><strong>{counts(entity.id).filter(i=>i.verification_status==="verified").length} verified / {counts(entity.id).length} total</strong></div>:<p className="cv-member-note">Ownership register is restricted to authorized finance and governance roles.</p>}
   </article>)}</div>:<div className="cv-empty-register"><h3>No business records entered yet.</h3><p>Add only entities or brands that the family has decided belong in the enterprise directory. The system will not assume legal ownership from a name appearing here.</p></div>}
  </section>
  {canReadOwnership?<section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">OWNERSHIP INTERESTS</div><h2>Documented ownership register</h2></div><p>{interests.length} recorded interests</p></div>
   {interests.length?<div className="cv-venture-grid">{interests.map(i=><article className="cv-register-card" key={i.id}><div className="cv-register-card-top"><span>{label(i.interest_type)}</span><small>{label(i.verification_status)}</small></div><h3>{entityNames.get(i.business_entity_id)||"Business entity"}</h3><p>Holder: {holderName(i)}</p><p>Interest: {i.ownership_percentage===null?"Percentage not recorded":String(i.ownership_percentage)+"%"}</p>{i.evidence_note?<p>Evidence: {i.evidence_note}</p>:null}{i.reviewed_at?<small>Reviewed {new Date(i.reviewed_at).toLocaleDateString()}</small>:null}
    {canVerifyOwnership&&i.verification_status!=="verified"?<div className="cv-verify-panel"><label>Supporting evidence reference<textarea rows={2} value={ownershipEvidence[i.id]||""} onChange={e=>setOwnershipEvidence(v=>({...v,[i.id]:e.target.value}))}/></label><button type="button" disabled={busy||!ownershipEvidence[i.id]?.trim()} onClick={()=>verifyOwnership(i.id)}>Verify ownership interest</button></div>:null}
   </article>)}</div>:<div className="cv-empty-register"><h3>No ownership interests recorded.</h3><p>No ownership has been assumed or pre-filled. Add a record only when the relevant legal documents are available.</p></div>}
  </section>:null}
  <p className="cv-member-note">This register is not a corporate filing system, legal opinion or valuation report. Confirm entity status and ownership against governing documents before recording verified information.</p>
 </div>;
}
