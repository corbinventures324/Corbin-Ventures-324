const AUTH_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://corbin-ventures.vercel.app";

/**
 * Build email-auth redirects from the canonical production origin by default.
 * This prevents confirmation and recovery emails from pointing to localhost
 * when a user starts the flow from a local development session.
 */
export function getAuthRedirectUrl(path: string) {
  return new URL(path, AUTH_SITE_URL).toString();
}
