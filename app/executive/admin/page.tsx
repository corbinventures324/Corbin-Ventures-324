import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import AdminWorkspace from "./AdminWorkspace";

const membershipRoles = ["principal", "executive_leadership", "family_administrator", "governance_administrator"];
const eventRoles = ["principal", "executive_leadership", "family_administrator"];
const announcementRoles = [...eventRoles, "nextgen_coordinator"];
const academyRoles = ["principal", "executive_leadership", "nextgen_coordinator"];

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: membership } = await supabase.from("family_memberships").select("status").eq("user_id", user.id).maybeSingle();
  if (membership?.status !== "active") redirect("/portal");

  const { data: assignments } = await supabase.from("role_assignments").select("role,expires_at").eq("user_id", user.id);
  const roles = (assignments ?? []).filter((item) => !item.expires_at || new Date(item.expires_at).getTime() > Date.now()).map((item) => item.role as string);
  const allowedRoles = [...membershipRoles, ...announcementRoles, ...academyRoles];
  if (!roles.some((role) => allowedRoles.includes(role))) redirect("/portal");

  const canReviewMembership = roles.some((role) => membershipRoles.includes(role));
  const canManageEvents = roles.some((role) => eventRoles.includes(role));
  const canManageAnnouncements = roles.some((role) => announcementRoles.includes(role));
  const canManageAcademy = roles.some((role) => academyRoles.includes(role));
  const canManageOpportunities = canManageEvents;

  const [applicationResult, activationResult, eventsResult, announcementsResult, coursesResult, schoolsResult, modulesResult, lessonsResult, opportunitiesResult] = await Promise.all([
    canReviewMembership ? supabase.rpc("admin_list_membership_applications") : Promise.resolve({ data: [] }),
    canReviewMembership ? supabase.rpc("admin_list_membership_activation_queue") : Promise.resolve({ data: [] }),
    canManageEvents ? supabase.from("events").select("id,title,description,category,starts_at,ends_at,location,is_virtual,registration_url,visibility,status").order("starts_at", { ascending: false }).limit(50) : Promise.resolve({ data: [] }),
    canManageAnnouncements ? supabase.from("announcements").select("id,title,body,audience,status,published_at").order("created_at", { ascending: false }).limit(50) : Promise.resolve({ data: [] }),
    canManageAcademy ? supabase.from("courses").select("id,school_id,slug,title,summary,min_age,max_age,status").order("title") : Promise.resolve({ data: [] }),
    canManageAcademy ? supabase.from("academy_schools").select("id,name").eq("is_published", true).order("sort_order") : Promise.resolve({ data: [] }),
    canManageAcademy ? supabase.from("course_modules").select("id,course_id,title,sort_order").order("sort_order") : Promise.resolve({ data: [] }),
    canManageAcademy ? supabase.from("lessons").select("id,module_id,title,sort_order").order("sort_order") : Promise.resolve({ data: [] }),
    canManageOpportunities ? supabase.from("opportunities").select("id,title,summary,category,status").order("created_at", { ascending: false }).limit(50) : Promise.resolve({ data: [] }),
  ]);

  return (
    <main className="wrap section cv-access-page">
      <div className="eyebrow">THE CORBIN FAMILY LEGACY / ADMINISTRATION</div>
      <h1>Operate with clarity.<br/><em>Keep the standards.</em></h1>
      <p className="page-lead">A restricted operating workspace. Available controls are determined by the active roles assigned to your account.</p>
      <AdminWorkspace
        roles={roles}
        applications={applicationResult.data ?? []}
        activationQueue={activationResult.data ?? []}
        events={eventsResult.data ?? []}
        announcements={announcementsResult.data ?? []}
        courses={coursesResult.data ?? []}
        schools={schoolsResult.data ?? []}
        modules={modulesResult.data ?? []}
        lessons={lessonsResult.data ?? []}
        opportunities={opportunitiesResult.data ?? []}
        permissions={{ membership: canReviewMembership, events: canManageEvents, announcements: canManageAnnouncements, academy: canManageAcademy, opportunities: canManageOpportunities }}
      />
    </main>
  );
}
