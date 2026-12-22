"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/utils/supabase/client";
export type GovernanceDocument={id:string;document_type:string;title:string;version_label:string|null;document_status:string;summary:string|null;secure_document_reference:string|null;approval_reference:string|null;approved_on:string|null;created_at:string};
export type CouncilMeeting={id:string;title:string;meeting_kind:string;meeting_status:string;scheduled_at:string|null;location_or_format:string|null;agenda:string|null;minutes_summary:string|null;secure_minutes_reference:string|null};
export type Consultation={id:string;title:string;question:string;response_options:string[];consultation_status:string;opens_at:string|null;closes_at:string|null};
export type CouncilResponse={id:string;consultation_id:string;respondent_user_id:string;selected_option:string;optional_comment:string|null;submitted_at:string};
const label=(v:string)=>v.replaceAll("_"," ");
export default function CouncilWorkspace({userId,documents,meetings,consultations,responses,isAdmin,isResponseAdmin}:{userId:string;documents:GovernanceDocument[];meetings:CouncilMeeting[];consultations:Consultation[];responses:CouncilResponse[];isAdmin:boolean;isResponseAdmin:boolean}){
 const router=useRouter();const[busy,setBusy]=useState(false);const[message,setMessage]=useState("");const[error,setError]=useState("");const[choices,setChoices]=useState<Record<string,string>>({});const[comments,setComments]=useState<Record<string,string>>({});
 async function addDocument(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const f=event.currentTarget,d=new FormData(f);setBusy(true);setError("");setMessage("");const db=createClient();
  const{error:e}=await db.from("family_governance_documents").insert({document_type:String(d.get("document_type")),title:String(d.get("title")??"").trim(),version_label:String(d.get("version_label")??"").trim()||null,document_status:"draft",summary:String(d.get("summary")??"").trim()||null,secure_document_reference:String(d.get("secure_document_reference")??"").trim()||null,is_binding:false,created_by:userId,updated_by:userId});
  setBusy(false);if(e){setError("Governance document could not be saved. Check your assigned Council administration role.");return;}setMessage("Draft governance document recorded. It is not adopted or binding.");f.reset();router.refresh();
 }
 async function addMeeting(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const f=event.currentTarget,d=new FormData(f);setBusy(true);setError("");setMessage("");const db=createClient();
  const localDate=String(d.get("scheduled_at")??"");
  const{error:e}=await db.from("family_council_meetings").insert({title:String(d.get("title")??"").trim(),meeting_kind:String(d.get("meeting_kind")),meeting_status:"planned",scheduled_at:localDate?new Date(localDate).toISOString():null,location_or_format:String(d.get("location_or_format")??"").trim()||null,agenda:String(d.get("agenda")??"").trim()||null,created_by:userId,updated_by:userId});
  setBusy(false);if(e){setError("Council meeting could not be scheduled. Check the date and administration permissions.");return;}setMessage("Council meeting added to the planning calendar.");f.reset();router.refresh();
 }
 async function addConsultation(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const f=event.currentTarget,d=new FormData(f);const opts=String(d.get("response_options")??"").split("\n").map(v=>v.trim()).filter(Boolean);
  if(opts.length<2||opts.length>8){setError("Provide between 2 and 8 response options, one per line.");return;}
  setBusy(true);setError("");setMessage("");const db=createClient();
  const opens=String(d.get("opens_at")??""),closes=String(d.get("closes_at")??"");
  const{error:e}=await db.from("family_council_consultations").insert({title:String(d.get("title")??"").trim(),question:String(d.get("question")??"").trim(),response_options:opts,consultation_status:"draft",opens_at:opens?new Date(opens).toISOString():null,closes_at:closes?new Date(closes).toISOString():null,is_binding:false,created_by:userId,updated_by:userId});
  setBusy(false);if(e){setError("Consultation could not be saved. Check the options and date range.");return;}setMessage("Draft non-binding consultation created.");f.reset();router.refresh();
 }
 async function setConsultationStatus(id:string,status:"open"|"closed"){
  setBusy(true);setError("");setMessage("");const db=createClient();const{error:e}=await db.from("family_council_consultations").update({consultation_status:status,updated_by:userId}).eq("id",id);
  setBusy(false);if(e){setError("Consultation status could not be changed.");return;}setMessage(status==="open"?"Non-binding consultation is now open to active members.":"Consultation closed.");router.refresh();
 }
 async function respond(id:string){
  const option=choices[id];if(!option)return;setBusy(true);setError("");setMessage("");const db=createClient();
  const{error:e}=await db.from("family_council_responses").insert({consultation_id:id,respondent_user_id:userId,selected_option:option,optional_comment:comments[id]?.trim()||null});
  setBusy(false);if(e){setError("Your response could not be recorded. You may have already responded or the consultation may have closed.");return;}setMessage("Your non-binding consultation response has been recorded.");router.refresh();
 }
 const responseFor=(id:string)=>responses.find(r=>r.consultation_id===id&&r.respondent_user_id===userId);
 return <div className="cv-council-workspace">
  <div className="cv-finance-scope-note"><span className="eyebrow">GOVERNANCE STATUS</span><p>No adopted family Constitution, Council charter, voting eligibility rules or binding decision process has been entered. Consultations in this workspace are informational and non-binding; they do not create family votes, ownership rights or inheritance decisions.</p></div>
  {error?<p role="alert" className="cv-error-message">{error}</p>:null}{message?<p role="status" className="cv-success-message">{message}</p>:null}
  {isAdmin?<div className="cv-council-admin-grid">
   <section className="cv-workspace-form"><div className="cv-section-label">GOVERNANCE LIBRARY</div><h2>Register a governance document</h2><form onSubmit={addDocument}>
    <label>Document title<input name="title" required minLength={2} maxLength={180}/></label>
    <div className="cv-form-grid"><label>Document type<select name="document_type">{["family_constitution","bylaws","family_policy","council_charter","strategic_plan","meeting_minutes","other"].map(v=><option key={v} value={v}>{label(v)}</option>)}</select></label><label>Version label<input name="version_label" maxLength={40} placeholder="e.g. Draft 1.0"/></label></div>
    <label>Summary<textarea name="summary" rows={3} maxLength={1200}/></label>
    <label>Secure document reference<input name="secure_document_reference" maxLength={500} placeholder="Vault reference only"/></label>
    <button type="submit" disabled={busy}>Create draft document</button>
   </form></section>
   <section className="cv-workspace-form"><div className="cv-section-label">COUNCIL CALENDAR</div><h2>Plan a meeting</h2><form onSubmit={addMeeting}>
    <label>Meeting title<input name="title" required minLength={2} maxLength={180}/></label>
    <div className="cv-form-grid"><label>Meeting type<select name="meeting_kind">{["regular","special","annual","working_session","other"].map(v=><option key={v} value={v}>{label(v)}</option>)}</select></label><label>Date and time<input name="scheduled_at" type="datetime-local"/></label></div>
    <label>Location or format<input name="location_or_format" maxLength={180} placeholder="In person / virtual platform"/></label>
    <label>Proposed agenda<textarea name="agenda" rows={3} maxLength={2000}/></label>
    <button type="submit" disabled={busy}>Add meeting</button>
   </form></section>
  </div>:null}
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">GOVERNANCE LIBRARY</div><h2>Constitution, policies & Council records</h2></div><p>{documents.length} records</p></div>
   {documents.length?<div className="cv-venture-grid">{documents.map(doc=><article className="cv-register-card" key={doc.id}><div className="cv-register-card-top"><span>{label(doc.document_type)}</span><small>{label(doc.document_status)}</small></div><h3>{doc.title}</h3><p>{doc.version_label||"Version not set"}</p>{doc.summary?<p>{doc.summary}</p>:null}{doc.secure_document_reference?<small>Vault reference: {doc.secure_document_reference}</small>:null}{doc.approval_reference?<small>Approval reference: {doc.approval_reference}</small>:null}{doc.approved_on?<small>Approved on {doc.approved_on}</small>:null}<small>Binding authority: No</small></article>)}</div>:<p className="cv-member-note">No approved or draft governing documents have been entered. The platform will not invent a Constitution or family policy.</p>}
  </section>
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">COUNCIL CALENDAR</div><h2>Meetings & working sessions</h2></div><p>{meetings.length} meetings</p></div>
   {meetings.length?<div className="cv-venture-grid">{meetings.map(m=><article className="cv-register-card" key={m.id}><div className="cv-register-card-top"><span>{label(m.meeting_kind)}</span><small>{label(m.meeting_status)}</small></div><h3>{m.title}</h3><p>{m.scheduled_at?new Date(m.scheduled_at).toLocaleString():"Date to be determined"}</p>{m.location_or_format?<p>{m.location_or_format}</p>:null}{m.agenda?<p>{m.agenda}</p>:null}{m.minutes_summary?<p>{m.minutes_summary}</p>:null}{m.secure_minutes_reference?<small>Minutes reference: {m.secure_minutes_reference}</small>:null}</article>)}</div>:<p className="cv-member-note">No Council meetings have been scheduled.</p>}
  </section>
  {isAdmin?<section className="cv-workspace-form cv-council-consultation-form"><div className="cv-section-label">MEMBER CONSULTATION</div><h2>Create a non-binding consultation</h2><p>Use this to collect family feedback before formal decisions. Every response is non-binding, and each active member may respond once.</p><form onSubmit={addConsultation}>
   <label>Consultation title<input name="title" required minLength={2} maxLength={180}/></label>
   <label>Question<textarea name="question" required minLength={5} maxLength={1000} rows={3}/></label>
   <label>Options (one per line)<textarea name="response_options" required rows={4} placeholder={"Option A\nOption B\nOption C"}/></label>
   <div className="cv-form-grid"><label>Open at (optional)<input name="opens_at" type="datetime-local"/></label><label>Close at (optional)<input name="closes_at" type="datetime-local"/></label></div>
   <button type="submit" disabled={busy}>Create draft consultation</button>
  </form></section>:null}
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">FAMILY VOICE</div><h2>Non-binding consultations</h2></div><p>{consultations.length} consultations</p></div>
   {consultations.length?<div className="cv-venture-grid">{consultations.map(c=>{
    const current=responseFor(c.id);const rows=responses.filter(r=>r.consultation_id===c.id);const counts=new Map<string,number>();for(const r of rows)counts.set(r.selected_option,(counts.get(r.selected_option)||0)+1);
    const isOpen=c.consultation_status==="open"&&(!c.opens_at||new Date(c.opens_at).getTime()<=Date.now())&&(!c.closes_at||new Date(c.closes_at).getTime()>Date.now());
    return <article className="cv-register-card" key={c.id}><div className="cv-register-card-top"><span>NON-BINDING</span><small>{label(c.consultation_status)}</small></div><h3>{c.title}</h3><p>{c.question}</p>
     {isAdmin&&c.consultation_status==="draft"?<div className="cv-council-admin-actions"><button type="button" disabled={busy} onClick={()=>setConsultationStatus(c.id,"open")}>Open consultation</button></div>:null}
     {isAdmin&&c.consultation_status==="open"?<div className="cv-council-admin-actions"><button type="button" className="cv-secondary-button" disabled={busy} onClick={()=>setConsultationStatus(c.id,"closed")}>Close consultation</button></div>:null}
     {current?<div className="cv-consultation-submitted"><strong>Your response was recorded</strong><p>{current.selected_option}</p></div>:isOpen?<div className="cv-consultation-response"><fieldset><legend>Choose your response</legend>{c.response_options.map(option=><label key={option}><input type="radio" name={"consultation-"+c.id} checked={choices[c.id]===option} onChange={()=>setChoices(v=>({...v,[c.id]:option}))}/><span>{option}</span></label>)}</fieldset><label>Optional comment<textarea rows={2} maxLength={1000} value={comments[c.id]||""} onChange={e=>setComments(v=>({...v,[c.id]:e.target.value}))}/></label><button type="button" disabled={busy||!choices[c.id]} onClick={()=>respond(c.id)}>Submit non-binding response</button></div>:<p className="cv-member-note">{c.consultation_status==="draft"?"Not yet open for responses.":"This consultation is not accepting responses."}</p>}
     {isResponseAdmin?<div className="cv-consultation-results"><strong>{rows.length} responses</strong>{c.response_options.map(option=><div className="cv-consultation-result" key={option}><span>{option}</span><b>{counts.get(option)||0}</b></div>)}<small>Informational feedback only—not a binding vote.</small></div>:null}
    </article>;
   })}</div>:<p className="cv-member-note">No family consultations are currently available.</p>}
  </section>
  <p className="cv-member-note">Approved legal instruments and the process for adopting them must be supplied by the family and appropriately reviewed. This software does not establish a quorum, delegate authority, determine vote eligibility or execute binding resolutions.</p>
 </div>;
}
