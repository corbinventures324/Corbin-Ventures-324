import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

const executiveRoles = ["principal","executive_leadership","family_administrator","finance_administrator","governance_administrator"];
export default async function Executive() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("family_memberships").select("status").eq("user_id", user.id).maybeSingle();
  if (membership?.status !== "active") redirect("/portal");
  const { data: assignments } = await supabase.from("role_assignments").select("role,expires_at").eq("user_id", user.id);
  const roles = (assignments ?? []).filter((item) => !item.expires_at || new Date(item.expires_at).getTime() > Date.now()).map((item) => item.role as string);
  if (!roles.some((role) => executiveRoles.includes(role))) redirect("/portal");
  const { data: updates } = await supabase.from("announcements").select("id,title,body,published_at").eq("status","published").eq("audience","executive").order("published_at",{ascending:false});
  return <main className="wrap section cv-access-page">
    <div className="eyebrow">THE CORBIN FAMILY LEGACY / EXECUTIVE HQ</div>
    <h1>Lead with clarity.<br/><em>Govern with purpose.</em></h1>
    <p className="page-lead">Restricted executive workspace. Access to governance, portfolio oversight and risk controls follows the roles assigned to your account.</p>
    <section className="cv-member-grid">
      <Link href="/executive/register/governance"><span>01 / GOVERNANCE</span><h2>Governance</h2><p>Document proposals, decisions, ownership and review dates.</p><b>Open decision register →</b></Link>
      <Link href="/executive/register/enterprise"><span>02 / ENTERPRISE</span><h2>Enterprise oversight</h2><p>Track portfolio initiatives, owners, objectives and milestones.</p><b>Open initiative register →</b></Link>
      <Link href="/executive/register/risk"><span>03 / CONTROLS</span><h2>Risk & controls</h2><p>Record risks, mitigation plans and review dates.</p><b>Open risk register →</b></Link>
    </section>
    <section className="cv-admin-section"><div className="eyebrow">EXECUTIVE COMMUNICATIONS</div><h2>Leadership updates</h2>
      {(updates ?? []).length ? (updates ?? []).map((item)=><article className="cv-event" key={item.id}><h3>{item.title}</h3><p>{item.body}</p>{item.published_at && <small>{new Date(item.published_at).toLocaleDateString()}</small>}</article>) : <p className="cv-member-note">No executive updates have been published.</p>}
    </section>
    <p className="cv-member-note">Authorized role(s): {roles.filter((role)=>executiveRoles.includes(role)).join(", ")}</p>
    <Link className="cv-member-link" href="/executive/admin">Open administration →</Link>\n    {roles.includes("principal")?<Link className="cv-member-link" href="/executive/roles">Manage operational roles →</Link>:null}
  </main>;
}
