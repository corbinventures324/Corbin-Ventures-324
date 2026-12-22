"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/utils/supabase/client";
export type GuardianLink={id:string;related_person_id:string;relationship_type:string;display_name:string};
export type Consent={id:string;learner_user_id:string;consented_at:string;consent_version:string;consent_statement:string;revoked_at:string|null};
const CONSENT_VERSION="2026-12-22-v1.0";
const CONSENT_STATEMENT="I affirm that I am the learner's parent, adoptive parent, legal guardian, or otherwise hold legal authority to provide this consent. I consent to the learner's participation in age-appropriate Corbin NextGen learning and to the processing of enrollment and learning-progress records under the platform's privacy controls. I understand that I may revoke this consent at any time.";
export default function GuardianConsentManager({guardianUserId,links,consents}:{guardianUserId:string;links:GuardianLink[];consents:Consent[]}){
 const router=useRouter();const[learner,setLearner]=useState("");const[affirmed,setAffirmed]=useState(false);const[busy,setBusy]=useState(false);const[message,setMessage]=useState("");const[error,setError]=useState("");
 async function submit(){
  if(!learner||!affirmed)return;setBusy(true);setMessage("");setError("");
  const db=createClient();const{error:e}=await db.from("nextgen_guardian_consents").insert({learner_user_id:learner,guardian_user_id:guardianUserId,consent_version:CONSENT_VERSION,consent_statement:CONSENT_STATEMENT});
  setBusy(false);if(e){setError("Consent could not be recorded. Confirm the family relationship is approved and that your account is active.");return;}
  setMessage("Guardian consent recorded. The learner can now enroll in age-appropriate courses.");setLearner("");setAffirmed(false);router.refresh();
 }
 async function revoke(id:string){
  setBusy(true);setMessage("");setError("");const db=createClient();const{error:e}=await db.from("nextgen_guardian_consents").update({revoked_at:new Date().toISOString(),revoked_by:guardianUserId}).eq("id",id);
  setBusy(false);if(e){setError("Consent could not be revoked. Please try again.");return;}
  setMessage("Guardian consent revoked. New course enrollments will be blocked for the learner.");router.refresh();
 }
 const active = new Set(consents.filter(c=>!c.revoked_at).map(c=>c.learner_user_id));
 const eligibleLinks=links.filter(l=>!active.has(l.related_person_id));
 return <div className="cv-guardian-workspace">
  <div className="cv-finance-scope-note"><span className="eyebrow">PARENT & GUARDIAN CONTROLS</span><p>This in-platform affirmation records a guardian&apos;s authorization for NextGen participation. The family relationship must already be confirmed by an administrator. It does not replace legal guardianship documents or external legal requirements.</p></div>
  <section className="cv-workspace-form"><div className="cv-section-label">LEARNING CONSENT</div><h2>Authorize a learner</h2>
   {eligibleLinks.length?<div className="cv-guardian-consent-form">
    <label>Learner<select value={learner} onChange={e=>setLearner(e.target.value)}><option value="">Choose an approved family relationship</option>{eligibleLinks.map(l=><option key={l.id} value={l.related_person_id}>{l.display_name} · {l.relationship_type.replaceAll("_"," ")}</option>)}</select></label>
    <label className="cv-guardian-affirm"><input type="checkbox" checked={affirmed} onChange={e=>setAffirmed(e.target.checked)}/><span>{CONSENT_STATEMENT}</span></label>
    <button type="button" disabled={busy||!learner||!affirmed} onClick={submit}>{busy?"Recording…":"Record guardian consent"}</button>
   </div>:<p className="cv-member-note">No eligible learner needs consent right now. A parent, adoptive parent or guardian relationship must be submitted and administrator-confirmed first. Active consent is listed below when present.</p>}
  </section>
  {message?<p role="status" className="cv-success-message">{message}</p>:null}{error?<p role="alert" className="cv-error-message">{error}</p>:null}
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">CONSENT REGISTER</div><h2>Recorded permissions</h2></div><p>{consents.filter(c=>!c.revoked_at).length} active permissions</p></div>
   {consents.length?<div className="cv-venture-grid">{consents.map(c=><article className="cv-register-card" key={c.id}><div className="cv-register-card-top"><span>NextGen participation</span><small>{c.revoked_at?"Revoked":"Active"}</small></div><h3>{links.find(l=>l.related_person_id===c.learner_user_id)?.display_name||"Family learner"}</h3><p>Consent version {c.consent_version} · Recorded {new Date(c.consented_at).toLocaleDateString()}</p><p>{c.consent_statement}</p>{!c.revoked_at?<button type="button" disabled={busy} onClick={()=>revoke(c.id)} className="cv-secondary-button">Revoke consent</button>:<small>Revoked {new Date(c.revoked_at).toLocaleDateString()}</small>}</article>)}</div>:<p className="cv-member-note">No consent records have been created.</p>}
  </section>
 </div>;
}
