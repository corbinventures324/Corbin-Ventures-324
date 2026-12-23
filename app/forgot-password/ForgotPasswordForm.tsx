"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { getAuthRedirectUrl } from "@/utils/auth-redirect";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSent(false);
    try {
      const supabase = createClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        { redirectTo: getAuthRedirectUrl("/auth/callback?next=/reset-password/update") },
      );
      if (resetError) throw resetError;
      setSent(true);
    } catch {
      setError("We could not process that request right now. Please check the address and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="cv-login-form" role="status">
        <h3>Check your inbox.</h3>
        <p>If an account exists for <strong>{email}</strong>, a password recovery link will be sent. Follow that link to choose a new password.</p>
        <p><a href="/login">Return to sign in</a></p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="cv-login-form">
      <label htmlFor="recovery-email">Email address</label>
      <input id="recovery-email" type="email" autoComplete="email" maxLength={254} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
      <button type="submit" disabled={busy}>{busy ? "Sending recovery link…" : "Send password recovery link"}</button>
      {error && <p role="alert">{error}</p>}
      <small>For security, the message does not reveal whether an account exists for that address.</small>
    </form>
  );
}
