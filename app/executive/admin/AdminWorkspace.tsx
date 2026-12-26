"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import type { Database } from "@/types/database.types";

type App = { application_id:string; applicant_user_id:string; applicant_name:string; requested_category:string; relationship_description:string; sponsor_name:string|null; application_status:string; applicant_note:string|null; review_note:string|null; submitted_at:string };
type ApprovedMember = { member_user_id:string; member_name:string; member_category:string; relationship_description:string|null; approved_at:string|null };
type EventItem = { id:string; title:string; description:string; category:string; starts_at:string; ends_at:string|null; location:string|null; is_virtual:boolean; registration_url:string|null; visibility:string; status:string };
type Announcement = { id:string; title:string; body:string; audience:string; status:string; published_at:string|null };
type Course = { id:string; school_id:string; slug:string; title:string; summary:string; min_age:number; max_age:number; status:string };
type School = { id:string; name:string };
type Module = { id:string; course_id:string; title:string; sort_order:number };
type Lesson = { id:string; module_id:string; title:string; sort_order:number };
type Opportunity = { id:string; title:string; summary:string; category:string; status:string };
type Props = {
  roles:string[]; applications:App[]; activationQueue:ApprovedMember[]; events:EventItem[];
  announcements:Announcement[]; courses:Course[]; schools:School[]; modules:Module[];
  lessons:Lesson[]; opportunities:Opportunity[];
  permissions:{membership:boolean;events:boolean;announcements:boolean;academy:boolean;opportunities:boolean};
};

