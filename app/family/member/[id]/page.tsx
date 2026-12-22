import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import "../member-profile.css";

type Profile = {
  id: string;
  preferred_name: string | null;
  display_name: string | null;
  bio: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  interests: string[];
  skills: string[];
  family_branch: string | null;
  generation_label: string | null;
};

type Milestone = {
  id: string;
  title: string;
  milestone_type: string;
  milestone_date: string | null;
  description: string | null;
};

const nameOf = (profile: Profile) => profile.preferred_name?.trim() || profile.display_name?.trim() || "Family member";

export default async function FamilyMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase.from("family_memberships").select("status").eq("user_id", user.id).maybeSingle();
  if (membership?.status !== "active") redirect("/portal");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id,preferred_name,display_name,bio,city,region,country,interests,skills,family_branch,generation_label")
    .eq("id", id)
    .maybeSingle();

  if (error || !profile) notFound();

  const { data: milestones } = await supabase
    .from("family_milestones")
    .select("id,title,milestone_type,milestone_date,description")
    .eq("subject_user_id", id)
    .or("visibility.eq.family,created_by.eq." + user.id)
    .order("milestone_date", { ascending: false })
    .limit(100);

  const person = profile as Profile;
  const events = (milestones ?? []) as Milestone[];
  const fullName = nameOf(person);
  const location = [person.city, person.region, person.country].filter(Boolean).join(", ");

  return (
    <main className="wrap section cv-interior-page cv-member-profile-page">
      <div className="cv-member-profile-back"><Link href="/family/tree">← Back to family tree</Link><span> / </span><Link href="/family/archive">Family history archive</Link></div>
      <section className="cv-member-profile-hero">
        <div className="cv-member-profile-seal">{fullName.slice(0,1).toUpperCase()}</div>
        <div className="cv-member-profile-heading">
          <div className="eyebrow">THE CORBIN FAMILY LEGACY / FAMILY PROFILE</div>
          <h1>{fullName}</h1>
          <p>{person.family_branch || person.generation_label || "A member of the Corbin family story"}</p>
          {location ? <span className="cv-member-profile-location">{location}</span> : null}
        </div>
        {person.id === user.id ? <Link className="cv-member-profile-edit" href="/profile">Edit my profile ↗</Link> : null}
      </section>

      <div className="cv-member-profile-grid">
        <section className="cv-member-profile-card cv-member-profile-bio">
          <div className="cv-section-label">THE PERSON BEHIND THE NAME</div>
          <h2>About {fullName.split(" ")[0]}</h2>
          <p>{person.bio || "This family profile is ready for a story. Add a biography, memories, and the experiences that future generations should know."}</p>
        </section>
        <section className="cv-member-profile-card">
          <div className="cv-section-label">INTERESTS & CURIOSITIES</div>
          <h2>What matters</h2>
          {person.interests?.length ? <div className="cv-profile-tags">{person.interests.map(item => <span key={item}>{item}</span>)}</div> : <p className="cv-profile-muted">Interests have not been added yet.</p>}
        </section>
        <section className="cv-member-profile-card">
          <div className="cv-section-label">KNOWLEDGE & EXPERIENCE</div>
          <h2>Skills to pass forward</h2>
          {person.skills?.length ? <div className="cv-profile-tags">{person.skills.map(item => <span key={item}>{item}</span>)}</div> : <p className="cv-profile-muted">Skills and experience have not been added yet.</p>}
        </section>
      </div>

      <section className="cv-member-timeline">
        <div className="cv-member-timeline-head"><div><div className="cv-section-label">A LIFE IN MOMENTS</div><h2>Family milestones</h2></div><span>{events.length} shared record{events.length === 1 ? "" : "s"}</span></div>
        {events.length ? <div className="cv-member-timeline-list">{events.map(event => (
          <article className="cv-member-timeline-item" key={event.id}>
            <span className="cv-member-timeline-date">{event.milestone_date ? new Date(event.milestone_date + "T12:00:00").toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "Date not recorded"}</span>
            <div><span className="cv-section-label">{event.milestone_type.replaceAll("_", " ")}</span><h3>{event.title}</h3>{event.description ? <p>{event.description}</p> : null}</div>
          </article>
        ))}</div> : <div className="cv-member-timeline-empty"><h3>The story is still being written.</h3><p>Shared family milestones will appear here as the family adds births, education, service, career achievements and meaningful moments.</p><Link href="/family">Record a family milestone →</Link></div>}
      </section>
      <div className="cv-member-profile-footer"><p>Family profiles are community-contributed records. Sensitive personal details are intentionally not displayed here. Family relationship records do not establish legal identity, guardianship, inheritance or ownership.</p><Link href="/family">Manage family connections →</Link></div>
    </main>
  );
}
