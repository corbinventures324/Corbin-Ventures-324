import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function Events() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("family_memberships").select("status").eq("user_id", user.id).maybeSingle();
  if (membership?.status !== "active") redirect("/portal");

  const { data: events } = await supabase
    .from("events")
    .select("id,title,description,category,starts_at,ends_at,location,is_virtual,registration_url,visibility")
    .eq("status", "approved")
    .in("visibility", ["public", "family"])
    .gte("starts_at", new Date().toISOString())
    .order("starts_at");

  return (
    <main className="wrap section">
      <div className="eyebrow">04 / FAMILY GATHERINGS</div>
      <h1>Time together.<br/><em>Ideas in motion.</em></h1>
      <p className="page-lead">Published family gatherings, learning sessions and enterprise conversations.</p>
      <div className="cv-event-list">
        {(events ?? []).map((event) => (
          <article className="cv-event" key={event.id}>
            <div>
              <span className="eyebrow">{event.category} · {event.visibility === "family" ? "FAMILY" : "PUBLIC"}</span>
              <h2>{event.title}</h2><p>{event.description}</p>
              <small>{new Date(event.starts_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}{event.location ? ` · ${event.location}` : ""}{event.is_virtual ? " · Online" : ""}</small>
            </div>
            {event.registration_url && <a href={event.registration_url} target="_blank" rel="noreferrer">Registration details →</a>}
          </article>
        ))}
      </div>
      {!events?.length && <div className="access-panel"><h2>No upcoming events published.</h2><p>Confirmed gatherings will appear here when approved for the family calendar.</p></div>}
    </main>
  );
}
