# Corbin Ventures — Governance Center implementation brief

**Branch:** `feature/governance-center-foundation`  
**Scope:** First UI increment; existing database structures reused.  
**Status:** Foundational overview only. No binding votes or Council appointments are activated.

## Constitution rules reflected in the interface

- Five Council seats.
- Eligibility: direct Corbin descendants aged 18 or older.
- Founder nominates the initial five-person slate, including the Founding Seat.
- Family approval: 75% of valid votes cast.
- The family appoints the Chairperson from among seated Council members.
- One vote per Council member.
- Six-year simultaneous terms.
- Reappointment eligible; no fixed term limit.
- Spouses are advisory participants without automatic Council voting rights.
- Standing committees: Finance & Treasury; Investment & Acquisitions; Governance & Compliance; Legacy & Succession; Education & NextGen; Business Development.

## Existing Supabase foundations

The project already contains:
- `council_documents` — versioned governance document register.
- `council_meetings` — meeting schedules, visibility and minutes.
- `council_consultations` and `council_consultation_responses` — non-binding family feedback.
- `governance_decisions` — governance decision records.

These existing structures should be extended, not duplicated. The consultations remain explicitly non-binding and must never be treated as Council votes or quorum.

## Required next backend phase

Create a separate, reviewed Supabase migration for:
1. A Council term-cycle record and five uniquely numbered seats.
2. Council member appointments linked to active family profiles and the verified descendant eligibility process.
3. Nomination and family-approval ballot records with an immutable electorate snapshot and 75% approval rule.
4. Chairperson appointment records.
5. Council motions and one immutable vote per eligible Council member per motion.
6. Recusal records and reserved-matter threshold enforcement.
7. Committee charters and appointments.
8. Append-only governance audit events.

### Security requirements

- Row Level Security on every exposed governance table.
- Never use user-editable profile metadata for authorization.
- Validate active membership, direct-descendant category and adult eligibility server-side.
- Do not infer descent from a display label; use verified family membership and reviewed relationship evidence.
- Council voting eligibility must derive from an active appointment, not portal administrator status.
- Spouses/advisors must not inherit Council vote permissions.
- Require one vote per eligible voter; prevent recused members from voting.
- Preserve an audit record for nominations, ballot publication, votes, approval, appointments, recusal and resolution publication.
- Platform administrators do not automatically receive institutional voting authority.
- Keep existing document/meeting management permission checks and tighten them only through a separately reviewed policy migration.

## UI and workflow acceptance tests

1. A non-member cannot access the protected Council route.
2. An active family member can view only material permitted by the existing document RLS policy.
3. No Council seat appears appointed until a valid appointment record exists.
4. A family consultation is visibly labeled non-binding.
5. The interface does not permit or imply binding votes before the ballot backend exists.
6. Council terms share one cycle identifier and common dates.
7. An expired or suspended member cannot cast a vote.
8. A spouse/advisor cannot cast a Council vote by virtue of advisory status.
9. Each Council member can cast at most one vote per motion.
10. All binding outcomes are calculated server-side and leave an immutable audit trail.

## Release sequence

- **Phase 1:** Governance overview UI and current Council workspace integration (this PR).
- **Phase 2:** Appointment, committee, nomination, motion, vote and audit schema with RLS.
- **Phase 3:** Secure ballot and approval workflows; no live family voting until tests pass.
- **Phase 4:** Connect formal constitutional document versions and ratification evidence.
- **Phase 5:** Acceptance testing, preview review, then deployment under the existing Corbin Ventures Vercel project.

No production schema migration, member appointment, family vote, environment-variable change, billing change or production deployment is part of Phase 1.
