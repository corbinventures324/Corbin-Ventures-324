export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      academy_schools: {
        Row: {
          created_at: string
          description: string
          id: string
          is_published: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          is_published?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_published?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      announcements: {
        Row: {
          audience: string
          body: string
          created_at: string
          created_by: string | null
          id: string
          published_at: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          audience?: string
          body: string
          created_at?: string
          created_by?: string | null
          id?: string
          published_at?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          audience?: string
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          published_at?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          id: number
          metadata: NonNullable<Json>
          resource_id: string | null
          resource_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          id?: never
          metadata?: NonNullable<Json>
          resource_id?: string | null
          resource_type: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          id?: never
          metadata?: NonNullable<Json>
          resource_id?: string | null
          resource_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      business_entities: {
        Row: {
          business_status: string
          created_at: string
          created_by: string | null
          display_name: string
          division_key: string
          entity_type: string
          id: string
          jurisdiction: string | null
          legal_name: string | null
          private_notes: string | null
          public_summary: string | null
          updated_at: string
          updated_by: string | null
          verification_note: string | null
          verification_status: string
          verified_at: string | null
          verified_by: string | null
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          business_status?: string
          created_at?: string
          created_by?: string | null
          display_name: string
          division_key?: string
          entity_type?: string
          id?: string
          jurisdiction?: string | null
          legal_name?: string | null
          private_notes?: string | null
          public_summary?: string | null
          updated_at?: string
          updated_by?: string | null
          verification_note?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          website_url?: string | null
        }
        Update: {
          business_status?: string
          created_at?: string
          created_by?: string | null
          display_name?: string
          division_key?: string
          entity_type?: string
          id?: string
          jurisdiction?: string | null
          legal_name?: string | null
          private_notes?: string | null
          public_summary?: string | null
          updated_at?: string
          updated_by?: string | null
          verification_note?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_entities_division_key_fkey"
            columns: ["division_key"]
            isOneToOne: false
            referencedRelation: "family_divisions"
            referencedColumns: ["division_key"]
          },
        ]
      }
      capital_assets: {
        Row: {
          acquired_on: string | null
          asset_name: string
          asset_status: string
          asset_type: string
          created_at: string
          created_by: string | null
          currency_code: string
          description: string | null
          disposed_on: string | null
          division_key: string
          evidence_note: string | null
          id: string
          legal_owner_label: string | null
          location_label: string | null
          related_business_entity_id: string | null
          updated_at: string
          updated_by: string | null
          valuation_amount: number | null
          valuation_basis: string | null
          valuation_date: string | null
          valuation_status: string
          valuation_verified_at: string | null
          valuation_verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          acquired_on?: string | null
          asset_name: string
          asset_status?: string
          asset_type: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          description?: string | null
          disposed_on?: string | null
          division_key?: string
          evidence_note?: string | null
          id?: string
          legal_owner_label?: string | null
          location_label?: string | null
          related_business_entity_id?: string | null
          updated_at?: string
          updated_by?: string | null
          valuation_amount?: number | null
          valuation_basis?: string | null
          valuation_date?: string | null
          valuation_status?: string
          valuation_verified_at?: string | null
          valuation_verified_by?: string | null
        }
        Update: {
          acquired_on?: string | null
          asset_name?: string
          asset_status?: string
          asset_type?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          description?: string | null
          disposed_on?: string | null
          division_key?: string
          evidence_note?: string | null
          id?: string
          legal_owner_label?: string | null
          location_label?: string | null
          related_business_entity_id?: string | null
          updated_at?: string
          updated_by?: string | null
          valuation_amount?: number | null
          valuation_basis?: string | null
          valuation_date?: string | null
          valuation_status?: string
          valuation_verified_at?: string | null
          valuation_verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "capital_assets_division_key_fkey"
            columns: ["division_key"]
            isOneToOne: false
            referencedRelation: "family_divisions"
            referencedColumns: ["division_key"]
          },
          {
            foreignKeyName: "capital_assets_related_business_entity_id_fkey"
            columns: ["related_business_entity_id"]
            isOneToOne: false
            referencedRelation: "business_entities"
            referencedColumns: ["id"]
          },
        ]
      }
      council_consultation_responses: {
        Row: {
          comments: string | null
          consultation_id: string
          id: string
          respondent_user_id: string
          response_value: string
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          comments?: string | null
          consultation_id: string
          id?: string
          respondent_user_id: string
          response_value: string
          submitted_at?: string
        }
        Update: {
          comments?: string | null
          consultation_id?: string
          id?: string
          respondent_user_id?: string
          response_value?: string
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "council_consultation_responses_consultation_id_fkey"
            columns: ["consultation_id"]
            isOneToOne: false
            referencedRelation: "council_consultations"
            referencedColumns: ["id"]
          },
        ]
      }
      council_consultations: {
        Row: {
          closes_at: string | null
          consultation_status: string
          created_at: string
          created_by: string | null
          id: string
          opens_at: string | null
          published_at: string | null
          published_by: string | null
          question: string
          response_options: string[]
          results_summary: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          closes_at?: string | null
          consultation_status?: string
          created_at?: string
          created_by?: string | null
          id?: string
          opens_at?: string | null
          published_at?: string | null
          published_by?: string | null
          question: string
          response_options?: string[]
          results_summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          closes_at?: string | null
          consultation_status?: string
          created_at?: string
          created_by?: string | null
          id?: string
          opens_at?: string | null
          published_at?: string | null
          published_by?: string | null
          question?: string
          response_options?: string[]
          results_summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      council_documents: {
        Row: {
          approval_reference: string | null
          approved_at: string | null
          approved_by: string | null
          created_at: string
          document_status: string
          document_type: string
          effective_on: string | null
          full_text: string | null
          id: string
          review_due_on: string | null
          submitted_by: string | null
          summary: string
          title: string
          updated_at: string
          version_number: number
        }
        ComputedFields: never
        Insert: {
          approval_reference?: string | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          document_status?: string
          document_type: string
          effective_on?: string | null
          full_text?: string | null
          id?: string
          review_due_on?: string | null
          submitted_by?: string | null
          summary: string
          title: string
          updated_at?: string
          version_number?: number
        }
        Update: {
          approval_reference?: string | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          document_status?: string
          document_type?: string
          effective_on?: string | null
          full_text?: string | null
          id?: string
          review_due_on?: string | null
          submitted_by?: string | null
          summary?: string
          title?: string
          updated_at?: string
          version_number?: number
        }
        Relationships: []
      }
      council_meetings: {
        Row: {
          agenda: string | null
          created_at: string
          created_by: string | null
          ends_at: string | null
          id: string
          location_label: string | null
          meeting_status: string
          meeting_type: string
          minutes_summary: string | null
          starts_at: string | null
          title: string
          updated_at: string
          updated_by: string | null
          visibility: string
        }
        ComputedFields: never
        Insert: {
          agenda?: string | null
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          location_label?: string | null
          meeting_status?: string
          meeting_type?: string
          minutes_summary?: string | null
          starts_at?: string | null
          title: string
          updated_at?: string
          updated_by?: string | null
          visibility?: string
        }
        Update: {
          agenda?: string | null
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          location_label?: string | null
          meeting_status?: string
          meeting_type?: string
          minutes_summary?: string | null
          starts_at?: string | null
          title?: string
          updated_at?: string
          updated_by?: string | null
          visibility?: string
        }
        Relationships: []
      }
      course_enrollments: {
        Row: {
          completed_at: string | null
          course_id: string
          enrolled_at: string
          id: string
          progress_percent: number
          status: Database["public"]["Enums"]["enrollment_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          course_id: string
          enrolled_at?: string
          id?: string
          progress_percent?: number
          status?: Database["public"]["Enums"]["enrollment_status"]
          user_id: string
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          enrolled_at?: string
          id?: string
          progress_percent?: number
          status?: Database["public"]["Enums"]["enrollment_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_enrollments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      course_modules: {
        Row: {
          course_id: string
          created_at: string
          id: string
          sort_order: number
          summary: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          id?: string
          sort_order?: number
          summary?: string | null
          title: string
        }
        Update: {
          course_id?: string
          created_at?: string
          id?: string
          sort_order?: number
          summary?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          created_at: string
          description: string | null
          estimated_hours: number | null
          id: string
          instructor_guide_path: string | null
          learning_objectives: string[]
          max_age: number
          min_age: number
          school_id: string
          slug: string
          status: Database["public"]["Enums"]["course_status"]
          summary: string
          title: string
          updated_at: string
          workbook_path: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          estimated_hours?: number | null
          id?: string
          instructor_guide_path?: string | null
          learning_objectives?: string[]
          max_age: number
          min_age: number
          school_id: string
          slug: string
          status?: Database["public"]["Enums"]["course_status"]
          summary: string
          title: string
          updated_at?: string
          workbook_path?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          estimated_hours?: number | null
          id?: string
          instructor_guide_path?: string | null
          learning_objectives?: string[]
          max_age?: number
          min_age?: number
          school_id?: string
          slug?: string
          status?: Database["public"]["Enums"]["course_status"]
          summary?: string
          title?: string
          updated_at?: string
          workbook_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "courses_school_id_fkey"
            columns: ["school_id"]
            isOneToOne: false
            referencedRelation: "academy_schools"
            referencedColumns: ["id"]
          },
        ]
      }
      enterprise_initiatives: {
        Row: {
          created_at: string
          created_by: string
          id: string
          initiative: string
          objective: string
          owner_user_id: string | null
          status: string
          target_date: string | null
          updated_at: string
          venture_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          initiative: string
          objective: string
          owner_user_id?: string | null
          status?: string
          target_date?: string | null
          updated_at?: string
          venture_name: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          initiative?: string
          objective?: string
          owner_user_id?: string | null
          status?: string
          target_date?: string | null
          updated_at?: string
          venture_name?: string
        }
        Relationships: []
      }
      estate_documents: {
        Row: {
          created_at: string
          created_by: string | null
          custodian_label: string | null
          document_reference: string | null
          document_title: string
          document_type: string
          evidence_note: string | null
          file_size_bytes: number | null
          id: string
          last_reviewed_on: string | null
          mime_type: string | null
          next_review_due: string | null
          original_file_name: string | null
          record_owner_user_id: string
          record_status: string
          storage_object_path: string | null
          updated_at: string
          updated_by: string | null
          verification_status: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          custodian_label?: string | null
          document_reference?: string | null
          document_title: string
          document_type: string
          evidence_note?: string | null
          file_size_bytes?: number | null
          id?: string
          last_reviewed_on?: string | null
          mime_type?: string | null
          next_review_due?: string | null
          original_file_name?: string | null
          record_owner_user_id: string
          record_status?: string
          storage_object_path?: string | null
          updated_at?: string
          updated_by?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          custodian_label?: string | null
          document_reference?: string | null
          document_title?: string
          document_type?: string
          evidence_note?: string | null
          file_size_bytes?: number | null
          id?: string
          last_reviewed_on?: string | null
          mime_type?: string | null
          next_review_due?: string | null
          original_file_name?: string | null
          record_owner_user_id?: string
          record_status?: string
          storage_object_path?: string | null
          updated_at?: string
          updated_by?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      events: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          category: string
          created_at: string
          description: string
          ends_at: string | null
          id: string
          is_virtual: boolean
          location: string | null
          registration_url: string | null
          starts_at: string
          status: string
          submitted_by: string | null
          title: string
          updated_at: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          category: string
          created_at?: string
          description: string
          ends_at?: string | null
          id?: string
          is_virtual?: boolean
          location?: string | null
          registration_url?: string | null
          starts_at: string
          status?: string
          submitted_by?: string | null
          title: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          category?: string
          created_at?: string
          description?: string
          ends_at?: string | null
          id?: string
          is_virtual?: boolean
          location?: string | null
          registration_url?: string | null
          starts_at?: string
          status?: string
          submitted_by?: string | null
          title?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_submitted_by_fkey"
            columns: ["submitted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      family_divisions: {
        Row: {
          created_at: string
          display_order: number
          division_key: string
          focus_areas: string[]
          is_active: boolean
          name: string
          summary: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order: number
          division_key: string
          focus_areas?: string[]
          is_active?: boolean
          name: string
          summary: string
        }
        Update: {
          created_at?: string
          display_order?: number
          division_key?: string
          focus_areas?: string[]
          is_active?: boolean
          name?: string
          summary?: string
        }
        Relationships: []
      }
      family_memberships: {
        Row: {
          approved_at: string | null
          category: Database["public"]["Enums"]["membership_category"]
          created_at: string
          id: string
          joined_at: string | null
          relationship_description: string | null
          status: Database["public"]["Enums"]["membership_status"]
          updated_at: string
          user_id: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          category: Database["public"]["Enums"]["membership_category"]
          created_at?: string
          id?: string
          joined_at?: string | null
          relationship_description?: string | null
          status?: Database["public"]["Enums"]["membership_status"]
          updated_at?: string
          user_id: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          approved_at?: string | null
          category?: Database["public"]["Enums"]["membership_category"]
          created_at?: string
          id?: string
          joined_at?: string | null
          relationship_description?: string | null
          status?: Database["public"]["Enums"]["membership_status"]
          updated_at?: string
          user_id?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "family_memberships_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_memberships_verified_by_fkey"
            columns: ["verified_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      family_milestones: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          milestone_date: string | null
          milestone_type: string
          subject_user_id: string | null
          title: string
          updated_at: string
          visibility: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          milestone_date?: string | null
          milestone_type: string
          subject_user_id?: string | null
          title: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          milestone_date?: string | null
          milestone_type?: string
          subject_user_id?: string | null
          title?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_milestones_subject_user_id_fkey"
            columns: ["subject_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      family_relationships: {
        Row: {
          created_at: string
          created_by: string
          id: string
          notes: string | null
          person_id: string
          related_person_id: string
          relationship_type: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          notes?: string | null
          person_id: string
          related_person_id: string
          relationship_type: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          notes?: string | null
          person_id?: string
          related_person_id?: string
          relationship_type?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_relationships_person_id_fkey"
            columns: ["person_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_relationships_related_person_id_fkey"
            columns: ["related_person_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_accounts: {
        Row: {
          account_name: string
          account_type: string
          created_at: string
          created_by: string
          currency_code: string
          id: string
          institution_label: string | null
          is_active: boolean
          opening_balance: number
          owner_user_id: string | null
          scope: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_name: string
          account_type?: string
          created_at?: string
          created_by: string
          currency_code?: string
          id?: string
          institution_label?: string | null
          is_active?: boolean
          opening_balance?: number
          owner_user_id?: string | null
          scope: string
          updated_at?: string
        }
        Update: {
          account_name?: string
          account_type?: string
          created_at?: string
          created_by?: string
          currency_code?: string
          id?: string
          institution_label?: string | null
          is_active?: boolean
          opening_balance?: number
          owner_user_id?: string | null
          scope?: string
          updated_at?: string
        }
        Relationships: []
      }
      financial_entries: {
        Row: {
          account_id: string
          amount: number
          category: string
          created_at: string
          created_by: string
          description: string
          entry_date: string
          entry_type: string
          id: string
          memo: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount: number
          category: string
          created_at?: string
          created_by: string
          description: string
          entry_date?: string
          entry_type: string
          id?: string
          memo?: string | null
        }
        Update: {
          account_id?: string
          amount?: number
          category?: string
          created_at?: string
          created_by?: string
          description?: string
          entry_date?: string
          entry_type?: string
          id?: string
          memo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_entries_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      foundation_programs: {
        Row: {
          beneficiary_scope: string
          created_at: string
          created_by: string | null
          currency_code: string
          ends_on: string | null
          evidence_note: string | null
          id: string
          lifecycle_status: string
          program_type: string
          starts_on: string | null
          summary: string | null
          target_budget: number | null
          title: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          beneficiary_scope?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          ends_on?: string | null
          evidence_note?: string | null
          id?: string
          lifecycle_status?: string
          program_type?: string
          starts_on?: string | null
          summary?: string | null
          target_budget?: number | null
          title: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          beneficiary_scope?: string
          created_at?: string
          created_by?: string | null
          currency_code?: string
          ends_on?: string | null
          evidence_note?: string | null
          id?: string
          lifecycle_status?: string
          program_type?: string
          starts_on?: string | null
          summary?: string | null
          target_budget?: number | null
          title?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      governance_decisions: {
        Row: {
          created_at: string
          created_by: string
          decided_at: string | null
          decided_by: string | null
          decision_area: string
          decision_owner: string | null
          id: string
          review_on: string | null
          status: string
          summary: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          decided_at?: string | null
          decided_by?: string | null
          decision_area: string
          decision_owner?: string | null
          id?: string
          review_on?: string | null
          status?: string
          summary: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          decided_at?: string | null
          decided_by?: string | null
          decision_area?: string
          decision_owner?: string | null
          id?: string
          review_on?: string | null
          status?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      insurance_policies: {
        Row: {
          annual_premium: number | null
          beneficiary_notes: string | null
          carrier_name: string | null
          coverage_amount: number | null
          coverage_end: string | null
          coverage_start: string | null
          created_at: string
          created_by: string | null
          currency_code: string
          evidence_note: string | null
          id: string
          insured_user_id: string | null
          policy_owner_user_id: string
          policy_reference_last4: string | null
          policy_status: string
          policy_type: string
          renewal_date: string | null
          updated_at: string
          updated_by: string | null
          verification_status: string
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          annual_premium?: number | null
          beneficiary_notes?: string | null
          carrier_name?: string | null
          coverage_amount?: number | null
          coverage_end?: string | null
          coverage_start?: string | null
          created_at?: string
          created_by?: string | null
          currency_code?: string
          evidence_note?: string | null
          id?: string
          insured_user_id?: string | null
          policy_owner_user_id: string
          policy_reference_last4?: string | null
          policy_status?: string
          policy_type: string
          renewal_date?: string | null
          updated_at?: string
          updated_by?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          annual_premium?: number | null
          beneficiary_notes?: string | null
          carrier_name?: string | null
          coverage_amount?: number | null
          coverage_end?: string | null
          coverage_start?: string | null
          created_at?: string
          created_by?: string | null
          currency_code?: string
          evidence_note?: string | null
          id?: string
          insured_user_id?: string | null
          policy_owner_user_id?: string
          policy_reference_last4?: string | null
          policy_status?: string
          policy_type?: string
          renewal_date?: string | null
          updated_at?: string
          updated_by?: string | null
          verification_status?: string
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      lesson_progress: {
        Row: {
          completed_at: string | null
          id: string
          lesson_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          id?: string
          lesson_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          id?: string
          lesson_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lesson_progress_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "lessons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lesson_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lessons: {
        Row: {
          activity_markdown: string | null
          content_markdown: string
          created_at: string
          duration_minutes: number | null
          id: string
          module_id: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_markdown?: string | null
          content_markdown?: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          module_id: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          activity_markdown?: string | null
          content_markdown?: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          module_id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_applications: {
        Row: {
          applicant_note: string | null
          applicant_user_id: string
          created_at: string
          id: string
          relationship_description: string
          requested_category: Database["public"]["Enums"]["membership_category"]
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          sponsor_user_id: string | null
          status: Database["public"]["Enums"]["membership_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          applicant_note?: string | null
          applicant_user_id: string
          created_at?: string
          id?: string
          relationship_description: string
          requested_category: Database["public"]["Enums"]["membership_category"]
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sponsor_user_id?: string | null
          status?: Database["public"]["Enums"]["membership_status"]
          updated_at?: string
        }
        Update: {
          applicant_note?: string | null
          applicant_user_id?: string
          created_at?: string
          id?: string
          relationship_description?: string
          requested_category?: Database["public"]["Enums"]["membership_category"]
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sponsor_user_id?: string | null
          status?: Database["public"]["Enums"]["membership_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_applications_applicant_user_id_fkey"
            columns: ["applicant_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_applications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "membership_applications_sponsor_user_id_fkey"
            columns: ["sponsor_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_invitations: {
        Row: {
          accepted_at: string | null
          category: Database["public"]["Enums"]["membership_category"]
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          revoked_at: string | null
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          category: Database["public"]["Enums"]["membership_category"]
          created_at?: string
          email: string
          expires_at: string
          id?: string
          invited_by: string
          revoked_at?: string | null
          token_hash: string
        }
        Update: {
          accepted_at?: string | null
          category?: Database["public"]["Enums"]["membership_category"]
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          revoked_at?: string | null
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      nextgen_age_pathways: {
        Row: {
          development_status: string
          display_order: number
          label: string
          max_age: number | null
          min_age: number
          pathway_key: string
          summary: string
        }
        ComputedFields: never
        Insert: {
          development_status?: string
          display_order: number
          label: string
          max_age?: number | null
          min_age: number
          pathway_key: string
          summary: string
        }
        Update: {
          development_status?: string
          display_order?: number
          label?: string
          max_age?: number | null
          min_age?: number
          pathway_key?: string
          summary?: string
        }
        Relationships: []
      }
      nextgen_guardian_consents: {
        Row: {
          consent_scope: string[]
          consent_statement: string
          consent_version: string
          consented_at: string
          created_at: string
          guardian_user_id: string
          id: string
          learner_user_id: string
          revoked_at: string | null
          revoked_by: string | null
        }
        ComputedFields: never
        Insert: {
          consent_scope?: string[]
          consent_statement: string
          consent_version: string
          consented_at?: string
          created_at?: string
          guardian_user_id: string
          id?: string
          learner_user_id: string
          revoked_at?: string | null
          revoked_by?: string | null
        }
        Update: {
          consent_scope?: string[]
          consent_statement?: string
          consent_version?: string
          consented_at?: string
          created_at?: string
          guardian_user_id?: string
          id?: string
          learner_user_id?: string
          revoked_at?: string | null
          revoked_by?: string | null
        }
        Relationships: []
      }
      opportunities: {
        Row: {
          application_url: string | null
          category: string
          city: string | null
          cost_max: number | null
          cost_min: number | null
          cost_note: string | null
          country: string
          created_at: string
          created_by: string | null
          credential: string | null
          deadline_on: string | null
          description: string | null
          employer: string | null
          eligibility: string | null
          ends_on: string | null
          employment_type: string | null
          experience_level: string | null
          expires_at: string | null
          featured: boolean
          id: string
          last_verified_at: string | null
          listing_kind: string
          location_type: string
          max_age: number | null
          min_age: number | null
          modality: string | null
          pay_max: number | null
          pay_min: number | null
          pay_period: string | null
          region: string | null
          school_friendly: boolean
          schedule: string | null
          source_name: string | null
          source_url: string | null
          starts_on: string | null
          status: string
          summary: string
          title: string
          updated_at: string
        }
        Insert: {
          application_url?: string | null
          category: string
          city?: string | null
          cost_max?: number | null
          cost_min?: number | null
          cost_note?: string | null
          country?: string
          created_at?: string
          created_by?: string | null
          credential?: string | null
          deadline_on?: string | null
          description?: string | null
          employer?: string | null
          eligibility?: string | null
          ends_on?: string | null
          employment_type?: string | null
          experience_level?: string | null
          expires_at?: string | null
          featured?: boolean
          id?: string
          last_verified_at?: string | null
          listing_kind?: string
          location_type?: string
          max_age?: number | null
          min_age?: number | null
          modality?: string | null
          pay_max?: number | null
          pay_min?: number | null
          pay_period?: string | null
          region?: string | null
          school_friendly?: boolean
          schedule?: string | null
          source_name?: string | null
          source_url?: string | null
          starts_on?: string | null
          status?: string
          summary: string
          title: string
          updated_at?: string
        }
        Update: {
          application_url?: string | null
          category?: string
          city?: string | null
          cost_max?: number | null
          cost_min?: number | null
          cost_note?: string | null
          country?: string
          created_at?: string
          created_by?: string | null
          credential?: string | null
          deadline_on?: string | null
          description?: string | null
          employer?: string | null
          eligibility?: string | null
          ends_on?: string | null
          employment_type?: string | null
          experience_level?: string | null
          expires_at?: string | null
          featured?: boolean
          id?: string
          last_verified_at?: string | null
          listing_kind?: string
          location_type?: string
          max_age?: number | null
          min_age?: number | null
          modality?: string | null
          pay_max?: number | null
          pay_min?: number | null
          pay_period?: string | null
          region?: string | null
          school_friendly?: boolean
          schedule?: string | null
          source_name?: string | null
          source_url?: string | null
          starts_on?: string | null
          status?: string
          summary?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      ownership_interests: {
        Row: {
          business_entity_id: string
          created_at: string
          created_by: string | null
          effective_from: string | null
          effective_through: string | null
          evidence_note: string | null
          holder_entity_id: string | null
          holder_kind: string
          holder_label: string | null
          holder_user_id: string | null
          id: string
          interest_type: string
          ownership_percentage: number | null
          reviewed_at: string | null
          reviewed_by: string | null
          updated_at: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          business_entity_id: string
          created_at?: string
          created_by?: string | null
          effective_from?: string | null
          effective_through?: string | null
          evidence_note?: string | null
          holder_entity_id?: string | null
          holder_kind: string
          holder_label?: string | null
          holder_user_id?: string | null
          id?: string
          interest_type?: string
          ownership_percentage?: number | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          verification_status?: string
        }
        Update: {
          business_entity_id?: string
          created_at?: string
          created_by?: string | null
          effective_from?: string | null
          effective_through?: string | null
          evidence_note?: string | null
          holder_entity_id?: string | null
          holder_kind?: string
          holder_label?: string | null
          holder_user_id?: string | null
          id?: string
          interest_type?: string
          ownership_percentage?: number | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          updated_at?: string
          verification_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ownership_interests_business_entity_id_fkey"
            columns: ["business_entity_id"]
            isOneToOne: false
            referencedRelation: "business_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_interests_holder_entity_id_fkey"
            columns: ["holder_entity_id"]
            isOneToOne: false
            referencedRelation: "business_entities"
            referencedColumns: ["id"]
          },
        ]
      }
      private_profile_details: {
        Row: {
          created_at: string
          date_of_birth: string | null
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date_of_birth?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          date_of_birth?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_path: string | null
          bio: string | null
          city: string | null
          contact_visibility: boolean
          country: string | null
          created_at: string
          date_of_birth: string | null
          directory_visibility: boolean
          display_name: string | null
          family_branch: string | null
          generation_label: string | null
          id: string
          interests: string[]
          phone: string | null
          preferred_name: string | null
          region: string | null
          skills: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          bio?: string | null
          city?: string | null
          contact_visibility?: boolean
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          directory_visibility?: boolean
          display_name?: string | null
          family_branch?: string | null
          generation_label?: string | null
          id: string
          interests?: string[]
          phone?: string | null
          preferred_name?: string | null
          region?: string | null
          skills?: string[]
          updated_at?: string
        }
        Update: {
          avatar_path?: string | null
          bio?: string | null
          city?: string | null
          contact_visibility?: boolean
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          directory_visibility?: boolean
          display_name?: string | null
          family_branch?: string | null
          generation_label?: string | null
          id?: string
          interests?: string[]
          phone?: string | null
          preferred_name?: string | null
          region?: string | null
          skills?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      risk_register: {
        Row: {
          created_at: string
          created_by: string
          description: string
          id: string
          likelihood: number
          mitigation_plan: string | null
          owner_user_id: string | null
          review_on: string | null
          risk_category: string
          severity: number
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description: string
          id?: string
          likelihood: number
          mitigation_plan?: string | null
          owner_user_id?: string | null
          review_on?: string | null
          risk_category: string
          severity: number
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          likelihood?: number
          mitigation_plan?: string | null
          owner_user_id?: string | null
          review_on?: string | null
          risk_category?: string
          severity?: number
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      role_assignments: {
        Row: {
          expires_at: string | null
          granted_at: string
          granted_by: string | null
          id: string
          role: Database["public"]["Enums"]["portal_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expires_at?: string | null
          granted_at?: string
          granted_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["portal_role"]
          user_id: string
        }
        Update: {
          expires_at?: string | null
          granted_at?: string
          granted_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["portal_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_assignments_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_assignments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      succession_plans: {
        Row: {
          business_entity_id: string | null
          created_at: string
          created_by: string | null
          current_holder_label: string | null
          id: string
          plan_status: string
          proposed_successor_label: string | null
          proposed_successor_user_id: string | null
          readiness_status: string
          review_due_on: string | null
          role_or_function: string
          summary: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_entity_id?: string | null
          created_at?: string
          created_by?: string | null
          current_holder_label?: string | null
          id?: string
          plan_status?: string
          proposed_successor_label?: string | null
          proposed_successor_user_id?: string | null
          readiness_status?: string
          review_due_on?: string | null
          role_or_function: string
          summary?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          business_entity_id?: string | null
          created_at?: string
          created_by?: string | null
          current_holder_label?: string | null
          id?: string
          plan_status?: string
          proposed_successor_label?: string | null
          proposed_successor_user_id?: string | null
          readiness_status?: string
          review_due_on?: string | null
          role_or_function?: string
          summary?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "succession_plans_business_entity_id_fkey"
            columns: ["business_entity_id"]
            isOneToOne: false
            referencedRelation: "business_entities"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_activate_membership: {
        Args: { p_member_user_id: string }
        Returns: undefined
      }
      admin_grant_role: {
        Args: {
          p_expires_at?: string
          p_role: Database["public"]["Enums"]["portal_role"]
          p_user_id: string
        }
        Returns: string
      }
      admin_list_membership_activation_queue: {
        Args: Record<PropertyKey, never>
        Returns: {
          approved_at: string
          member_category: string
          member_name: string
          member_user_id: string
          relationship_description: string
        }[]
      }
      admin_list_membership_applications: {
        Args: Record<PropertyKey, never>
        Returns: {
          applicant_name: string
          applicant_note: string
          applicant_user_id: string
          application_id: string
          application_status: string
          relationship_description: string
          requested_category: string
          review_note: string
          sponsor_name: string
          submitted_at: string
        }[]
      }
      admin_review_event: {
        Args: { p_approved: boolean; p_event_id: string }
        Returns: undefined
      }
      admin_review_membership_application: {
        Args: {
          p_application_id: string
          p_decision: string
          p_review_note?: string
        }
        Returns: undefined
      }
      admin_revoke_role: {
        Args: { p_assignment_id: string }
        Returns: undefined
      }
      admin_save_announcement: {
        Args: {
          p_announcement_id?: string
          p_audience: string
          p_body: string
          p_status: string
          p_title: string
        }
        Returns: string
      }
      admin_save_course: {
        Args: {
          p_course_id?: string
          p_description: string
          p_estimated_hours: number
          p_learning_objectives: string[]
          p_max_age: number
          p_min_age: number
          p_school_id: string
          p_slug: string
          p_status: string
          p_summary: string
          p_title: string
        }
        Returns: string
      }
      admin_save_event: {
        Args: {
          p_category: string
          p_description: string
          p_ends_at?: string
          p_event_id?: string
          p_is_virtual: boolean
          p_location?: string
          p_registration_url?: string
          p_starts_at: string
          p_title: string
          p_visibility: string
        }
        Returns: string
      }
      admin_save_lesson: {
        Args: {
          p_activity_markdown: string
          p_content_markdown: string
          p_duration_minutes: number
          p_lesson_id?: string
          p_module_id: string
          p_sort_order: number
          p_title: string
        }
        Returns: string
      }
      admin_save_module: {
        Args: {
          p_course_id: string
          p_module_id?: string
          p_sort_order: number
          p_summary: string
          p_title: string
        }
        Returns: string
      }
      admin_save_opportunity: {
        Args: {
          p_category: string
          p_description: string
          p_opportunity_id?: string
          p_status: string
          p_summary: string
          p_title: string
        }
        Returns: string
      }
      current_user_has_any_role: {
        Args: { p_roles: Database["public"]["Enums"]["portal_role"][] }
        Returns: boolean
      }
    }
    Enums: {
      course_status: "draft" | "published" | "archived"
      enrollment_status:
        | "not_started"
        | "in_progress"
        | "completed"
        | "withdrawn"
      membership_category:
        | "core_corbin"
        | "spouse_partner"
        | "descendant"
        | "extended_family"
        | "special_membership"
      membership_status:
        | "invited"
        | "application_pending"
        | "under_review"
        | "approved"
        | "active"
        | "suspended"
        | "declined"
        | "revoked"
      portal_role:
        | "principal"
        | "executive_leadership"
        | "family_administrator"
        | "finance_administrator"
        | "governance_administrator"
        | "family_member"
        | "youth_member"
        | "business_manager"
        | "advisor"
        | "nextgen_coordinator"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      course_status: ["draft", "published", "archived"],
      enrollment_status: [
        "not_started",
        "in_progress",
        "completed",
        "withdrawn",
      ],
      membership_category: [
        "core_corbin",
        "spouse_partner",
        "descendant",
        "extended_family",
        "special_membership",
      ],
      membership_status: [
        "invited",
        "application_pending",
        "under_review",
        "approved",
        "active",
        "suspended",
        "declined",
        "revoked",
      ],
      portal_role: [
        "principal",
        "executive_leadership",
        "family_administrator",
        "finance_administrator",
        "governance_administrator",
        "family_member",
        "youth_member",
        "business_manager",
        "advisor",
        "nextgen_coordinator",
      ],
    },
  },
} as const
