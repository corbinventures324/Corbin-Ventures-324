"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/utils/supabase/client";
export type Member={id:string;preferred_name:string|null;display_name:string|null};
export type Relationship={id:string;person_id:string;related_person_id:string;relationship_type:string;status:string;notes:string|null;created_at:string};
export type Milestone={id:string;subject_user_id:string|null;title:string;milestone_type:string;milestone_date:string;description:string|null;visibility:string;created_by:string;created_at:string};
const relationshipTypes=["parent","child","spouse","sibling","grandparent","grandchild","aunt_uncle","niece_nephew","cousin","adoptive_parent","adopted_child","guardian","other"];
const milestoneTypes=["birth","education","career","business","service","family","other"];
const label=(v:string)=>v.replaceAll("_"," ");
export default function FamilyRecords({userId,members,relationships,milestones,canReview}:{userId:string;members:Member[];relationships:Relationship[];milestones:Milestone[];canReview:boolean}){
 const router=useRouter();const[busy,setBusy]=useState(false);const[message,setMessage]=useState("");const[error,setError]=useState("");
 const names=new Map(members.map(m=>[m.id,m.preferred_name||m.display_name||"Family member"]));
 async function submitRelationship(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=event.currentTarget;const data=new FormData(form);setBusy(true);setMessage("");setError("");
  const db=createClient();const{error:e}=await db.from("family_relationships").insert({person_id:userId,related_person_id:String(data.get("related_person_id")),relationship_type:String(data.get("relationship_type")),notes:String(data.get("notes")??"").trim()||null,status:"pending",created_by:userId});
  setBusy(false);if(e){setError("Relationship request was not submitted. The other person must be an active member and you must have active family membership.");return;}
  setMessage("Relationship request submitted for family-administrator review.");form.reset();router.refresh();
 }
 async function submitMilestone(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=event.currentTarget;const data=new FormData(form);setBusy(true);setMessage("");setError("");
  const db=createClient();const{error:e}=await db.from("family_milestones").insert({subject_user_id:userId,title:String(data.get("title")??"").trim(),milestone_type:String(data.get("milestone_type")??"other"),milestone_date:String(data.get("milestone_date")??""),description:String(data.get("description")??"").trim()||null,visibility:String(data.get("visibility")??"private"),created_by:userId});
  setBusy(false);if(e){setError("Milestone could not be saved. Check the information and try again.");return;}
  setMessage("Milestone saved.");form.reset();router.refresh();
 }
 async function review(id:string,status:"confirmed"|"declined"){
  setBusy(true);setMessage("");setError("");const db=createClient();const{error:e}=await db.from("family_relationships").update({status,reviewed_by:userId,reviewed_at:new Date().toISOString()}).eq("id",id);
  setBusy(false);if(e){setError("The relationship review could not be saved. Your governance permissions may have changed.");return;}
  setMessage("Relationship request "+(status==="confirmed"?"confirmed.":"declined."));router.refresh();
 }
 return <div className="cv-family-records">
  <div className="cv-finance-scope-note"><span className="eyebrow">FAMILY RECORDS & PRIVACY</span><p>Relationship labels are family-directory records only. They do not establish legal kinship, guardianship, inheritance, ownership or voting rights. Milestones are personal records and are visible according to the privacy choice selected.</p></div>
  <div className="cv-family-forms">
   <section className="cv-workspace-form"><div className="cv-section-label">RELATIONSHIP REQUEST</div><h2>Connect a family profile</h2><p>Choose a member who has opted into the directory. Select your relationship to that person; for example, choose “child” when the selected person is your child. Your request remains pending until reviewed.</p>
    {members.filter(m=>m.id!==userId).length?<form onSubmit={submitRelationship}>
     <label>Family member<select name="related_person_id" required defaultValue=""><option value="" disabled>Select a member</option>{members.filter(m=>m.id!==userId).map(m=><option key={m.id} value={m.id}>{names.get(m.id)}</option>)}</select></label>
     <label>Your relationship to this member<select name="relationship_type">{relationshipTypes.map(v=><option value={v} key={v}>{label(v)}</option>)}</select></label>
     <label>Optional context<textarea name="notes" rows={2} maxLength={500}/></label>
     <button type="submit" disabled={busy}>Submit relationship request</button>
    </form>:<p className="cv-member-note">No other directory-visible family profiles are currently available.</p>}
   </section>
   <section className="cv-workspace-form"><div className="cv-section-label">PERSONAL MILESTONES</div><h2>Record a milestone</h2><p>Add a personal or family milestone. Select family visibility only when you are comfortable sharing it with active members.</p>
    <form onSubmit={submitMilestone}>
     <label>Milestone title<input name="title" required minLength={2} maxLength={160}/></label>
     <div className="cv-form-grid"><label>Category<select name="milestone_type">{milestoneTypes.map(v=><option value={v} key={v}>{label(v)}</option>)}</select></label><label>Date<input name="milestone_date" type="date" required/></label></div>
     <label>Description<textarea name="description" rows={2} maxLength={1000}/></label>
     <label>Visibility<select name="visibility"><option value="private">Private to me</option><option value="family">Share with active members</option></select></label>
     <button type="submit" disabled={busy}>Save milestone</button>
    </form>
   </section>
  </div>
  {message?<p role="status" className="cv-success-message">{message}</p>:null}{error?<p role="alert" className="cv-error-message">{error}</p>:null}
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">RELATIONSHIP RECORDS</div><h2>Family connections</h2></div><p>{relationships.length} visible records</p></div>
   {relationships.length?<div className="cv-venture-grid">{relationships.map(r=><article className="cv-register-card" key={r.id}><div className="cv-register-card-top"><span>{label(r.relationship_type)}</span><small>{label(r.status)}</small></div><h3>{names.get(r.person_id)||"Family member"} ↔ {names.get(r.related_person_id)||"Family member"}</h3>{r.notes?<p>{r.notes}</p>:null}{canReview&&r.status==="pending"?<div className="cv-admin-actions"><button type="button" disabled={busy} onClick={()=>review(r.id,"confirmed")}>Confirm directory record</button><button className="secondary" type="button" disabled={busy} onClick={()=>review(r.id,"declined")}>Decline</button></div>:null}</article>)}</div>:<div className="cv-empty-register"><h3>No relationship records to display.</h3><p>Submit a request to begin connecting family profiles. Pending requests are not treated as confirmed.</p></div>}
  </section>
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">MILESTONE TIMELINE</div><h2>Family milestones</h2></div><p>{milestones.length} visible records</p></div>
   {milestones.length?<div className="cv-venture-grid">{milestones.map(m=><article className="cv-register-card" key={m.id}><div className="cv-register-card-top"><span>{label(m.milestone_type)}</span><small>{m.visibility==="family"?"Shared with family":"Private"}</small></div><h3>{m.title}</h3><p>{m.milestone_date}</p>{m.description?<p>{m.description}</p>:null}</article>)}</div>:<p className="cv-member-note">No milestones have been shared or recorded yet.</p>}
  </section>
 </div>;
}
