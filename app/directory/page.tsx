import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function DirectoryPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("family_memberships")
    .select("status")
    .eq("user_id", user.id)
    .maybeSingle();

  if (membership?.status !== "active") redirect("/portal");

  const { data: members, error } = await supabase
    .from("profiles")
    .select("id,preferred_name,display_name,city,region,country,bio,interests,skills,generation_label,family_branch")
    .eq("directory_visibility", true)
    .order("preferred_name", { ascending: true })
    .limit(100);

  return (
    <main className="wrap section cv-access-page">
      <div className="eyebrow">PRIVATE MEMBER ENVIRONMENT / CONNECTIONS</div>
      <h1>Meet the people<br/>behind the <em>legacy.</em></h1>
      <p className="page-lead">A private, opt-in directory to help active members discover shared interests, skills and ways to connect across generations.</p>
      {error ? (
        <div className="access-panel"><h2>Directory unavailable</h2><p>Member information could not be loaded. Please try again later.</p></div>
      ) : members?.length ? (
        <div className="cv-directory-grid">
          {members.map((member) => (
            <article className="cv-directory-card" key={member.id}>
              <span className="eyebrow">{member.generation_label || "FAMILY MEMBER"}</span>
              <h2>{member.preferred_name || member.display_name || "Member"}</h2>
              {member.family_branch && <p className="cv-directory-location">{member.family_branch}</p>}
              {(member.city || member.region || member.country) && <p className="cv-directory-location">{[member.city, member.region, member.country].filter(Boolean).join(", ")}</p>}
              {member.bio && <p>{member.bio}</p>}
              {!!member.skills?.length && <div className="cv-directory-tags"><span>SKILLS</span><p>{member.skills.join(" · ")}</p></div>}
              {!!member.interests?.length && <div className="cv-directory-tags"><span>INTERESTS</span><p>{member.interests.join(" · ")}</p></div>}
            </article>
          ))}
        </div>
      ) : (
        <div className="access-panel"><h2>The directory is just getting started.</h2><p>No members have chosen to appear yet. Members control whether their profile is visible. You can manage your own visibility in Profile settings.</p><a className="cv-member-link" href="/profile">Manage profile visibility →</a></div>
      )}
      <p className="cv-member-note">Only members who have opted in appear here. Personal email addresses, phone numbers and dates of birth are never displayed in the directory.</p>
    </main>
  );
}
