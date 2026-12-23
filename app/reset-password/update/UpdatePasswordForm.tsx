"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export default function UpdatePasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      await supabase.auth.signOut();
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to update your password. Request a new recovery link and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="cv-login-form" role="status">
        <h3>Password updated.</h3>
        <p>Your password has been changed. Sign in with your new password to continue.</p>
        <Link href="/login" className="cv-member-link">Continue to sign in →</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="cv-login-form">
      <label htmlFor="new-password">New password</label>
      <input id="new-password" type="password" autoComplete="new-password" minLength={10} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 10 characters" />
      <label htmlFor="confirm-new-password">Confirm new password</label>
      <input id="confirm-new-password" type="password" autoComplete="new-password" minLength={10} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Enter your password again" />
      <button type="submit" disabled={busy}>{busy ? "Updating password…" : "Save new password"}</button>
      {error && <p role="alert">{error}</p>}
      <small>Use a unique password of at least 10 characters.</small>
    </form>
  );
}
