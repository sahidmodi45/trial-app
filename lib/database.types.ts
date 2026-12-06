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
    PostgrestVersion: "14.18"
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
      bookings: {
        Row: {
          budget: number | null
          city: string
          client_id: string
          created_at: string
          creative_id: string
          details: string | null
          event_date: string
          id: string
          package_id: string | null
          package_name: string | null
          package_price: number | null
          quoted_price: number | null
          responded_at: string | null
          start_time: string | null
          status: string
          status_note: string | null
          updated_at: string
          urgency: string
          venue: string
        }
        ComputedFields: never
        Insert: {
          budget?: number | null
          city: string
          client_id: string
          created_at?: string
          creative_id: string
          details?: string | null
          event_date: string
          id?: string
          package_id?: string | null
          package_name?: string | null
          package_price?: number | null
          quoted_price?: number | null
          responded_at?: string | null
          start_time?: string | null
          status?: string
          status_note?: string | null
          updated_at?: string
          urgency: string
          venue: string
        }
        Update: {
          budget?: number | null
          city?: string
          client_id?: string
          created_at?: string
          creative_id?: string
          details?: string | null
          event_date?: string
          id?: string
          package_id?: string | null
          package_name?: string | null
          package_price?: number | null
          quoted_price?: number | null
          responded_at?: string | null
          start_time?: string | null
          status?: string
          status_note?: string | null
          updated_at?: string
          urgency?: string
          venue?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_creative_id_fkey"
            columns: ["creative_id"]
            isOneToOne: false
            referencedRelation: "creative_profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "bookings_package_id_fkey"
            columns: ["package_id"]
            isOneToOne: false
            referencedRelation: "creative_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_details: {
        Row: {
          address_line: string | null
          locality: string | null
          phone: string
          pincode: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address_line?: string | null
          locality?: string | null
          phone: string
          pincode?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address_line?: string | null
          locality?: string | null
          phone?: string
          pincode?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_details_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      creative_categories: {
        Row: {
          category: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category: string
          user_id: string
        }
        Update: {
          category?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "creative_categories_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "creative_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      creative_packages: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          position: number
          price: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          position?: number
          price: number
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          position?: number
          price?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "creative_packages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "creative_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      creative_profiles: {
        Row: {
          accepting_bookings: boolean
          area: string | null
          asap_surcharge_pct: number
          available_until: string | null
          bio: string | null
          created_at: string
          featured: boolean
          instagram: string | null
          published: boolean
          slug: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accepting_bookings?: boolean
          area?: string | null
          asap_surcharge_pct?: number
          available_until?: string | null
          bio?: string | null
          created_at?: string
          featured?: boolean
          instagram?: string | null
          published?: boolean
          slug: string
          updated_at?: string
          user_id: string
        }
        Update: {
          accepting_bookings?: boolean
          area?: string | null
          asap_surcharge_pct?: number
          available_until?: string | null
          bio?: string | null
          created_at?: string
          featured?: boolean
          instagram?: string | null
          published?: boolean
          slug?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "creative_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_photos: {
        Row: {
          created_at: string
          id: string
          is_cover: boolean
          path: string
          position: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_cover?: boolean
          path: string
          position?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_cover?: boolean
          path?: string
          position?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_photos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "creative_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      portfolio_videos: {
        Row: {
          created_at: string
          id: string
          path: string | null
          position: number
          source: string
          url: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          path?: string | null
          position?: number
          source: string
          url?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          path?: string | null
          position?: number
          source?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "portfolio_videos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "creative_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          city: string
          created_at: string
          full_name: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          city: string
          created_at?: string
          full_name: string
          id: string
          role: string
        }
        Update: {
          avatar_path?: string | null
          city?: string
          created_at?: string
          full_name?: string
          id?: string
          role?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          booking_id: string
          client_id: string
          comment: string | null
          created_at: string
          creative_id: string
          rating: number
          reviewer_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          client_id: string
          comment?: string | null
          created_at?: string
          creative_id: string
          rating: number
          reviewer_name: string
          updated_at?: string
        }
        Update: {
          booking_id?: string
          client_id?: string
          comment?: string | null
          created_at?: string
          creative_id?: string
          rating?: number
          reviewer_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_creative_id_fkey"
            columns: ["creative_id"]
            isOneToOne: false
            referencedRelation: "creative_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      saved_creatives: {
        Row: {
          created_at: string
          creative_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creative_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          creative_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_creatives_creative_id_fkey"
            columns: ["creative_id"]
            isOneToOne: false
            referencedRelation: "creative_profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "saved_creatives_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_settings: {
        Row: {
          best_time: string
          default_browse_city: string | null
          preferred_contact: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          best_time?: string
          default_browse_city?: string | null
          preferred_contact?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          best_time?: string
          default_browse_city?: string | null
          preferred_contact?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      creative_ratings: {
        Row: {
          average: number | null
          count: number | null
          creative_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "reviews_creative_id_fkey"
            columns: ["creative_id"]
            isOneToOne: false
            referencedRelation: "creative_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Functions: {
      request_booking: {
        Args: {
          p_budget: number
          p_city: string
          p_creative_id: string
          p_details: string
          p_event_date: string
          p_package_id: string
          p_start_time: string
          p_urgency: string
          p_venue: string
        }
        Returns: string
      }
      set_booking_status: {
        Args: { p_booking_id: string; p_note?: string; p_status: string }
        Returns: undefined
      }
      submit_review: {
        Args: { p_booking_id: string; p_comment: string; p_rating: number }
        Returns: undefined
      }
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
