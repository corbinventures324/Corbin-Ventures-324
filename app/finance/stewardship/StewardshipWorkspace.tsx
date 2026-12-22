"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/utils/supabase/client";
export type FamilyMember={id:string;name:string};
export type BusinessEntity={id:string;display_name:string};
export type EstateRecord={id:string;record_owner_user_id:string;document_type:string;document_title:string;custodian_label:string|null;last_reviewed_on:string|null;next_review_due:string|null;document_reference:string|null;record_status:string;verification_status:string;evidence_note:string|null;verified_at:string|null;storage_object_path:string|null;original_file_name:string|null;mime_type:string|null;file_size_bytes:number|null};
export type InsurancePolicy={id:string;policy_owner_user_id:string;insured_user_id:string|null;policy_type:string;carrier_name:string|null;policy_reference_last4:string|null;coverage_amount:number|string|null;annual_premium:number|string|null;currency_code:string;renewal_date:string|null;coverage_start:string|null;coverage_end:string|null;beneficiary_notes:string|null;policy_status:string;verification_status:string;evidence_note:string|null;verified_at:string|null};
export type SuccessionPlan={id:string;business_entity_id:string|null;role_or_function:string;current_holder_label:string|null;proposed_successor_user_id:string|null;proposed_successor_label:string|null;readiness_status:string;plan_status:string;review_due_on:string|null;summary:string|null};
const label=(v:string)=>v.replaceAll("_"," ");
const money=(n:number|string|null,c:string)=>n===null?"Not entered":new Intl.NumberFormat("en-US",{style:"currency",currency:c}).format(Number(n));
export default function StewardshipWorkspace({userId,members,entities,documents,policies,plans,canManage,canVerify,canManageSuccession}:{userId:string;members:FamilyMember[];entities:BusinessEntity[];documents:EstateRecord[];policies:InsurancePolicy[];plans:SuccessionPlan[];canManage:boolean;canVerify:boolean;canManageSuccession:boolean}){
 const router=useRouter();const[busy,setBusy]=useState(false);const[message,setMessage]=useState("");const[error,setError]=useState("");const[docEvidence,setDocEvidence]=useState<Record<string,string>>({});const[policyEvidence,setPolicyEvidence]=useState<Record<string,string>>({});
 async function addDocument(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const f=event.currentTarget,d=new FormData(f);setBusy(true);setError("");setMessage("");const db=createClient();
  const owner=String(d.get("record_owner_user_id"));const fileEntry=d.get("document_file");const file=fileEntry instanceof File&&fileEntry.size>0?fileEntry:null;
  if(file&&(file.type!=="application/pdf"||!file.name.toLowerCase().endsWith(".pdf")||file.size>10485760)){setBusy(false);setError("Only PDF files up to 10 MB can be placed in the private vault.");return;}
  let storagePath:string|null=null;
  if(file){
   const safeName=file.name.replace(/[^A-Za-z0-9._-]+/g,"_").replace(/^\.+/,"").slice(-120)||"document.pdf";
   storagePath="estate/"+owner+"/"+crypto.randomUUID()+"-"+safeName;
   const{error:uploadError}=await db.storage.from("corbin-family-vault").upload(storagePath,file,{contentType:"application/pdf",upsert:false});
   if(uploadError){setBusy(false);setError("The PDF could not be uploaded to the private Family Vault. Confirm your Family Office upload permissions.");return;}
  }
  const{error:e}=await db.from("estate_documents").insert({
   record_owner_user_id:owner,document_type:String(d.get("document_type")),document_title:String(d.get("document_title")??"").trim(),
   custodian_label:String(d.get("custodian_label")??"").trim()||null,
   last_reviewed_on:String(d.get("last_reviewed_on")??"")||null,
   next_review_due:String(d.get("next_review_due")??"")||null,
   document_reference:String(d.get("document_reference")??"").trim()||null,
   record_status:String(d.get("record_status")??"planned"),verification_status:"unverified",
   storage_object_path:storagePath,original_file_name:file?.name??null,mime_type:file?"application/pdf":null,file_size_bytes:file?.size??null,
   created_by:userId,updated_by:userId
  });
  if(e&&storagePath)await db.storage.from("corbin-family-vault").remove([storagePath]);
  setBusy(false);if(e){setError("Estate-document record could not be saved. Check the required fields and Family Office access.");return;}
  setMessage(file?"Estate record and PDF saved in the private Family Vault. The document remains unverified.":"Estate-document metadata record created.");f.reset();router.refresh();
 }
 async function downloadDocument(path:string){
  setError("");setMessage("");const db=createClient();const{data,error:e}=await db.storage.from("corbin-family-vault").createSignedUrl(path,60);
  if(e||!data?.signedUrl){setError("The private document could not be opened. Confirm your Family Office access.");return;}
  window.open(data.signedUrl,"_blank","noopener,noreferrer");
 }
  async function verifyDocument(id:string){
  const note=docEvidence[id]?.trim();if(!note){setError("Enter an evidence reference before verifying the document record.");return;}setBusy(true);setError("");setMessage("");const db=createClient();
  const{error:e}=await db.from("estate_documents").update({verification_status:"verified",verified_by:userId,verified_at:new Date().toISOString(),evidence_note:note,updated_by:userId}).eq("id",id);
  setBusy(false);if(e){setError("Document record could not be verified. Confirm your reviewer role and evidence reference.");return;}setMessage("Document metadata marked verified.");router.refresh();
 }
 async function addPolicy(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const f=event.currentTarget,d=new FormData(f);setBusy(true);setError("");setMessage("");const db=createClient();
  const{error:e}=await db.from("insurance_policies").insert({policy_owner_user_id:String(d.get("policy_owner_user_id")),insured_user_id:String(d.get("insured_user_id")??"")||null,policy_type:String(d.get("policy_type")),carrier_name:String(d.get("carrier_name")??"").trim()||null,policy_reference_last4:String(d.get("policy_reference_last4")??"").trim()||null,coverage_amount:String(d.get("coverage_amount")??"").trim()?Number(d.get("coverage_amount")):null,annual_premium:String(d.get("annual_premium")??"").trim()?Number(d.get("annual_premium")):null,currency_code:"USD",renewal_date:String(d.get("renewal_date")??"")||null,coverage_start:String(d.get("coverage_start")??"")||null,coverage_end:String(d.get("coverage_end")??"")||null,beneficiary_notes:String(d.get("beneficiary_notes")??"").trim()||null,policy_status:String(d.get("policy_status")??"unknown"),verification_status:"unverified",created_by:userId,updated_by:userId});
  setBusy(false);if(e){setError("Insurance record could not be saved. Check the dates, amounts and Family Office permissions.");return;}setMessage("Insurance policy record created as unverified.");f.reset();router.refresh();
 }
 async function verifyPolicy(id:string){
  const note=policyEvidence[id]?.trim();if(!note){setError("Enter a policy statement or secure file reference before verifying.");return;}setBusy(true);setError("");setMessage("");const db=createClient();
  const{error:e}=await db.from("insurance_policies").update({verification_status:"verified",verified_by:userId,verified_at:new Date().toISOString(),evidence_note:note,updated_by:userId}).eq("id",id);
  setBusy(false);if(e){setError("Insurance verification failed. Principal or Finance Administrator review is required.");return;}setMessage("Insurance record verified with supporting evidence.");router.refresh();
 }
 async function addPlan(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const f=event.currentTarget,d=new FormData(f);setBusy(true);setError("");setMessage("");const db=createClient();
  const successor=String(d.get("proposed_successor_user_id")??"").trim();
  const labelValue=String(d.get("proposed_successor_label")??"").trim();
  const{error:e}=await db.from("succession_plans").insert({business_entity_id:String(d.get("business_entity_id")??"")||null,role_or_function:String(d.get("role_or_function")??"").trim(),current_holder_label:String(d.get("current_holder_label")??"").trim()||null,proposed_successor_user_id:successor||null,proposed_successor_label:successor?null:labelValue||null,readiness_status:String(d.get("readiness_status")??"not_assessed"),plan_status:"draft",review_due_on:String(d.get("review_due_on")??"")||null,summary:String(d.get("summary")??"").trim()||null,created_by:userId,updated_by:userId});
  setBusy(false);if(e){setError("Succession planning record could not be saved. Confirm the assigned governance or administrative role.");return;}setMessage("Draft succession-planning record created. It carries no legal or ownership authority.");f.reset();router.refresh();
 }
 return <div className="cv-stewardship-workspace">
  {message?<p role="status" className="cv-success-message">{message}</p>:null}{error?<p role="alert" className="cv-error-message">{error}</p>:null}
  <div className="cv-finance-scope-note"><span className="eyebrow">FAMILY OFFICE RECORDING RULE</span><p>This workspace stores metadata and review reminders—not legal documents themselves. Do not upload or enter full account numbers, government identifiers, passwords or private document contents into notes. A status of verified means the supporting reference was reviewed; it is not legal advice or a determination of validity.</p></div>
  <section className="cv-workspace-form"><div className="cv-section-label">ESTATE DOCUMENT REGISTER</div><h2>Track important documents</h2><p>Record document type, owner, custodian and review dates. Optional PDF files are stored in a private, role-restricted vault and shared only through short-lived signed links.</p>
   {canManage?<form onSubmit={addDocument}>
    <label>Document title<input name="document_title" required minLength={2} maxLength={180} placeholder="e.g. Will, trust agreement, deed"/></label>
    <div className="cv-form-grid"><label>Document type<select name="document_type">{["will","trust","power_of_attorney","healthcare_directive","beneficiary_designation","deed_title","business_succession","other"].map(t=><option key={t} value={t}>{label(t)}</option>)}</select></label><label>Record owner<select name="record_owner_user_id" defaultValue={userId} required>{members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label></div>
    <div className="cv-form-grid"><label>Custodian / attorney (optional)<input name="custodian_label" maxLength={160}/></label><label>Record status<select name="record_status"><option value="planned">Planned</option><option value="on_file">On file</option><option value="review_needed">Review needed</option><option value="archived">Archived</option></select></label></div>
    <div className="cv-form-grid"><label>Last reviewed<input name="last_reviewed_on" type="date"/></label><label>Next review due<input name="next_review_due" type="date"/></label></div>
    <label>Upload PDF to private Family Vault (optional)<input name="document_file" type="file" accept="application/pdf,.pdf"/></label><small className="cv-vault-upload-note">PDF only · up to 10 MB · private bucket · no public file links</small><label>Additional internal reference (optional)<input name="document_reference" maxLength={500} placeholder="Internal custodian or file reference"/></label>
    <button type="submit" disabled={busy}>Add estate record</button>
   </form>:<p className="cv-member-note">Your role does not permit estate-document administration.</p>}
   <div className="cv-venture-grid">{documents.map(doc=><article className="cv-register-card" key={doc.id}><div className="cv-register-card-top"><span>{label(doc.document_type)}</span><small>{label(doc.record_status)}</small></div><h3>{doc.document_title}</h3><p>Owner: {members.find(m=>m.id===doc.record_owner_user_id)?.name||"Member record"}</p><p>Verification: {label(doc.verification_status)}</p>{doc.custodian_label?<p>Custodian: {doc.custodian_label}</p>:null}{doc.last_reviewed_on?<small>Last reviewed {doc.last_reviewed_on}</small>:null}{doc.next_review_due?<small>Review due {doc.next_review_due}</small>:null}{doc.document_reference?<small>Reference: {doc.document_reference}</small>:null}{doc.storage_object_path?<div className="cv-vault-file-row"><span>{doc.original_file_name||"Private PDF"} · {doc.file_size_bytes?Math.ceil(doc.file_size_bytes/1024)+" KB":""}</span><button type="button" onClick={()=>downloadDocument(doc.storage_object_path!)}>Open secure PDF</button></div>:null}{doc.evidence_note?<small>Evidence: {doc.evidence_note}</small>:null}
    {canVerify&&doc.verification_status!=="verified"?<div className="cv-verify-panel"><label>Evidence reference<textarea rows={2} value={docEvidence[doc.id]||""} onChange={e=>setDocEvidence(v=>({...v,[doc.id]:e.target.value}))}/></label><button type="button" disabled={busy||!docEvidence[doc.id]?.trim()} onClick={()=>verifyDocument(doc.id)}>Verify document record</button></div>:null}
   </article>)}</div>{!documents.length?<p className="cv-member-note">No estate-document records have been added.</p>:null}
  </section>
  <section className="cv-workspace-form"><div className="cv-section-label">INSURANCE & RISK COORDINATION</div><h2>Maintain coverage records</h2><p>Store limited policy metadata, renewal dates and coverage details. Full policy documents and account numbers should remain in an approved secure vault.</p>
   {canManage?<form onSubmit={addPolicy}>
    <div className="cv-form-grid"><label>Policy owner<select name="policy_owner_user_id" defaultValue={userId} required>{members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label><label>Insured member (optional)<select name="insured_user_id" defaultValue=""><option value="">Not specified</option>{members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label></div>
    <div className="cv-form-grid"><label>Coverage type<select name="policy_type">{["life","health","disability","property","liability","key_person","business","other"].map(t=><option key={t} value={t}>{label(t)}</option>)}</select></label><label>Policy status<select name="policy_status"><option value="unknown">Unknown</option><option value="proposed">Proposed</option><option value="active">Active</option><option value="expired">Expired</option><option value="cancelled">Cancelled</option></select></label></div>
    <div className="cv-form-grid"><label>Carrier (optional)<input name="carrier_name" maxLength={180}/></label><label>Last 4 / short reference (optional)<input name="policy_reference_last4" maxLength={8}/></label></div>
    <div className="cv-form-grid"><label>Coverage amount<input name="coverage_amount" type="number" min="0" step="0.01"/></label><label>Annual premium<input name="annual_premium" type="number" min="0" step="0.01"/></label></div>
    <div className="cv-form-grid"><label>Coverage begins<input name="coverage_start" type="date"/></label><label>Coverage ends<input name="coverage_end" type="date"/></label></div>
    <label>Renewal date<input name="renewal_date" type="date"/></label>
    <label>Beneficiary coordination notes<textarea name="beneficiary_notes" rows={2} maxLength={700}/></label>
    <button type="submit" disabled={busy}>Add insurance record</button>
   </form>:<p className="cv-member-note">Your role does not permit insurance administration.</p>}
   <div className="cv-venture-grid">{policies.map(p=><article className="cv-register-card" key={p.id}><div className="cv-register-card-top"><span>{label(p.policy_type)}</span><small>{label(p.policy_status)}</small></div><h3>{p.carrier_name||"Carrier not recorded"}</h3><p>Owner: {members.find(m=>m.id===p.policy_owner_user_id)?.name||"Member record"}{p.policy_reference_last4?" · Ref "+p.policy_reference_last4:""}</p><p>Verification: {label(p.verification_status)}</p><div className="cv-entity-verification"><span>Coverage</span><strong>{money(p.coverage_amount,p.currency_code)}</strong></div><div className="cv-entity-verification"><span>Annual premium</span><strong>{money(p.annual_premium,p.currency_code)}</strong></div>{p.renewal_date?<small>Renewal {p.renewal_date}</small>:null}{p.beneficiary_notes?<p>{p.beneficiary_notes}</p>:null}{p.evidence_note?<small>Evidence: {p.evidence_note}</small>:null}
    {canVerify&&p.verification_status!=="verified"?<div className="cv-verify-panel"><label>Policy evidence reference<textarea rows={2} value={policyEvidence[p.id]||""} onChange={e=>setPolicyEvidence(v=>({...v,[p.id]:e.target.value}))}/></label><button type="button" disabled={busy||!policyEvidence[p.id]?.trim()} onClick={()=>verifyPolicy(p.id)}>Verify policy record</button></div>:null}
   </article>)}</div>{!policies.length?<p className="cv-member-note">No insurance records have been added.</p>:null}
  </section>
  <section className="cv-workspace-form"><div className="cv-section-label">SUCCESSION & CONTINUITY</div><h2>Plan leadership transitions</h2><p>These records support discussion and readiness planning. They do not transfer ownership, appoint an executor or amend legal documents.</p>
   {canManageSuccession?<form onSubmit={addPlan}>
    <div className="cv-form-grid"><label>Business or entity (optional)<select name="business_entity_id" defaultValue=""><option value="">Family-wide responsibility</option>{entities.map(e=><option key={e.id} value={e.id}>{e.display_name}</option>)}</select></label><label>Role or function<input name="role_or_function" required minLength={2} maxLength={180} placeholder="e.g. operating leader, finance steward"/></label></div>
    <div className="cv-form-grid"><label>Current holder (optional)<input name="current_holder_label" maxLength={180}/></label><label>Proposed family successor<select name="proposed_successor_user_id" defaultValue=""><option value="">Not selected / external / TBD</option>{members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label></div>
    <label>Other successor label, if not a family member<input name="proposed_successor_label" maxLength={180}/></label>
    <div className="cv-form-grid"><label>Readiness assessment<select name="readiness_status">{["not_assessed","early_development","developing","ready","not_applicable"].map(v=><option key={v} value={v}>{label(v)}</option>)}</select></label><label>Next review date<input name="review_due_on" type="date"/></label></div>
    <label>Planning notes<textarea name="summary" rows={3} maxLength={1200}/></label>
    <button type="submit" disabled={busy}>Create draft succession plan</button>
   </form>:<p className="cv-member-note">Succession planning is restricted to assigned family leadership and governance roles.</p>}
   <div className="cv-venture-grid">{plans.map(p=><article className="cv-register-card" key={p.id}><div className="cv-register-card-top"><span>{p.business_entity_id?entities.find(e=>e.id===p.business_entity_id)?.display_name||"Business entity":"Family-wide"}</span><small>{label(p.plan_status)}</small></div><h3>{p.role_or_function}</h3><p>Current holder: {p.current_holder_label||"Not recorded"}</p><p>Proposed successor: {p.proposed_successor_user_id?members.find(m=>m.id===p.proposed_successor_user_id)?.name||"Member record":p.proposed_successor_label||"Not selected"}</p><p>Readiness: {label(p.readiness_status)}</p>{p.review_due_on?<small>Review due {p.review_due_on}</small>:null}{p.summary?<p>{p.summary}</p>:null}</article>)}</div>{!plans.length?<p className="cv-member-note">No succession plans have been recorded.</p>:null}
  </section>
  <p className="cv-member-note">No estate, beneficiary, policy or successor record is legal advice. Have governing documents and fiduciary decisions reviewed by qualified professionals before taking action.</p>
 </div>;
}
