import { PageHeader } from "@/components/LegacyDesign";
import ContactInquiryForm from "./ContactInquiryForm";

export default function ContactPage() {
  return <main className="wrap section">
    <PageHeader index="07" eyebrow="CONTACT & INQUIRY" title={<>Start a conversation.<br /><em>Build with purpose.</em></>} lead="For questions, partnership ideas, membership inquiries or community initiatives, send a note to The Corbin Family Legacy." />
    <section className="legacy-contact-layout">
      <div className="legacy-contact-copy"><div className="eyebrow">A SHARED PURPOSE</div><h2>Thoughtful conversations create meaningful opportunities.</h2><p>Tell us a little about your inquiry and the right member of the family enterprise can follow up.</p><div className="legacy-contact-detail"><span>01 / MEMBERSHIP</span><strong>Family access and participation</strong></div><div className="legacy-contact-detail"><span>02 / PARTNERSHIPS</span><strong>Community, business and institutional relationships</strong></div><div className="legacy-contact-detail"><span>03 / GENERAL INQUIRIES</span><strong>Questions about our purpose and divisions</strong></div></div>
      <div className="legacy-contact-form-card"><div className="eyebrow">SEND AN INQUIRY</div><h2>How can we help?</h2><ContactInquiryForm /></div>
    </section>
  </main>;
}
