import Link from "next/link";
import RegisterForm from "./RegisterForm";

export default function RegisterPage() {
  return <main className="wrap section cv-access-page">
    <div className="eyebrow">THE CORBIN FAMILY LEGACY / ACCOUNT REGISTRATION</div>
    <h1>Start with an introduction.<br/><em>Membership follows review.</em></h1>
    <p className="page-lead">Anyone may create a platform account. Every new applicant must verify their email and submit a membership application. Account creation does not grant family membership or access to private records.</p>
    <section className="cv-access-intro">
      <div><span className="eyebrow">NEW ACCOUNT</span><h2>Introduce yourself.</h2><p>Tell us how you are connected to the Corbin family. An authorized family administrator will review your application.</p><RegisterForm /></div>
      <div className="cv-access-status"><span className="cv-status-dot"/><span>APPROVAL REQUIRED</span><strong>Private access stays restricted</strong><small>Unapproved applicants can sign in to check their application status, but cannot enter protected family, business, financial or governance areas.</small></div>
    </section>
    <div className="cv-access-bottom"><p>Already registered? <Link href="/login">Sign in</Link>.</p><Link href="/">Return to The Corbin Family Legacy →</Link></div>
  </main>;
}
