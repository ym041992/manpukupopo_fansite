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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      artist_profile: {
        Row: {
          bio: string | null
          id: number
          name: string
          tagline: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bio?: string | null
          id?: number
          name: string
          tagline?: string | null
          updated_at?: string
        }
        Update: {
          bio?: string | null
          id?: number
          name?: string
          tagline?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      profile_facts: {
        Row: {
          form_id: number | null
          id: number
          label: string
          profile_id: number
          sort_order: number
          value: string
        }
        ComputedFields: never
        Insert: {
          form_id?: number | null
          id?: never
          label: string
          profile_id?: number
          sort_order?: number
          value: string
        }
        Update: {
          form_id?: number | null
          id?: never
          label?: string
          profile_id?: number
          sort_order?: number
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_facts_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "profile_forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_facts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "artist_profile"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_forms: {
        Row: {
          display_name: string | null
          id: number
          image_path: string | null
          key: string
          name: string
          profile_id: number
          sort_order: number
          tagline: string | null
        }
        ComputedFields: never
        Insert: {
          display_name?: string | null
          id?: never
          image_path?: string | null
          key: string
          name: string
          profile_id: number
          sort_order?: number
          tagline?: string | null
        }
        Update: {
          display_name?: string | null
          id?: never
          image_path?: string | null
          key?: string
          name?: string
          profile_id?: number
          sort_order?: number
          tagline?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profile_forms_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "artist_profile"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          id: string
          role?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          role?: string
        }
        Relationships: []
      }
      song_tags: {
        Row: {
          song_id: number
          tag_id: number
        }
        ComputedFields: never
        Insert: {
          song_id: number
          tag_id: number
        }
        Update: {
          song_id?: number
          tag_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "song_tags_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "song_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "tags"
            referencedColumns: ["id"]
          },
        ]
      }
      songs: {
        Row: {
          created_at: string
          description: string | null
          id: number
          original_artist: string | null
          original_title: string | null
          published_at: string | null
          title: string
          youtube_video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: never
          original_artist?: string | null
          original_title?: string | null
          published_at?: string | null
          title: string
          youtube_video_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: never
          original_artist?: string | null
          original_title?: string | null
          published_at?: string | null
          title?: string
          youtube_video_id?: string
        }
        Relationships: []
      }
      stream_songs: {
        Row: {
          artist: string | null
          created_at: string
          id: number
          is_checked: boolean
          kind: string | null
          note: string | null
          release_year: number | null
          score: number | null
          song_id: number | null
          song_title: string
          start_seconds: number | null
          start_time: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          artist?: string | null
          created_at?: string
          id?: never
          is_checked?: boolean
          kind?: string | null
          note?: string | null
          release_year?: number | null
          score?: number | null
          song_id?: number | null
          song_title: string
          start_seconds?: never
          start_time: string
          video_id: string
        }
        Update: {
          artist?: string | null
          created_at?: string
          id?: never
          is_checked?: boolean
          kind?: string | null
          note?: string | null
          release_year?: number | null
          score?: number | null
          song_id?: number | null
          song_title?: string
          start_seconds?: never
          start_time?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stream_songs_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stream_songs_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "streams"
            referencedColumns: ["video_id"]
          },
        ]
      }
      streams: {
        Row: {
          created_at: string
          is_members_only: boolean
          streamed_on: string | null
          title: string
          video_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          is_members_only?: boolean
          streamed_on?: string | null
          title: string
          video_id: string
        }
        Update: {
          created_at?: string
          is_members_only?: boolean
          streamed_on?: string | null
          title?: string
          video_id?: string
        }
        Relationships: []
      }
      tags: {
        Row: {
          id: number
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: never
          name: string
        }
        Update: {
          id?: never
          name?: string
        }
        Relationships: []
      }
      timeline_event_types: {
        Row: {
          id: number
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          id?: never
          name: string
          sort_order?: number
        }
        Update: {
          id?: never
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      timeline_events: {
        Row: {
          description: string | null
          event_date: string
          id: number
          song_id: number | null
          source_url: string | null
          title: string
          type_id: number | null
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          event_date: string
          id?: never
          song_id?: number | null
          source_url?: string | null
          title: string
          type_id?: number | null
        }
        Update: {
          description?: string | null
          event_date?: string
          id?: never
          song_id?: number | null
          source_url?: string | null
          title?: string
          type_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "timeline_events_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "timeline_events_type_id_fkey"
            columns: ["type_id"]
            isOneToOne: false
            referencedRelation: "timeline_event_types"
            referencedColumns: ["id"]
          },
        ]
      }
      wiki_categories: {
        Row: {
          id: number
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          id?: never
          name: string
          sort_order?: number
        }
        Update: {
          id?: never
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      wiki_pages: {
        Row: {
          category_id: number | null
          created_at: string
          current_revision_id: number | null
          deleted_at: string | null
          id: number
          slug: string
          source_label: string | null
          source_start_seconds: number | null
          source_video_id: string | null
          summary: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          category_id?: number | null
          created_at?: string
          current_revision_id?: number | null
          deleted_at?: string | null
          id?: never
          slug: string
          source_label?: string | null
          source_start_seconds?: number | null
          source_video_id?: string | null
          summary?: string | null
          title: string
        }
        Update: {
          category_id?: number | null
          created_at?: string
          current_revision_id?: number | null
          deleted_at?: string | null
          id?: never
          slug?: string
          source_label?: string | null
          source_start_seconds?: number | null
          source_video_id?: string | null
          summary?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "wiki_pages_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "wiki_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wiki_pages_current_revision_fk"
            columns: ["current_revision_id"]
            isOneToOne: false
            referencedRelation: "wiki_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      wiki_related: {
        Row: {
          created_at: string
          page_id: number
          related_page_id: number
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          page_id: number
          related_page_id: number
          sort_order?: number
        }
        Update: {
          created_at?: string
          page_id?: number
          related_page_id?: number
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "wiki_related_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "wiki_pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wiki_related_related_page_id_fkey"
            columns: ["related_page_id"]
            isOneToOne: false
            referencedRelation: "wiki_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      wiki_revisions: {
        Row: {
          body: string
          created_at: string
          edited_by: string | null
          id: number
          page_id: number
          status: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          edited_by?: string | null
          id?: never
          page_id: number
          status?: string
        }
        Update: {
          body?: string
          created_at?: string
          edited_by?: string | null
          id?: never
          page_id?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "wiki_revisions_edited_by_fkey"
            columns: ["edited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wiki_revisions_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "wiki_pages"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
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
  public: {
    Enums: {},
  },
} as const
