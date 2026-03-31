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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          created_at: string
          description: string
          id: string
          status: Database["public"]["Enums"]["activity_status"]
          updated_at: string
          work_package_id: string
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          status?: Database["public"]["Enums"]["activity_status"]
          updated_at?: string
          work_package_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          status?: Database["public"]["Enums"]["activity_status"]
          updated_at?: string
          work_package_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_work_package_id_fkey"
            columns: ["work_package_id"]
            isOneToOne: false
            referencedRelation: "work_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_review_configuration: {
        Row: {
          auto_action: string | null
          check_name: string
          confidence_threshold: number | null
          created_at: string | null
          created_by: string | null
          custom_rules: Json | null
          enabled: boolean | null
          id: string
          organization_id: string | null
          severity: string | null
          updated_at: string | null
        }
        Insert: {
          auto_action?: string | null
          check_name: string
          confidence_threshold?: number | null
          created_at?: string | null
          created_by?: string | null
          custom_rules?: Json | null
          enabled?: boolean | null
          id?: string
          organization_id?: string | null
          severity?: string | null
          updated_at?: string | null
        }
        Update: {
          auto_action?: string | null
          check_name?: string
          confidence_threshold?: number | null
          created_at?: string | null
          created_by?: string | null
          custom_rules?: Json | null
          enabled?: boolean | null
          id?: string
          organization_id?: string | null
          severity?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_review_configuration_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      anbieter: {
        Row: {
          afa_rate: number | null
          ansprechpartner: string | null
          category: Database["public"]["Enums"]["panel_category"] | null
          contract_end_date: string | null
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          id: string
          invitation_emails: string[] | null
          logo_url: string | null
          mandate_count: number | null
          name: string
          next_review_due: string | null
          notes_internal: string | null
          onboarding_completed: boolean | null
          onboarding_date: string | null
          organization_id: string | null
          preferred_supplier: boolean | null
          relationship_owner_user_id: string | null
          risk_rating:
            | Database["public"]["Enums"]["supplier_risk_rating"]
            | null
          size_desc: string | null
          specialties: Json | null
          updated_at: string
        }
        Insert: {
          afa_rate?: number | null
          ansprechpartner?: string | null
          category?: Database["public"]["Enums"]["panel_category"] | null
          contract_end_date?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          id?: string
          invitation_emails?: string[] | null
          logo_url?: string | null
          mandate_count?: number | null
          name: string
          next_review_due?: string | null
          notes_internal?: string | null
          onboarding_completed?: boolean | null
          onboarding_date?: string | null
          organization_id?: string | null
          preferred_supplier?: boolean | null
          relationship_owner_user_id?: string | null
          risk_rating?:
            | Database["public"]["Enums"]["supplier_risk_rating"]
            | null
          size_desc?: string | null
          specialties?: Json | null
          updated_at?: string
        }
        Update: {
          afa_rate?: number | null
          ansprechpartner?: string | null
          category?: Database["public"]["Enums"]["panel_category"] | null
          contract_end_date?: string | null
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          id?: string
          invitation_emails?: string[] | null
          logo_url?: string | null
          mandate_count?: number | null
          name?: string
          next_review_due?: string | null
          notes_internal?: string | null
          onboarding_completed?: boolean | null
          onboarding_date?: string | null
          organization_id?: string | null
          preferred_supplier?: boolean | null
          relationship_owner_user_id?: string | null
          risk_rating?:
            | Database["public"]["Enums"]["supplier_risk_rating"]
            | null
          size_desc?: string | null
          specialties?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "anbieter_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      anbieter_profiles: {
        Row: {
          anbieter_id: string
          created_at: string | null
          id: string
          profile_content: string | null
          updated_at: string | null
        }
        Insert: {
          anbieter_id: string
          created_at?: string | null
          id?: string
          profile_content?: string | null
          updated_at?: string | null
        }
        Update: {
          anbieter_id?: string
          created_at?: string | null
          id?: string
          profile_content?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "anbieter_profiles_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: true
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
        ]
      }
      anbieter_rate_cards: {
        Row: {
          anbieter_id: string
          created_at: string | null
          created_by: string | null
          hourly_rate: number
          id: string
          jurisdiction: Database["public"]["Enums"]["european_country"]
          matter_type: string
          organization_id: string | null
          seniority_level: Database["public"]["Enums"]["seniority_level"]
          updated_at: string | null
        }
        Insert: {
          anbieter_id: string
          created_at?: string | null
          created_by?: string | null
          hourly_rate: number
          id?: string
          jurisdiction: Database["public"]["Enums"]["european_country"]
          matter_type: string
          organization_id?: string | null
          seniority_level: Database["public"]["Enums"]["seniority_level"]
          updated_at?: string | null
        }
        Update: {
          anbieter_id?: string
          created_at?: string | null
          created_by?: string | null
          hourly_rate?: number
          id?: string
          jurisdiction?: Database["public"]["Enums"]["european_country"]
          matter_type?: string
          organization_id?: string | null
          seniority_level?: Database["public"]["Enums"]["seniority_level"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "anbieter_rate_cards_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anbieter_rate_cards_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      anbieter_rfp_boards: {
        Row: {
          access_token: string
          anbieter_id: string
          board_data: Json
          created_at: string
          id: string
          rfp_id: string
          status: string
          total_festpreis_amount: number | null
          updated_at: string
        }
        Insert: {
          access_token?: string
          anbieter_id: string
          board_data?: Json
          created_at?: string
          id?: string
          rfp_id: string
          status?: string
          total_festpreis_amount?: number | null
          updated_at?: string
        }
        Update: {
          access_token?: string
          anbieter_id?: string
          board_data?: Json
          created_at?: string
          id?: string
          rfp_id?: string
          status?: string
          total_festpreis_amount?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      annual_budgets: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string
          deleted_at: string | null
          deleted_by: string | null
          fiscal_year: number
          id: string
          notes: string | null
          organization_id: string
          status: string
          total_budget: number
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by: string
          deleted_at?: string | null
          deleted_by?: string | null
          fiscal_year: number
          id?: string
          notes?: string | null
          organization_id: string
          status?: string
          total_budget?: number
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          deleted_by?: string | null
          fiscal_year?: number
          id?: string
          notes?: string | null
          organization_id?: string
          status?: string
          total_budget?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "annual_budgets_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      annual_review_meetings: {
        Row: {
          action_items: Json | null
          agenda_items: Json | null
          anbieter_id: string
          attendees_buyer: Json | null
          attendees_supplier: Json | null
          budget_forecast: Json | null
          challenges_discussed: string | null
          created_at: string
          created_by: string
          documents_shared: Json | null
          future_collaboration_plans: string | null
          id: string
          key_achievements: string | null
          meeting_date: string
          meeting_notes: string | null
          next_review_date: string | null
          organization_id: string
          performance_summary: string | null
          strategic_alignment: string | null
          updated_at: string
        }
        Insert: {
          action_items?: Json | null
          agenda_items?: Json | null
          anbieter_id: string
          attendees_buyer?: Json | null
          attendees_supplier?: Json | null
          budget_forecast?: Json | null
          challenges_discussed?: string | null
          created_at?: string
          created_by: string
          documents_shared?: Json | null
          future_collaboration_plans?: string | null
          id?: string
          key_achievements?: string | null
          meeting_date: string
          meeting_notes?: string | null
          next_review_date?: string | null
          organization_id: string
          performance_summary?: string | null
          strategic_alignment?: string | null
          updated_at?: string
        }
        Update: {
          action_items?: Json | null
          agenda_items?: Json | null
          anbieter_id?: string
          attendees_buyer?: Json | null
          attendees_supplier?: Json | null
          budget_forecast?: Json | null
          challenges_discussed?: string | null
          created_at?: string
          created_by?: string
          documents_shared?: Json | null
          future_collaboration_plans?: string | null
          id?: string
          key_achievements?: string | null
          meeting_date?: string
          meeting_notes?: string | null
          next_review_date?: string | null
          organization_id?: string
          performance_summary?: string | null
          strategic_alignment?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "annual_review_meetings_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "annual_review_meetings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_criteria_scores: {
        Row: {
          assessment_id: string
          comment: string | null
          created_at: string
          created_by: string
          criteria_id: string
          examples: string | null
          id: string
          improvement_areas: string | null
          score: number
        }
        Insert: {
          assessment_id: string
          comment?: string | null
          created_at?: string
          created_by: string
          criteria_id: string
          examples?: string | null
          id?: string
          improvement_areas?: string | null
          score: number
        }
        Update: {
          assessment_id?: string
          comment?: string | null
          created_at?: string
          created_by?: string
          criteria_id?: string
          examples?: string | null
          id?: string
          improvement_areas?: string | null
          score?: number
        }
        Relationships: [
          {
            foreignKeyName: "assessment_criteria_scores_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "supplier_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_criteria_scores_criteria_id_fkey"
            columns: ["criteria_id"]
            isOneToOne: false
            referencedRelation: "rating_criteria"
            referencedColumns: ["id"]
          },
        ]
      }
      auction_access_tokens: {
        Row: {
          access_token: string
          anbieter_id: string
          auction_id: string
          created_at: string | null
          first_access_at: string | null
          id: string
          invitation_sent_at: string | null
          last_access_at: string | null
          status: string | null
        }
        Insert: {
          access_token?: string
          anbieter_id: string
          auction_id: string
          created_at?: string | null
          first_access_at?: string | null
          id?: string
          invitation_sent_at?: string | null
          last_access_at?: string | null
          status?: string | null
        }
        Update: {
          access_token?: string
          anbieter_id?: string
          auction_id?: string
          created_at?: string | null
          first_access_at?: string | null
          id?: string
          invitation_sent_at?: string | null
          last_access_at?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auction_access_tokens_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auction_access_tokens_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
        ]
      }
      auction_lobby_activities: {
        Row: {
          activity_data: Json | null
          activity_type: string
          anbieter_id: string
          auction_id: string
          created_at: string | null
          id: string
        }
        Insert: {
          activity_data?: Json | null
          activity_type: string
          anbieter_id: string
          auction_id: string
          created_at?: string | null
          id?: string
        }
        Update: {
          activity_data?: Json | null
          activity_type?: string
          anbieter_id?: string
          auction_id?: string
          created_at?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "auction_lobby_activities_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auction_lobby_activities_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
        ]
      }
      auction_participants: {
        Row: {
          auction_id: string
          bidder_id: string | null
          created_at: string
          id: string
          owner_id: string | null
          user_id: string
        }
        Insert: {
          auction_id: string
          bidder_id?: string | null
          created_at?: string
          id?: string
          owner_id?: string | null
          user_id: string
        }
        Update: {
          auction_id?: string
          bidder_id?: string | null
          created_at?: string
          id?: string
          owner_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "auction_participants_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auction_participants_bidder_id_fkey"
            columns: ["bidder_id"]
            isOneToOne: false
            referencedRelation: "bidders"
            referencedColumns: ["id"]
          },
        ]
      }
      auctions: {
        Row: {
          anti_sniping_extension_min: number | null
          anti_sniping_window_min: number | null
          auction_phases: Json | null
          auto_end_enabled: boolean | null
          comparison_value: string | null
          created_at: string
          created_by: string | null
          currency: string | null
          current_end_time: string
          current_phase: Database["public"]["Enums"]["auction_phase"] | null
          extension_count: number | null
          id: string
          live_participants_count: number | null
          max_extensions: number | null
          min_participants: number | null
          minimum_bid_decrement: number | null
          next_phase_at: string | null
          project_name: string
          reserve_price: number | null
          rfp_id: string | null
          scheduled_end_time: string
          start_time: string
          status: string
          updated_at: string
          visibility_mode: string | null
        }
        Insert: {
          anti_sniping_extension_min?: number | null
          anti_sniping_window_min?: number | null
          auction_phases?: Json | null
          auto_end_enabled?: boolean | null
          comparison_value?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          current_end_time: string
          current_phase?: Database["public"]["Enums"]["auction_phase"] | null
          extension_count?: number | null
          id?: string
          live_participants_count?: number | null
          max_extensions?: number | null
          min_participants?: number | null
          minimum_bid_decrement?: number | null
          next_phase_at?: string | null
          project_name: string
          reserve_price?: number | null
          rfp_id?: string | null
          scheduled_end_time: string
          start_time: string
          status: string
          updated_at?: string
          visibility_mode?: string | null
        }
        Update: {
          anti_sniping_extension_min?: number | null
          anti_sniping_window_min?: number | null
          auction_phases?: Json | null
          auto_end_enabled?: boolean | null
          comparison_value?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string | null
          current_end_time?: string
          current_phase?: Database["public"]["Enums"]["auction_phase"] | null
          extension_count?: number | null
          id?: string
          live_participants_count?: number | null
          max_extensions?: number | null
          min_participants?: number | null
          minimum_bid_decrement?: number | null
          next_phase_at?: string | null
          project_name?: string
          reserve_price?: number | null
          rfp_id?: string | null
          scheduled_end_time?: string
          start_time?: string
          status?: string
          updated_at?: string
          visibility_mode?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auctions_rfp_id_fkey"
            columns: ["rfp_id"]
            isOneToOne: false
            referencedRelation: "rfps"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_events: {
        Row: {
          action: string
          id: string
          payload: Json | null
          ts: string
          user_id: string | null
        }
        Insert: {
          action: string
          id?: string
          payload?: Json | null
          ts?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          id?: string
          payload?: Json | null
          ts?: string
          user_id?: string | null
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          changed_fields: string[] | null
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          new_values: Json | null
          old_values: Json | null
          organization_id: string | null
          session_id: string | null
          user_email: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          changed_fields?: string[] | null
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          new_values?: Json | null
          old_values?: Json | null
          organization_id?: string | null
          session_id?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          changed_fields?: string[] | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          new_values?: Json | null
          old_values?: Json | null
          organization_id?: string | null
          session_id?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      benchmark: {
        Row: {
          average_stars: number
          category: string
          created_at: string
          id: string
          peer_group_avg: number | null
          updated_at: string
        }
        Insert: {
          average_stars: number
          category: string
          created_at?: string
          id?: string
          peer_group_avg?: number | null
          updated_at?: string
        }
        Update: {
          average_stars?: number
          category?: string
          created_at?: string
          id?: string
          peer_group_avg?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      bewertungen: {
        Row: {
          anbieter_id: string
          assessment_id: string | null
          category: string
          comment: string | null
          created_at: string
          id: string
          matter_id: string | null
          stars: number
          updated_at: string
          user_id: string | null
        }
        Insert: {
          anbieter_id: string
          assessment_id?: string | null
          category: string
          comment?: string | null
          created_at?: string
          id?: string
          matter_id?: string | null
          stars: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          anbieter_id?: string
          assessment_id?: string | null
          category?: string
          comment?: string | null
          created_at?: string
          id?: string
          matter_id?: string | null
          stars?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bewertungen_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bewertungen_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "supplier_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bewertungen_matter_id_fkey"
            columns: ["matter_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
        ]
      }
      bid_revisions: {
        Row: {
          auction_id: string
          bidder_id: string
          created_at: string | null
          id: string
          is_anti_sniping_trigger: boolean | null
          new_price: number | null
          phase_id: string | null
          previous_price: number | null
          revision_reason: string | null
        }
        Insert: {
          auction_id: string
          bidder_id: string
          created_at?: string | null
          id?: string
          is_anti_sniping_trigger?: boolean | null
          new_price?: number | null
          phase_id?: string | null
          previous_price?: number | null
          revision_reason?: string | null
        }
        Update: {
          auction_id?: string
          bidder_id?: string
          created_at?: string | null
          id?: string
          is_anti_sniping_trigger?: boolean | null
          new_price?: number | null
          phase_id?: string | null
          previous_price?: number | null
          revision_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bid_revisions_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bid_revisions_bidder_id_fkey"
            columns: ["bidder_id"]
            isOneToOne: false
            referencedRelation: "bidders"
            referencedColumns: ["id"]
          },
        ]
      }
      bidders: {
        Row: {
          anbieter_id: string | null
          auction_id: string
          color: string
          connection_status: string | null
          contact: Json | null
          created_at: string
          id: string
          initial_price: number
          is_connected: boolean | null
          last_activity_at: string | null
          logo_url: string | null
          name: string
        }
        Insert: {
          anbieter_id?: string | null
          auction_id: string
          color: string
          connection_status?: string | null
          contact?: Json | null
          created_at?: string
          id?: string
          initial_price: number
          is_connected?: boolean | null
          last_activity_at?: string | null
          logo_url?: string | null
          name: string
        }
        Update: {
          anbieter_id?: string | null
          auction_id?: string
          color?: string
          connection_status?: string | null
          contact?: Json | null
          created_at?: string
          id?: string
          initial_price?: number
          is_connected?: boolean | null
          last_activity_at?: string | null
          logo_url?: string | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "bidders_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bidders_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
        ]
      }
      bids: {
        Row: {
          auction_id: string
          bidder_id: string
          created_at: string
          id: string
          ip: string | null
          is_valid: boolean | null
          note: string | null
          price_eur: number
          time_remaining_seconds: number | null
          triggered_extension: boolean | null
          user_id: string | null
          validation_message: string | null
        }
        Insert: {
          auction_id: string
          bidder_id: string
          created_at?: string
          id?: string
          ip?: string | null
          is_valid?: boolean | null
          note?: string | null
          price_eur: number
          time_remaining_seconds?: number | null
          triggered_extension?: boolean | null
          user_id?: string | null
          validation_message?: string | null
        }
        Update: {
          auction_id?: string
          bidder_id?: string
          created_at?: string
          id?: string
          ip?: string | null
          is_valid?: boolean | null
          note?: string | null
          price_eur?: number
          time_remaining_seconds?: number | null
          triggered_extension?: boolean | null
          user_id?: string | null
          validation_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bids_auction_id_fkey"
            columns: ["auction_id"]
            isOneToOne: false
            referencedRelation: "auctions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bids_bidder_id_fkey"
            columns: ["bidder_id"]
            isOneToOne: false
            referencedRelation: "bidders"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_adjustments: {
        Row: {
          adjustment_type: string
          amount: number
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          budget_allocation_id: string
          created_at: string
          id: string
          reason: string
          rejection_reason: string | null
          requested_by: string
          transfer_from_allocation_id: string | null
          transfer_to_allocation_id: string | null
        }
        Insert: {
          adjustment_type: string
          amount: number
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          budget_allocation_id: string
          created_at?: string
          id?: string
          reason: string
          rejection_reason?: string | null
          requested_by: string
          transfer_from_allocation_id?: string | null
          transfer_to_allocation_id?: string | null
        }
        Update: {
          adjustment_type?: string
          amount?: number
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          budget_allocation_id?: string
          created_at?: string
          id?: string
          reason?: string
          rejection_reason?: string | null
          requested_by?: string
          transfer_from_allocation_id?: string | null
          transfer_to_allocation_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budget_adjustments_budget_allocation_id_fkey"
            columns: ["budget_allocation_id"]
            isOneToOne: false
            referencedRelation: "budget_allocations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_adjustments_transfer_from_allocation_id_fkey"
            columns: ["transfer_from_allocation_id"]
            isOneToOne: false
            referencedRelation: "budget_allocations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_adjustments_transfer_to_allocation_id_fkey"
            columns: ["transfer_to_allocation_id"]
            isOneToOne: false
            referencedRelation: "budget_allocations"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_alert_history: {
        Row: {
          alert_level: string
          allocation_id: string
          created_at: string
          id: string
          sent_at: string
          utilization_at_alert: number
        }
        Insert: {
          alert_level: string
          allocation_id: string
          created_at?: string
          id?: string
          sent_at?: string
          utilization_at_alert: number
        }
        Update: {
          alert_level?: string
          allocation_id?: string
          created_at?: string
          id?: string
          sent_at?: string
          utilization_at_alert?: number
        }
        Relationships: [
          {
            foreignKeyName: "budget_alert_history_allocation_id_fkey"
            columns: ["allocation_id"]
            isOneToOne: false
            referencedRelation: "budget_allocations"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_allocations: {
        Row: {
          allocated_amount: number
          annual_budget_id: string
          consumed_amount: number
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          matter_type: string
          notes: string | null
          organizational_unit_id: string | null
          region: string | null
          reserved_amount: number
          updated_at: string
        }
        Insert: {
          allocated_amount?: number
          annual_budget_id: string
          consumed_amount?: number
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          matter_type: string
          notes?: string | null
          organizational_unit_id?: string | null
          region?: string | null
          reserved_amount?: number
          updated_at?: string
        }
        Update: {
          allocated_amount?: number
          annual_budget_id?: string
          consumed_amount?: number
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          matter_type?: string
          notes?: string | null
          organizational_unit_id?: string | null
          region?: string | null
          reserved_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_allocations_annual_budget_id_fkey"
            columns: ["annual_budget_id"]
            isOneToOne: false
            referencedRelation: "annual_budgets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_allocations_organizational_unit_id_fkey"
            columns: ["organizational_unit_id"]
            isOneToOne: false
            referencedRelation: "organizational_units"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_commitments: {
        Row: {
          budget_allocation_id: string
          commitment_amount: number
          commitment_date: string
          consumed_amount: number
          created_at: string
          id: string
          mandate_id: string
          rfp_invitation_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          budget_allocation_id: string
          commitment_amount?: number
          commitment_date?: string
          consumed_amount?: number
          created_at?: string
          id?: string
          mandate_id: string
          rfp_invitation_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          budget_allocation_id?: string
          commitment_amount?: number
          commitment_date?: string
          consumed_amount?: number
          created_at?: string
          id?: string
          mandate_id?: string
          rfp_invitation_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_commitments_budget_allocation_id_fkey"
            columns: ["budget_allocation_id"]
            isOneToOne: false
            referencedRelation: "budget_allocations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_commitments_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_commitments_rfp_invitation_id_fkey"
            columns: ["rfp_invitation_id"]
            isOneToOne: false
            referencedRelation: "rfp_invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_forecasts: {
        Row: {
          budget_allocation_id: string
          calculation_method: string
          confidence_level: number | null
          created_at: string
          created_by: string
          forecast_date: string
          forecasted_consumption: number
          id: string
          notes: string | null
        }
        Insert: {
          budget_allocation_id: string
          calculation_method: string
          confidence_level?: number | null
          created_at?: string
          created_by: string
          forecast_date: string
          forecasted_consumption: number
          id?: string
          notes?: string | null
        }
        Update: {
          budget_allocation_id?: string
          calculation_method?: string
          confidence_level?: number | null
          created_at?: string
          created_by?: string
          forecast_date?: string
          forecasted_consumption?: number
          id?: string
          notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budget_forecasts_budget_allocation_id_fkey"
            columns: ["budget_allocation_id"]
            isOneToOne: false
            referencedRelation: "budget_allocations"
            referencedColumns: ["id"]
          },
        ]
      }
      company_templates: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          is_favorite: boolean | null
          matter_type: string
          name: string
          organization_id: string | null
          phases: Json
          sort_order: number | null
          source_system_template_id: string | null
          status: Database["public"]["Enums"]["template_status"] | null
          status_template: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          is_favorite?: boolean | null
          matter_type: string
          name: string
          organization_id?: string | null
          phases?: Json
          sort_order?: number | null
          source_system_template_id?: string | null
          status?: Database["public"]["Enums"]["template_status"] | null
          status_template?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          is_favorite?: boolean | null
          matter_type?: string
          name?: string
          organization_id?: string | null
          phases?: Json
          sort_order?: number | null
          source_system_template_id?: string | null
          status?: Database["public"]["Enums"]["template_status"] | null
          status_template?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_templates_matter_type_fkey"
            columns: ["matter_type"]
            isOneToOne: false
            referencedRelation: "matter_types"
            referencedColumns: ["matter_type"]
          },
          {
            foreignKeyName: "company_templates_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_templates_source_system_template_id_fkey"
            columns: ["source_system_template_id"]
            isOneToOne: false
            referencedRelation: "system_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      external_user_anbieter: {
        Row: {
          anbieter_id: string
          created_at: string
          external_user_id: string
          id: string
        }
        Insert: {
          anbieter_id: string
          created_at?: string
          external_user_id: string
          id?: string
        }
        Update: {
          anbieter_id?: string
          created_at?: string
          external_user_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_user_anbieter_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_user_anbieter_external_user_id_fkey"
            columns: ["external_user_id"]
            isOneToOne: false
            referencedRelation: "external_users"
            referencedColumns: ["id"]
          },
        ]
      }
      external_users: {
        Row: {
          created_at: string
          email: string
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      external_work_package_submissions: {
        Row: {
          created_at: string
          external_user_id: string
          id: string
          last_activity_at: string | null
          pricing_data: Json
          progress_percentage: number | null
          question_answers: Json | null
          rfp_invitation_id: string
          status: string
          submitted_at: string | null
          updated_at: string
          wip_last_updated_at: string | null
          wip_total_billed: number | null
          work_package_id: string
        }
        Insert: {
          created_at?: string
          external_user_id: string
          id?: string
          last_activity_at?: string | null
          pricing_data?: Json
          progress_percentage?: number | null
          question_answers?: Json | null
          rfp_invitation_id: string
          status?: string
          submitted_at?: string | null
          updated_at?: string
          wip_last_updated_at?: string | null
          wip_total_billed?: number | null
          work_package_id: string
        }
        Update: {
          created_at?: string
          external_user_id?: string
          id?: string
          last_activity_at?: string | null
          pricing_data?: Json
          progress_percentage?: number | null
          question_answers?: Json | null
          rfp_invitation_id?: string
          status?: string
          submitted_at?: string | null
          updated_at?: string
          wip_last_updated_at?: string | null
          wip_total_billed?: number | null
          work_package_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_work_package_submissions_external_user_id_fkey"
            columns: ["external_user_id"]
            isOneToOne: false
            referencedRelation: "external_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "external_work_package_submissions_rfp_invitation_id_fkey"
            columns: ["rfp_invitation_id"]
            isOneToOne: false
            referencedRelation: "rfp_invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_allocations: {
        Row: {
          allocated_amount: number
          allocated_at: string
          allocated_by: string | null
          created_at: string
          id: string
          invoice_id: string
          line_item_id: string
          mandate_id: string
          status: string
          timesheet_code: string
          updated_at: string
          work_package_id: string
        }
        Insert: {
          allocated_amount?: number
          allocated_at?: string
          allocated_by?: string | null
          created_at?: string
          id?: string
          invoice_id: string
          line_item_id: string
          mandate_id: string
          status?: string
          timesheet_code: string
          updated_at?: string
          work_package_id: string
        }
        Update: {
          allocated_amount?: number
          allocated_at?: string
          allocated_by?: string | null
          created_at?: string
          id?: string
          invoice_id?: string
          line_item_id?: string
          mandate_id?: string
          status?: string
          timesheet_code?: string
          updated_at?: string
          work_package_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_allocations_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_allocations_line_item_id_fkey"
            columns: ["line_item_id"]
            isOneToOne: false
            referencedRelation: "timesheet_line_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_allocations_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_line_item_analysis: {
        Row: {
          actual_rate: number | null
          ai_confidence: number | null
          ai_reasoning: string | null
          allocation_reasoning: string | null
          analyzed_at: string | null
          analyzed_by: string | null
          anomaly_description: string | null
          anomaly_detected: boolean | null
          authorization_reasoning: string | null
          authorization_status: string | null
          billing_period_violation: boolean | null
          created_at: string | null
          duplicate_of_line_item_id: string | null
          exceeds_rate_cap: boolean | null
          excessive_hours: boolean | null
          has_duplicate: boolean | null
          hours_threshold: number | null
          id: string
          invoice_id: string
          line_item_id: string
          missing_required_fields: string[] | null
          narrative_issues: string[] | null
          narrative_quality_score: number | null
          rate_cap_amount: number | null
          recommended_action: string | null
          risk_score: number | null
          suggested_work_package: string | null
          suggested_work_package_code: string | null
          updated_at: string | null
          work_package_mismatch_reason: string | null
        }
        Insert: {
          actual_rate?: number | null
          ai_confidence?: number | null
          ai_reasoning?: string | null
          allocation_reasoning?: string | null
          analyzed_at?: string | null
          analyzed_by?: string | null
          anomaly_description?: string | null
          anomaly_detected?: boolean | null
          authorization_reasoning?: string | null
          authorization_status?: string | null
          billing_period_violation?: boolean | null
          created_at?: string | null
          duplicate_of_line_item_id?: string | null
          exceeds_rate_cap?: boolean | null
          excessive_hours?: boolean | null
          has_duplicate?: boolean | null
          hours_threshold?: number | null
          id?: string
          invoice_id: string
          line_item_id: string
          missing_required_fields?: string[] | null
          narrative_issues?: string[] | null
          narrative_quality_score?: number | null
          rate_cap_amount?: number | null
          recommended_action?: string | null
          risk_score?: number | null
          suggested_work_package?: string | null
          suggested_work_package_code?: string | null
          updated_at?: string | null
          work_package_mismatch_reason?: string | null
        }
        Update: {
          actual_rate?: number | null
          ai_confidence?: number | null
          ai_reasoning?: string | null
          allocation_reasoning?: string | null
          analyzed_at?: string | null
          analyzed_by?: string | null
          anomaly_description?: string | null
          anomaly_detected?: boolean | null
          authorization_reasoning?: string | null
          authorization_status?: string | null
          billing_period_violation?: boolean | null
          created_at?: string | null
          duplicate_of_line_item_id?: string | null
          exceeds_rate_cap?: boolean | null
          excessive_hours?: boolean | null
          has_duplicate?: boolean | null
          hours_threshold?: number | null
          id?: string
          invoice_id?: string
          line_item_id?: string
          missing_required_fields?: string[] | null
          narrative_issues?: string[] | null
          narrative_quality_score?: number | null
          rate_cap_amount?: number | null
          recommended_action?: string | null
          risk_score?: number | null
          suggested_work_package?: string | null
          suggested_work_package_code?: string | null
          updated_at?: string | null
          work_package_mismatch_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoice_line_item_analysis_duplicate_of_line_item_id_fkey"
            columns: ["duplicate_of_line_item_id"]
            isOneToOne: false
            referencedRelation: "timesheet_line_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_line_item_analysis_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_line_item_analysis_line_item_id_fkey"
            columns: ["line_item_id"]
            isOneToOne: false
            referencedRelation: "timesheet_line_items"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_line_items: {
        Row: {
          amount: number
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          invoice_id: string
          line_type: string
          tax_amount: number | null
          total_amount: number
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          invoice_id: string
          line_type: string
          tax_amount?: number | null
          total_amount: number
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          invoice_id?: string
          line_type?: string
          tax_amount?: number | null
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoice_line_items_invoice_id_fkey1"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_rejection_reasons: {
        Row: {
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          reason_code: string
          reason_label: string
          requires_detailed_comment: boolean
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          reason_code: string
          reason_label: string
          requires_detailed_comment?: boolean
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          reason_code?: string
          reason_label?: string
          requires_detailed_comment?: boolean
        }
        Relationships: []
      }
      invoice_rejection_reports: {
        Row: {
          created_at: string | null
          email_recipients: string[] | null
          email_sent_at: string | null
          file_name: string
          file_url: string
          generated_at: string | null
          generated_by: string | null
          id: string
          invoice_id: string
          report_type: string
        }
        Insert: {
          created_at?: string | null
          email_recipients?: string[] | null
          email_sent_at?: string | null
          file_name: string
          file_url: string
          generated_at?: string | null
          generated_by?: string | null
          id?: string
          invoice_id: string
          report_type: string
        }
        Update: {
          created_at?: string | null
          email_recipients?: string[] | null
          email_sent_at?: string | null
          file_name?: string
          file_url?: string
          generated_at?: string | null
          generated_by?: string | null
          id?: string
          invoice_id?: string
          report_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_rejection_reports_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_work_package_allocations: {
        Row: {
          allocated_amount: number
          allocated_at: string | null
          allocated_by: string | null
          created_at: string | null
          id: string
          invoice_id: string
          mandate_id: string
          timesheet_code: string
          work_package_id: string
        }
        Insert: {
          allocated_amount: number
          allocated_at?: string | null
          allocated_by?: string | null
          created_at?: string | null
          id?: string
          invoice_id: string
          mandate_id: string
          timesheet_code: string
          work_package_id: string
        }
        Update: {
          allocated_amount?: number
          allocated_at?: string | null
          allocated_by?: string | null
          created_at?: string | null
          id?: string
          invoice_id?: string
          mandate_id?: string
          timesheet_code?: string
          work_package_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoice_work_package_allocations_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_work_package_allocations_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          anbieter_id: string
          billing_period_from: string | null
          billing_period_to: string | null
          created_at: string
          currency: string
          deleted_at: string | null
          deleted_by: string | null
          id: string
          invoice_date: string
          invoice_number: string
          mandate_id: string
          parent_invoice_id: string | null
          project_name: string | null
          purchasing_number: string | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_comments: string | null
          status: Database["public"]["Enums"]["invoice_status"]
          submitted_at: string | null
          submitted_by: string | null
          total_amount: number
          updated_at: string
          version_number: number
        }
        Insert: {
          anbieter_id: string
          billing_period_from?: string | null
          billing_period_to?: string | null
          created_at?: string
          currency?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          invoice_date: string
          invoice_number: string
          mandate_id: string
          parent_invoice_id?: string | null
          project_name?: string | null
          purchasing_number?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_comments?: string | null
          status?: Database["public"]["Enums"]["invoice_status"]
          submitted_at?: string | null
          submitted_by?: string | null
          total_amount?: number
          updated_at?: string
          version_number?: number
        }
        Update: {
          anbieter_id?: string
          billing_period_from?: string | null
          billing_period_to?: string | null
          created_at?: string
          currency?: string
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          mandate_id?: string
          parent_invoice_id?: string | null
          project_name?: string | null
          purchasing_number?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_comments?: string | null
          status?: Database["public"]["Enums"]["invoice_status"]
          submitted_at?: string | null
          submitted_by?: string | null
          total_amount?: number
          updated_at?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_parent_invoice_id_fkey"
            columns: ["parent_invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_document_acknowledgments: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by_email: string | null
          acknowledged_by_name: string | null
          anbieter_id: string
          document_id: string
          document_version: number
          external_user_id: string | null
          id: string
          ip_address: string | null
          user_agent: string | null
        }
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by_email?: string | null
          acknowledged_by_name?: string | null
          anbieter_id: string
          document_id: string
          document_version: number
          external_user_id?: string | null
          id?: string
          ip_address?: string | null
          user_agent?: string | null
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by_email?: string | null
          acknowledged_by_name?: string | null
          anbieter_id?: string
          document_id?: string
          document_version?: number
          external_user_id?: string | null
          id?: string
          ip_address?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kyc_document_acknowledgments_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kyc_document_acknowledgments_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "kyc_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kyc_document_acknowledgments_external_user_id_fkey"
            columns: ["external_user_id"]
            isOneToOne: false
            referencedRelation: "external_users"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_document_versions: {
        Row: {
          change_summary: string | null
          created_at: string | null
          document_id: string
          file_name: string
          file_url: string
          id: string
          uploaded_by: string | null
          version_number: number
        }
        Insert: {
          change_summary?: string | null
          created_at?: string | null
          document_id: string
          file_name: string
          file_url: string
          id?: string
          uploaded_by?: string | null
          version_number: number
        }
        Update: {
          change_summary?: string | null
          created_at?: string | null
          document_id?: string
          file_name?: string
          file_url?: string
          id?: string
          uploaded_by?: string | null
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "kyc_document_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "kyc_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_documents: {
        Row: {
          category: Database["public"]["Enums"]["kyc_document_category"]
          created_at: string | null
          description: string | null
          expiry_date: string | null
          file_name: string
          file_size: number | null
          file_url: string
          id: string
          is_mandatory: boolean | null
          language: string | null
          mime_type: string | null
          organization_id: string
          related_document_ids: string[] | null
          requires_acknowledgment: boolean | null
          specific_anbieter_ids: string[] | null
          subcategory: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
          uploaded_by: string | null
          version_number: number | null
          visibility_level: Database["public"]["Enums"]["kyc_visibility_level"]
        }
        Insert: {
          category: Database["public"]["Enums"]["kyc_document_category"]
          created_at?: string | null
          description?: string | null
          expiry_date?: string | null
          file_name: string
          file_size?: number | null
          file_url: string
          id?: string
          is_mandatory?: boolean | null
          language?: string | null
          mime_type?: string | null
          organization_id: string
          related_document_ids?: string[] | null
          requires_acknowledgment?: boolean | null
          specific_anbieter_ids?: string[] | null
          subcategory?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
          uploaded_by?: string | null
          version_number?: number | null
          visibility_level?: Database["public"]["Enums"]["kyc_visibility_level"]
        }
        Update: {
          category?: Database["public"]["Enums"]["kyc_document_category"]
          created_at?: string | null
          description?: string | null
          expiry_date?: string | null
          file_name?: string
          file_size?: number | null
          file_url?: string
          id?: string
          is_mandatory?: boolean | null
          language?: string | null
          mime_type?: string | null
          organization_id?: string
          related_document_ids?: string[] | null
          requires_acknowledgment?: boolean | null
          specific_anbieter_ids?: string[] | null
          subcategory?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          uploaded_by?: string | null
          version_number?: number | null
          visibility_level?: Database["public"]["Enums"]["kyc_visibility_level"]
        }
        Relationships: [
          {
            foreignKeyName: "kyc_documents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      law_firm_analytics: {
        Row: {
          contact_requests: number | null
          created_at: string | null
          date: string
          id: string
          law_firm_id: string
          leads_generated: number | null
          profile_views: number | null
          rfp_invitations_received: number | null
          rfp_responses_submitted: number | null
          search_appearances: number | null
          updated_at: string | null
        }
        Insert: {
          contact_requests?: number | null
          created_at?: string | null
          date: string
          id?: string
          law_firm_id: string
          leads_generated?: number | null
          profile_views?: number | null
          rfp_invitations_received?: number | null
          rfp_responses_submitted?: number | null
          search_appearances?: number | null
          updated_at?: string | null
        }
        Update: {
          contact_requests?: number | null
          created_at?: string | null
          date?: string
          id?: string
          law_firm_id?: string
          leads_generated?: number | null
          profile_views?: number | null
          rfp_invitations_received?: number | null
          rfp_responses_submitted?: number | null
          search_appearances?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "law_firm_analytics_law_firm_id_fkey"
            columns: ["law_firm_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
        ]
      }
      law_firm_awards: {
        Row: {
          award_name: string
          awarding_body: string
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          law_firm_id: string
          rank: string | null
          updated_at: string | null
          year: number
        }
        Insert: {
          award_name: string
          awarding_body: string
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          law_firm_id: string
          rank?: string | null
          updated_at?: string | null
          year: number
        }
        Update: {
          award_name?: string
          awarding_body?: string
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          law_firm_id?: string
          rank?: string | null
          updated_at?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "law_firm_awards_law_firm_id_fkey"
            columns: ["law_firm_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
        ]
      }
      law_firm_case_studies: {
        Row: {
          challenge: string | null
          client_name: string | null
          created_at: string | null
          deal_value: number | null
          description: string | null
          display_order: number | null
          id: string
          industry: string
          is_featured: boolean | null
          law_firm_id: string
          outcome: string | null
          practice_area: string
          solution: string | null
          team_members: string[] | null
          title: string
          updated_at: string | null
          year: number
        }
        Insert: {
          challenge?: string | null
          client_name?: string | null
          created_at?: string | null
          deal_value?: number | null
          description?: string | null
          display_order?: number | null
          id?: string
          industry: string
          is_featured?: boolean | null
          law_firm_id: string
          outcome?: string | null
          practice_area: string
          solution?: string | null
          team_members?: string[] | null
          title: string
          updated_at?: string | null
          year: number
        }
        Update: {
          challenge?: string | null
          client_name?: string | null
          created_at?: string | null
          deal_value?: number | null
          description?: string | null
          display_order?: number | null
          id?: string
          industry?: string
          is_featured?: boolean | null
          law_firm_id?: string
          outcome?: string | null
          practice_area?: string
          solution?: string | null
          team_members?: string[] | null
          title?: string
          updated_at?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "law_firm_case_studies_law_firm_id_fkey"
            columns: ["law_firm_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
        ]
      }
      law_firm_lawyers: {
        Row: {
          awards: string[] | null
          bar_admissions: string[] | null
          bio: string | null
          created_at: string | null
          display_order: number | null
          education: Json | null
          email: string | null
          first_name: string
          hourly_rate: number | null
          id: string
          is_featured: boolean | null
          languages: string[] | null
          last_name: string
          law_firm_id: string
          phone: string | null
          photo_url: string | null
          practice_areas: string[] | null
          publications: Json | null
          seniority_level: Database["public"]["Enums"]["seniority_level"]
          title: string
          updated_at: string | null
          years_experience: number | null
        }
        Insert: {
          awards?: string[] | null
          bar_admissions?: string[] | null
          bio?: string | null
          created_at?: string | null
          display_order?: number | null
          education?: Json | null
          email?: string | null
          first_name: string
          hourly_rate?: number | null
          id?: string
          is_featured?: boolean | null
          languages?: string[] | null
          last_name: string
          law_firm_id: string
          phone?: string | null
          photo_url?: string | null
          practice_areas?: string[] | null
          publications?: Json | null
          seniority_level: Database["public"]["Enums"]["seniority_level"]
          title: string
          updated_at?: string | null
          years_experience?: number | null
        }
        Update: {
          awards?: string[] | null
          bar_admissions?: string[] | null
          bio?: string | null
          created_at?: string | null
          display_order?: number | null
          education?: Json | null
          email?: string | null
          first_name?: string
          hourly_rate?: number | null
          id?: string
          is_featured?: boolean | null
          languages?: string[] | null
          last_name?: string
          law_firm_id?: string
          phone?: string | null
          photo_url?: string | null
          practice_areas?: string[] | null
          publications?: Json | null
          seniority_level?: Database["public"]["Enums"]["seniority_level"]
          title?: string
          updated_at?: string | null
          years_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "law_firm_lawyers_law_firm_id_fkey"
            columns: ["law_firm_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
        ]
      }
      law_firm_media: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          display_order: number | null
          file_url: string
          id: string
          law_firm_id: string
          thumbnail_url: string | null
          title: string
          type: Database["public"]["Enums"]["media_type"]
          updated_at: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          file_url: string
          id?: string
          law_firm_id: string
          thumbnail_url?: string | null
          title: string
          type: Database["public"]["Enums"]["media_type"]
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          file_url?: string
          id?: string
          law_firm_id?: string
          thumbnail_url?: string | null
          title?: string
          type?: Database["public"]["Enums"]["media_type"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "law_firm_media_law_firm_id_fkey"
            columns: ["law_firm_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
        ]
      }
      law_firm_practice_areas: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          id: string
          is_featured: boolean | null
          key_services: string[] | null
          law_firm_id: string
          name: string
          success_metrics: Json | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_featured?: boolean | null
          key_services?: string[] | null
          law_firm_id: string
          name: string
          success_metrics?: Json | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          id?: string
          is_featured?: boolean | null
          key_services?: string[] | null
          law_firm_id?: string
          name?: string
          success_metrics?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "law_firm_practice_areas_law_firm_id_fkey"
            columns: ["law_firm_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
        ]
      }
      law_firm_profiles: {
        Row: {
          certifications: string[] | null
          created_at: string | null
          employee_count: number | null
          founded_year: number | null
          id: string
          industry_focus: string[] | null
          jurisdictions: string[] | null
          languages: string[] | null
          office_locations: Json | null
          slogan: string | null
          social_media: Json | null
          updated_at: string | null
          website_url: string | null
        }
        Insert: {
          certifications?: string[] | null
          created_at?: string | null
          employee_count?: number | null
          founded_year?: number | null
          id: string
          industry_focus?: string[] | null
          jurisdictions?: string[] | null
          languages?: string[] | null
          office_locations?: Json | null
          slogan?: string | null
          social_media?: Json | null
          updated_at?: string | null
          website_url?: string | null
        }
        Update: {
          certifications?: string[] | null
          created_at?: string | null
          employee_count?: number | null
          founded_year?: number | null
          id?: string
          industry_focus?: string[] | null
          jurisdictions?: string[] | null
          languages?: string[] | null
          office_locations?: Json | null
          slogan?: string | null
          social_media?: Json | null
          updated_at?: string | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "law_firm_profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
        ]
      }
      law_firm_thought_leadership: {
        Row: {
          authors: string[] | null
          created_at: string | null
          description: string | null
          file_url: string | null
          id: string
          law_firm_id: string
          published_date: string
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          type: Database["public"]["Enums"]["content_type"]
          updated_at: string | null
          url: string | null
          view_count: number | null
        }
        Insert: {
          authors?: string[] | null
          created_at?: string | null
          description?: string | null
          file_url?: string | null
          id?: string
          law_firm_id: string
          published_date: string
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          type: Database["public"]["Enums"]["content_type"]
          updated_at?: string | null
          url?: string | null
          view_count?: number | null
        }
        Update: {
          authors?: string[] | null
          created_at?: string | null
          description?: string | null
          file_url?: string | null
          id?: string
          law_firm_id?: string
          published_date?: string
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          type?: Database["public"]["Enums"]["content_type"]
          updated_at?: string | null
          url?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "law_firm_thought_leadership_law_firm_id_fkey"
            columns: ["law_firm_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
        ]
      }
      login_attempts: {
        Row: {
          attempted_at: string | null
          email: string
          failure_reason: string | null
          id: string
          ip_address: string | null
          success: boolean
          user_agent: string | null
        }
        Insert: {
          attempted_at?: string | null
          email: string
          failure_reason?: string | null
          id?: string
          ip_address?: string | null
          success?: boolean
          user_agent?: string | null
        }
        Update: {
          attempted_at?: string | null
          email?: string
          failure_reason?: string | null
          id?: string
          ip_address?: string | null
          success?: boolean
          user_agent?: string | null
        }
        Relationships: []
      }
      lpm_activity_log: {
        Row: {
          action: string
          created_at: string | null
          description: string | null
          entity_id: string | null
          entity_type: string
          id: string
          mandate_id: string
          new_value: Json | null
          old_value: Json | null
          organization_id: string
          task_id: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          description?: string | null
          entity_id?: string | null
          entity_type: string
          id?: string
          mandate_id: string
          new_value?: Json | null
          old_value?: Json | null
          organization_id: string
          task_id?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          description?: string | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          mandate_id?: string
          new_value?: Json | null
          old_value?: Json | null
          organization_id?: string
          task_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lpm_activity_log_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_activity_log_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_activity_log_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "lpm_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      lpm_checklist_items: {
        Row: {
          completed_at: string | null
          completed_by: string | null
          created_at: string | null
          id: string
          is_completed: boolean | null
          sort_order: number
          task_id: string
          title: string
        }
        Insert: {
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string | null
          id?: string
          is_completed?: boolean | null
          sort_order?: number
          task_id: string
          title: string
        }
        Update: {
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string | null
          id?: string
          is_completed?: boolean | null
          sort_order?: number
          task_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "lpm_checklist_items_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "lpm_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      lpm_milestones: {
        Row: {
          actual_date: string | null
          created_at: string | null
          description: string | null
          due_date: string | null
          id: string
          is_contractual: boolean | null
          mandate_id: string
          name: string
          organization_id: string
          phase_id: string | null
          status: Database["public"]["Enums"]["lpm_milestone_status"] | null
          updated_at: string | null
        }
        Insert: {
          actual_date?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          is_contractual?: boolean | null
          mandate_id: string
          name: string
          organization_id: string
          phase_id?: string | null
          status?: Database["public"]["Enums"]["lpm_milestone_status"] | null
          updated_at?: string | null
        }
        Update: {
          actual_date?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          is_contractual?: boolean | null
          mandate_id?: string
          name?: string
          organization_id?: string
          phase_id?: string | null
          status?: Database["public"]["Enums"]["lpm_milestone_status"] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lpm_milestones_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_milestones_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_milestones_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "lpm_phases"
            referencedColumns: ["id"]
          },
        ]
      }
      lpm_phases: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          end_date: string | null
          id: string
          mandate_id: string
          organization_id: string
          sort_order: number
          start_date: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          mandate_id: string
          organization_id: string
          sort_order?: number
          start_date?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          mandate_id?: string
          organization_id?: string
          sort_order?: number
          start_date?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lpm_phases_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_phases_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      lpm_project_settings: {
        Row: {
          activated_at: string | null
          activated_by: string | null
          awarded_anbieter_id: string | null
          awarded_rfp_board_id: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          mandate_id: string
          notification_settings: Json | null
          organization_id: string
          time_tracking_enabled: boolean | null
          updated_at: string | null
          view_mode: string | null
        }
        Insert: {
          activated_at?: string | null
          activated_by?: string | null
          awarded_anbieter_id?: string | null
          awarded_rfp_board_id?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          mandate_id: string
          notification_settings?: Json | null
          organization_id: string
          time_tracking_enabled?: boolean | null
          updated_at?: string | null
          view_mode?: string | null
        }
        Update: {
          activated_at?: string | null
          activated_by?: string | null
          awarded_anbieter_id?: string | null
          awarded_rfp_board_id?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          mandate_id?: string
          notification_settings?: Json | null
          organization_id?: string
          time_tracking_enabled?: boolean | null
          updated_at?: string | null
          view_mode?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lpm_project_settings_awarded_anbieter_id_fkey"
            columns: ["awarded_anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_project_settings_awarded_rfp_board_id_fkey"
            columns: ["awarded_rfp_board_id"]
            isOneToOne: false
            referencedRelation: "anbieter_rfp_boards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_project_settings_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: true
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_project_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      lpm_task_attachments: {
        Row: {
          attachment_type: string
          created_at: string | null
          file_name: string
          file_size: number | null
          file_type: string | null
          file_url: string | null
          id: string
          link_title: string | null
          link_url: string | null
          organization_id: string
          task_id: string
          uploaded_by: string | null
        }
        Insert: {
          attachment_type: string
          created_at?: string | null
          file_name: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          link_title?: string | null
          link_url?: string | null
          organization_id: string
          task_id: string
          uploaded_by?: string | null
        }
        Update: {
          attachment_type?: string
          created_at?: string | null
          file_name?: string
          file_size?: number | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          link_title?: string | null
          link_url?: string | null
          organization_id?: string
          task_id?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lpm_task_attachments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_task_attachments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "lpm_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      lpm_task_comments: {
        Row: {
          content: string
          created_at: string | null
          id: string
          mentions: Json | null
          organization_id: string
          parent_comment_id: string | null
          task_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          mentions?: Json | null
          organization_id: string
          parent_comment_id?: string | null
          task_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          mentions?: Json | null
          organization_id?: string
          parent_comment_id?: string | null
          task_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lpm_task_comments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_task_comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "lpm_task_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_task_comments_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "lpm_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      lpm_task_dependencies: {
        Row: {
          created_at: string | null
          dependency_type: string | null
          depends_on_task_id: string
          id: string
          task_id: string
        }
        Insert: {
          created_at?: string | null
          dependency_type?: string | null
          depends_on_task_id: string
          id?: string
          task_id: string
        }
        Update: {
          created_at?: string | null
          dependency_type?: string | null
          depends_on_task_id?: string
          id?: string
          task_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lpm_task_dependencies_depends_on_task_id_fkey"
            columns: ["depends_on_task_id"]
            isOneToOne: false
            referencedRelation: "lpm_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_task_dependencies_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "lpm_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      lpm_tasks: {
        Row: {
          actual_hours: number | null
          assignee_id: string | null
          assignee_organization_id: string | null
          completed_at: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          due_date: string | null
          estimated_hours: number | null
          id: string
          mandate_id: string
          organization_id: string
          parent_task_id: string | null
          phase_id: string
          priority: Database["public"]["Enums"]["lpm_task_priority"] | null
          progress_calculation_mode: string | null
          progress_percentage: number | null
          sort_order: number
          start_date: string | null
          status: Database["public"]["Enums"]["lpm_task_status"] | null
          tags: Json | null
          timesheet_code: string | null
          title: string
          updated_at: string | null
          visibility: Database["public"]["Enums"]["lpm_visibility"] | null
          work_package_id: string | null
        }
        Insert: {
          actual_hours?: number | null
          assignee_id?: string | null
          assignee_organization_id?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          estimated_hours?: number | null
          id?: string
          mandate_id: string
          organization_id: string
          parent_task_id?: string | null
          phase_id: string
          priority?: Database["public"]["Enums"]["lpm_task_priority"] | null
          progress_calculation_mode?: string | null
          progress_percentage?: number | null
          sort_order?: number
          start_date?: string | null
          status?: Database["public"]["Enums"]["lpm_task_status"] | null
          tags?: Json | null
          timesheet_code?: string | null
          title: string
          updated_at?: string | null
          visibility?: Database["public"]["Enums"]["lpm_visibility"] | null
          work_package_id?: string | null
        }
        Update: {
          actual_hours?: number | null
          assignee_id?: string | null
          assignee_organization_id?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          estimated_hours?: number | null
          id?: string
          mandate_id?: string
          organization_id?: string
          parent_task_id?: string | null
          phase_id?: string
          priority?: Database["public"]["Enums"]["lpm_task_priority"] | null
          progress_calculation_mode?: string | null
          progress_percentage?: number | null
          sort_order?: number
          start_date?: string | null
          status?: Database["public"]["Enums"]["lpm_task_status"] | null
          tags?: Json | null
          timesheet_code?: string | null
          title?: string
          updated_at?: string | null
          visibility?: Database["public"]["Enums"]["lpm_visibility"] | null
          work_package_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lpm_tasks_assignee_organization_id_fkey"
            columns: ["assignee_organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_tasks_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_tasks_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_tasks_parent_task_id_fkey"
            columns: ["parent_task_id"]
            isOneToOne: false
            referencedRelation: "lpm_tasks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_tasks_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "lpm_phases"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_tasks_work_package_id_fkey"
            columns: ["work_package_id"]
            isOneToOne: false
            referencedRelation: "mandate_work_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      lpm_time_entries: {
        Row: {
          billable: boolean | null
          created_at: string | null
          date: string
          hours: number
          id: string
          mandate_id: string
          narrative: string | null
          organization_id: string
          task_id: string
          timesheet_code: string | null
          user_id: string
        }
        Insert: {
          billable?: boolean | null
          created_at?: string | null
          date: string
          hours: number
          id?: string
          mandate_id: string
          narrative?: string | null
          organization_id: string
          task_id: string
          timesheet_code?: string | null
          user_id: string
        }
        Update: {
          billable?: boolean | null
          created_at?: string | null
          date?: string
          hours?: number
          id?: string
          mandate_id?: string
          narrative?: string | null
          organization_id?: string
          task_id?: string
          timesheet_code?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lpm_time_entries_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_time_entries_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lpm_time_entries_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "lpm_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      mandate_members: {
        Row: {
          created_at: string
          id: string
          mandate_id: string
          role: Database["public"]["Enums"]["mandate_member_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          mandate_id: string
          role?: Database["public"]["Enums"]["mandate_member_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          mandate_id?: string
          role?: Database["public"]["Enums"]["mandate_member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mandate_members_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
        ]
      }
      mandate_templates: {
        Row: {
          created_at: string
          id: string
          mandate_id: string
          template_id: string
          template_type: string
        }
        Insert: {
          created_at?: string
          id?: string
          mandate_id: string
          template_id: string
          template_type: string
        }
        Update: {
          created_at?: string
          id?: string
          mandate_id?: string
          template_id?: string
          template_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "mandate_templates_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
        ]
      }
      mandate_work_packages: {
        Row: {
          assumptions: string | null
          billed_total: number | null
          bucket_id: string | null
          conflict_version: number | null
          created_at: string
          currency: string
          deadline: string | null
          description: string | null
          external_comments: string | null
          fee_model: string | null
          id: string
          in_scope: string[]
          last_modified_by: string | null
          last_synced_at: string | null
          mandate_id: string
          out_of_scope: string[]
          owner_id: string | null
          phase_id: string | null
          position: number
          pricing: string | null
          pricing_details: Json
          pricing_type: string
          questions: Json
          status: string
          sync_version: number
          timesheet_code: string | null
          title: string
          updated_at: string
          version: number | null
          wip_last_updated_at: string | null
          wip_total: number | null
          work_package_id: string
        }
        Insert: {
          assumptions?: string | null
          billed_total?: number | null
          bucket_id?: string | null
          conflict_version?: number | null
          created_at?: string
          currency?: string
          deadline?: string | null
          description?: string | null
          external_comments?: string | null
          fee_model?: string | null
          id?: string
          in_scope?: string[]
          last_modified_by?: string | null
          last_synced_at?: string | null
          mandate_id: string
          out_of_scope?: string[]
          owner_id?: string | null
          phase_id?: string | null
          position?: number
          pricing?: string | null
          pricing_details?: Json
          pricing_type?: string
          questions?: Json
          status?: string
          sync_version?: number
          timesheet_code?: string | null
          title: string
          updated_at?: string
          version?: number | null
          wip_last_updated_at?: string | null
          wip_total?: number | null
          work_package_id: string
        }
        Update: {
          assumptions?: string | null
          billed_total?: number | null
          bucket_id?: string | null
          conflict_version?: number | null
          created_at?: string
          currency?: string
          deadline?: string | null
          description?: string | null
          external_comments?: string | null
          fee_model?: string | null
          id?: string
          in_scope?: string[]
          last_modified_by?: string | null
          last_synced_at?: string | null
          mandate_id?: string
          out_of_scope?: string[]
          owner_id?: string | null
          phase_id?: string | null
          position?: number
          pricing?: string | null
          pricing_details?: Json
          pricing_type?: string
          questions?: Json
          status?: string
          sync_version?: number
          timesheet_code?: string | null
          title?: string
          updated_at?: string
          version?: number | null
          wip_last_updated_at?: string | null
          wip_total?: number | null
          work_package_id?: string
        }
        Relationships: []
      }
      mandates: {
        Row: {
          active_copy_of: string | null
          confidential: boolean
          created_at: string
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          frozen_at: string | null
          id: string
          is_proposal_template: boolean | null
          jurisdiction: string | null
          matter_category: string | null
          matter_type: string | null
          organization_id: string | null
          owner_id: string
          rfp_status: string | null
          source_rfp_id: string | null
          status: Database["public"]["Enums"]["mandate_status"]
          template_id: string | null
          title: string
          updated_at: string
          work_type_id: string | null
        }
        Insert: {
          active_copy_of?: string | null
          confidential?: boolean
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          frozen_at?: string | null
          id?: string
          is_proposal_template?: boolean | null
          jurisdiction?: string | null
          matter_category?: string | null
          matter_type?: string | null
          organization_id?: string | null
          owner_id: string
          rfp_status?: string | null
          source_rfp_id?: string | null
          status?: Database["public"]["Enums"]["mandate_status"]
          template_id?: string | null
          title: string
          updated_at?: string
          work_type_id?: string | null
        }
        Update: {
          active_copy_of?: string | null
          confidential?: boolean
          created_at?: string
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          frozen_at?: string | null
          id?: string
          is_proposal_template?: boolean | null
          jurisdiction?: string | null
          matter_category?: string | null
          matter_type?: string | null
          organization_id?: string | null
          owner_id?: string
          rfp_status?: string | null
          source_rfp_id?: string | null
          status?: Database["public"]["Enums"]["mandate_status"]
          template_id?: string | null
          title?: string
          updated_at?: string
          work_type_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mandates_active_copy_of_fkey"
            columns: ["active_copy_of"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mandates_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mandates_owner_id_fkey_profiles_user_id"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mandates_owner_id_profiles_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "mandates_source_rfp_id_fkey"
            columns: ["source_rfp_id"]
            isOneToOne: false
            referencedRelation: "rfps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mandates_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "matter_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mandates_work_type_id_fkey"
            columns: ["work_type_id"]
            isOneToOne: false
            referencedRelation: "work_types"
            referencedColumns: ["id"]
          },
        ]
      }
      matter_templates: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          id: string
          mandate_id: string
          matter_type: string
          name: string
          organization_id: string
          phases: Json
          source_template_id: string | null
          source_template_type: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          mandate_id: string
          matter_type: string
          name: string
          organization_id: string
          phases?: Json
          source_template_id?: string | null
          source_template_type?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          mandate_id?: string
          matter_type?: string
          name?: string
          organization_id?: string
          phases?: Json
          source_template_id?: string | null
          source_template_type?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      matter_types: {
        Row: {
          created_at: string
          id: string
          matter_description: string | null
          matter_name: string
          matter_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          matter_description?: string | null
          matter_name: string
          matter_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          matter_description?: string | null
          matter_name?: string
          matter_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      message_drafts: {
        Row: {
          attachments: Json | null
          content: string
          created_at: string | null
          id: string
          thread_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          attachments?: Json | null
          content: string
          created_at?: string | null
          id?: string
          thread_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          attachments?: Json | null
          content?: string
          created_at?: string | null
          id?: string
          thread_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_drafts_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      message_read_status: {
        Row: {
          id: string
          message_id: string
          read_at: string | null
          user_id: string
        }
        Insert: {
          id?: string
          message_id: string
          read_at?: string | null
          user_id: string
        }
        Update: {
          id?: string
          message_id?: string
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_read_status_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_threads: {
        Row: {
          channel_type: string
          created_at: string | null
          created_by: string
          id: string
          is_archived: boolean | null
          participant_anbieter_id: string | null
          rfp_id: string
          subject: string
          updated_at: string | null
        }
        Insert: {
          channel_type: string
          created_at?: string | null
          created_by: string
          id?: string
          is_archived?: boolean | null
          participant_anbieter_id?: string | null
          rfp_id: string
          subject: string
          updated_at?: string | null
        }
        Update: {
          channel_type?: string
          created_at?: string | null
          created_by?: string
          id?: string
          is_archived?: boolean | null
          participant_anbieter_id?: string | null
          rfp_id?: string
          subject?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "message_threads_participant_anbieter_id_fkey"
            columns: ["participant_anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_threads_rfp_id_fkey"
            columns: ["rfp_id"]
            isOneToOne: false
            referencedRelation: "rfps"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachments: Json | null
          content: string
          created_at: string | null
          id: string
          is_draft: boolean | null
          parent_message_id: string | null
          sender_type: string
          sender_user_id: string
          thread_id: string
          updated_at: string | null
        }
        Insert: {
          attachments?: Json | null
          content: string
          created_at?: string | null
          id?: string
          is_draft?: boolean | null
          parent_message_id?: string | null
          sender_type: string
          sender_user_id: string
          thread_id: string
          updated_at?: string | null
        }
        Update: {
          attachments?: Json | null
          content?: string
          created_at?: string | null
          id?: string
          is_draft?: boolean | null
          parent_message_id?: string | null
          sender_type?: string
          sender_user_id?: string
          thread_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_parent_message_id_fkey"
            columns: ["parent_message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "message_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_users: {
        Row: {
          created_at: string
          id: string
          organization_id: string
          role: Database["public"]["Enums"]["organization_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          organization_id: string
          role?: Database["public"]["Enums"]["organization_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string
          role?: Database["public"]["Enums"]["organization_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_users_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizational_units: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean | null
          organization_id: string
          unit_code: string | null
          unit_name: string
          unit_type: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          organization_id: string
          unit_code?: string | null
          unit_name: string
          unit_type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          organization_id?: string
          unit_code?: string | null
          unit_name?: string
          unit_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organizational_units_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      password_reset_tokens: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          ip_address: string | null
          reset_code: string
          used_at: string | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          ip_address?: string | null
          reset_code: string
          used_at?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          ip_address?: string | null
          reset_code?: string
          used_at?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      personal_templates: {
        Row: {
          created_at: string
          description: string | null
          id: string
          matter_type: string
          name: string
          organization_id: string | null
          owner_id: string
          phases: Json
          sort_order: number | null
          source_company_template_id: string | null
          source_system_template_id: string | null
          status: Database["public"]["Enums"]["template_status"] | null
          status_template: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          matter_type: string
          name: string
          organization_id?: string | null
          owner_id: string
          phases?: Json
          sort_order?: number | null
          source_company_template_id?: string | null
          source_system_template_id?: string | null
          status?: Database["public"]["Enums"]["template_status"] | null
          status_template?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          matter_type?: string
          name?: string
          organization_id?: string | null
          owner_id?: string
          phases?: Json
          sort_order?: number | null
          source_company_template_id?: string | null
          source_system_template_id?: string | null
          status?: Database["public"]["Enums"]["template_status"] | null
          status_template?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "personal_templates_matter_type_fkey"
            columns: ["matter_type"]
            isOneToOne: false
            referencedRelation: "matter_types"
            referencedColumns: ["matter_type"]
          },
          {
            foreignKeyName: "personal_templates_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "personal_templates_source_company_template_id_fkey"
            columns: ["source_company_template_id"]
            isOneToOne: false
            referencedRelation: "company_templates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "personal_templates_source_system_template_id_fkey"
            columns: ["source_system_template_id"]
            isOneToOne: false
            referencedRelation: "system_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      phases: {
        Row: {
          created_at: string
          id: string
          mandate_id: string
          name: Database["public"]["Enums"]["phase_name"]
          position: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          mandate_id: string
          name: Database["public"]["Enums"]["phase_name"]
          position: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          mandate_id?: string
          name?: Database["public"]["Enums"]["phase_name"]
          position?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "phases_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_locked_until: string | null
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          failed_login_attempts: number | null
          id: string
          last_login_at: string | null
          last_login_ip: string | null
          updated_at: string
          user_id: string
          user_type: Database["public"]["Enums"]["user_type"]
        }
        Insert: {
          account_locked_until?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          failed_login_attempts?: number | null
          id?: string
          last_login_at?: string | null
          last_login_ip?: string | null
          updated_at?: string
          user_id: string
          user_type?: Database["public"]["Enums"]["user_type"]
        }
        Update: {
          account_locked_until?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          failed_login_attempts?: number | null
          id?: string
          last_login_at?: string | null
          last_login_ip?: string | null
          updated_at?: string
          user_id?: string
          user_type?: Database["public"]["Enums"]["user_type"]
        }
        Relationships: []
      }
      question_document_uploads: {
        Row: {
          created_at: string
          file_name: string
          file_path: string
          file_size: number
          id: string
          mime_type: string | null
          question_id: string
          rfp_invitation_id: string
          uploaded_by: string
          work_package_id: string
        }
        Insert: {
          created_at?: string
          file_name: string
          file_path: string
          file_size: number
          id?: string
          mime_type?: string | null
          question_id: string
          rfp_invitation_id: string
          uploaded_by: string
          work_package_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_path?: string
          file_size?: number
          id?: string
          mime_type?: string | null
          question_id?: string
          rfp_invitation_id?: string
          uploaded_by?: string
          work_package_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "question_document_uploads_rfp_invitation_id_fkey"
            columns: ["rfp_invitation_id"]
            isOneToOne: false
            referencedRelation: "rfp_invitations"
            referencedColumns: ["id"]
          },
        ]
      }
      rating_criteria: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          id: string
          is_active: boolean
          name: string
          updated_at: string
          weight: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          weight?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          weight?: number
        }
        Relationships: []
      }
      rfp_email_templates: {
        Row: {
          body: string
          created_at: string
          created_by: string
          id: string
          is_default: boolean | null
          name: string
          placeholders: Json | null
          subject: string
          updated_at: string
        }
        Insert: {
          body: string
          created_at?: string
          created_by: string
          id?: string
          is_default?: boolean | null
          name: string
          placeholders?: Json | null
          subject: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string
          id?: string
          is_default?: boolean | null
          name?: string
          placeholders?: Json | null
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      rfp_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          access_token: string
          anbieter_id: string
          conflict_check_completed: boolean | null
          conflict_check_data: Json | null
          conflict_check_required: boolean | null
          created_at: string
          einreichungsfrist: string | null
          id: string
          invitation_description: string | null
          invitation_title: string | null
          invited_at: string
          invited_by: string
          rfp_id: string
          status: string
          ttl_fixed_cap: number | null
          updated_at: string
        }
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          access_token: string
          anbieter_id: string
          conflict_check_completed?: boolean | null
          conflict_check_data?: Json | null
          conflict_check_required?: boolean | null
          created_at?: string
          einreichungsfrist?: string | null
          id?: string
          invitation_description?: string | null
          invitation_title?: string | null
          invited_at?: string
          invited_by: string
          rfp_id: string
          status?: string
          ttl_fixed_cap?: number | null
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          access_token?: string
          anbieter_id?: string
          conflict_check_completed?: boolean | null
          conflict_check_data?: Json | null
          conflict_check_required?: boolean | null
          created_at?: string
          einreichungsfrist?: string | null
          id?: string
          invitation_description?: string | null
          invitation_title?: string | null
          invited_at?: string
          invited_by?: string
          rfp_id?: string
          status?: string
          ttl_fixed_cap?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rfp_invitations_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rfp_invitations_rfp_id_fkey"
            columns: ["rfp_id"]
            isOneToOne: false
            referencedRelation: "rfps"
            referencedColumns: ["id"]
          },
        ]
      }
      rfps: {
        Row: {
          created_at: string
          current_step: number
          deleted_at: string | null
          deleted_by: string | null
          id: string
          mandate_id: string
          savings_fixed_caps: number | null
          status: Database["public"]["Enums"]["rfp_status"]
          step_data: Json
          updated_at: string
          user_id: string
          zusammenfassung: string | null
        }
        Insert: {
          created_at?: string
          current_step?: number
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          mandate_id: string
          savings_fixed_caps?: number | null
          status?: Database["public"]["Enums"]["rfp_status"]
          step_data?: Json
          updated_at?: string
          user_id: string
          zusammenfassung?: string | null
        }
        Update: {
          created_at?: string
          current_step?: number
          deleted_at?: string | null
          deleted_by?: string | null
          id?: string
          mandate_id?: string
          savings_fixed_caps?: number | null
          status?: Database["public"]["Enums"]["rfp_status"]
          step_data?: Json
          updated_at?: string
          user_id?: string
          zusammenfassung?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rfps_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
        ]
      }
      shortlist: {
        Row: {
          anbieter_id: string
          created_at: string
          id: string
          user_id: string
        }
        Insert: {
          anbieter_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          anbieter_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shortlist_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
        ]
      }
      size_categories: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      specializations: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      supplier_assessments: {
        Row: {
          anbieter_id: string
          assessment_date: string
          assessment_type: Database["public"]["Enums"]["assessment_type"]
          created_at: string
          created_by: string
          id: string
          mandate_id: string | null
          organization_id: string
          overall_rating: number | null
          review_meeting_completed: boolean | null
          rfp_id: string | null
          scheduled_review_date: string | null
          status: Database["public"]["Enums"]["assessment_status"]
          updated_at: string
          would_rehire: boolean | null
        }
        Insert: {
          anbieter_id: string
          assessment_date?: string
          assessment_type: Database["public"]["Enums"]["assessment_type"]
          created_at?: string
          created_by: string
          id?: string
          mandate_id?: string | null
          organization_id: string
          overall_rating?: number | null
          review_meeting_completed?: boolean | null
          rfp_id?: string | null
          scheduled_review_date?: string | null
          status?: Database["public"]["Enums"]["assessment_status"]
          updated_at?: string
          would_rehire?: boolean | null
        }
        Update: {
          anbieter_id?: string
          assessment_date?: string
          assessment_type?: Database["public"]["Enums"]["assessment_type"]
          created_at?: string
          created_by?: string
          id?: string
          mandate_id?: string | null
          organization_id?: string
          overall_rating?: number | null
          review_meeting_completed?: boolean | null
          rfp_id?: string | null
          scheduled_review_date?: string | null
          status?: Database["public"]["Enums"]["assessment_status"]
          updated_at?: string
          would_rehire?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_assessments_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_assessments_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_assessments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_assessments_rfp_id_fkey"
            columns: ["rfp_id"]
            isOneToOne: false
            referencedRelation: "rfps"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_documents: {
        Row: {
          anbieter_id: string
          created_at: string
          description: string | null
          document_type: Database["public"]["Enums"]["document_type"]
          expiry_date: string | null
          file_name: string
          file_size: number | null
          file_url: string
          id: string
          is_confidential: boolean | null
          mime_type: string | null
          organization_id: string
          replaced_document_id: string | null
          tags: Json | null
          uploaded_at: string
          uploaded_by: string
          version_number: number | null
        }
        Insert: {
          anbieter_id: string
          created_at?: string
          description?: string | null
          document_type: Database["public"]["Enums"]["document_type"]
          expiry_date?: string | null
          file_name: string
          file_size?: number | null
          file_url: string
          id?: string
          is_confidential?: boolean | null
          mime_type?: string | null
          organization_id: string
          replaced_document_id?: string | null
          tags?: Json | null
          uploaded_at?: string
          uploaded_by: string
          version_number?: number | null
        }
        Update: {
          anbieter_id?: string
          created_at?: string
          description?: string | null
          document_type?: Database["public"]["Enums"]["document_type"]
          expiry_date?: string | null
          file_name?: string
          file_size?: number | null
          file_url?: string
          id?: string
          is_confidential?: boolean | null
          mime_type?: string | null
          organization_id?: string
          replaced_document_id?: string | null
          tags?: Json | null
          uploaded_at?: string
          uploaded_by?: string
          version_number?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_documents_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_documents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_documents_replaced_document_id_fkey"
            columns: ["replaced_document_id"]
            isOneToOne: false
            referencedRelation: "supplier_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_feedback: {
        Row: {
          anbieter_id: string
          assessment_id: string
          clarity_of_instructions: number | null
          collaboration_effectiveness: number | null
          communication_rating: number | null
          created_at: string
          general_feedback: string | null
          id: string
          payment_timeliness: number | null
          rating_of_buyer: number | null
          submitted_at: string
          submitted_by_external_user_id: string | null
          suggestions_for_improvement: string | null
          willingness_to_work_again: boolean | null
        }
        Insert: {
          anbieter_id: string
          assessment_id: string
          clarity_of_instructions?: number | null
          collaboration_effectiveness?: number | null
          communication_rating?: number | null
          created_at?: string
          general_feedback?: string | null
          id?: string
          payment_timeliness?: number | null
          rating_of_buyer?: number | null
          submitted_at?: string
          submitted_by_external_user_id?: string | null
          suggestions_for_improvement?: string | null
          willingness_to_work_again?: boolean | null
        }
        Update: {
          anbieter_id?: string
          assessment_id?: string
          clarity_of_instructions?: number | null
          collaboration_effectiveness?: number | null
          communication_rating?: number | null
          created_at?: string
          general_feedback?: string | null
          id?: string
          payment_timeliness?: number | null
          rating_of_buyer?: number | null
          submitted_at?: string
          submitted_by_external_user_id?: string | null
          suggestions_for_improvement?: string | null
          willingness_to_work_again?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_feedback_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_feedback_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "supplier_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_feedback_submitted_by_external_user_id_fkey"
            columns: ["submitted_by_external_user_id"]
            isOneToOne: false
            referencedRelation: "external_users"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_kpis: {
        Row: {
          anbieter_id: string
          average_satisfaction_score: number | null
          budget_adherence_percentage: number | null
          calculated_at: string
          cost_savings_achieved: number | null
          created_at: string
          id: string
          innovation_suggestions: number | null
          issues_escalated: number | null
          issues_resolved: number | null
          kpi_type: Database["public"]["Enums"]["kpi_period_type"]
          matters_completed_on_time: number | null
          organization_id: string
          period_end: string
          period_start: string
          response_time_avg_hours: number | null
          total_matters_assigned: number | null
          total_spend: number | null
        }
        Insert: {
          anbieter_id: string
          average_satisfaction_score?: number | null
          budget_adherence_percentage?: number | null
          calculated_at?: string
          cost_savings_achieved?: number | null
          created_at?: string
          id?: string
          innovation_suggestions?: number | null
          issues_escalated?: number | null
          issues_resolved?: number | null
          kpi_type: Database["public"]["Enums"]["kpi_period_type"]
          matters_completed_on_time?: number | null
          organization_id: string
          period_end: string
          period_start: string
          response_time_avg_hours?: number | null
          total_matters_assigned?: number | null
          total_spend?: number | null
        }
        Update: {
          anbieter_id?: string
          average_satisfaction_score?: number | null
          budget_adherence_percentage?: number | null
          calculated_at?: string
          cost_savings_achieved?: number | null
          created_at?: string
          id?: string
          innovation_suggestions?: number | null
          issues_escalated?: number | null
          issues_resolved?: number | null
          kpi_type?: Database["public"]["Enums"]["kpi_period_type"]
          matters_completed_on_time?: number | null
          organization_id?: string
          period_end?: string
          period_start?: string
          response_time_avg_hours?: number | null
          total_matters_assigned?: number | null
          total_spend?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_kpis_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_kpis_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_relationship_timeline: {
        Row: {
          anbieter_id: string
          created_at: string
          created_by: string
          description: string | null
          event_date: string
          event_type: Database["public"]["Enums"]["timeline_event_type"]
          id: string
          organization_id: string
          related_assessment_id: string | null
          related_mandate_id: string | null
          related_rfp_id: string | null
          title: string
          visibility: Database["public"]["Enums"]["event_visibility"]
        }
        Insert: {
          anbieter_id: string
          created_at?: string
          created_by: string
          description?: string | null
          event_date?: string
          event_type: Database["public"]["Enums"]["timeline_event_type"]
          id?: string
          organization_id: string
          related_assessment_id?: string | null
          related_mandate_id?: string | null
          related_rfp_id?: string | null
          title: string
          visibility?: Database["public"]["Enums"]["event_visibility"]
        }
        Update: {
          anbieter_id?: string
          created_at?: string
          created_by?: string
          description?: string | null
          event_date?: string
          event_type?: Database["public"]["Enums"]["timeline_event_type"]
          id?: string
          organization_id?: string
          related_assessment_id?: string | null
          related_mandate_id?: string | null
          related_rfp_id?: string | null
          title?: string
          visibility?: Database["public"]["Enums"]["event_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "supplier_relationship_timeline_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_relationship_timeline_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_relationship_timeline_related_assessment_id_fkey"
            columns: ["related_assessment_id"]
            isOneToOne: false
            referencedRelation: "supplier_assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_relationship_timeline_related_mandate_id_fkey"
            columns: ["related_mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_relationship_timeline_related_rfp_id_fkey"
            columns: ["related_rfp_id"]
            isOneToOne: false
            referencedRelation: "rfps"
            referencedColumns: ["id"]
          },
        ]
      }
      system_templates: {
        Row: {
          created_at: string
          description: string | null
          id: string
          matter_type: string
          name: string
          owner_id: string | null
          phases: Json
          sort_order: number | null
          status: Database["public"]["Enums"]["template_status"] | null
          status_template: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          matter_type: string
          name: string
          owner_id?: string | null
          phases?: Json
          sort_order?: number | null
          status?: Database["public"]["Enums"]["template_status"] | null
          status_template?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          matter_type?: string
          name?: string
          owner_id?: string | null
          phases?: Json
          sort_order?: number | null
          status?: Database["public"]["Enums"]["template_status"] | null
          status_template?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "system_templates_matter_type_fkey"
            columns: ["matter_type"]
            isOneToOne: false
            referencedRelation: "matter_types"
            referencedColumns: ["matter_type"]
          },
        ]
      }
      timesheet_import_batches: {
        Row: {
          anbieter_id: string
          created_at: string
          error_log: Json | null
          id: string
          import_date: string
          imported_by: string | null
          mandate_id: string
          source_file_name: string | null
          status: string
          total_billing_amount: number
          total_items: number
        }
        Insert: {
          anbieter_id: string
          created_at?: string
          error_log?: Json | null
          id?: string
          import_date?: string
          imported_by?: string | null
          mandate_id: string
          source_file_name?: string | null
          status?: string
          total_billing_amount?: number
          total_items?: number
        }
        Update: {
          anbieter_id?: string
          created_at?: string
          error_log?: Json | null
          id?: string
          import_date?: string
          imported_by?: string | null
          mandate_id?: string
          source_file_name?: string | null
          status?: string
          total_billing_amount?: number
          total_items?: number
        }
        Relationships: [
          {
            foreignKeyName: "timesheet_import_batches_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_import_batches_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
        ]
      }
      timesheet_items: {
        Row: {
          anbieter_id: string
          billing_amount: number
          created_at: string
          currency: string
          entry_date: string
          external_user_id: string | null
          hourly_rate: number
          hours_worked: number
          id: string
          import_batch_id: string | null
          imported_at: string
          imported_by: string | null
          lawyer_name: string
          mandate_id: string
          narrative: string
          seniority_level: string
          timesheet_code: string
          updated_at: string
          work_package_id: string
        }
        Insert: {
          anbieter_id: string
          billing_amount: number
          created_at?: string
          currency?: string
          entry_date: string
          external_user_id?: string | null
          hourly_rate: number
          hours_worked: number
          id?: string
          import_batch_id?: string | null
          imported_at?: string
          imported_by?: string | null
          lawyer_name: string
          mandate_id: string
          narrative: string
          seniority_level: string
          timesheet_code: string
          updated_at?: string
          work_package_id: string
        }
        Update: {
          anbieter_id?: string
          billing_amount?: number
          created_at?: string
          currency?: string
          entry_date?: string
          external_user_id?: string | null
          hourly_rate?: number
          hours_worked?: number
          id?: string
          import_batch_id?: string | null
          imported_at?: string
          imported_by?: string | null
          lawyer_name?: string
          mandate_id?: string
          narrative?: string
          seniority_level?: string
          timesheet_code?: string
          updated_at?: string
          work_package_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_timesheet_import_batch"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "timesheet_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_items_anbieter_id_fkey"
            columns: ["anbieter_id"]
            isOneToOne: false
            referencedRelation: "anbieter"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_items_external_user_id_fkey"
            columns: ["external_user_id"]
            isOneToOne: false
            referencedRelation: "external_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timesheet_items_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "mandates"
            referencedColumns: ["id"]
          },
        ]
      }
      timesheet_line_items: {
        Row: {
          ai_analysis_id: string | null
          ai_confidence_score: number | null
          ai_predicted_reasons: Json | null
          billing_period: string | null
          created_at: string
          entry_date: string | null
          hourly_rate: number | null
          hours_worked: number | null
          id: string
          invoice_id: string
          lawyer_name: string | null
          line_amount: number
          line_hash: string | null
          line_item_id: string | null
          line_type: string
          narrative: string | null
          rejection_comments: string | null
          rejection_reason: string | null
          rejection_reason_id: string | null
          reviewer_comments: string | null
          seniority_level: string | null
          status: Database["public"]["Enums"]["line_item_status"]
          timesheet_code: string
          updated_at: string
          version_number: number | null
        }
        Insert: {
          ai_analysis_id?: string | null
          ai_confidence_score?: number | null
          ai_predicted_reasons?: Json | null
          billing_period?: string | null
          created_at?: string
          entry_date?: string | null
          hourly_rate?: number | null
          hours_worked?: number | null
          id?: string
          invoice_id: string
          lawyer_name?: string | null
          line_amount: number
          line_hash?: string | null
          line_item_id?: string | null
          line_type: string
          narrative?: string | null
          rejection_comments?: string | null
          rejection_reason?: string | null
          rejection_reason_id?: string | null
          reviewer_comments?: string | null
          seniority_level?: string | null
          status?: Database["public"]["Enums"]["line_item_status"]
          timesheet_code: string
          updated_at?: string
          version_number?: number | null
        }
        Update: {
          ai_analysis_id?: string | null
          ai_confidence_score?: number | null
          ai_predicted_reasons?: Json | null
          billing_period?: string | null
          created_at?: string
          entry_date?: string | null
          hourly_rate?: number | null
          hours_worked?: number | null
          id?: string
          invoice_id?: string
          lawyer_name?: string | null
          line_amount?: number
          line_hash?: string | null
          line_item_id?: string | null
          line_type?: string
          narrative?: string | null
          rejection_comments?: string | null
          rejection_reason?: string | null
          rejection_reason_id?: string | null
          reviewer_comments?: string | null
          seniority_level?: string | null
          status?: Database["public"]["Enums"]["line_item_status"]
          timesheet_code?: string
          updated_at?: string
          version_number?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "invoice_line_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      timesheet_line_items_history: {
        Row: {
          ai_confidence_score: number | null
          ai_predicted_reasons: Json | null
          archived_at: string | null
          billing_period: string | null
          created_at: string | null
          entry_date: string | null
          hourly_rate: number | null
          hours_worked: number | null
          id: string
          invoice_id: string
          lawyer_name: string | null
          line_amount: number
          line_hash: string | null
          line_item_id: string
          line_type: Database["public"]["Enums"]["line_type"]
          narrative: string | null
          original_line_item_id: string
          rejection_comments: string | null
          rejection_reason_id: string | null
          reviewer_comments: string | null
          seniority_level: string | null
          status: Database["public"]["Enums"]["line_item_status"]
          timesheet_code: string
          version_number: number
        }
        Insert: {
          ai_confidence_score?: number | null
          ai_predicted_reasons?: Json | null
          archived_at?: string | null
          billing_period?: string | null
          created_at?: string | null
          entry_date?: string | null
          hourly_rate?: number | null
          hours_worked?: number | null
          id?: string
          invoice_id: string
          lawyer_name?: string | null
          line_amount: number
          line_hash?: string | null
          line_item_id: string
          line_type: Database["public"]["Enums"]["line_type"]
          narrative?: string | null
          original_line_item_id: string
          rejection_comments?: string | null
          rejection_reason_id?: string | null
          reviewer_comments?: string | null
          seniority_level?: string | null
          status: Database["public"]["Enums"]["line_item_status"]
          timesheet_code: string
          version_number: number
        }
        Update: {
          ai_confidence_score?: number | null
          ai_predicted_reasons?: Json | null
          archived_at?: string | null
          billing_period?: string | null
          created_at?: string | null
          entry_date?: string | null
          hourly_rate?: number | null
          hours_worked?: number | null
          id?: string
          invoice_id?: string
          lawyer_name?: string | null
          line_amount?: number
          line_hash?: string | null
          line_item_id?: string
          line_type?: Database["public"]["Enums"]["line_type"]
          narrative?: string | null
          original_line_item_id?: string
          rejection_comments?: string | null
          rejection_reason_id?: string | null
          reviewer_comments?: string | null
          seniority_level?: string | null
          status?: Database["public"]["Enums"]["line_item_status"]
          timesheet_code?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "timesheet_line_items_history_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      unified_templates: {
        Row: {
          anbieter_id: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          matter_id: string | null
          matter_type: string | null
          name: string
          organization_id: string
          owner_id: string | null
          parent_template_id: string | null
          phases: Json
          source_template_id: string | null
          source_template_type: string | null
          status: string
          template_type: string
          updated_at: string
          visibility: string
        }
        Insert: {
          anbieter_id?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          matter_id?: string | null
          matter_type?: string | null
          name: string
          organization_id: string
          owner_id?: string | null
          parent_template_id?: string | null
          phases?: Json
          source_template_id?: string | null
          source_template_type?: string | null
          status?: string
          template_type: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          anbieter_id?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          matter_id?: string | null
          matter_type?: string | null
          name?: string
          organization_id?: string
          owner_id?: string | null
          parent_template_id?: string | null
          phases?: Json
          source_template_id?: string | null
          source_template_type?: string | null
          status?: string
          template_type?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "unified_templates_parent_template_id_fkey"
            columns: ["parent_template_id"]
            isOneToOne: false
            referencedRelation: "unified_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      user_delegations: {
        Row: {
          created_at: string
          delegate_user_id: string
          id: string
          organization_id: string
          principal_user_id: string
        }
        Insert: {
          created_at?: string
          delegate_user_id: string
          id?: string
          organization_id: string
          principal_user_id: string
        }
        Update: {
          created_at?: string
          delegate_user_id?: string
          id?: string
          organization_id?: string
          principal_user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          first_name: string | null
          id: string
          last_name: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          first_name?: string | null
          id?: string
          last_name?: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          first_name?: string | null
          id?: string
          last_name?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      work_package_hourly_rates: {
        Row: {
          created_at: string
          id: string
          rate: number
          role: string
          updated_at: string
          work_package_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          rate: number
          role: string
          updated_at?: string
          work_package_id: string
        }
        Update: {
          created_at?: string
          id?: string
          rate?: number
          role?: string
          updated_at?: string
          work_package_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_package_hourly_rates_work_package_id_fkey"
            columns: ["work_package_id"]
            isOneToOne: false
            referencedRelation: "work_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      work_packages: {
        Row: {
          annahme: string | null
          cap_amount: number | null
          created_at: string
          currency: string | null
          deadline: string | null
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          external_comments: string | null
          id: string
          in_scope: string[]
          out_of_scope: string[]
          owner_id: string | null
          phase_id: string
          pricing: string | null
          pricing_details: Json | null
          pricing_type: Database["public"]["Enums"]["pricing_type"] | null
          questions: string[] | null
          status: string | null
          title: string
          total_amount: number | null
          updated_at: string
        }
        Insert: {
          annahme?: string | null
          cap_amount?: number | null
          created_at?: string
          currency?: string | null
          deadline?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          external_comments?: string | null
          id?: string
          in_scope?: string[]
          out_of_scope?: string[]
          owner_id?: string | null
          phase_id: string
          pricing?: string | null
          pricing_details?: Json | null
          pricing_type?: Database["public"]["Enums"]["pricing_type"] | null
          questions?: string[] | null
          status?: string | null
          title: string
          total_amount?: number | null
          updated_at?: string
        }
        Update: {
          annahme?: string | null
          cap_amount?: number | null
          created_at?: string
          currency?: string | null
          deadline?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          external_comments?: string | null
          id?: string
          in_scope?: string[]
          out_of_scope?: string[]
          owner_id?: string | null
          phase_id?: string
          pricing?: string | null
          pricing_details?: Json | null
          pricing_type?: Database["public"]["Enums"]["pricing_type"] | null
          questions?: string[] | null
          status?: string | null
          title?: string
          total_amount?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_packages_phase_id_fkey"
            columns: ["phase_id"]
            isOneToOne: false
            referencedRelation: "phases"
            referencedColumns: ["id"]
          },
        ]
      }
      work_types: {
        Row: {
          created_at: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          matter_type_id: string
          updated_at: string | null
          work_type_code: string
          work_type_description: string | null
          work_type_name: string
        }
        Insert: {
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          matter_type_id: string
          updated_at?: string | null
          work_type_code: string
          work_type_description?: string | null
          work_type_name: string
        }
        Update: {
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          matter_type_id?: string
          updated_at?: string | null
          work_type_code?: string
          work_type_description?: string | null
          work_type_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_types_matter_type_id_fkey"
            columns: ["matter_type_id"]
            isOneToOne: false
            referencedRelation: "matter_types"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_rfp_proposal:
        | {
            Args: {
              _accepted_by?: string
              _anbieter_id: string
              _rfp_id: string
            }
            Returns: Json
          }
        | {
            Args: { accepted_by?: string; rfp_invitation_id: string }
            Returns: Json
          }
      add_mandate_member: {
        Args: {
          _mandate_id: string
          _role?: Database["public"]["Enums"]["mandate_member_role"]
          _user_id: string
        }
        Returns: string
      }
      allocate_invoice_to_work_packages:
        | { Args: { _invoice_id: string }; Returns: Json }
        | {
            Args: { _allocated_by?: string; _invoice_id: string }
            Returns: Json
          }
        | { Args: { p_allocations: Json; p_invoice_id: string }; Returns: Json }
      auto_create_budget_commitment: {
        Args: {
          p_mandate_id: string
          p_rfp_invitation_id: string
          p_tbv_amount: number
        }
        Returns: Json
      }
      build_hourly_rates_from_submission: {
        Args: { pricing_data: Json }
        Returns: Json
      }
      calculate_and_update_rfp_savings: {
        Args: { _rfp_id: string }
        Returns: number
      }
      calculate_available_budget: {
        Args: { allocation_id: string }
        Returns: number
      }
      calculate_festpreis_total: {
        Args: { _anbieter_id: string; _board_data: Json; _rfp_id: string }
        Returns: number
      }
      calculate_fixed_cap_total: {
        Args: { _anbieter_id: string; _rfp_id: string }
        Returns: number
      }
      calculate_mandate_progress: {
        Args: { p_mandate_id: string }
        Returns: number
      }
      calculate_phase_progress: {
        Args: { p_phase_id: string }
        Returns: number
      }
      calculate_rfp_auction_status: {
        Args: { _rfp_id: string }
        Returns: Database["public"]["Enums"]["rfp_status"]
      }
      calculate_work_package_progress: {
        Args: { wp_task_id: string }
        Returns: number
      }
      can_access_external_submission: {
        Args: { _external_user_id: string; _user_id: string }
        Returns: boolean
      }
      can_create_mandate_for: {
        Args: { _delegate: string; _org: string; _owner: string }
        Returns: boolean
      }
      can_manage_organization: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      can_view_rfp_submission: {
        Args: { _rfp_invitation_id: string; _user_id: string }
        Returns: boolean
      }
      convert_text_array_to_question_objects: {
        Args: { questions_array: string[] }
        Returns: Json
      }
      create_auction_from_rfp:
        | { Args: { _auction_config: Json; _rfp_id: string }; Returns: string }
        | {
            Args: {
              _auction_config: Json
              _rfp_id: string
              _selected_bidder_ids?: string[]
            }
            Returns: string
          }
      create_password_reset_token: {
        Args: { ip_addr?: string; user_agent_str?: string; user_email: string }
        Returns: string
      }
      deallocate_invoice: { Args: { p_invoice_id: string }; Returns: Json }
      delete_mandate_cascade: { Args: { _mandate_id: string }; Returns: Json }
      generate_access_token: { Args: never; Returns: string }
      generate_reset_code: { Args: never; Returns: string }
      get_anbieter_for_auction: {
        Args: { _auction_id: string }
        Returns: {
          afa_rate: number
          description: string
          id: string
          logo_url: string
          name: string
          size_desc: string
          specialties: Json
        }[]
      }
      get_approved_wip_by_mandate: {
        Args: { _mandate_id: string }
        Returns: {
          approved_total: number
          timesheet_code: string
        }[]
      }
      get_mandate_id_for_phase: { Args: { _phase_id: string }; Returns: string }
      get_mandate_id_for_work_package: {
        Args: { _wp_id: string }
        Returns: string
      }
      get_mandate_members: {
        Args: { _mandate_id: string }
        Returns: {
          created_at: string
          member_id: string
          role: Database["public"]["Enums"]["mandate_member_role"]
          user_email: string
          user_id: string
          user_name: string
        }[]
      }
      get_organization_users: {
        Args: { _org_id: string }
        Returns: {
          created_at: string
          display_name: string
          email: string
          is_active: boolean
          last_sign_in_at: string
          org_role: Database["public"]["Enums"]["organization_role"]
          user_id: string
          user_type: string
        }[]
      }
      get_user_organizations: {
        Args: { _user_id?: string }
        Returns: {
          org_id: string
          org_name: string
          user_role: Database["public"]["Enums"]["organization_role"]
        }[]
      }
      has_org_role: {
        Args: {
          _org_id: string
          _role: Database["public"]["Enums"]["organization_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      invite_user_to_organization: {
        Args: {
          _email: string
          _invited_by?: string
          _org_id: string
          _role?: Database["public"]["Enums"]["organization_role"]
        }
        Returns: string
      }
      is_legal_ops_admin: { Args: never; Returns: boolean }
      is_member_of_mandate: {
        Args: { _mandate_id: string; _user_id: string }
        Returns: boolean
      }
      is_organization_admin: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      is_owner_of_mandate: {
        Args: { _mandate_id: string; _user_id: string }
        Returns: boolean
      }
      is_systemadmin: { Args: { _user_id: string }; Returns: boolean }
      link_orphaned_matter_templates: { Args: never; Returns: undefined }
      manual_refresh_board_total: {
        Args: { _anbieter_id: string; _rfp_id: string }
        Returns: Json
      }
      parse_de_number: { Args: { txt: string }; Returns: number }
      refresh_allocation_amounts: {
        Args: { allocation_id: string }
        Returns: undefined
      }
      refresh_board_total_simple: {
        Args: { _anbieter_id: string; _rfp_id: string }
        Returns: undefined
      }
      remove_mandate_member: {
        Args: { _mandate_id: string; _user_id: string }
        Returns: boolean
      }
      repair_corrupted_template_questions: {
        Args: { _mandate_id: string }
        Returns: Json
      }
      repair_question_types: {
        Args: { _mandate_id: string }
        Returns: undefined
      }
      standardize_template_phases: {
        Args: { phases_data: Json }
        Returns: Json
      }
      submit_auction_bid: {
        Args: {
          _auction_id: string
          _bidder_id: string
          _note?: string
          _price_eur: number
          _user_id?: string
        }
        Returns: Json
      }
      transform_wip_to_billed: {
        Args: { _amount: number; _mandate_id: string; _work_package_id: string }
        Returns: undefined
      }
      update_auction_phase: {
        Args: {
          _auction_id: string
          _new_phase: Database["public"]["Enums"]["auction_phase"]
        }
        Returns: boolean
      }
      update_bidder_connection: {
        Args: { _bidder_id: string; _is_connected?: boolean; _status: string }
        Returns: boolean
      }
      update_mandate_wip_totals: {
        Args: { _mandate_id: string }
        Returns: undefined
      }
      update_work_package_wip_total: {
        Args: { _mandate_id: string; _work_package_id: string }
        Returns: undefined
      }
      upsert_external_submission: {
        Args: {
          _external_user_id: string
          _pricing_data?: Json
          _question_answers?: Json
          _rfp_invitation_id: string
          _status?: string
          _work_package_id: string
        }
        Returns: Json
      }
      validate_bid_amount: {
        Args: { _auction_id: string; _bidder_id: string; _new_price: number }
        Returns: Json
      }
      validate_question_types: { Args: { phases_data: Json }; Returns: Json }
    }
    Enums: {
      activity_status: "open" | "done"
      app_role: "admin" | "moderator" | "user" | "systemadmin"
      assessment_status:
        | "draft"
        | "internal_review"
        | "shared_with_supplier"
        | "supplier_feedback_received"
        | "finalized"
      assessment_type: "post_matter" | "quarterly" | "annual" | "ad_hoc"
      auction_phase:
        | "setup"
        | "lobby"
        | "active"
        | "paused"
        | "ended"
        | "cancelled"
      content_type: "article" | "whitepaper" | "webinar" | "podcast" | "event"
      document_type:
        | "contract"
        | "insurance"
        | "assessment_report"
        | "annual_review"
        | "rate_card"
        | "case_study"
        | "presentation"
        | "other"
      european_country:
        | "Deutschland"
        | "Österreich"
        | "Schweiz"
        | "Frankreich"
        | "Italien"
        | "Spanien"
        | "Niederlande"
        | "Belgien"
        | "Polen"
        | "Tschechien"
        | "Ungarn"
        | "Slowakei"
        | "Slowenien"
        | "Kroatien"
        | "Rumänien"
        | "Bulgarien"
        | "Griechenland"
        | "Portugal"
        | "Irland"
        | "Dänemark"
        | "Schweden"
        | "Norwegen"
        | "Finnland"
        | "Island"
        | "Luxemburg"
        | "Malta"
        | "Zypern"
        | "Estland"
        | "Lettland"
        | "Litauen"
      event_visibility: "internal" | "shared_with_supplier"
      invoice_status:
        | "pending_review"
        | "approved"
        | "rejected"
        | "corrections_required"
        | "draft"
      kpi_period_type: "quarterly" | "annual" | "ytd"
      kyc_document_category:
        | "company_information"
        | "legal_compliance"
        | "procurement_instructions"
        | "industry_context"
        | "templates_forms"
        | "technology_tools"
        | "historical_precedents"
      kyc_visibility_level: "all_firms" | "preferred_only" | "specific_firms"
      line_item_status:
        | "pending"
        | "approved"
        | "rejected"
        | "pending_review"
        | "auto_rejected"
        | "resubmitted"
      line_type: "aufwand" | "cap" | "fixed_fee"
      lpm_milestone_status: "upcoming" | "due" | "completed" | "overdue"
      lpm_task_priority: "critical" | "high" | "medium" | "low"
      lpm_task_status:
        | "not_started"
        | "in_progress"
        | "in_review"
        | "completed"
        | "on_hold"
      lpm_visibility: "shared" | "internal_only"
      mandate_member_role: "viewer" | "editor"
      mandate_status: "active" | "archived" | "open" | "rfpd" | "instructed"
      mandate_type:
        | "litigation"
        | "contract"
        | "compliance"
        | "corporate"
        | "employment"
        | "ip"
        | "real_estate"
        | "tax"
        | "ma"
      media_type: "image" | "video" | "document"
      organization_role: "systemadmin" | "admin" | "user"
      panel_category: "panel_1st_tier" | "panel_2nd_tier"
      phase_name:
        | "preparation"
        | "due_diligence"
        | "negotiation"
        | "signing"
        | "closing"
        | "post_closing"
      pricing_type: "aufwand" | "festpreis" | "cap"
      rfp_status:
        | "open"
        | "sent"
        | "pending"
        | "closed"
        | "ready_for_auction"
        | "awarded"
      seniority_level:
        | "Equity Partner"
        | "Partner"
        | "Counsel"
        | "Associate 8"
        | "Associate 7"
        | "Associate 6"
        | "Associate 5"
        | "Associate 4"
        | "Associate 3"
        | "Associate 2"
        | "Associate 1"
      supplier_risk_rating: "low" | "medium" | "high"
      template_status: "draft" | "active" | "archived" | "under_review"
      timeline_event_type:
        | "first_contact"
        | "first_rfp"
        | "first_matter"
        | "assessment"
        | "annual_review"
        | "contract_signed"
        | "issue_escalation"
        | "achievement"
        | "note"
      user_type: "inhouse" | "external" | "provider"
      work_package_status: "open" | "in_progress" | "done"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      activity_status: ["open", "done"],
      app_role: ["admin", "moderator", "user", "systemadmin"],
      assessment_status: [
        "draft",
        "internal_review",
        "shared_with_supplier",
        "supplier_feedback_received",
        "finalized",
      ],
      assessment_type: ["post_matter", "quarterly", "annual", "ad_hoc"],
      auction_phase: [
        "setup",
        "lobby",
        "active",
        "paused",
        "ended",
        "cancelled",
      ],
      content_type: ["article", "whitepaper", "webinar", "podcast", "event"],
      document_type: [
        "contract",
        "insurance",
        "assessment_report",
        "annual_review",
        "rate_card",
        "case_study",
        "presentation",
        "other",
      ],
      european_country: [
        "Deutschland",
        "Österreich",
        "Schweiz",
        "Frankreich",
        "Italien",
        "Spanien",
        "Niederlande",
        "Belgien",
        "Polen",
        "Tschechien",
        "Ungarn",
        "Slowakei",
        "Slowenien",
        "Kroatien",
        "Rumänien",
        "Bulgarien",
        "Griechenland",
        "Portugal",
        "Irland",
        "Dänemark",
        "Schweden",
        "Norwegen",
        "Finnland",
        "Island",
        "Luxemburg",
        "Malta",
        "Zypern",
        "Estland",
        "Lettland",
        "Litauen",
      ],
      event_visibility: ["internal", "shared_with_supplier"],
      invoice_status: [
        "pending_review",
        "approved",
        "rejected",
        "corrections_required",
        "draft",
      ],
      kpi_period_type: ["quarterly", "annual", "ytd"],
      kyc_document_category: [
        "company_information",
        "legal_compliance",
        "procurement_instructions",
        "industry_context",
        "templates_forms",
        "technology_tools",
        "historical_precedents",
      ],
      kyc_visibility_level: ["all_firms", "preferred_only", "specific_firms"],
      line_item_status: [
        "pending",
        "approved",
        "rejected",
        "pending_review",
        "auto_rejected",
        "resubmitted",
      ],
      line_type: ["aufwand", "cap", "fixed_fee"],
      lpm_milestone_status: ["upcoming", "due", "completed", "overdue"],
      lpm_task_priority: ["critical", "high", "medium", "low"],
      lpm_task_status: [
        "not_started",
        "in_progress",
        "in_review",
        "completed",
        "on_hold",
      ],
      lpm_visibility: ["shared", "internal_only"],
      mandate_member_role: ["viewer", "editor"],
      mandate_status: ["active", "archived", "open", "rfpd", "instructed"],
      mandate_type: [
        "litigation",
        "contract",
        "compliance",
        "corporate",
        "employment",
        "ip",
        "real_estate",
        "tax",
        "ma",
      ],
      media_type: ["image", "video", "document"],
      organization_role: ["systemadmin", "admin", "user"],
      panel_category: ["panel_1st_tier", "panel_2nd_tier"],
      phase_name: [
        "preparation",
        "due_diligence",
        "negotiation",
        "signing",
        "closing",
        "post_closing",
      ],
      pricing_type: ["aufwand", "festpreis", "cap"],
      rfp_status: [
        "open",
        "sent",
        "pending",
        "closed",
        "ready_for_auction",
        "awarded",
      ],
      seniority_level: [
        "Equity Partner",
        "Partner",
        "Counsel",
        "Associate 8",
        "Associate 7",
        "Associate 6",
        "Associate 5",
        "Associate 4",
        "Associate 3",
        "Associate 2",
        "Associate 1",
      ],
      supplier_risk_rating: ["low", "medium", "high"],
      template_status: ["draft", "active", "archived", "under_review"],
      timeline_event_type: [
        "first_contact",
        "first_rfp",
        "first_matter",
        "assessment",
        "annual_review",
        "contract_signed",
        "issue_escalation",
        "achievement",
        "note",
      ],
      user_type: ["inhouse", "external", "provider"],
      work_package_status: ["open", "in_progress", "done"],
    },
  },
} as const
