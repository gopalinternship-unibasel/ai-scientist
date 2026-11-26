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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      domain_rules: {
        Row: {
          active: boolean
          confidence: number
          created_at: string
          domain: string
          id: string
          rule: string
          source_count: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          confidence?: number
          created_at?: string
          domain: string
          id?: string
          rule: string
          source_count?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          confidence?: number
          created_at?: string
          domain?: string
          id?: string
          rule?: string
          source_count?: number
          updated_at?: string
        }
        Relationships: []
      }
      eval_runs: {
        Row: {
          applied_lesson_count: number
          arm: string
          batch_id: string
          created_at: string
          hypothesis: string
          id: string
          judge_notes: string | null
          plan_excerpt: string | null
          score_feasibility: number | null
          score_overall: number | null
          score_sku: number | null
          score_specificity: number | null
          score_timeline: number | null
        }
        Insert: {
          applied_lesson_count?: number
          arm: string
          batch_id: string
          created_at?: string
          hypothesis: string
          id?: string
          judge_notes?: string | null
          plan_excerpt?: string | null
          score_feasibility?: number | null
          score_overall?: number | null
          score_sku?: number | null
          score_specificity?: number | null
          score_timeline?: number | null
        }
        Update: {
          applied_lesson_count?: number
          arm?: string
          batch_id?: string
          created_at?: string
          hypothesis?: string
          id?: string
          judge_notes?: string | null
          plan_excerpt?: string | null
          score_feasibility?: number | null
          score_overall?: number | null
          score_sku?: number | null
          score_specificity?: number | null
          score_timeline?: number | null
        }
        Relationships: []
      }
      plan_feedback: {
        Row: {
          applications: number
          correction: string | null
          created_at: string
          domain: string | null
          dup_count: number
          embedded_at: string | null
          embedding: string | null
          embedding_attempts: number
          hidden: boolean
          hypothesis_excerpt: string | null
          id: string
          owner_token: string | null
          owner_user_id: string | null
          rating: number | null
          run_id: string
          section: string
          updated_at: string
          uplift_n: number
          uplift_sum: number
        }
        Insert: {
          applications?: number
          correction?: string | null
          created_at?: string
          domain?: string | null
          dup_count?: number
          embedded_at?: string | null
          embedding?: string | null
          embedding_attempts?: number
          hidden?: boolean
          hypothesis_excerpt?: string | null
          id?: string
          owner_token?: string | null
          owner_user_id?: string | null
          rating?: number | null
          run_id: string
          section: string
          updated_at?: string
          uplift_n?: number
          uplift_sum?: number
        }
        Update: {
          applications?: number
          correction?: string | null
          created_at?: string
          domain?: string | null
          dup_count?: number
          embedded_at?: string | null
          embedding?: string | null
          embedding_attempts?: number
          hidden?: boolean
          hypothesis_excerpt?: string | null
          id?: string
          owner_token?: string | null
          owner_user_id?: string | null
          rating?: number | null
          run_id?: string
          section?: string
          updated_at?: string
          uplift_n?: number
          uplift_sum?: number
        }
        Relationships: [
          {
            foreignKeyName: "plan_feedback_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "runs"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          created_at: string
          id: string
          identifier: string
          kind: string
        }
        Insert: {
          created_at?: string
          id?: string
          identifier: string
          kind: string
        }
        Update: {
          created_at?: string
          id?: string
          identifier?: string
          kind?: string
        }
        Relationships: []
      }
      runs: {
        Row: {
          applied_feedback: Json | null
          created_at: string
          critique: Json | null
          domain: string | null
          error: string | null
          had_applied_feedback: boolean
          hypothesis: string
          hypothesis_hash: string | null
          id: string
          owner_token: string | null
          owner_user_id: string | null
          parent_run_id: string | null
          plan: Json | null
          progress: Json | null
          qc: Json | null
          refinement_instruction: string | null
          share_token: string | null
          solicit_reason: string | null
          solicit_section: string | null
          status: Database["public"]["Enums"]["run_status"]
          updated_at: string
          version: number
        }
        Insert: {
          applied_feedback?: Json | null
          created_at?: string
          critique?: Json | null
          domain?: string | null
          error?: string | null
          had_applied_feedback?: boolean
          hypothesis: string
          hypothesis_hash?: string | null
          id?: string
          owner_token?: string | null
          owner_user_id?: string | null
          parent_run_id?: string | null
          plan?: Json | null
          progress?: Json | null
          qc?: Json | null
          refinement_instruction?: string | null
          share_token?: string | null
          solicit_reason?: string | null
          solicit_section?: string | null
          status?: Database["public"]["Enums"]["run_status"]
          updated_at?: string
          version?: number
        }
        Update: {
          applied_feedback?: Json | null
          created_at?: string
          critique?: Json | null
          domain?: string | null
          error?: string | null
          had_applied_feedback?: boolean
          hypothesis?: string
          hypothesis_hash?: string | null
          id?: string
          owner_token?: string | null
          owner_user_id?: string | null
          parent_run_id?: string | null
          plan?: Json | null
          progress?: Json | null
          qc?: Json | null
          refinement_instruction?: string | null
          share_token?: string | null
          solicit_reason?: string | null
          solicit_section?: string | null
          status?: Database["public"]["Enums"]["run_status"]
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "runs_parent_run_id_fkey"
            columns: ["parent_run_id"]
            isOneToOne: false
            referencedRelation: "runs"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      auto_demote_low_uplift_lessons: {
        Args: { _max_avg_uplift?: number; _min_applications?: number }
        Returns: number
      }
      bootstrap_first_admin: { Args: never; Returns: boolean }
      bump_feedback_dup: { Args: { _id: string }; Returns: undefined }
      claim_anonymous_runs: { Args: { _owner_token: string }; Returns: number }
      cleanup_old_rate_limits: { Args: never; Returns: number }
      cleanup_stale_runs: { Args: never; Returns: number }
      create_share_link: { Args: { p_run_id: string }; Returns: string }
      corrections_for_distillation: {
        Args: { _domain: string; _limit?: number }
        Returns: {
          correction: string
          dup_count: number
          id: string
          rating: number
          section: string
        }[]
      }
      eval_summary: { Args: { _limit?: number }; Returns: Json }
      feedback_loop_stats: { Args: never; Returns: Json }
      find_duplicate_feedback: {
        Args: {
          _domain: string
          _embedding: string
          _id: string
          _section: string
          _threshold?: number
        }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      lesson_uplift_stats: {
        Args: { _limit?: number }
        Returns: {
          applications: number
          avg_uplift: number
          correction: string
          created_at: string
          domain: string
          hidden: boolean
          id: string
          rating: number
          section: string
          uplift_n: number
        }[]
      }
      match_plan_feedback: {
        Args: {
          match_count: number
          match_threshold: number
          query_embedding: string
        }
        Returns: {
          correction: string
          created_at: string
          domain: string
          hypothesis_excerpt: string
          id: string
          rating: number
          section: string
          similarity: number
        }[]
      }
      set_feedback_hidden: {
        Args: { _hidden: boolean; _id: string }
        Returns: boolean
      }
      recent_feedback_for_moderation: {
        Args: { _limit?: number }
        Returns: {
          correction: string
          created_at: string
          domain: string
          dup_count: number
          hidden: boolean
          id: string
          rating: number
          run_id: string
          section: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      run_status: "pending" | "qc" | "plan" | "done" | "failed"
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
      app_role: ["admin", "moderator", "user"],
      run_status: ["pending", "qc", "plan", "done", "failed"],
    },
  },
} as const
