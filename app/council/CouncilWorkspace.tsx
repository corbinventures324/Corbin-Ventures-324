"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/utils/supabase/client";
export type CouncilDocument={id:string;document_type:string;title:string;version_number:number;summary:string;full_text:string|null;document_status:string;effective_on:string|null;review_due_on:string|null;approved_at:string|null;approval_reference:string|null};
export type CouncilMeeting={id:string;title:string;meeting_type:string;meeting_status:string;starts_at:string|null;ends_at:string|null;location_label:string|null;agenda:string|null;minutes_summary:string|null;visibility:string};
export type Consultation={id:string;title:string;question:string;response_options:string[];consultation_status:string;opens_at:string|null;closes_at:string|null;results_summary:string|null};
export type Response={id:string;consultation_id:string;respondent_user_id:string;response_value:string;comments:string|null;submitted_at:string};
const label=(v:string)=>v.replaceAll("_"," ");
export default function CouncilWorkspace({userId,documents,meetings,consultations,responses,canManage,canApprove,canViewResults}:{userId:string;documents:CouncilDocument[];meetings:CouncilMeeting[];consultations:Consultation[];responses:Response[];canManage:boolean;canApprove:boolean;canViewResults:boolean}){
 const router=useRouter();const[busy,setBusy]=useState(false);const[message,setMessage]=useState("");const[error,setError]=useState("");const[answers,setAnswers]=useState<Record<string,string>>({});const[comments,setComments]=useState<Record<string,string>>({});const[approvalRefs,setApprovalRefs]=useState<Record<string,string>>({});const[meetingMinutes,setMeetingMinutes]=useState<Record<string,string>>({});
 async function runWrite(work:()=>Promise<{error:{message:string}|null}>,success:string){
  setBusy(true);setMessage("");setError("");const result=await work();setBusy(false);
  if(result.error){setError(result.error.message||"The record could not be saved. Check permissions and required fields.");return;}
  setMessage(success);router.refresh();
 }
 async function createDocument(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const f=event.currentTarget,d=new FormData(f);await runWrite(async()=>{const db=createClient();return await db.from("council_documents").insert({document_type:String(d.get("document_type")),title:String(d.get("title")??"").trim(),version_number:Number(d.get("version_number")??1),summary:String(d.get("summary")??"").trim(),full_text:String(d.get("full_text")??"").trim()||null,document_status:"draft",submitted_by:userId});},"Draft governance document created. It has no binding effect.");f.reset();
 }
 async function createMeeting(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const f=event.currentTarget,d=new FormData(f);const start=String(d.get("starts_at")??"");const end=String(d.get("ends_at")??"");
  await runWrite(async()=>{const db=createClient();return await db.from("council_meetings").insert({title:String(d.get("title")??"").trim(),meeting_type:String(d.get("meeting_type")),meeting_status:start?"scheduled":"proposed",starts_at:start?new Date(start).toISOString():null,ends_at:end?new Date(end).toISOString():null,location_label:String(d.get("location_label")??"").trim()||null,agenda:String(d.get("agenda")??"").trim()||null,visibility:String(d.get("visibility")??"council"),created_by:userId,updated_by:userId});},"Council meeting record created.");f.reset();
 }
 async function createConsultation(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const f=event.currentTarget,d=new FormData(f);const options=String(d.get("response_options")??"").split(",").map(v=>v.trim()).filter(Boolean).slice(0,8);
  if(options.length<2){setError("A consultation needs at least two response options.");return;}
  const open=String(d.get("opens_at")??"");const close=String(d.get("closes_at")??"");
  await runWrite(async()=>{const db=createClient();return await db.from("council_consultations").insert({title:String(d.get("title")??"").trim(),question:String(d.get("question")??"").trim(),response_options:options,consultation_status:"draft",opens_at:open?new Date(open).toISOString():null,closes_at:close?new Date(close).toISOString():null,created_by:userId});},"Draft consultation created. Publish it when ready for non-binding family feedback.");f.reset();
 }
 async function updateConsultation(id:string,status:"published"|"closed"){
  await runWrite(async()=>{const db=createClient();const update=status==="published"?{consultation_status:status,published_by:userId,published_at:new Date().toISOString()}:{consultation_status:status,published_by:null,published_at:null};return await db.from("council_consultations").update(update).eq("id",id);},status==="published"?"Consultation published for non-binding family input.":"Consultation closed.");
 }
 async function respond(consultation:Consultation){
  const response=answers[consultation.id];if(!response){setError("Select a response option first.");return;}
  await runWrite(async()=>{const db=createClient();return await db.from("council_consultation_responses").insert({consultation_id:consultation.id,respondent_user_id:userId,response_value:response,comments:comments[consultation.id]?.trim()||null});},"Your non-binding consultation response was recorded.");
 }
 async function approveDocument(id:string){
  const reference=approvalRefs[id]?.trim();if(!reference||reference.length<4){setError("Add the recorded family decision, resolution or legal adoption reference before approval.");return;}
  await runWrite(async()=>{const db=createClient();return await db.from("council_documents").update({document_status:"approved",approved_by:userId,approved_at:new Date().toISOString(),approval_reference:reference}).eq("id",id);},"Document approval metadata recorded. Confirm adoption requirements and legal review before relying on it.");
 }
 async function saveMeetingMinutes(id:string){
  const summary=meetingMinutes[id]?.trim();if(!summary){setError("Enter a minutes summary before completing this meeting.");return;}
  await runWrite(async()=>{const db=createClient();return await db.from("council_meetings").update({meeting_status:"completed",minutes_summary:summary,updated_by:userId}).eq("id",id);},"Meeting marked completed and its minutes summary saved.");
 }
 const responseFor=(id:string)=>responses.find(r=>r.consultation_id===id&&r.respondent_user_id===userId);
 const counts=(id:string)=>responses.filter(r=>r.consultation_id===id);
 return <div className="cv-council-workspace">
  <div className="cv-finance-scope-note"><span className="eyebrow">GOVERNANCE STANDARD</span><p>Family Council records support deliberation and accountability. A consultation response is not a legal vote, quorum, ownership decision, inheritance determination or amendment to a legal document. Binding authority must be established separately through an adopted constitution and applicable law.</p></div>
  {canManage?<div className="cv-family-forms">
   <section className="cv-workspace-form"><div className="cv-section-label">GOVERNANCE LIBRARY</div><h2>Create a draft document</h2><form onSubmit={createDocument}>
    <label>Document title<input name="title" required minLength={2} maxLength={180}/></label>
    <div className="cv-form-grid"><label>Document type<select name="document_type">{["constitution","bylaw","policy","charter","resolution","minutes","other"].map(v=><option value={v} key={v}>{label(v)}</option>)}</select></label><label>Version<input name="version_number" type="number" min="1" step="1" defaultValue="1" required/></label></div>
    <label>Summary<input name="summary" required minLength={2} maxLength={1200}/></label><label>Draft text (optional)<textarea name="full_text" rows={5} maxLength={12000}/></label>
    <button type="submit" disabled={busy}>Create draft document</button>
   </form></section>
   <section className="cv-workspace-form"><div className="cv-section-label">COUNCIL CALENDAR</div><h2>Schedule a meeting</h2><form onSubmit={createMeeting}>
    <label>Meeting title<input name="title" required minLength={2} maxLength={180}/></label>
    <div className="cv-form-grid"><label>Meeting type<select name="meeting_type">{["regular","special","annual","working_session","other"].map(v=><option value={v} key={v}>{label(v)}</option>)}</select></label><label>Visibility<select name="visibility"><option value="council">Council only</option><option value="family">Active family members</option><option value="leadership">Leadership only</option></select></label></div>
    <div className="cv-form-grid"><label>Starts<input type="datetime-local" name="starts_at"/></label><label>Ends<input type="datetime-local" name="ends_at"/></label></div>
    <label>Location / virtual meeting details<input name="location_label" maxLength={180}/></label><label>Agenda<textarea name="agenda" rows={3} maxLength={3000}/></label>
    <button type="submit" disabled={busy}>Save meeting</button>
   </form></section>
   <section className="cv-workspace-form"><div className="cv-section-label">FAMILY CONSULTATION</div><h2>Create a non-binding consultation</h2><form onSubmit={createConsultation}>
    <label>Consultation title<input name="title" required minLength={2} maxLength={180}/></label><label>Question<textarea name="question" required rows={3} minLength={2} maxLength={1200}/></label>
    <label>Response options (comma separated)<input name="response_options" defaultValue="Support, Do not support, Abstain" required maxLength={500}/></label>
    <div className="cv-form-grid"><label>Opens<input type="datetime-local" name="opens_at"/></label><label>Closes<input type="datetime-local" name="closes_at"/></label></div>
    <button type="submit" disabled={busy}>Create consultation draft</button>
   </form></section>
  </div>:null}
  {message?<p role="status" className="cv-success-message">{message}</p>:null}{error?<p role="alert" className="cv-error-message">{error}</p>:null}
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">GOVERNANCE DOCUMENTS</div><h2>Constitution, policies & resolutions</h2></div><p>{documents.length} records</p></div>
   {documents.length?<div className="cv-venture-grid">{documents.map(d=><article className="cv-register-card" key={d.id}><div className="cv-register-card-top"><span>{label(d.document_type)} · v{d.version_number}</span><small>{label(d.document_status)}</small></div><h3>{d.title}</h3><p>{d.summary}</p>{d.full_text?<details><summary>Read document text</summary><pre className="cv-council-document-text">{d.full_text}</pre></details>:null}{d.effective_on?<small>Effective {d.effective_on}</small>:null}{d.review_due_on?<small>Review due {d.review_due_on}</small>:null}{d.approved_at?<small>Approval recorded {new Date(d.approved_at).toLocaleDateString()}</small>:null}{d.approval_reference?<small>Approval reference: {d.approval_reference}</small>:null}{canApprove&&d.document_status!=="approved"?<div className="cv-verify-panel"><label>Family decision / resolution reference<input value={approvalRefs[d.id]||""} onChange={e=>setApprovalRefs(v=>({...v,[d.id]:e.target.value}))}/></label><button type="button" disabled={busy||!approvalRefs[d.id]?.trim()} onClick={()=>approveDocument(d.id)}>Record approval reference</button></div>:null}</article>)}</div>:<p className="cv-member-note">No governance documents have been recorded.</p>}
  </section>
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">COUNCIL MEETINGS</div><h2>Meeting calendar & records</h2></div><p>{meetings.length} meetings</p></div>
   {meetings.length?<div className="cv-venture-grid">{meetings.map(m=><article className="cv-register-card" key={m.id}><div className="cv-register-card-top"><span>{label(m.meeting_type)}</span><small>{label(m.meeting_status)}</small></div><h3>{m.title}</h3>{m.starts_at?<p>{new Date(m.starts_at).toLocaleString()}</p>:<p>Date not scheduled</p>}{m.ends_at?<small>Ends {new Date(m.ends_at).toLocaleString()}</small>:null}{m.location_label?<p>{m.location_label}</p>:null}{m.agenda?<details><summary>View agenda</summary><pre className="cv-council-document-text">{m.agenda}</pre></details>:null}{m.minutes_summary?<details><summary>View minutes summary</summary><pre className="cv-council-document-text">{m.minutes_summary}</pre></details>:null}{canManage&&m.meeting_status!=="completed"&&m.meeting_status!=="cancelled"?<div className="cv-verify-panel"><label>Minutes summary<textarea rows={3} value={meetingMinutes[m.id]||""} onChange={e=>setMeetingMinutes(v=>({...v,[m.id]:e.target.value}))}/></label><button type="button" disabled={busy||!meetingMinutes[m.id]?.trim()} onClick={()=>saveMeetingMinutes(m.id)}>Complete meeting and save minutes</button></div>:null}</article>)}</div>:<p className="cv-member-note">No meetings have been scheduled.</p>}
  </section>
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">FAMILY CONSULTATIONS</div><h2>Gather input. Record transparently.</h2></div><p>{consultations.length} consultations</p></div>
   {consultations.length?<div className="cv-venture-grid">{consultations.map(c=>{const answer=responseFor(c.id);const rows=counts(c.id);const open=c.consultation_status==="published"&&(!c.opens_at||new Date(c.opens_at).getTime()<=Date.now())&&(!c.closes_at||new Date(c.closes_at).getTime()>=Date.now());return <article className="cv-register-card" key={c.id}><div className="cv-register-card-top"><span>NON-BINDING INPUT</span><small>{label(c.consultation_status)}</small></div><h3>{c.title}</h3><p>{c.question}</p>{c.closes_at?<small>Closes {new Date(c.closes_at).toLocaleString()}</small>:null}
    {open&&!answer?<div className="cv-consultation-response"><label>Your response<select value={answers[c.id]||""} onChange={e=>setAnswers(v=>({...v,[c.id]:e.target.value}))}><option value="">Select response</option>{c.response_options.map(o=><option value={o} key={o}>{o}</option>)}</select></label><label>Comment (optional)<textarea rows={2} maxLength={1200} value={comments[c.id]||""} onChange={e=>setComments(v=>({...v,[c.id]:e.target.value}))}/></label><button type="button" disabled={busy||!answers[c.id]} onClick={()=>respond(c)}>Submit non-binding response</button></div>:answer?<p>Your response recorded: <strong>{answer.response_value}</strong></p>:null}
    {canViewResults?<div className="cv-consultation-results"><strong>{rows.length} responses</strong>{c.response_options.map(opt=><div key={opt}><span>{opt}</span><b>{rows.filter(r=>r.response_value===opt).length}</b></div>)}</div>:null}
    {canManage&&c.consultation_status==="draft"?<button type="button" disabled={busy} onClick={()=>updateConsultation(c.id,"published")}>Publish for family consultation</button>:null}
    {canManage&&c.consultation_status==="published"?<button className="cv-secondary-button" type="button" disabled={busy} onClick={()=>updateConsultation(c.id,"closed")}>Close consultation</button>:null}
   </article>})}</div>:<p className="cv-member-note">No family consultations have been created.</p>}
  </section>
  <p className="cv-member-note">A recorded consultation is one input into a broader decision process. Do not treat response counts as votes, quorum, binding approvals, or proof of legal authority.</p>
 </div>;
}
