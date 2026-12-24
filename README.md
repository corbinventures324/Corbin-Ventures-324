# The Corbin Family Legacy

**One Family. One Vision. Multiple Generations. A Legacy Beyond Our Lifetime.**

The Corbin Family Legacy is a private, multigenerational family-enterprise platform. It coordinates family records, independent business ventures, capital stewardship, education, philanthropy, governance and continuity planning.

Corbin Ventures is one division within the larger platform—not the platform's public identity.

**Production:** https://corbin-ventures-corbin-ventures.vercel.app  
**Source:** https://github.com/corbinventures324/Corbin-Ventures-324

## Six divisions

| Division | Primary responsibility |
|---|---|
| Corbin Ventures | Business directory, operating ventures, entrepreneurship and performance |
| Corbin Capital | Real estate, land, investment and asset registers |
| Corbin NextGen | Age-guided learning, financial literacy, education and mentorship |
| Corbin Foundation | Scholarships, charitable programs and community impact |
| Corbin Family Office | Financial administration, estate-document metadata, insurance and succession planning |
| Corbin Family Council | Governance documents, meetings, family strategy and non-binding consultations |

## Platform capabilities

- Private sign-in and member onboarding; no public self-registration.
- Family member profiles, directory visibility, optional generation and branch labels.
- Family relationship requests, review workflow and personal milestones.
- Role-gated business portfolio, ownership-interest and capital-asset registers.
- Foundation program planning.
- NextGen course catalog, modules, lessons, enrollment and progress records.
- Private date-of-birth storage for age eligibility; guardian consent for learners under 18.
- Family Office document metadata, restricted PDF storage, short-lived signed access links, insurance records and succession-planning records.
- Family Council document registers, meeting planning and non-binding consultations.
- Existing executive administration and financial account/entry workspaces.
- Generational Wealth resource center with time-limited, source-verified bank and brokerage promotions, financial-institution education, business-structure guides, and financial fluency tools.

## Architecture and security

- Next.js App Router and TypeScript.
- Supabase Auth, PostgreSQL, Storage and row-level security (RLS).
- Role and active-membership checks are enforced in the database as well as in page navigation.
- Relationship records do not establish legal kinship or guardianship.
- Membership does not establish company ownership, voting rights, employment or inheritance.
- Ownership, asset values and insurance/estate records require explicit evidence and reviewer metadata before being marked verified.
- Verified business, ownership and valuation records are locked from ordinary client updates; corrections require controlled administrative review.
- The Family Vault is private, PDF-only and limited to 10 MB per file. Do not store passwords, government identifiers, full account numbers or credentials.
- Council consultations are non-binding. A consultation response is not a vote or legal resolution.
- The $100M+ ambition is a long-term target, not a statement of current family wealth or net worth.

## Local development

Requirements: Node.js 22 and npm.

1. Install dependencies with `npm install`.
2. Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in a local `.env.local` file using the intended Supabase project's public client values.
3. Run `npm run dev`.
4. Run `npm run lint`, `npx tsc --noEmit` and `npm run build` before merging changes.

Never commit `.env.local`, service-role keys, database passwords, JWT secrets, private family data or private documents.

## Database operations

See [supabase/README.md](supabase/README.md) for the current live migration ledger, schema snapshot and production safety notes. The live project has 63 applied migrations at the time of this update. The repository did not previously contain the complete historical migration SQL; do not run `supabase db push`, `db reset` or a baseline migration against production until the historical source has been recovered or a reviewed baseline has been prepared and reconciled.

`types/database.types.ts` is generated from the live public schema and is a review/type reference. It is not currently wired into the existing Supabase client wrappers; application-wide generic typing is being held back until SDK compatibility is tested without breaking the build.

## Deployment and onboarding status

The Vercel project is linked to the GitHub repository. Recent production deployment API calls are currently rate-limited by the connected Hobby team's 24-hour deployment cap. A previously built deployment is ready, but commits newer than that deployment need a fresh production build and promotion once Vercel permits it.

The Supabase project currently has no Auth users, active family memberships or role assignments. The founding Principal account must be created in Supabase Auth first. Only then can active membership and the Principal role be assigned and an authenticated end-to-end test completed.

The codebase intentionally contains no fabricated family financial values, ownership percentages, legal statuses, approved Constitution or binding voting rules.
