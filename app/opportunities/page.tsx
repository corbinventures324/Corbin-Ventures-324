import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function Opportunities() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("family_memberships").select("status").eq("user_id", user.id).maybeSingle();
  if (membership?.status !== "active") redirect("/portal");

  const { data: opportunities, error } = await supabase
    .from("opportunities")
    .select("id,title,summary,description,category,created_at")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  return (
    <main className="wrap section cv-access-page">
      <div className="eyebrow">PRIVATE MEMBER ENVIRONMENT / DEVELOPMENT</div>
      <h1>When knowledge is shared,<br/><em>opportunity expands.</em></h1>
      <p className="page-lead">A member resource for career development, mentorship, business collaboration and family learning.</p>
      {error ? <div className="access-panel"><h2>Opportunity listings are unavailable.</h2><p>Please try again later.</p></div> : opportunities?.length ? (
        <div className="interior-grid">{opportunities.map((item) => <article className="interior-card" key={item.id}><span>{item.category.toUpperCase()} / OPPORTUNITY</span><h3>{item.title}</h3><p>{item.summary}</p>{item.description && <p>{item.description}</p>}</article>)}</div>
      ) : <div className="access-panel"><h2>No opportunities published yet.</h2><p>Verified family opportunities will appear here when leadership publishes them.</p></div>}
    </main>
  );
}