export default function AdminWorkspace(props:Props) {
  const router = useRouter();
  const [busy,setBusy] = useState("");
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  const supabase = createClient();
  // Direct inserts still pass through the opportunities table's administrator-only RLS policy.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const promotionClient = supabase as any;

  type AdminRpcName = Extract<keyof Database["public"]["Functions"], `admin_${string}`>;
  async function run<Name extends AdminRpcName>(name:Name,args:Database["public"]["Functions"][Name]["Args"],success:string) {
    setBusy(name); setMessage(""); setError("");
    const {error:rpcError} = await supabase.rpc(name,args);
    setBusy("");
    if (rpcError) { setError(rpcError.message || "That action could not be completed."); return false; }
    setMessage(success);
    router.refresh();
    return true;
  }

  async function submit<Name extends AdminRpcName>(event:FormEvent<HTMLFormElement>,name:Name,build:(form:FormData)=>Database["public"]["Functions"][Name]["Args"],success:string) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const args = build(form);
    const ok = await run(name,args,success);
    if (ok) formElement.reset();
  }

  const input = (form:FormData,key:string) => String(form.get(key) ?? "").trim();
  const dateValue = (value:string) => new Date(value).toISOString();

  async function saveFinancialPromotion(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const sourceUrl = input(form,"source_url");
    const expiresOn = input(form,"expires_on");
    if (!sourceUrl || !expiresOn) {
      setError("An official source URL and expiration date are required.");
      setMessage("");
      return;
    }
    const expiry = new Date(expiresOn + "T23:59:59");
    if (Number.isNaN(expiry.getTime())) {
      setError("Enter a valid expiration date.");
      setMessage("");
      return;
    }
    setBusy("financial_promotion"); setMessage(""); setError("");
    const {error:saveError} = await promotionClient.from("opportunities").insert({
      title:input(form,"title"),
      summary:input(form,"summary"),
      description:input(form,"description") || null,
      category:input(form,"category"),
      status:input(form,"status"),
      employer:input(form,"institution"),
      location_type:input(form,"location_type") || "local",
      city:input(form,"city") || null,
      region:input(form,"region") || null,
      country:"United States",
      application_url:input(form,"application_url") || sourceUrl,
      source_url:sourceUrl,
      source_name:input(form,"source_name") || input(form,"institution"),
      listing_kind:"financial_promotion",
      last_verified_at:new Date().toISOString(),
      expires_at:expiry.toISOString(),
      featured:form.get("featured")==="on",
      cost_note:input(form,"cost_note") || null,
      eligibility:input(form,"eligibility") || null,
      modality:"See official provider terms"
    });
    setBusy("");
    if (saveError) { setError(saveError.message || "The promotion could not be saved."); return; }
    setMessage("Financial promotion saved. Published offers appear on Generational Wealth until their expiration date.");
    formElement.reset();
    router.refresh();
  }

  return (
    <div className="cv-admin-workspace">
      <div className="cv-admin-toolbar">
        <div><span className="eyebrow">AUTHORIZED ROLE(S)</span><p>{props.roles.join(" · ")}</p></div>
        <a href="/portal">Return to member dashboard</a>
      </div>
      {message && <p className="cv-admin-message" role="status">{message}</p>}
      {error && <p className="cv-admin-error" role="alert">{error}</p>}

      {props.permissions.membership && <section className="cv-admin-section">
        <div className="cv-admin-heading"><span className="eyebrow">01 / MEMBERSHIP GOVERNANCE</span><h2>Application review</h2><p>Approval creates an approved membership record. A separate activation step is required before private access is granted.</p></div>
        {props.applications.length ? <div className="cv-admin-list">{props.applications.map((app)=><article className="cv-admin-record" key={app.application_id}>
          <div className="cv-admin-record-head"><div><h3>{app.applicant_name}</h3><span>{app.requested_category.replaceAll("_"," ")} · {app.application_status.replaceAll("_"," ")}</span></div><small>{new Date(app.submitted_at).toLocaleDateString()}</small></div>
          <p>{app.relationship_description}</p>
          {app.sponsor_name && <p><strong>Sponsor:</strong> {app.sponsor_name}</p>}
          {app.applicant_note && <p><strong>Applicant note:</strong> {app.applicant_note}</p>}
          {app.review_note && <p><strong>Review note:</strong> {app.review_note}</p>}
          {(app.application_status==="application_pending" || app.application_status==="under_review") && <div className="cv-admin-actions">
            <button type="button" disabled={!!busy} onClick={()=>run("admin_review_membership_application",{p_application_id:app.application_id,p_decision:"approve"},"Application approved. The membership is awaiting activation.")}>Approve</button>
            <button type="button" className="secondary" disabled={!!busy} onClick={()=>run("admin_review_membership_application",{p_application_id:app.application_id,p_decision:"decline"},"Application declined.")}>Decline</button>
          </div>}
        </article>)}</div> : <p className="cv-admin-empty">No membership applications are currently on file.</p>}
        <div className="cv-admin-subsection"><h3>Approved — awaiting activation</h3>
          {props.activationQueue.length ? props.activationQueue.map(member=><article className="cv-admin-queue-row" key={member.member_user_id}><div><strong>{member.member_name}</strong><span>{member.member_category.replaceAll("_"," ")}</span></div><button type="button" disabled={!!busy} onClick={()=>run("admin_activate_membership",{p_member_user_id:member.member_user_id},"Membership activated. The member can now access authorized resources.")}>Activate access</button></article>) : <p className="cv-admin-empty">No approved memberships are waiting for activation.</p>}
        </div>
      </section>}

      {props.permissions.announcements && <section className="cv-admin-section">
        <div className="cv-admin-heading"><span className="eyebrow">02 / COMMUNICATIONS</span><h2>Announcements</h2><p>Publish a public or family-wide update, or prepare a draft for later release.</p></div>
        <form className="cv-admin-form" onSubmit={(e)=>submit(e,"admin_save_announcement",(f)=>({p_title:input(f,"title"),p_body:input(f,"body"),p_audience:input(f,"audience"),p_status:input(f,"status"),}),"Announcement saved.")}>
          <label>Title<input name="title" maxLength={180} required /></label>
          <label>Message<textarea name="body" rows={4} required /></label>
          <div className="cv-admin-form-grid"><label>Audience<select name="audience" defaultValue="family"><option value="family">Family</option><option value="public">Public</option><option value="nextgen">NextGen</option><option value="executive">Executive</option></select></label><label>Release<select name="status" defaultValue="draft"><option value="draft">Save draft</option><option value="published">Publish now</option></select></label></div>
          <button type="submit" disabled={!!busy}>Save announcement</button>
        </form>
        <div className="cv-admin-list compact">{props.announcements.map((item)=><article className="cv-admin-record" key={item.id}><div className="cv-admin-record-head"><div><h3>{item.title}</h3><span>{item.audience} · {item.status}</span></div></div><p>{item.body}</p></article>)}</div>
      </section>}

      {props.permissions.events && <section className="cv-admin-section">
        <div className="cv-admin-heading"><span className="eyebrow">03 / FAMILY CALENDAR</span><h2>Events</h2><p>Save events as drafts, then separately approve them for the public or family calendar.</p></div>
        <form className="cv-admin-form" onSubmit={(e)=>submit(e,"admin_save_event",(f)=>({p_title:input(f,"title"),p_description:input(f,"description"),p_category:input(f,"category"),p_starts_at:dateValue(input(f,"starts_at")),p_is_virtual:f.get("is_virtual")==="on",p_visibility:input(f,"visibility"),...(input(f,"ends_at")?{p_ends_at:dateValue(input(f,"ends_at"))}:{}),...(input(f,"location")?{p_location:input(f,"location")}:{}),...(input(f,"registration_url")?{p_registration_url:input(f,"registration_url")}: {})}),"Event draft saved.")}>
          <label>Event title<input name="title" maxLength={180} required /></label>
          <label>Description<textarea name="description" rows={3} required /></label>
          <div className="cv-admin-form-grid"><label>Category<input name="category" placeholder="Family gathering, workshop…" required /></label><label>Visibility<select name="visibility" defaultValue="family"><option value="family">Family</option><option value="public">Public</option></select></label></div>
          <div className="cv-admin-form-grid"><label>Starts<input type="datetime-local" name="starts_at" required /></label><label>Ends (optional)<input type="datetime-local" name="ends_at" /></label></div>
          <div className="cv-admin-form-grid"><label>Location<input name="location" /></label><label>Registration URL<input name="registration_url" type="url" placeholder="https://" /></label></div>
          <label className="cv-admin-check"><input type="checkbox" name="is_virtual" /> Online event</label>
          <button type="submit" disabled={!!busy}>Save event draft</button>
        </form>
        <div className="cv-admin-list compact">{props.events.map((item)=><article className="cv-admin-record" key={item.id}><div className="cv-admin-record-head"><div><h3>{item.title}</h3><span>{item.category} · {item.visibility} · {item.status}</span></div><small>{new Date(item.starts_at).toLocaleString()}</small></div><p>{item.description}</p>{item.status==="draft" || item.status==="submitted" ? <div className="cv-admin-actions"><button type="button" disabled={!!busy} onClick={()=>run("admin_review_event",{p_event_id:item.id,p_approved:true},"Event approved and published.")}>Approve & publish</button><button type="button" className="secondary" disabled={!!busy} onClick={()=>run("admin_review_event",{p_event_id:item.id,p_approved:false},"Event declined.")}>Decline</button></div> : null}</article>)}</div>
      </section>}

      {props.permissions.academy && <section className="cv-admin-section">
        <div className="cv-admin-heading"><span className="eyebrow">04 / NEXTGEN ACADEMY</span><h2>Curriculum publishing</h2><p>Create courses, organize them into modules, and add lesson content. Publishing a course makes its available modules and lessons readable to active members.</p></div>
        <form className="cv-admin-form" onSubmit={(e)=>submit(e,"admin_save_course",(f)=>({p_school_id:input(f,"school_id"),p_slug:input(f,"slug"),p_title:input(f,"title"),p_summary:input(f,"summary"),p_description:input(f,"description"),p_min_age:Number(input(f,"min_age")),p_max_age:Number(input(f,"max_age")),p_estimated_hours:input(f,"estimated_hours")?Number(input(f,"estimated_hours")):0,p_learning_objectives:input(f,"learning_objectives").split("\n").map(x=>x.trim()).filter(Boolean),p_status:input(f,"status")}),"Course saved.")}>
          <h3>New course</h3>
          <label>Academy school<select name="school_id" required>{props.schools.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <div className="cv-admin-form-grid"><label>Course title<input name="title" required /></label><label>URL slug<input name="slug" required /></label></div>
          <label>Summary<input name="summary" required /></label><label>Description<textarea name="description" rows={3}/></label>
          <div className="cv-admin-form-grid"><label>Minimum age<input type="number" name="min_age" min="5" max="120" defaultValue="12" required /></label><label>Maximum age<input type="number" name="max_age" min="5" max="120" defaultValue="18" required /></label><label>Estimated hours<input type="number" name="estimated_hours" step="0.5" min="0" /></label></div>
          <label>Learning objectives (one per line)<textarea name="learning_objectives" rows={3}/></label>
          <label>Publication<select name="status" defaultValue="draft"><option value="draft">Draft</option><option value="published">Publish now</option></select></label>
          <button type="submit" disabled={!!busy}>Save course</button>
        </form>
        <form className="cv-admin-form" onSubmit={(e)=>submit(e,"admin_save_module",(f)=>({p_course_id:input(f,"course_id"),p_title:input(f,"title"),p_summary:input(f,"summary"),p_sort_order:Number(input(f,"sort_order")||0)}),"Module saved.")}>
          <h3>New course module</h3><label>Course<select name="course_id" required>{props.courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label><div className="cv-admin-form-grid"><label>Module title<input name="title" required /></label><label>Order<input name="sort_order" type="number" min="0" defaultValue="0"/></label></div><label>Module summary<input name="summary"/></label><button type="submit" disabled={!!busy}>Save module</button>
        </form>
        <form className="cv-admin-form" onSubmit={(e)=>submit(e,"admin_save_lesson",(f)=>({p_module_id:input(f,"module_id"),p_title:input(f,"title"),p_content_markdown:input(f,"content"),p_activity_markdown:input(f,"activity"),p_duration_minutes:input(f,"duration")?Number(input(f,"duration")):0,p_sort_order:Number(input(f,"sort_order")||0)}),"Lesson content saved.")}>
          <h3>New lesson</h3><label>Course module<select name="module_id" required>{props.modules.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label><label>Lesson title<input name="title" required /></label><label>Lesson content (Markdown supported)<textarea name="content" rows={7}/></label><label>Activity / workbook prompt<textarea name="activity" rows={3}/></label><div className="cv-admin-form-grid"><label>Duration in minutes<input name="duration" type="number" min="1"/></label><label>Order<input name="sort_order" type="number" min="0" defaultValue="0"/></label></div><button type="submit" disabled={!!busy}>Save lesson</button>
        </form>
        <div className="cv-admin-summary" aria-label="Curriculum catalog summary"><span><strong>{props.courses.length}</strong> courses</span><span><strong>{props.modules.length}</strong> modules</span><span><strong>{props.lessons.length}</strong> lessons</span><span>currently in the catalog</span></div>
        <div className="cv-admin-list compact">{props.courses.map(c=><article className="cv-admin-record" key={c.id}><div className="cv-admin-record-head"><div><h3>{c.title}</h3><span>Ages {c.min_age}–{c.max_age} · {c.status}</span></div></div><p>{c.summary}</p></article>)}</div>
      </section>}

      {props.permissions.opportunities && <section className="cv-admin-section">
        <div className="cv-admin-heading"><span className="eyebrow">05 / OPPORTUNITY EXCHANGE</span><h2>Publish a family opportunity</h2><p>Listings are visible only to active members after publication.</p></div>
        <form className="cv-admin-form" onSubmit={(e)=>submit(e,"admin_save_opportunity",(f)=>({p_title:input(f,"title"),p_summary:input(f,"summary"),p_description:input(f,"description"),p_category:input(f,"category"),p_status:input(f,"status")}),"Opportunity saved.")}>
          <label>Title<input name="title" required /></label><div className="cv-admin-form-grid"><label>Category<input name="category" placeholder="Career, mentorship, collaboration…" required /></label><label>Status<select name="status" defaultValue="draft"><option value="draft">Draft</option><option value="published">Publish now</option></select></label></div><label>Summary<input name="summary" required /></label><label>Details<textarea name="description" rows={4}/></label><button type="submit" disabled={!!busy}>Save opportunity</button>
        </form>
        <div className="cv-admin-subsection"><h3>Financial promotions</h3><p>Publish a promotion only after checking the provider&apos;s official terms. The public Generational Wealth page hides a promotion after its expiration date.</p></div>
        <form className="cv-admin-form" onSubmit={saveFinancialPromotion}>
          <div className="cv-admin-form-grid"><label>Promotion title<input name="title" maxLength={180} required /></label><label>Institution<input name="institution" maxLength={160} required /></label></div>
          <div className="cv-admin-form-grid"><label>Promotion category<select name="category" defaultValue="Consumer checking promotion"><option>Consumer checking promotion</option><option>Business checking promotion</option><option>Brokerage account promotion</option><option>Investment or retirement promotion</option><option>Business lending offer</option><option>Other financial promotion</option></select></label><label>Publication<select name="status" defaultValue="draft"><option value="draft">Save as draft</option><option value="published">Publish now</option></select></label></div>
          <label>Short summary<input name="summary" maxLength={500} required /></label>
          <label>Terms and requirements<textarea name="description" rows={4} placeholder="Minimum balances, direct deposits, promo code, transaction requirements and restrictions."/></label>
          <div className="cv-admin-form-grid"><label>Official source name<input name="source_name" placeholder="Bank or brokerage name" /></label><label>Expiration date<input name="expires_on" type="date" required /></label></div>
          <label>Official terms URL<input name="source_url" type="url" placeholder="https://" required /></label>
          <label>Application or offer URL (optional)<input name="application_url" type="url" placeholder="https://" /></label>
          <div className="cv-admin-form-grid"><label>Market type<select name="location_type" defaultValue="local"><option value="local">Market / region specific</option><option value="remote">National / online</option><option value="hybrid">Online and local</option></select></label><label>City (optional)<input name="city" /></label><label>State / market<input name="region" placeholder="Texas, Virginia, nationwide…" /></label></div>
          <label>Fees, minimums and balance notes<textarea name="cost_note" rows={2}/></label>
          <label>Eligibility and restrictions<textarea name="eligibility" rows={2}/></label>
          <label className="cv-admin-check"><input type="checkbox" name="featured" /> Feature this promotion</label>
          <button type="submit" disabled={!!busy}>Save financial promotion</button>
        </form>
        <div className="cv-admin-list compact">{props.opportunities.map(item=><article className="cv-admin-record" key={item.id}><div className="cv-admin-record-head"><div><h3>{item.title}</h3><span>{item.category} · {item.status}</span></div></div><p>{item.summary}</p></article>)}</div>
      </section>}
    </div>
  );
}
