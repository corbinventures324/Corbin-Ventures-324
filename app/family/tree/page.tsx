import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import FamilyTreeExplorer, { type TreeMember, type TreeRelationship } from "./FamilyTreeExplorer";
import "./family-tree.css";

export default async function FamilyTreePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("family_memberships")
    .select("status")
    .eq("user_id", user.id)
    .maybeSingle();

  if (membership?.status !== "active") redirect("/portal");

  const [{ data: profiles, error: profileError }, { data: relationships, error: relationshipError }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id,preferred_name,display_name,generation_label,family_branch,directory_visibility")
      .or("directory_visibility.eq.true,id.eq." + user.id)
      .order("preferred_name", { ascending: true })
      .limit(500),
    supabase
      .from("family_relationships")
      .select("id,person_id,related_person_id,relationship_type,status")
      .eq("status", "confirmed")
      .limit(1000)
  ]);

  const members = (profiles ?? []) as TreeMember[];
  const confirmedRelationships = (relationships ?? []) as TreeRelationship[];

  return (
    <main className="wrap section cv-interior-page cv-family-tree-page">
      <div className="eyebrow">THE CORBIN FAMILY LEGACY / FAMILY HISTORY</div>
      <h1>Our roots.<br /><em>Our branches. Our future.</em></h1>
      <p className="page-lead">Explore the people and connections that shape the Corbin family story. Each confirmed connection helps build a clearer picture across generations.</p>
      {(profileError || relationshipError) ? (
        <div className="cv-tree-notice" role="status">Some family records could not be loaded. The tree below may be incomplete; no missing relationship is assumed.</div>
      ) : null}
      <FamilyTreeExplorer
        currentUserId={user.id}
        members={members}
        relationships={confirmedRelationships}
      />
    </main>
  );
}
