import Link from "next/link";
import ForgotPasswordForm from "./ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <main className="wrap section cv-access-page">
      <div className="eyebrow">THE CORBIN FAMILY LEGACY / ACCOUNT RECOVERY</div>
      <h1>Reset your<br /><em>password.</em></h1>
      <p className="page-lead">Enter the email address associated with your account. We will send a secure link to choose a new password.</p>
      <section className="cv-access-intro">
        <div>
          <span className="eyebrow">PASSWORD RECOVERY</span>
          <h2>Get back into your account.</h2>
          <ForgotPasswordForm />
        </div>
        <div className="cv-access-status">
          <span className="cv-status-dot" />
          <span>ACCOUNT SECURITY</span>
          <strong>Private recovery link</strong>
          <small>The link is sent by email and can only be used to complete the password recovery process.</small>
        </div>
      </section>
      <div className="cv-access-bottom">
        <p>Remembered your password? <Link href="/login">Return to sign in</Link>.</p>
        <Link href="/">Return to The Corbin Family Legacy →</Link>
      </div>
    </main>
  );
}
