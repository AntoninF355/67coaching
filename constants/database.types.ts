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
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      attention: {
        Row: {
          client_id: string | null
          coach_id: string
          created_at: string
          id: string
          tag: string | null
          what: string
        }
        Insert: {
          client_id?: string | null
          coach_id: string
          created_at?: string
          id?: string
          tag?: string | null
          what: string
        }
        Update: {
          client_id?: string | null
          coach_id?: string
          created_at?: string
          id?: string
          tag?: string | null
          what?: string
        }
        Relationships: [
          {
            foreignKeyName: "attention_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attention_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bodyweight_logs: {
        Row: {
          client_id: string
          coach_id: string
          id: string
          kg: number
          logged_on: string
        }
        Insert: {
          client_id: string
          coach_id: string
          id?: string
          kg: number
          logged_on: string
        }
        Update: {
          client_id?: string
          coach_id?: string
          id?: string
          kg?: number
          logged_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "bodyweight_logs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bodyweight_logs_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          adherence: number
          avg_session_min: number | null
          coach_id: string
          created_at: string
          id: string
          initials: string
          name: string
          next_label: string | null
          phase: string | null
          program_label: string | null
          since: string | null
          slug: string
          status: string
          streak_days: number | null
          updated_at: string
          workouts_done: number | null
          workouts_total: number | null
        }
        Insert: {
          adherence?: number
          avg_session_min?: number | null
          coach_id: string
          created_at?: string
          id?: string
          initials?: string
          name: string
          next_label?: string | null
          phase?: string | null
          program_label?: string | null
          since?: string | null
          slug: string
          status?: string
          streak_days?: number | null
          updated_at?: string
          workouts_done?: number | null
          workouts_total?: number | null
        }
        Update: {
          adherence?: number
          avg_session_min?: number | null
          coach_id?: string
          created_at?: string
          id?: string
          initials?: string
          name?: string
          next_label?: string | null
          phase?: string | null
          program_label?: string | null
          since?: string | null
          slug?: string
          status?: string
          streak_days?: number | null
          updated_at?: string
          workouts_done?: number | null
          workouts_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "clients_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exercise_library: {
        Row: {
          id: string
          muscle_group: string
          name: string
        }
        Insert: {
          id?: string
          muscle_group: string
          name: string
        }
        Update: {
          id?: string
          muscle_group?: string
          name?: string
        }
        Relationships: []
      }
      exercises: {
        Row: {
          coach_id: string
          created_at: string
          id: string
          load: string | null
          muscle_group: string | null
          name: string
          program_day_id: string
          reps: string | null
          sets: number | null
          sort: number
          updated_at: string
        }
        Insert: {
          coach_id: string
          created_at?: string
          id?: string
          load?: string | null
          muscle_group?: string | null
          name: string
          program_day_id: string
          reps?: string | null
          sets?: number | null
          sort?: number
          updated_at?: string
        }
        Update: {
          coach_id?: string
          created_at?: string
          id?: string
          load?: string | null
          muscle_group?: string | null
          name?: string
          program_day_id?: string
          reps?: string | null
          sets?: number | null
          sort?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercises_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exercises_program_day_id_fkey"
            columns: ["program_day_id"]
            isOneToOne: false
            referencedRelation: "program_days"
            referencedColumns: ["id"]
          },
        ]
      }
      meal_items: {
        Row: {
          coach_id: string
          food: string
          id: string
          macros: string | null
          meal_id: string
          sort: number
        }
        Insert: {
          coach_id: string
          food: string
          id?: string
          macros?: string | null
          meal_id: string
          sort?: number
        }
        Update: {
          coach_id?: string
          food?: string
          id?: string
          macros?: string | null
          meal_id?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "meal_items_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meal_items_meal_id_fkey"
            columns: ["meal_id"]
            isOneToOne: false
            referencedRelation: "meals"
            referencedColumns: ["id"]
          },
        ]
      }
      meals: {
        Row: {
          coach_id: string
          created_at: string
          id: string
          kcal: number | null
          name: string
          nutrition_day_id: string
          sort: number
          time_label: string | null
          updated_at: string
        }
        Insert: {
          coach_id: string
          created_at?: string
          id?: string
          kcal?: number | null
          name: string
          nutrition_day_id: string
          sort?: number
          time_label?: string | null
          updated_at?: string
        }
        Update: {
          coach_id?: string
          created_at?: string
          id?: string
          kcal?: number | null
          name?: string
          nutrition_day_id?: string
          sort?: number
          time_label?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meals_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meals_nutrition_day_id_fkey"
            columns: ["nutrition_day_id"]
            isOneToOne: false
            referencedRelation: "nutrition_days"
            referencedColumns: ["id"]
          },
        ]
      }
      nutrition_days: {
        Row: {
          adherence: number | null
          client_id: string
          coach_id: string
          created_at: string
          id: string
          kcal: number | null
          kcal_target: number | null
          logged_on: string
          updated_at: string
        }
        Insert: {
          adherence?: number | null
          client_id: string
          coach_id: string
          created_at?: string
          id?: string
          kcal?: number | null
          kcal_target?: number | null
          logged_on: string
          updated_at?: string
        }
        Update: {
          adherence?: number | null
          client_id?: string
          coach_id?: string
          created_at?: string
          id?: string
          kcal?: number | null
          kcal_target?: number | null
          logged_on?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "nutrition_days_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nutrition_days_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      nutrition_macros: {
        Row: {
          coach_id: string
          id: string
          name: string
          nutrition_day_id: string
          sort: number
          target: number
          unit: string
          value: number
        }
        Insert: {
          coach_id: string
          id?: string
          name: string
          nutrition_day_id: string
          sort?: number
          target: number
          unit?: string
          value: number
        }
        Update: {
          coach_id?: string
          id?: string
          name?: string
          nutrition_day_id?: string
          sort?: number
          target?: number
          unit?: string
          value?: number
        }
        Relationships: [
          {
            foreignKeyName: "nutrition_macros_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "nutrition_macros_nutrition_day_id_fkey"
            columns: ["nutrition_day_id"]
            isOneToOne: false
            referencedRelation: "nutrition_days"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          id: string
          initials: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id: string
          initials?: string
          name?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          initials?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      program_days: {
        Row: {
          coach_id: string
          created_at: string
          focus: string | null
          id: string
          is_rest: boolean
          program_id: string
          sort: number
          updated_at: string
          weekday: string
        }
        Insert: {
          coach_id: string
          created_at?: string
          focus?: string | null
          id?: string
          is_rest?: boolean
          program_id: string
          sort?: number
          updated_at?: string
          weekday: string
        }
        Update: {
          coach_id?: string
          created_at?: string
          focus?: string | null
          id?: string
          is_rest?: boolean
          program_id?: string
          sort?: number
          updated_at?: string
          weekday?: string
        }
        Relationships: [
          {
            foreignKeyName: "program_days_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "program_days_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      programs: {
        Row: {
          client_id: string | null
          coach_id: string
          created_at: string
          id: string
          name: string
          phase: string | null
          split: string | null
          updated_at: string
        }
        Insert: {
          client_id?: string | null
          coach_id: string
          created_at?: string
          id?: string
          name: string
          phase?: string | null
          split?: string | null
          updated_at?: string
        }
        Update: {
          client_id?: string | null
          coach_id?: string
          created_at?: string
          id?: string
          name?: string
          phase?: string | null
          split?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "programs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programs_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      prs: {
        Row: {
          achieved_on: string | null
          client_id: string
          coach_id: string
          created_at: string
          delta: string | null
          id: string
          lift: string
          value: string
        }
        Insert: {
          achieved_on?: string | null
          client_id: string
          coach_id: string
          created_at?: string
          delta?: string | null
          id?: string
          lift: string
          value: string
        }
        Update: {
          achieved_on?: string | null
          client_id?: string
          coach_id?: string
          created_at?: string
          delta?: string | null
          id?: string
          lift?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "prs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "prs_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      sessions: {
        Row: {
          client_id: string
          coach_id: string
          created_at: string
          id: string
          starts_at: string
          status: string
          type: string
          updated_at: string
        }
        Insert: {
          client_id: string
          coach_id: string
          created_at?: string
          id?: string
          starts_at: string
          status?: string
          type: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          coach_id?: string
          created_at?: string
          id?: string
          starts_at?: string
          status?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      volume_logs: {
        Row: {
          client_id: string
          coach_id: string
          id: string
          sets: number
          week_start: string
        }
        Insert: {
          client_id: string
          coach_id: string
          id?: string
          sets: number
          week_start: string
        }
        Update: {
          client_id?: string
          coach_id?: string
          id?: string
          sets?: number
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "volume_logs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volume_logs_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
