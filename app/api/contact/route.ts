export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CORBIN_CONTACT_TO;
  const from = process.env.CORBIN_CONTACT_FROM;
  if (!apiKey || !to || !from) {
    return Response.json({ error: "The inquiry inbox is not configured yet. Please try again later." }, { status: 503 });
  }
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const firstName = String(body.firstName ?? "").trim().slice(0,80);
  const lastName = String(body.lastName ?? "").trim().slice(0,80);
  const email = String(body.email ?? "").trim().slice(0,254);
  const phone = String(body.phone ?? "").trim().slice(0,40);
  const inquiryType = String(body.inquiryType ?? "").trim().slice(0,80);
  const message = String(body.message ?? "").trim().slice(0,5000);
  if (!firstName || !lastName || !/^\S+@\S+\.\S+$/.test(email) || !inquiryType || message.length < 10) {
    return Response.json({ error: "Please complete all required fields with a valid email address." }, { status: 400 });
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: email,
      subject: `Corbin Family Legacy inquiry: ${inquiryType}`,
      text: `Name: ${firstName} ${lastName}\nEmail: ${email}\nPhone: ${phone || "Not provided"}\nInquiry type: ${inquiryType}\n\nMessage:\n${message}`
    })
  });
  if (!response.ok) return Response.json({ error: "We could not deliver your inquiry at this time. Please try again later." }, { status: 502 });
  return Response.json({ ok: true });
}
