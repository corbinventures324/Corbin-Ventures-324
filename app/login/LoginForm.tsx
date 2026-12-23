"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setSent(false);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOtp({
        email: email.trim().toLowerCase(),
        options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/auth/callback?next=/portal` },
      });
      if (authError) throw authError;
      setSent(true);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to send sign-in link. Please try again."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="cv-login-form">
    <label htmlFor="member-email">Email address</label>
    <input id="member-email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" />
    <button type="submit" disabled={busy}>{busy ? "Sending secure link…" : "Send secure sign-in link"}</button>
    {sent && <p role="status">If an account exists for this address, a sign-in link has been sent. Check your inbox.</p>}
    {error && <p role="alert">{error}</p>}
    <small>Only approved, active family members can enter the private member environment.</small>
    <p className="cv-login-register">New to the family platform? <Link href="/register">Create an account and apply for membership</Link>.</p>
  </form>;
}
