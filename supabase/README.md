# Supabase database inventory

Project: `kwvvvuszpdgawgjatwnw` (us-east-1, PostgreSQL 17)
Last checked: 2026-12-24

The live migration history contains 63 applied migrations. The SQL files under `supabase/migrations/` are exact source-history copies recovered from the database migration ledger. Use them as the versioned source of truth for future reviewed schema changes.

| Version | Migration |
|---|---|
| `20261221212019` | `corbin_ventures_foundation` |
| `20261221212116` | `seed_nextgen_academy_catalog` |
| `20261221212229` | `restrict_academy_to_active_members` |
| `20261221230843` | `revoke_public_rls_auto_enable_execution` |
| `20261221232425` | `phase1_member_content_policies` |
| `20261222141928` | `phase2_member_directory_privacy` |
| `20261222142120` | `phase2_finalize_profile_column_permissions` |
| `20261222142559` | `phase3_admin_workspace_and_publish_controls` |
| `20261222142913` | `phase3_admin_invoker_rls_hardening` |
| `20261222142933` | `phase3_consolidate_profile_read_policy` |
| `20261222143109` | `phase3_secure_member_application_submission` |
| `20261222143212` | `phase3_lock_application_table_to_authenticated_users` |
| `20261222144002` | `phase4_learning_executive_finance_foundation` |
| `20261222144133` | `phase4_seed_nextgen_curriculum` |
| `20261222144749` | `phase4_seed_nextgen_lesson_content` |
| `20261222144905` | `phase4_index_executive_finance_foreign_keys` |
| `20261222150218` | `phase1_family_identity_relationships_and_milestones` |
| `20261222150701` | `phase2_divisions_business_portfolio_and_capital_registers` |
| `20261222150932` | `phase2_foundation_program_register` |
| `20261222150959` | `phase1_require_active_member_relationship_targets` |
| `20261222151205` | `phase2_tighten_record_verification_and_index_access` |
| `20261222151340` | `phase2_add_entity_verification_evidence_and_index` |
| `20261222151504` | `phase3_nextgen_age_pathways_private_profile_and_guardian_consent` |
| `20261222151753` | `phase3_require_active_guardian_for_consent_revocation` |
| `20261222151957` | `phase2_require_full_valuation_evidence_for_verification` |
| `20261222152120` | `phase4_family_office_estate_insurance_succession_registers` |
| `20261222152131` | `phase4_add_estate_document_verification_audit` |
| `20261222152403` | `phase5_family_council_documents_meetings_and_consultations` |
| `20261222152413` | `phase5_family_council_documents_meetings_nonbinding_consultations` |
| `20261222152602` | `phase4_private_estate_document_vault_and_missing_fk_indexes` |
| `20261222152709` | `phase5_membership_boundaries_and_council_immutability` |
| `20261222152946` | `phase3_expand_nextgen_course_age_bounds` |
| `20261222153034` | `phase3_nextgen_money_choices_young_learners` |
| `20261222153045` | `phase3_nextgen_ownership_capital_and_career_growth` |
| `20261222153056` | `phase3_nextgen_family_enterprise_stewardship_curriculum` |
| `20261222153113` | `phase5_consolidate_council_on_existing_governance_schema` |
| `20261222153206` | `phase3_enforce_age_and_guardian_access_through_lesson_content` |
| `20261222153427` | `phase2_seed_unverified_venture_brand_directory` |
| `20261222153637` | `phase4_validate_succession_successor_membership_in_rls` |
| `20261222153741` | `phase2_lock_verified_business_capital_and_stewardship_records` |
| `20261222153909` | `phase1_require_active_membership_for_all_privileged_roles_and_expand_course_rpc` |
| `20261222154058` | `phase5_principal_role_management_with_expiry_and_membership_controls` |
| `20261222154113` | `phase5_break_role_policy_recursion_with_principal_boolean_helper` |
| `20261222154128` | `phase5_require_active_membership_for_principal_admin_read_helper` |
| `20261222154211` | `phase5_allow_principal_reactivation_of_nonprincipal_role_assignments` |
| `20261222154331` | `phase5_move_principal_rls_helper_to_private_schema` |
| `20261222154809` | `phase1_grant_profile_generation_and_branch_columns` |
| `20261222154827` | `phase3_align_guardian_consent_with_requester_relationship_direction` |
| `20261222155119` | `phase1_lock_relationship_review_to_single_pending_transition` |
| `20261222155849` | `phase3_align_admin_rpc_optional_fields_with_generated_types` |
| `20261222162359` | `phase6_family_history_archive` |
| `20261222162536` | `phase6_allow_owner_cleanup_orphaned_family_history_uploads` |
| `20261223183449` | `open_registration_approval_and_founder_bootstrap` |
| `20261223212215` | `make_published_nextgen_courses_publicly_accessible` |
| `20261223212228` | `remove_course_age_gates_keep_minor_progress_consent` |
| `20261223212349` | `publish_nextgen_age_pathway_guidance` |
| `20261224140932` | `nextgen_career_job_board_public_access` |
| `20261224140944` | `seed_initial_nextgen_career_listings` |
| `20261224141042` | `separate_public_and_admin_opportunity_read_policies` |
| `20261224141618` | `expand_nextgen_opportunities_for_lifelong_learning` |
| `20261224142137` | `add_brightpoint_college_and_apprenticeship_resources` |
| `20261224144824` | `expand_opportunities_for_all_generations` |
| `20261224145512` | `add_generational_wealth_financial_promotions` |

## Schema source and deployment safety

- `types/database.types.ts` is generated from the current live public schema and describes the current PostgREST-visible table and enum types.
- The 63 historical SQL files were restored from `supabase_migrations.schema_migrations.statements` and stored with their recorded version and migration name.
- Before running a future `supabase db push`, compare local and remote migration versions and review the proposed diff. Never reset or recreate the production database from a client workflow.
- All client-facing public tables should retain row-level security. The `audit_logs` and `membership_invitations` tables are intentionally sealed and have no client policies.
- Never commit Supabase service-role keys, database passwords, JWT signing secrets, or private family data.

## Architecture boundaries

Family membership, family relationship labels, legal guardianship, company ownership, voting authority, employment, inheritance and estate administration are separate concepts. Verified financial or ownership records require source evidence and reviewer identity. Unverified business directory entries are not legal proof of ownership.


## Public opportunity directory

The public opportunity directory is backed by `public.opportunities`. Published, unexpired listings can be read by signed-out visitors; insert/update controls remain restricted to approved family administration roles. Supported listing kinds include jobs, internships, apprenticeships, career programs, HBCU events and admissions opportunities, college courses, trade training, business programs, lifelong learning, youth programs, and financial promotions.

The all-generations seed includes local Greater Richmond resources and a small number of age-specific programs. Provider age requirements, dates, costs, and registration availability must be reconfirmed on each official source before a family member acts on a listing.


## Generational Wealth resource center

The `/legacy` route is the public Generational Wealth education center. It combines time-limited bank and brokerage promotions, educational comparisons of financial institution types, business-structure guides, entity-formation steps, practical financial fluency lessons, and regulator/registry links.

Financial promotions use the `financial_promotion` listing kind in `public.opportunities`. Public readers see only published listings whose expiration timestamp is in the future. Authorized administrators can add offers through the executive administration workspace. Each listing should include the official source URL, terms summary, eligibility, expiration date, and a verified date. Listings are informational, not endorsements; provider terms remain controlling. Expired offers are hidden automatically.
