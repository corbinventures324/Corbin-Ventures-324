import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import FamilyArchive, { type ArchiveItem, type ArchiveMember } from "./FamilyArchive";
import "./family-archive.css";

const adminRoles = ["principal","executive_leadership","family_administrator","governance_administrator"];

export default async function FamilyArchivePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase.from("family_memberships").select("status").eq("user_id", user.id).maybeSingle();
  if (membership?.status !== "active") redirect("/portal");

  const { data: assignments } = await supabase.from("role_assignments").select("role,expires_at").eq("user_id", user.id);
  const roles = (assignments ?? []).filter(a => !a.expires_at || new Date(a.expires_at).getTime() > Date.now()).map(a => a.role as string);
  const canReview = roles.some(role => adminRoles.includes(role));

  const [{ data: items }, { data: profiles }] = await Promise.all([
    supabase.from("family_archive_items").select("id,title,description,record_type,event_date,subject_user_id,source_label,source_reference,visibility,status,storage_path,original_file_name,mime_type,file_size_bytes,created_by,reviewed_by,reviewed_at,created_at").order("event_date",{ascending:false,nullsFirst:false}).order("created_at",{ascending:false}).limit(250),
    supabase.from("profiles").select("id,preferred_name,display_name").or("directory_visibility.eq.true,id.eq." + user.id).order("preferred_name").limit(500)
  ]);

  return (
    <main className="wrap section cv-interior-page cv-family-archive-page">
      <div className="eyebrow">THE CORBIN FAMILY LEGACY / HISTORICAL COLLECTION</div>
      <h1>Preserve what<br/><em>time should never erase.</em></h1>
      <p className="page-lead">A shared collection of photographs, letters, documents, family stories and records. Each contribution is reviewed before it becomes part of the family collection.</p>
      <FamilyArchive currentUserId={user.id} canReview={canReview} items={(items ?? []) as ArchiveItem[]} members={(profiles ?? []) as ArchiveMember[]} />
    </main>
  );
}
