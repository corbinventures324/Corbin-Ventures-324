import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function Announcements() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("family_memberships").select("status").eq("user_id", user.id).maybeSingle();
  if (membership?.status !== "active") redirect("/portal");

  const { data: items } = await supabase
    .from("announcements")
    .select("id,title,body,audience,published_at")
    .eq("status", "published")
    .in("audience", ["public", "family"])
    .order("published_at", { ascending: false });

  return (
    <main className="wrap section">
      <div className="eyebrow">06 / FAMILY UPDATES</div>
      <h1>One family.<br/><em>Shared direction.</em></h1>
      <p className="page-lead">Updates and information published for the family enterprise.</p>
      <div className="cv-event-list">
        {(items ?? []).map((item) => (
          <article className="cv-event" key={item.id}><div>
            <span className="eyebrow">{item.audience === "family" ? "FAMILY UPDATE" : "PUBLIC UPDATE"}</span>
            <h2>{item.title}</h2><p>{item.body}</p>
            {item.published_at && <small>{new Date(item.published_at).toLocaleDateString("en-US", { dateStyle: "long" })}</small>}
          </div></article>
        ))}
      </div>
      {!items?.length && <div className="access-panel"><h2>No updates published.</h2><p>Approved family communications will appear here.</p></div>}
    </main>
  );
}
