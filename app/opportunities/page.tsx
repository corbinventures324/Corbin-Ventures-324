import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

const pathways = [
  ["01", "Career pathways", "Professional development, introductions and ways to support one another's growth."],
  ["02", "Mentorship", "Share experience, ask questions and build connections across generations."],
  ["03", "Business collaboration", "Connect family skills, services and ideas to create responsible opportunities."],
  ["04", "Learning resources", "Practical tools that support financial literacy, education and enterprise."],
];

export default async function Opportunities() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("family_memberships").select("status").eq("user_id", user.id).maybeSingle();
  if (membership?.status !== "active") redirect("/portal");

  return (
    <main className="wrap section cv-access-page">
      <div className="eyebrow">PRIVATE MEMBER ENVIRONMENT / DEVELOPMENT</div>
      <h1>When knowledge is shared,<br/><em>opportunity expands.</em></h1>
      <p className="page-lead">A member resource for career development, mentorship, business collaboration and family learning.</p>
      <div className="interior-grid">
        {pathways.map(([number, title, description]) => <article className="interior-card" key={number}><span>{number} / PATHWAY</span><h3>{title}</h3><p>{description}</p><small>Structured listings and submissions will appear as this area is released.</small></article>)}
      </div>
      <p className="cv-member-note">This section currently describes the development pathways being built. It does not yet contain verified job openings, approved business offers or active mentorship matches.</p>
    </main>
  );
}
