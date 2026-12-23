import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database.types";

const categories = ["core_corbin", "descendant", "spouse_partner", "extended_family", "special_membership"] as const;

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/portal";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/portal";
  const destination = new URL(safeNext, origin);
  const response = NextResponse.redirect(destination);

  if (!code) {
    return NextResponse.redirect(new URL("/login?error=verification", origin));
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return NextResponse.redirect(new URL("/login?error=verification", origin));
  }

  // Attach refreshed auth cookies to the same redirect response. Creating a
  // separate redirect after exchange can discard the PKCE/recovery session.
  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(new URL("/login?error=verification", origin));
  }

  const user = data.user;
  const metadata = user.user_metadata ?? {};
  const requestedCategory = metadata.registration_category;
  const relationshipDescription = metadata.registration_relationship;
  if (
    typeof requestedCategory === "string" &&
    categories.includes(requestedCategory as (typeof categories)[number]) &&
    typeof relationshipDescription === "string" &&
    relationshipDescription.trim().length >= 10
  ) {
    const { data: membership } = await supabase
      .from("family_memberships")
      .select("status")
      .eq("user_id", user.id)
      .maybeSingle();
    if (membership?.status !== "active") {
      const { data: existing } = await supabase
        .from("membership_applications")
        .select("id")
        .eq("applicant_user_id", user.id)
        .in("status", ["application_pending", "under_review", "approved"])
        .limit(1)
        .maybeSingle();
      if (!existing) {
        await supabase.from("membership_applications").insert({
          applicant_user_id: user.id,
          requested_category: requestedCategory as Database["public"]["Enums"]["membership_category"],
          relationship_description: relationshipDescription.trim().slice(0, 1200),
        });
      }
    }
  }

  return response;
}
