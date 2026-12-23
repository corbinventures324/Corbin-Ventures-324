"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export default function RegisterForm() {
  const [email,setEmail]=useState("");
  const [name,setName]=useState("");
  const [relationship,setRelationship]=useState("");
  const [category,setCategory]=useState("descendant");
  const [sent,setSent]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setSent(false);
    try {
      const supabase=createClient();
      const {error:authError}=await supabase.auth.signInWithOtp({
        email:email.trim().toLowerCase(),
        options:{
          shouldCreateUser:true,
          emailRedirectTo:`${window.location.origin}/auth/callback?next=/portal`,
          data:{full_name:name.trim(),registration_category:category,registration_relationship:relationship.trim()}
        }
      });
      if(authError) throw authError;
      setSent(true);
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to start registration. Please try again."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="cv-login-form">
    <label htmlFor="registration-name">Full name</label>
    <input id="registration-name" type="text" autoComplete="name" maxLength={120} required value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name"/>
    <label htmlFor="registration-email">Email address</label>
    <input id="registration-email" type="email" autoComplete="email" maxLength={254} required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/>
    <label htmlFor="registration-category">How are you connected to the family?</label>
    <select id="registration-category" value={category} onChange={e=>setCategory(e.target.value)} required>
      <option value="core_corbin">Core Corbin family</option>
      <option value="descendant">Corbin descendant</option>
      <option value="spouse_partner">Spouse or partner</option>
      <option value="extended_family">Extended family</option>
      <option value="special_membership">Other / special membership request</option>
    </select>
    <label htmlFor="registration-relationship">Briefly describe your connection</label>
    <textarea id="registration-relationship" value={relationship} onChange={e=>setRelationship(e.target.value)} required minLength={10} maxLength={1200} rows={4} placeholder="Describe your family connection or reason for requesting membership."/>
    <button type="submit" disabled={busy}>{busy ? "Preparing secure registration…" : "Create account and verify email"}</button>
    {sent && <p role="status">Check your email for a secure verification link. Your account will remain pending review until your membership application is approved.</p>}
    {error && <p role="alert">{error}</p>}
    <small>Submitting an application does not guarantee membership. Do not include passwords, government identifiers or sensitive financial information.</small>
  </form>;
}
