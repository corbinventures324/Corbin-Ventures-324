import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function Portal() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership, error } = await supabase.from("family_memberships").select("status, category").eq("user_id", user.id).maybeSingle();
  if (error || !membership || membership.status !== "active") {
    return <main className="wrap section cv-access-page"><div className="eyebrow">THE CORBIN FAMILY LEGACY / MEMBER ACCESS</div><h1>Identity verified.<br/><em>Membership pending.</em></h1><p className="page-lead">Your email sign-in was successful, but this account does not currently have an active family membership. Private family resources remain unavailable until membership is reviewed and activated.</p><p><Link href="/membership/apply" className="cv-member-link">Submit or review a membership application →</Link></p><section className="cv-access-intro"><div><span className="eyebrow">ACCESS STATUS</span><h2>Access is intentionally limited.</h2><p>Signing in confirms identity only. It does not create, approve or change a family membership.</p><Link href="/auth/signout" className="cv-member-link">Sign out <span aria-hidden="true">→</span></Link></div><div className="cv-access-status"><span className="cv-status-dot"/><span>ACCOUNT SECURITY</span><strong>Authenticated</strong><small>Membership status: {error ? "Unable to verify" : membership?.status ?? "Not found"}</small></div></section></main>;
  }
  const [{ data: profile }, { data: roleAssignments }] = await Promise.all([
    supabase.from("profiles").select("preferred_name,display_name").eq("id", user.id).maybeSingle(),
    supabase.from("role_assignments").select("role,expires_at").eq("user_id", user.id),
  ]);
  const firstName = profile?.preferred_name || profile?.display_name || "Member";
  const executiveRoles = ["principal","executive_leadership","family_administrator","finance_administrator","governance_administrator"];
  const activeRoles = (roleAssignments ?? []).filter((assignment) => !assignment.expires_at || new Date(assignment.expires_at).getTime() > Date.now()).map((assignment) => assignment.role);
  const hasExecutiveAccess = activeRoles.some((role) => executiveRoles.includes(role));
  const adminRoles = ["principal","executive_leadership","family_administrator","governance_administrator","nextgen_coordinator"];
  const hasAdminAccess = activeRoles.some((role) => adminRoles.includes(role));
  const hasBusinessAccess = activeRoles.some((role) => ["principal","executive_leadership","family_administrator","business_manager"].includes(role));
  const hasCapitalAccess = activeRoles.some((role) => ["principal","executive_leadership","family_administrator","finance_administrator"].includes(role));
  const hasFoundationAccess = activeRoles.some((role) => ["principal","executive_leadership","family_administrator","governance_administrator"].includes(role));
  const hasFamilyOfficeAccess = activeRoles.some((role) => ["principal","executive_leadership","family_administrator","finance_administrator","governance_administrator"].includes(role));
  const hasCouncilAccess = activeRoles.some((role) => ["principal","executive_leadership","family_administrator","governance_administrator"].includes(role));
  return <main className="wrap section cv-access-page">
    <div className="eyebrow">THE CORBIN FAMILY LEGACY / PRIVATE MEMBER ENVIRONMENT</div>
    <h1>Welcome,<br/><em>{firstName}.</em></h1>
    <p className="page-lead">Your member identity is verified and your family membership is active. This is the foundation for a more connected family enterprise.</p>
    <section className="cv-member-grid">\n      <Link href="/divisions"><span>00 / ENTERPRISE</span><h2>Six divisions</h2><p>Explore the purpose and responsibilities of each family enterprise division.</p><b>View division directory →</b></Link>\n      <Link href="/family"><span>01 / FAMILY RECORDS</span><h2>Family connections</h2><p>Manage relationship requests and personal milestones with privacy controls.</p><b>Open family records →</b></Link>
      <Link href="/nextgen"><span>01 / LEARNING</span><h2>Corbin NextGen</h2><p>Explore financial foundations, entrepreneurship, leadership and education planning.</p><b>Explore learning →</b></Link>
      <Link href="/events"><span>02 / COMMUNITY</span><h2>Family events</h2><p>Discover published family gatherings and shared experiences.</p><b>View events →</b></Link>
      <Link href="/opportunities"><span>03 / DEVELOPMENT</span><h2>Opportunities</h2><p>Explore development pathways and opportunities as they become available.</p><b>Explore opportunities →</b></Link>
      <Link href="/directory"><span>04 / CONNECTIONS</span><h2>Family directory</h2><p>Discover members who have chosen to share their profile with the family.</p><b>View directory →</b></Link>
      <Link href="/announcements"><span>05 / UPDATES</span><h2>Family updates</h2><p>Read approved announcements and updates for members.</p><b>Read updates →</b></Link>
      <Link href="/profile"><span>06 / IDENTITY</span><h2>My profile</h2><p>Manage your member details and directory visibility.</p><b>Manage profile →</b></Link>
      <Link href="/finance"><span>07 / FINANCIAL ORGANIZATION</span><h2>Financial Center</h2><p>Keep personal records separate from authorized family and enterprise records.</p><b>Open Financial Center →</b></Link>
      {hasBusinessAccess && <Link href="/ventures"><span>08 / CORBIN VENTURES</span><h2>Venture register</h2><p>Maintain the business directory and authorized ownership records.</p><b>Open venture register →</b></Link>}\n      {hasCapitalAccess && <Link href="/capital"><span>09 / CORBIN CAPITAL</span><h2>Capital center</h2><p>Record assets and valuations with clear verification status.</p><b>Open capital center →</b></Link>}\n      {hasFamilyOfficeAccess && <Link href="/finance/stewardship"><span>10 / FAMILY OFFICE</span><h2>Family Office</h2><p>Coordinate estate records, insurance metadata and succession planning.</p><b>Open Family Office →</b></Link>}
      {hasFoundationAccess && <Link href="/foundation"><span>12 / CORBIN FOUNDATION</span><h2>Foundation programs</h2><p>Organize scholarship and community initiatives with accountable records.</p><b>Open Foundation →</b></Link>}\n      {hasExecutiveAccess && <Link href="/finance/stewardship"><span>11 / FAMILY OFFICE</span><h2>Stewardship center</h2><p>Coordinate estate-document metadata, insurance reviews and succession planning.</p><b>Open Family Office →</b></Link>}\n      {activeRoles.some((role) => ["principal","executive_leadership","family_administrator","governance_administrator"].includes(role)) && <Link href="/council"><span>12 / FAMILY COUNCIL</span><h2>Governance & family voice</h2><p>Organize policy drafts, Council meetings and non-binding member consultations.</p><b>Open Family Council →</b></Link>}\n      {hasCouncilAccess && <Link href="/council"><span>11 / FAMILY COUNCIL</span><h2>Family Council</h2><p>Maintain governance documents, meetings and non-binding consultations.</p><b>Open Family Council →</b></Link>}
      {hasExecutiveAccess && <Link href="/executive"><span>13 / LEADERSHIP</span><h2>Executive HQ</h2><p>Open restricted governance and enterprise oversight resources.</p><b>Open Executive HQ →</b></Link>}
      {hasAdminAccess && <Link href="/executive/admin"><span>14 / OPERATIONS</span><h2>Administration</h2><p>Review member applications, manage curriculum and publish family communications.</p><b>Open administration →</b></Link>}
    </section>
    <p className="cv-member-note">Your access is governed by your active membership and the permissions assigned to your account. Executive access remains separately role-restricted.</p>
    <Link href="/auth/signout" className="cv-member-link">Sign out <span aria-hidden="true">→</span></Link>
  </main>;
}
