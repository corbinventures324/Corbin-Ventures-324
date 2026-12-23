import Link from "next/link";
import LoginForm from "./LoginForm";

export default function Login() {
  return (
    <main className="wrap section cv-access-page">
      <div className="eyebrow">THE CORBIN FAMILY LEGACY / PRIVATE ENVIRONMENT</div>
      <h1>Welcome<br /> <em>back.</em></h1>
      <p className="page-lead">Sign in to continue to the Corbin family platform.</p>
      <section className="cv-access-intro">
        <div>
          <span className="eyebrow">MEMBER ACCESS</span>
          <h2>Sign in to your account.</h2>
          <LoginForm />
        </div>
        <div className="cv-access-status">
          <span className="cv-status-dot" />
          <span>PRIVATE ENVIRONMENT</span>
          <strong>Membership approval remains separate</strong>
          <small>Signing in verifies your identity. Access to private family resources still requires an active membership and the appropriate permissions.</small>
        </div>
      </section>
      <div className="cv-access-bottom">
        <p>New here? <Link href="/register">Create an account</Link>.</p>
        <Link href="/">Return to The Corbin Family Legacy <span aria-hidden="true">→</span></Link>
      </div>
    </main>
  );
}
