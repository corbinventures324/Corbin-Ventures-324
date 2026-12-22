"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";

type ProfileValues = {
  displayName: string;
  preferredName: string;
  city: string;
  region: string;
  country: string;
  bio: string;
  interests: string[];
  skills: string[];
  directoryVisibility: boolean;\n  generationLabel: string;\n  familyBranch: string;\n  dateOfBirth: string;
};

export default function ProfileEditor({ userId, initial }: { userId: string; initial: ProfileValues }) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  function update<K extends keyof ProfileValues>(key: K, value: ProfileValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!values.displayName.trim()) {
      setMessage("Please enter a display name.");
      return;
    }
    setSaving(true);
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.from("profiles").update({
      display_name: values.displayName.trim(),
      preferred_name: values.preferredName.trim() || null,
      city: values.city.trim() || null,
      region: values.region.trim() || null,
      country: values.country.trim() || null,
      bio: values.bio.trim() || null,
      interests: values.interests,
      skills: values.skills,
      directory_visibility: values.directoryVisibility,\n      generation_label: values.generationLabel.trim() || null,\n      family_branch: values.familyBranch.trim() || null,
    }).eq("id", userId);
    setSaving(false);
    setMessage(error ? "Your profile could not be saved. Please try again." : "Profile saved.");
  }

  return (
    <form className="cv-profile-form" onSubmit={handleSubmit}>
      <div className="cv-profile-section">
        <span className="eyebrow">01 / MEMBER IDENTITY</span>
        <div className="cv-profile-fields">
          <label className="cv-profile-field">Display name<input value={values.displayName} onChange={(event) => update("displayName", event.target.value)} maxLength={80} required /></label>
          <label className="cv-profile-field">Preferred name<input value={values.preferredName} onChange={(event) => update("preferredName", event.target.value)} maxLength={80} /></label>
        </div>
      </div>
      <div className="cv-profile-section">
        <span className="eyebrow">02 / GENERAL LOCATION</span>
        <div className="cv-profile-fields cv-profile-fields-three">
          <label className="cv-profile-field">City<input value={values.city} onChange={(event) => update("city", event.target.value)} maxLength={80} /></label>
          <label className="cv-profile-field">State / region<input value={values.region} onChange={(event) => update("region", event.target.value)} maxLength={80} /></label>
          <label className="cv-profile-field">Country<input value={values.country} onChange={(event) => update("country", event.target.value)} maxLength={80} /></label>
        </div>
      </div>
      <div className="cv-profile-section">
        <span className="eyebrow">03 / ABOUT YOU</span>
        <label className="cv-profile-field">Short introduction<textarea value={values.bio} onChange={(event) => update("bio", event.target.value)} rows={4} maxLength={500} placeholder="Share a little about your interests, experience or goals." /></label>
        <div className="cv-profile-fields">
          <label className="cv-profile-field">Skills, separated by commas<input value={values.skills.join(", ")} onChange={(event) => update("skills", event.target.value.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 20))} maxLength={300} /></label>
          <label className="cv-profile-field">Interests, separated by commas<input value={values.interests.join(", ")} onChange={(event) => update("interests", event.target.value.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 20))} maxLength={300} /></label>
        </div>
      </div>
      <div className="cv-profile-privacy">
        <div><span className="eyebrow">05 / DIRECTORY PRIVACY</span><h2>Appear in the family directory</h2><p>When enabled, active members can see the profile details above. Your email, phone number and date of birth are not shown.</p></div>
        <label className="cv-profile-toggle"><input type="checkbox" checked={values.directoryVisibility} onChange={(event) => update("directoryVisibility", event.target.checked)} /><span>{values.directoryVisibility ? "Visible to active members" : "Not listed"}</span></label>
      </div>
      <div className="cv-profile-actions"><button type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>{message && <p role="status">{message}</p>}</div>
    </form>
  );
}
