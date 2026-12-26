"use client";

import { useState, type FormEvent } from "react";

export default function ContactInquiryForm() {
  const [status,setStatus] = useState<"idle"|"sending"|"sent"|"error">("idle");
  const [message,setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");setMessage("");
    const formElement = event.currentTarget;\n    const data = new FormData(formElement);
    const payload = Object.fromEntries(data.entries());
    try {
      const response = await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      const result = await response.json();
      if(!response.ok) throw new Error(result.error || "Your inquiry could not be sent.");
      setStatus("sent");setMessage("Thank you. Your inquiry has been received.");
      formElement.reset();
    } catch(error) {
      setStatus("error");setMessage(error instanceof Error ? error.message : "Your inquiry could not be sent. Please try again.");
    }
  }
  return <form className="legacy-inquiry-form" onSubmit={submit}>
    <div className="legacy-form-grid">
      <label>FIRST NAME<input name="firstName" autoComplete="given-name" required maxLength={80} placeholder="Your first name" /></label>
      <label>LAST NAME<input name="lastName" autoComplete="family-name" required maxLength={80} placeholder="Your last name" /></label>
      <label>EMAIL ADDRESS<input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" /></label>
      <label>PHONE NUMBER<input name="phone" type="tel" autoComplete="tel" maxLength={40} placeholder="Optional" /></label>
      <label className="legacy-form-full">INQUIRY TYPE<select name="inquiryType" required defaultValue=""><option value="" disabled>Select an inquiry type</option><option>Family membership</option><option>Partnership</option><option>Community and philanthropy</option><option>Business and portfolio</option><option>General inquiry</option></select></label>
      <label className="legacy-form-full">YOUR MESSAGE<textarea name="message" required minLength={10} maxLength={5000} rows={6} placeholder="Tell us how we can help..." /></label>
    </div>
    <button className="legacy-form-submit" type="submit" disabled={status==="sending"}>{status==="sending"?"SENDING…":"SEND INQUIRY"} <span aria-hidden="true">↗</span></button>
    {message ? <p className={status==="sent"?"legacy-form-status":"legacy-form-error"} role={status==="sent"?"status":"alert"}>{message}</p> : null}
    <small>Information submitted through this form is used to respond to your inquiry. Please do not include confidential financial or personal records.</small>
  </form>;
}
