import Link from "next/link";
import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
  return (
    <main className="wrap section cv-access-page">
      <div className="eyebrow">THE CORBIN FAMILY LEGACY / ACCOUNT REGISTRATION</div>
      <h1>Create your<br /><em>account.</em></h1>
      <p className="page-lead">Set up your account with a name, email address and password. After verifying your email, you can submit a separate membership application.</p>
      <section className="cv-access-intro">
        <div>
          <span className="eyebrow">NEW ACCOUNT</span>
          <h2>Get started.</h2>
          <RegisterForm />
        </div>
        <div className="cv-access-status">
          <span className="cv-status-dot" />
          <span>APPROVAL REQUIRED</span>
          <strong>Private access stays protected</strong>
          <small>Creating an account does not grant family membership. Private family, business, financial and governance areas remain restricted until membership approval and the correct permissions are in place.</small>
        </div>
      </section>
      <div className="cv-access-bottom">
        <p>Already have an account? <Link href="/login">Sign in</Link>.</p>
        <Link href="/">Return to The Corbin Family Legacy →</Link>
      </div>
    </main>
  );
}
