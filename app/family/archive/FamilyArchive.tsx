"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export type ArchiveItem = {
  id:string; title:string; description:string|null; record_type:string; event_date:string|null;
  subject_user_id:string|null; source_label:string|null; source_reference:string|null; visibility:string;
  status:string; storage_path:string|null; original_file_name:string|null; mime_type:string|null;
  file_size_bytes:number|null; created_by:string; reviewed_by:string|null; reviewed_at:string|null; created_at:string;
};
export type ArchiveMember = {id:string;preferred_name:string|null;display_name:string|null};
const types=["photograph","document","letter","obituary","newspaper","certificate","story","other"];
const label=(value:string)=>value.replaceAll("_"," ");
const memberName=(member:ArchiveMember)=>member.preferred_name?.trim()||member.display_name?.trim()||"Family member";
const formatBytes=(value:number|null)=>value===null?"":value<1024*1024?Math.round(value/1024)+" KB":(value/(1024*1024)).toFixed(1)+" MB";

export default function FamilyArchive({currentUserId,canReview,items,members}:{currentUserId:string;canReview:boolean;items:ArchiveItem[];members:ArchiveMember[]}){
  const router=useRouter();
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [opened,setOpened]=useState<{id:string;url:string}|null>(null);
  const names=new Map(members.map(member=>[member.id,memberName(member)]));

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const form=event.currentTarget;
    const data=new FormData(form);
    const title=String(data.get("title")||"").trim();
    const file=data.get("file");
    const selectedFile=file instanceof File && file.size>0?file:null;
    if(selectedFile && selectedFile.size>20*1024*1024){setError("Files must be 20 MB or smaller.");return;}
    if(selectedFile && !["application/pdf","image/jpeg","image/png","image/webp"].includes(selectedFile.type)){setError("Upload a PDF, JPG, PNG or WebP file.");return;}
    setBusy(true);setError("");setMessage("");
    const db=createClient();
    let storagePath:string|null=null;
    if(selectedFile){
      const safeName=selectedFile.name.replace(/[^a-zA-Z0-9._-]/g,"-").slice(-120)||"family-record";
      storagePath=currentUserId+"/"+crypto.randomUUID()+"-"+safeName;
      const {error:uploadError}=await db.storage.from("corbin-family-history").upload(storagePath,selectedFile,{contentType:selectedFile.type,upsert:false});
      if(uploadError){setBusy(false);setError("The file could not be uploaded. Check your family membership and try again.");return;}
    }
    const {error:insertError}=await db.from("family_archive_items").insert({
      title,
      description:String(data.get("description")||"").trim()||null,
      record_type:String(data.get("record_type")||"other"),
      event_date:String(data.get("event_date")||"")||null,
      subject_user_id:String(data.get("subject_user_id")||"")||null,
      source_label:String(data.get("source_label")||"").trim()||null,
      source_reference:String(data.get("source_reference")||"").trim()||null,
      visibility:canReview?String(data.get("visibility")||"family"):"family",
      status:"pending",
      storage_path:storagePath,
      original_file_name:selectedFile?.name??null,
      mime_type:selectedFile?.type??null,
      file_size_bytes:selectedFile?.size??null,
      created_by:currentUserId
    });
    if(insertError && storagePath) await db.storage.from("corbin-family-history").remove([storagePath]);
    setBusy(false);
    if(insertError){setError("Your contribution could not be saved. Please check the form and try again.");return;}
    setMessage("Your contribution has been submitted for family archive review.");
    form.reset();
    router.refresh();
  }

  async function review(id:string,status:"approved"|"rejected"){
    setBusy(true);setError("");setMessage("");
    const db=createClient();
    const {error:reviewError}=await db.from("family_archive_items").update({status,reviewed_by:currentUserId,reviewed_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",id);
    setBusy(false);
    if(reviewError){setError("The archive review could not be saved. Check your governance permissions.");return;}
    setMessage(status==="approved"?"Archive contribution approved.":"Archive contribution declined.");
    router.refresh();
  }

  async function openFile(item:ArchiveItem){
    if(!item.storage_path)return;
    const db=createClient();
    const {data,error:fileError}=await db.storage.from("corbin-family-history").createSignedUrl(item.storage_path,60);
    if(fileError||!data?.signedUrl){setError("This file is not available to your account.");return;}
    setOpened({id:item.id,url:data.signedUrl});
  }

  const approved=items.filter(item=>item.status==="approved"&&item.visibility==="family");
  const pending=items.filter(item=>item.status==="pending");
  const visibleItems=items;

  return <section className="cv-family-archive">
    <div className="cv-archive-stats">
      <div><strong>{approved.length}</strong><span>Family collection</span></div>
      <div><strong>{pending.length}</strong><span>Awaiting review</span></div>
      <div><strong>{items.length}</strong><span>Visible contributions</span></div>
    </div>
    <div className="cv-archive-layout">
      <section className="cv-archive-form-panel">
        <div className="cv-section-label">CONTRIBUTE TO THE RECORD</div>
        <h2>Add a family memory</h2>
        <p>Share a story or contribute a scanned record. Please add only material you have permission to share, and avoid uploading another person&apos;s sensitive information without consent.</p>
        <form onSubmit={submit}>
          <label>Record title<input name="title" required minLength={2} maxLength={180} placeholder="e.g. Corbin family reunion, 1987"/></label>
          <div className="cv-archive-form-grid">
            <label>Record type<select name="record_type">{types.map(type=><option value={type} key={type}>{label(type)}</option>)}</select></label>
            <label>Event date<input type="date" name="event_date"/></label>
          </div>
          <label>Related family member<select name="subject_user_id" defaultValue=""><option value="">General family record</option>{members.map(member=><option key={member.id} value={member.id}>{memberName(member)}</option>)}</select></label>
          <label>Story or context<textarea name="description" rows={4} maxLength={4000} placeholder="Who is pictured? What happened? What should future generations know?"/></label>
          <div className="cv-archive-form-grid">
            <label>Source or contributor<input name="source_label" maxLength={180} placeholder="e.g. Aunt's photo album"/></label>
            <label>Reference details<input name="source_reference" maxLength={500} placeholder="Collection, page, location..."/></label>
          </div>
          {canReview?<label>Visibility<select name="visibility"><option value="family">Family collection</option><option value="administrators">Administrators only</option></select></label>:null}
          <label className="cv-archive-file-label">Attach a file <span>PDF, JPG, PNG or WebP · up to 20 MB</span><input type="file" name="file" accept="application/pdf,image/jpeg,image/png,image/webp"/></label>
          <button type="submit" disabled={busy}>{busy?"Submitting...":"Submit for review"}</button>
        </form>
        {message?<p role="status" className="cv-archive-success">{message}</p>:null}
        {error?<p role="alert" className="cv-archive-error">{error}</p>:null}
      </section>

      <section className="cv-archive-collection">
        <div className="cv-archive-collection-head"><div><div className="cv-section-label">THE FAMILY COLLECTION</div><h2>Stories worth keeping</h2></div><span>{visibleItems.length} records</span></div>
        {visibleItems.length?<div className="cv-archive-records">{visibleItems.map(item=>(
          <article className="cv-archive-record" key={item.id}>
            <div className="cv-archive-record-top"><span>{label(item.record_type)}</span><span className={"cv-archive-status status-"+item.status}>{label(item.status)}</span></div>
            <h3>{item.title}</h3>
            {item.event_date?<time>{new Date(item.event_date+"T12:00:00").toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"})}</time>:null}
            {item.subject_user_id?<p className="cv-archive-subject">Connected to {names.get(item.subject_user_id)||"a family member"}</p>:null}
            {item.description?<p className="cv-archive-description">{item.description}</p>:null}
            {item.source_label?<small className="cv-archive-source">Source: {item.source_label}{item.source_reference?" · "+item.source_reference:""}</small>:null}
            {item.storage_path?<div className="cv-archive-file"><span>{item.original_file_name} {formatBytes(item.file_size_bytes)? "· "+formatBytes(item.file_size_bytes):""}</span><button type="button" onClick={()=>openFile(item)}>Create secure file link</button></div>:null}
            {opened?.id===item.id?<a className="cv-archive-open-link" href={opened.url} target="_blank" rel="noreferrer">Open secure file (link expires in 60 seconds) ↗</a>:null}
            {canReview&&item.status==="pending"?<div className="cv-archive-review"><button type="button" disabled={busy} onClick={()=>review(item.id,"approved")}>Approve</button><button type="button" className="secondary" disabled={busy} onClick={()=>review(item.id,"rejected")}>Decline</button></div>:null}
          </article>
        ))}</div>:<div className="cv-archive-empty"><div className="cv-archive-empty-seal">C</div><h3>Our archive begins with us.</h3><p>Contribute the first family photograph, letter, document or written memory. Approved contributions become part of the shared family collection.</p></div>}
      </section>
    </div>
    <p className="cv-archive-privacy-note">The archive is private to active family members. Contributions are pending until approved by an authorized family administrator. Uploaded files are stored in a private bucket and shared through short-lived secure links.</p>
  </section>;
}
