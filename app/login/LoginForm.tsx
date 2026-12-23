"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (authError) throw authError;
      router.replace("/portal");
      router.refresh();
    } catch {
      setError("We could not sign you in with those details. Check your email and password, or reset your password if you have not set one yet.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="cv-login-form">
      <label htmlFor="member-email">Email address</label>
      <input id="member-email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
      <label htmlFor="member-password">Password</label>
      <input id="member-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
      <p className="cv-login-register"><Link href="/forgot-password">Forgot your password?</Link></p>
      <button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      {error && <p role="alert">{error}</p>}
      <small>Only approved, active family members can enter the private member environment.</small>
      <p className="cv-login-register">New to the platform? <Link href="/register">Create an account</Link>.</p>
    </form>
  );
}
