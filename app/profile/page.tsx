import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import ProfileEditor from "./ProfileEditor";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("family_memberships")
    .select("status")
    .eq("user_id", user.id)
    .maybeSingle();

  if (membership?.status !== "active") redirect("/portal");

  const [{ data: profile }, { data: privateDetails }] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name,preferred_name,city,region,country,bio,interests,skills,directory_visibility,generation_label,family_branch")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("private_profile_details")
      .select("date_of_birth")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  return (
    <main className="wrap section cv-access-page">
      <div className="eyebrow">PRIVATE MEMBER ENVIRONMENT / YOUR PROFILE</div>
      <h1>Your profile.<br/><em>Your choice.</em></h1>
      <p className="page-lead">Keep your member details current and decide whether other active members can discover your profile.</p>
      <ProfileEditor
        userId={user.id}
        initial={{
          displayName: profile?.display_name ?? "",
          preferredName: profile?.preferred_name ?? "",
          city: profile?.city ?? "",
          region: profile?.region ?? "",
          country: profile?.country ?? "",
          bio: profile?.bio ?? "",
          interests: profile?.interests ?? [],
          skills: profile?.skills ?? [],
          directoryVisibility: profile?.directory_visibility ?? false,
          generationLabel: profile?.generation_label ?? "",
          familyBranch: profile?.family_branch ?? "",
          dateOfBirth: privateDetails?.date_of_birth ?? "",
        }}
      />
    </main>
  );
}
