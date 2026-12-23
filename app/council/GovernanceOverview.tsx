"use client";

const seats = [
  { number: "01", title: "Founding seat", detail: "Intended for the founder", status: "Pending family ratification", tone: "founder" },
  { number: "02", title: "Council seat", detail: "Founder nomination and family approval", status: "Unappointed", tone: "open" },
  { number: "03", title: "Council seat", detail: "Founder nomination and family approval", status: "Unappointed", tone: "open" },
  { number: "04", title: "Council seat", detail: "Founder nomination and family approval", status: "Unappointed", tone: "open" },
  { number: "05", title: "Council seat", detail: "Founder nomination and family approval", status: "Unappointed", tone: "open" },
];

const committees = [
  { number: "01", name: "Finance & Treasury", description: "Financial oversight, reserves, budgets, reporting and capital stewardship." },
  { number: "02", name: "Investment & Acquisitions", description: "Evaluate investments, acquisitions, real estate and new asset opportunities." },
  { number: "03", name: "Governance & Compliance", description: "Maintain policies, appointment records, disclosures, controls and accountability." },
  { number: "04", name: "Legacy & Succession", description: "Protect institutional history, leadership continuity and succession planning." },
  { number: "05", name: "Education & NextGen", description: "Develop education, financial literacy, mentorship and future leadership." },
  { number: "06", name: "Business Development", description: "Coordinate subsidiary performance, partnerships and responsible expansion." },
];

const rules = [
  { value: "5", label: "Council seats", detail: "One vote per seated member" },
  { value: "6 years", label: "Council term", detail: "All five seats share one term cycle" },
  { value: "75%", label: "Family approval", detail: "Founding slate and Chairperson appointment" },
  { value: "4 of 5", label: "Reserved decisions", detail: "Two-thirds threshold on a full Council" },
];

const adoptionSteps = [
  "Circulate the Constitution and bylaws for a 30-day family review.",
  "Founder nominates the five-person founding Council slate, including the Founding Seat.",
  "Eligible adult descendants review and vote on the founding slate.",
  "Ratify the Constitution using the adopted family approval threshold.",
  "Family appoints the Chairperson from among seated Council members.",
  "Council appoints officers, adopts committee charters and begins its first cycle.",
];

export default function GovernanceOverview() {
  return (
    <section className="cv-gov-overview" aria-labelledby="cv-gov-title">
      <div className="cv-gov-hero">
        <div className="cv-gov-hero-top">
          <span className="cv-section-label">THE CORBIN FAMILY CONSTITUTION</span>
          <span className="cv-gov-draft-status">FOUNDING DRAFT · AWAITING RATIFICATION</span>
        </div>
        <h2 id="cv-gov-title">A clear structure for a lasting institution.</h2>
        <p>The proposed framework places family stewardship, equal Council voting, responsible leadership and continuity at the center of Corbin Ventures.</p>
        <div className="cv-gov-principles">
          <span>Family-led governance</span>
          <span>Equal Council votes</span>
          <span>Six-year common term</span>
          <span>Advisory spousal participation</span>
        </div>
      </div>

      <div className="cv-gov-stat-grid" aria-label="Founding governance rules">
        {rules.map((rule) => (
          <article className="cv-gov-stat" key={rule.label}>
            <strong>{rule.value}</strong>
            <span>{rule.label}</span>
            <small>{rule.detail}</small>
          </article>
        ))}
      </div>

      <div className="cv-gov-block">
        <div className="cv-gov-section-heading">
          <div>
            <span className="cv-section-label">GOVERNING COUNCIL</span>
            <h3>Five seats. One standard.</h3>
          </div>
          <p>Eligible adult Corbin descendants, age 18 or older. Spouses may advise but do not automatically hold Council voting rights.</p>
        </div>
        <div className="cv-gov-seat-grid">
          {seats.map((seat) => (
            <article className={`cv-gov-seat cv-gov-seat-${seat.tone}`} key={seat.number}>
              <span className="cv-gov-seat-number">SEAT {seat.number}</span>
              <h4>{seat.title}</h4>
              <p>{seat.detail}</p>
              <span className="cv-gov-seat-status">{seat.status}</span>
            </article>
          ))}
        </div>
        <p className="cv-gov-caution">No Council appointments have been recorded here. The founder's initial seat and all other nominations remain subject to the founding family approval process.</p>
      </div>

      <div className="cv-gov-block">
        <div className="cv-gov-section-heading">
          <div>
            <span className="cv-section-label">STANDING COMMITTEES</span>
            <h3>Six areas of institutional stewardship.</h3>
          </div>
          <p>Each committee operates under a written charter and authority delegated by the Governing Council.</p>
        </div>
        <div className="cv-gov-committee-grid">
          {committees.map((committee) => (
            <article className="cv-gov-committee" key={committee.number}>
              <span>{committee.number} / COMMITTEE</span>
              <h4>{committee.name}</h4>
              <p>{committee.description}</p>
              <small>Chair and membership pending appointment</small>
            </article>
          ))}
        </div>
      </div>

      <div className="cv-gov-two-column">
        <section className="cv-gov-rule-panel">
          <span className="cv-section-label">COUNCIL DECISION RULES</span>
          <h3>How decisions are approved.</h3>
          <dl>
            <div><dt>Quorum</dt><dd>3 of 5 filled seats</dd></div>
            <div><dt>Ordinary decisions</dt><dd>Simple majority of votes cast</dd></div>
            <div><dt>Reserved matters</dt><dd>At least 4 of 5 filled seats</dd></div>
            <div><dt>Constitutional amendments</dt><dd>At least 4 of 5 filled seats</dd></div>
            <div><dt>Member removal</dt><dd>At least 2/3 of remaining eligible members</dd></div>
          </dl>
          <p>Each seated Council member has one vote. Wealth, ownership percentage, seniority and financial contribution do not increase voting power.</p>
        </section>

        <section className="cv-gov-rule-panel">
          <span className="cv-section-label">FAMILY APPROVAL</span>
          <h3>The family retains its founding voice.</h3>
          <dl>
            <div><dt>Eligible electorate</dt><dd>Adult Corbin descendants, age 18+</dd></div>
            <div><dt>Approval threshold</dt><dd>75% of valid votes cast</dd></div>
            <div><dt>Founding slate</dt><dd>Founder nominates; family approves</dd></div>
            <div><dt>Chairperson</dt><dd>Appointed by family from seated Council</dd></div>
            <div><dt>Reappointment</dt><dd>Eligible; no fixed term limit</dd></div>
          </dl>
          <p>A participation quorum above one-half of the eligible electorate is included in the draft adoption procedure and must be confirmed before the family vote.</p>
        </section>
      </div>

      <div className="cv-gov-block cv-gov-adoption">
        <div className="cv-gov-section-heading">
          <div>
            <span className="cv-section-label">FOUNDING ADOPTION PROCESS</span>
            <h3>From draft to formally adopted framework.</h3>
          </div>
          <p>The Constitution remains a draft until the family completes its approval process and the adoption record is signed.</p>
        </div>
        <ol>
          {adoptionSteps.map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, "0")}</span><p>{step}</p></li>)}
        </ol>
      </div>

      <div className="cv-gov-integrity-note" role="note">
        <strong>Governance status and system boundary</strong>
        <p>This overview is informational and does not appoint Council members, conduct a binding vote, establish quorum, or ratify the Constitution. The existing Family Council consultation tool remains non-binding. A formal voting workflow must be implemented and security-tested before it is used for constitutional or Council decisions.</p>
      </div>
    </section>
  );
}
