"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/utils/supabase/client";
export type Program={id:string;title:string;program_type:string;beneficiary_scope:string;summary:string|null;lifecycle_status:string;target_budget:number|string|null;currency_code:string;starts_on:string|null;ends_on:string|null};
const label=(v:string)=>v.replaceAll("_"," ");
export default function FoundationWorkspace({userId,programs,canManage}:{userId:string;programs:Program[];canManage:boolean}){
 const router=useRouter();const[busy,setBusy]=useState(false);const[message,setMessage]=useState("");const[error,setError]=useState("");
 async function addProgram(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=event.currentTarget;const data=new FormData(form);const budget=String(data.get("target_budget")??"").trim();setBusy(true);setMessage("");setError("");
  const db=createClient();const{error:e}=await db.from("foundation_programs").insert({
   title:String(data.get("title")??"").trim(),program_type:String(data.get("program_type")??"other"),
   beneficiary_scope:String(data.get("beneficiary_scope")??"community"),summary:String(data.get("summary")??"").trim()||null,
   lifecycle_status:"draft",target_budget:budget?Number(budget):null,currency_code:"USD",
   starts_on:String(data.get("starts_on")??"")||null,ends_on:String(data.get("ends_on")??"")||null,
   created_by:userId,updated_by:userId
  });
  setBusy(false);if(e){setError("The program record could not be saved. Confirm Foundation administration access.");return;}
  setMessage("Draft program created. No donation, grant or impact result has been recorded.");form.reset();router.refresh();
 }
 const money=(n:number|string|null,c:string)=>n===null?"Not set":new Intl.NumberFormat("en-US",{style:"currency",currency:c}).format(Number(n));
 return <div className="cv-foundation-workspace">
  <div className="cv-finance-scope-note"><span className="eyebrow">IMPACT & STEWARDSHIP</span><p>Track the purpose, audience and lifecycle of charitable initiatives. A program target is not a contribution, approved grant, tax receipt or measured impact result.</p></div>
  {canManage?<section className="cv-workspace-form"><div className="cv-section-label">PROGRAM REGISTER</div><h2>Create a draft initiative</h2><form onSubmit={addProgram}>
   <label>Program title<input name="title" required minLength={2} maxLength={180}/></label>
   <div className="cv-form-grid"><label>Program type<select name="program_type">{["scholarship","community_support","charitable_giving","volunteer","education","other"].map(x=><option key={x} value={x}>{label(x)}</option>)}</select></label><label>Beneficiary group<select name="beneficiary_scope">{["community","family","youth","other"].map(x=><option key={x} value={x}>{label(x)}</option>)}</select></label></div>
   <label>Purpose and summary<textarea name="summary" rows={3} maxLength={1200}/></label>
   <div className="cv-form-grid"><label>Proposed budget target<input name="target_budget" type="number" min="0" step="0.01" placeholder="Optional"/></label><label>Start date<input name="starts_on" type="date"/></label></div>
   <label>End date<input name="ends_on" type="date"/></label>
   <button type="submit" disabled={busy}>{busy?"Saving…":"Create draft initiative"}</button>
  </form></section>:<p className="cv-member-note">Your role permits reading Foundation program records; creation is restricted to assigned leadership roles.</p>}
  {message?<p role="status" className="cv-success-message">{message}</p>:null}{error?<p role="alert" className="cv-error-message">{error}</p>:null}
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">FOUNDATION PROGRAMS</div><h2>Initiative register</h2></div><p>{programs.length} initiatives</p></div>
   {programs.length?<div className="cv-venture-grid">{programs.map(p=><article className="cv-register-card" key={p.id}><div className="cv-register-card-top"><span>{label(p.program_type)}</span><small>{label(p.lifecycle_status)}</small></div><h3>{p.title}</h3><p>Beneficiaries: {label(p.beneficiary_scope)}</p>{p.summary?<p>{p.summary}</p>:null}<div className="cv-entity-verification"><span>Proposed budget</span><strong>{money(p.target_budget,p.currency_code)}</strong></div>{p.starts_on?<small>Starts {p.starts_on}</small>:null}{p.ends_on?<small>Ends {p.ends_on}</small>:null}</article>)}</div>:<div className="cv-empty-register"><h3>No Foundation initiatives entered.</h3><p>Programs will appear here when they have been proposed and recorded. No grant, contribution or impact figures are assumed.</p></div>}
  </section>
  <p className="cv-member-note">Formal charitable status, tax compliance, grant approvals and distributions require separate supporting records and appropriate professional review.</p>
 </div>;
}
