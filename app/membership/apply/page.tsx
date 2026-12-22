import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import ApplicationForm from "./ApplicationForm";

export default async function MembershipApplicationPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase.from("family_memberships")
    .select("status").eq("user_id", user.id).maybeSingle();
  if (membership?.status === "active") redirect("/portal");

  const { data: application } = await supabase.from("membership_applications")
    .select("requested_category,status,relationship_description,created_at,review_note")
    .eq("applicant_user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <main className="wrap section cv-access-page">
      <div className="eyebrow">CORBIN VENTURES / MEMBERSHIP</div>
      <h1>A considered path<br/>to <em>belonging.</em></h1>
      <p className="page-lead">Membership is reviewed individually. Submitting an application does not automatically grant access to private family resources.</p>
      {application && application.status !== "declined" ? (
        <section className="cv-application-status">
          <span className="eyebrow">APPLICATION STATUS</span>
          <h2>{application.status.replaceAll("_", " ")}</h2>
          <p>Your application was received on {new Date(application.created_at).toLocaleDateString("en-US", { dateStyle: "long" })}. The family administration team will review it through the established process.</p>
          {application.review_note && <p><strong>Review note:</strong> {application.review_note}</p>}
          <a className="cv-member-link" href="/portal">Return to member access →</a>
        </section>
      ) : (
        <>
          {application?.status === "declined" && <p className="cv-member-note">Your previous application was declined. You may submit a new application with updated information.</p>}
          <ApplicationForm userId={user.id} />
          <p className="cv-member-note">Your application details are visible to authorized membership reviewers. Do not include sensitive financial, medical or identity-document information.</p>
        </>
      )}
    </main>
  );
}
