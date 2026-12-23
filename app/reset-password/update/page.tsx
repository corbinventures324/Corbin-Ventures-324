import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import UpdatePasswordForm from "./UpdatePasswordForm";

export default async function UpdatePasswordPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <main className="wrap section cv-access-page">
      <div className="eyebrow">THE CORBIN FAMILY LEGACY / ACCOUNT SECURITY</div>
      <h1>Choose a new<br /><em>password.</em></h1>
      <p className="page-lead">Set a new password for your Corbin family platform account.</p>
      <section className="cv-access-intro">
        <div>
          <span className="eyebrow">PASSWORD RECOVERY</span>
          {user ? (
            <>
              <h2>Update your password.</h2>
              <UpdatePasswordForm />
            </>
          ) : (
            <>
              <h2>This recovery link is no longer active.</h2>
              <p>Request a fresh password recovery email and open the newest link from your inbox.</p>
              <Link href="/forgot-password" className="cv-member-link">Request another recovery link →</Link>
            </>
          )}
        </div>
        <div className="cv-access-status">
          <span className="cv-status-dot" />
          <span>ACCOUNT SECURITY</span>
          <strong>Protected password update</strong>
          <small>Your password is managed securely by the platform authentication service.</small>
        </div>
      </section>
    </main>
  );
}
