"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { getAuthRedirectUrl } from "@/utils/auth-redirect";

export default function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSent(false);

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      setBusy(false);
      return;
    }

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          emailRedirectTo: getAuthRedirectUrl("/auth/callback?next=/portal"),
          data: { full_name: name.trim() },
        },
      });
      if (authError) throw authError;

      if (data.session) {
        window.location.assign("/portal");
        return;
      }
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to create your account. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="cv-login-form" role="status">
        <h3>Check your email.</h3>
        <p>If this address is eligible for a new account, a verification link will arrive at <strong>{email}</strong>. Confirm your email address to finish creating your account.</p>
        <p>Already have an account? <Link href="/login">Sign in</Link> or <Link href="/forgot-password">reset your password</Link>.</p>
        <p>After verification, submit your separate membership application. Private access remains restricted until approval.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="cv-login-form">
      <label htmlFor="registration-name">Full name</label>
      <input id="registration-name" type="text" autoComplete="name" maxLength={120} required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" />
      <label htmlFor="registration-email">Email address</label>
      <input id="registration-email" type="email" autoComplete="email" maxLength={254} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
      <label htmlFor="registration-password">Create password</label>
      <input id="registration-password" type="password" autoComplete="new-password" minLength={10} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 10 characters" />
      <label htmlFor="registration-confirm-password">Confirm password</label>
      <input id="registration-confirm-password" type="password" autoComplete="new-password" minLength={10} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Enter your password again" />
      <button type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
      {error && <p role="alert">{error}</p>}
      <small>Use a unique password of at least 10 characters. Never share your password with another person.</small>
    </form>
  );
}
