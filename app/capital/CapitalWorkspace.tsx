"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/utils/supabase/client";
export type Asset={id:string;asset_name:string;asset_type:string;division_key:string;legal_owner_label:string|null;location_label:string|null;description:string|null;valuation_amount:number|string|null;currency_code:string;valuation_status:string;valuation_date:string|null;valuation_basis:string|null;evidence_note:string|null;asset_status:string;acquired_on:string|null;valuation_verified_at:string|null};
export type Entity={id:string;display_name:string};
const types=["real_estate","land","business_interest","securities","cash_equivalent","intellectual_property","equipment","vehicle","other"];
const label=(v:string)=>v.replaceAll("_"," ");
export default function CapitalWorkspace({userId,assets,entities,canManage,canVerify}:{userId:string;assets:Asset[];entities:Entity[];canManage:boolean;canVerify:boolean}){
 const router=useRouter();const[busy,setBusy]=useState(false);const[message,setMessage]=useState("");const[error,setError]=useState("");const[evidence,setEvidence]=useState<Record<string,string>>({});
 async function addAsset(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=event.currentTarget;const data=new FormData(form);const valuation=String(data.get("valuation_amount")??"").trim();const status=String(data.get("valuation_status")??"unknown");
  if(valuation&&status==="unknown"){setError("Choose proposed or estimated when entering a value.");return;}
  setBusy(true);setMessage("");setError("");
  const db=createClient();const{error:e}=await db.from("capital_assets").insert({
   asset_name:String(data.get("asset_name")??"").trim(),asset_type:String(data.get("asset_type")??"other"),division_key:"corbin_capital",
   related_business_entity_id:String(data.get("related_business_entity_id")??"")||null,legal_owner_label:String(data.get("legal_owner_label")??"").trim()||null,
   location_label:String(data.get("location_label")??"").trim()||null,description:String(data.get("description")??"").trim()||null,
   valuation_amount:valuation?Number(valuation):null,currency_code:"USD",valuation_status:status,
   valuation_date:String(data.get("valuation_date")??"")||null,valuation_basis:String(data.get("valuation_basis")??"").trim()||null,
   evidence_note:String(data.get("evidence_note")??"").trim()||null,
   asset_status:"unverified",created_by:userId,updated_by:userId
  });
  setBusy(false);if(e){setError("The asset record could not be saved. Verify your finance permissions and the information entered.");return;}
  setMessage("Asset inventory record created. Ownership and valuation remain unverified.");form.reset();router.refresh();
 }
 async function verifyValuation(asset:Asset){
  const note=evidence[asset.id]?.trim()||asset.evidence_note?.trim();
  if(!note||asset.valuation_amount===null||!asset.valuation_date||!asset.valuation_basis?.trim()){setError("A recorded value, valuation date, valuation basis and evidence reference are required before verification.");return;}
  setBusy(true);setMessage("");setError("");const db=createClient();
  const{error:e}=await db.from("capital_assets").update({valuation_status:"verified",valuation_verified_by:userId,valuation_verified_at:new Date().toISOString(),evidence_note:note,updated_by:userId}).eq("id",asset.id);
  setBusy(false);if(e){setError("Valuation could not be verified. Confirm the record meets the evidence requirements and that you have finance reviewer permissions.");return;}
  setMessage("Valuation verified and reviewer details recorded.");router.refresh();
 }
 const money=(n:number|string|null,currency:string)=>n===null?"Not recorded":new Intl.NumberFormat("en-US",{style:"currency",currency}).format(Number(n));
 return <div className="cv-capital-workspace">
  <div className="cv-finance-scope-note"><span className="eyebrow">CAPITAL DATA STANDARD</span><p>Assets are not net worth until ownership, liabilities and valuation basis have been verified. Proposed targets and estimates are never presented as verified value.</p></div>
  {canManage?<section className="cv-workspace-form"><div className="cv-section-label">ASSET INVENTORY</div><h2>Record an asset</h2><p>Start with the asset description. Any entered value is marked proposed or estimated—not verified.</p><form onSubmit={addAsset}>
   <label>Asset name<input name="asset_name" required minLength={2} maxLength={180}/></label>
   <div className="cv-form-grid"><label>Asset category<select name="asset_type">{types.map(t=><option value={t} key={t}>{label(t)}</option>)}</select></label><label>Related business (optional)<select name="related_business_entity_id"><option value="">Not linked</option>{entities.map(e=><option key={e.id} value={e.id}>{e.display_name}</option>)}</select></label></div>
   <div className="cv-form-grid"><label>Owner label (optional)<input name="legal_owner_label" maxLength={180} placeholder="Leave blank until confirmed"/></label><label>Location (optional)<input name="location_label" maxLength={180}/></label></div>
   <label>Description<textarea name="description" rows={3} maxLength={1000}/></label>
   <div className="cv-form-grid"><label>Value, if known<input name="valuation_amount" type="number" min="0" step="0.01" placeholder="Leave blank if unknown"/></label><label>Value status<select name="valuation_status"><option value="unknown">Unknown</option><option value="proposed">Proposed</option><option value="estimated">Estimated</option></select></label></div>
   <div className="cv-form-grid"><label>Valuation date<input name="valuation_date" type="date"/></label><label>Valuation basis<input name="valuation_basis" maxLength={220} placeholder="e.g. appraisal, estimate, statement"/></label></div>
   <label>Evidence reference (optional)<textarea name="evidence_note" rows={2} maxLength={1200} placeholder="Appraisal report, statement, filing or secure document reference"/></label>
   <button type="submit" disabled={busy}>{busy?"Saving…":"Create unverified asset record"}</button>
  </form></section>:<p className="cv-member-note">Your role provides read-only access to the capital inventory.</p>}
  {message?<p role="status" className="cv-success-message">{message}</p>:null}{error?<p role="alert" className="cv-error-message">{error}</p>:null}
  <section className="cv-venture-list"><div className="cv-register-list-head"><div><div className="cv-section-label">CAPITAL REGISTER</div><h2>Asset inventory</h2></div><p>{assets.length} recorded assets</p></div>
   {assets.length?<div className="cv-venture-grid">{assets.map(a=><article className="cv-register-card" key={a.id}><div className="cv-register-card-top"><span>{label(a.asset_type)}</span><small>{label(a.asset_status)}</small></div><h3>{a.asset_name}</h3><p>{a.location_label||"Location not recorded"}{a.legal_owner_label?(" · Owner: "+a.legal_owner_label):" · Owner not verified"}</p>{a.description?<p>{a.description}</p>:null}<div className="cv-entity-verification"><span>Recorded value</span><strong>{money(a.valuation_amount,a.currency_code)}</strong></div><div className="cv-entity-verification"><span>Value classification</span><strong>{label(a.valuation_status)}</strong></div>{a.valuation_date?<small>As of {a.valuation_date}</small>:null}{a.valuation_basis?<small>Basis: {a.valuation_basis}</small>:null}{a.evidence_note?<small>Evidence: {a.evidence_note}</small>:null}{a.valuation_verified_at?<small>Verified {new Date(a.valuation_verified_at).toLocaleDateString()}</small>:null}
    {canVerify&&a.valuation_status!=="verified"?<div className="cv-verify-panel"><label>Evidence reference for review<textarea rows={2} value={evidence[a.id]??a.evidence_note??""} onChange={e=>setEvidence(v=>({...v,[a.id]:e.target.value}))}/></label><button type="button" disabled={busy||!evidence[a.id]?.trim()&&!a.evidence_note} onClick={()=>verifyValuation(a)}>Verify valuation</button></div>:null}
   </article>)}</div>:<div className="cv-empty-register"><h3>No capital assets have been recorded.</h3><p>Do not add assets based on family relationships or assumptions. Record only items that have been identified and can be supported by appropriate documentation.</p></div>}
  </section>
  <p className="cv-member-note">This is an inventory and administration tool, not an appraisal, statement of financial position, tax record or legal determination. Do not enter account credentials, full account numbers or government identification numbers.</p>
 </div>;
}
