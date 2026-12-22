"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

const categories = [
  ["core_corbin", "Core Corbin"],
  ["spouse_partner", "Spouse / Partner"],
  ["descendant", "Descendant"],
  ["extended_family", "Extended family"],
  ["special_membership", "Special membership"],
] as const;
type MembershipCategory = (typeof categories)[number][0];

export default function ApplicationForm({ userId }: { userId: string }) {
  const router = useRouter();
  const [category, setCategory] = useState<MembershipCategory>("core_corbin");
  const [relationship, setRelationship] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (relationship.trim().length < 10) {
      setError("Please provide a little more detail about your family relationship.");
      return;
    }
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { error: insertError } = await supabase.from("membership_applications").insert({
      applicant_user_id: userId,
      requested_category: category,
      relationship_description: relationship.trim(),
      applicant_note: note.trim() || null,
    });
    setBusy(false);
    if (insertError) {
      setError(insertError.message.includes("duplicate") ? "An application is already on file." : "Your application could not be submitted. Please try again.");
      return;
    }
    router.push("/membership/apply");
    router.refresh();
  }

  return (
    <form className="cv-profile-form cv-application-form" onSubmit={handleSubmit}>
      <div className="cv-profile-section">
        <span className="eyebrow">01 / MEMBERSHIP CATEGORY</span>
        <label className="cv-profile-field">Select the category that best describes your relationship
          <select value={category} onChange={(event) => setCategory(event.target.value as MembershipCategory)} required>
            {categories.map(([value,label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className="cv-profile-section">
        <span className="eyebrow">02 / RELATIONSHIP</span>
        <label className="cv-profile-field">Describe your relationship to the family<textarea value={relationship} onChange={(event) => setRelationship(event.target.value)} rows={4} minLength={10} maxLength={1200} required /></label>
      </div>
      <div className="cv-profile-section">
        <span className="eyebrow">03 / ADDITIONAL CONTEXT</span>
        <label className="cv-profile-field">Optional note<textarea value={note} onChange={(event) => setNote(event.target.value)} rows={3} maxLength={1200} placeholder="Anything else membership reviewers should understand." /></label>
      </div>
      {error && <p className="cv-admin-error" role="alert">{error}</p>}
      <div className="cv-profile-actions"><button type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit application"}</button></div>
    </form>
  );
}
