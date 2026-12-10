export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          username: string;
          avatar_url: string | null;
          stories_shared: number;
        };
        Insert: {
          id: string;
          created_at?: string;
          updated_at?: string;
          username: string;
          avatar_url?: string | null;
          stories_shared?: number;
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          username?: string;
          avatar_url?: string | null;
          stories_shared?: number;
        };
        Relationships: [];
      };
      matches: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          created_by: string;
          sport: string;
          format: number;
          mode: "umpire" | "quick";
          status: "planned" | "ongoing" | "completed";
          location: string | null;
          scheduled_at: string | null;
          duration_seconds: number | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          created_by: string;
          sport?: string;
          format?: number;
          mode?: "umpire" | "quick";
          status?: "planned" | "ongoing" | "completed";
          location?: string | null;
          scheduled_at?: string | null;
          duration_seconds?: number | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          created_by?: string;
          sport?: string;
          format?: number;
          mode?: "umpire" | "quick";
          status?: "planned" | "ongoing" | "completed";
          location?: string | null;
          scheduled_at?: string | null;
          duration_seconds?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "matches_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      match_participants: {
        Row: {
          id: number;
          created_at: string;
          updated_at: string;
          match_id: string;
          profile_id: string | null;
          guest_name: string | null;
          team: number;
          gear_setup_id: string | null;
          hidden_at: string | null;
        };
        Insert: {
          id?: never;
          created_at?: string;
          updated_at?: string;
          match_id: string;
          profile_id?: string | null;
          guest_name?: string | null;
          team?: number;
          gear_setup_id?: string | null;
          hidden_at?: string | null;
        };
        Update: {
          id?: never;
          created_at?: string;
          updated_at?: string;
          match_id?: string;
          profile_id?: string | null;
          guest_name?: string | null;
          team?: number;
          gear_setup_id?: string | null;
          hidden_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "match_participants_match_id_fkey";
            columns: ["match_id"];
            isOneToOne: false;
            referencedRelation: "matches";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "match_participants_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "match_participants_gear_setup_id_fkey";
            columns: ["gear_setup_id"];
            isOneToOne: false;
            referencedRelation: "gear_setups";
            referencedColumns: ["id"];
          },
        ];
      };
      match_sets: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          match_id: string;
          set_number: number;
          score_team_1: number;
          score_team_2: number;
        };
        Insert: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          match_id: string;
          set_number?: number;
          score_team_1?: number;
          score_team_2?: number;
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          match_id?: string;
          set_number?: number;
          score_team_1?: number;
          score_team_2?: number;
        };
        Relationships: [
          {
            foreignKeyName: "match_sets_match_id_fkey";
            columns: ["match_id"];
            isOneToOne: false;
            referencedRelation: "matches";
            referencedColumns: ["id"];
          },
        ];
      };
      match_points: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          set_id: string;
          point_number: number;
          scored_by_team: number;
          server_team: number;
          type: "unforced_error" | "winner" | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          set_id: string;
          point_number?: number;
          scored_by_team: number;
          server_team: number;
          type?: "unforced_error" | "winner" | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          set_id?: string;
          point_number?: number;
          scored_by_team?: number;
          server_team?: number;
          type?: "unforced_error" | "winner" | null;
        };
        Relationships: [
          {
            foreignKeyName: "match_points_set_id_fkey";
            columns: ["set_id"];
            isOneToOne: false;
            referencedRelation: "match_sets";
            referencedColumns: ["id"];
          },
        ];
      };
      gear_setups: {
        Row: {
          id: string;
          profile_id: string;
          sport: string;
          name: string;
          status: "active" | "backup" | "archived";
          weight_grams: number | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          sport?: string;
          name?: string;
          status?: "active" | "backup" | "archived";
          weight_grams?: number | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          sport?: string;
          name?: string;
          status?: "active" | "backup" | "archived";
          weight_grams?: number | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gear_setups_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      gear_components: {
        Row: {
          id: string;
          setup_id: string;
          slot: "blade" | "forehand" | "backhand" | string;
          name: string;
          speed_category: "DEF" | "ALL-" | "ALL" | "ALL+" | "OFF-" | "OFF" | "OFF+" | null;
          handle_type: "FL" | "ST" | "AN" | "CP" | null;
          rubber_type: "inverted" | "hybrid" | "short_pips" | "long_pips" | "anti" | null;
          thickness: string | null;
          color: "black" | "red" | "blue" | "green" | "pink" | "purple" | null;
          installed_at: string;
          play_time_seconds: number;
          unmounted_at: string | null;
          unmount_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          setup_id: string;
          slot: "blade" | "forehand" | "backhand" | string;
          name?: string;
          speed_category?: "DEF" | "ALL-" | "ALL" | "ALL+" | "OFF-" | "OFF" | "OFF+" | null;
          handle_type?: "FL" | "ST" | "AN" | "CP" | null;
          rubber_type?: "inverted" | "hybrid" | "short_pips" | "long_pips" | "anti" | null;
          thickness?: string | null;
          color?: "black" | "red" | "blue" | "green" | "pink" | "purple" | null;
          installed_at?: string;
          play_time_seconds?: number;
          unmounted_at?: string | null;
          unmount_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          setup_id?: string;
          slot?: "blade" | "forehand" | "backhand" | string;
          name?: string;
          speed_category?: "DEF" | "ALL-" | "ALL" | "ALL+" | "OFF-" | "OFF" | "OFF+" | null;
          handle_type?: "FL" | "ST" | "AN" | "CP" | null;
          rubber_type?: "inverted" | "hybrid" | "short_pips" | "long_pips" | "anti" | null;
          thickness?: string | null;
          color?: "black" | "red" | "blue" | "green" | "pink" | "purple" | null;
          installed_at?: string;
          play_time_seconds?: number;
          unmounted_at?: string | null;
          unmount_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "gear_components_setup_id_fkey";
            columns: ["setup_id"];
            isOneToOne: false;
            referencedRelation: "gear_setups";
            referencedColumns: ["id"];
          },
        ];
      };
      training_sessions: {
        Row: {
          id: string;
          profile_id: string;
          gear_setup_id: string | null;
          schedule_id: string | null;
          duration_seconds: number;
          played_at: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          gear_setup_id?: string | null;
          schedule_id?: string | null;
          duration_seconds: number;
          played_at?: string;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          profile_id?: string;
          gear_setup_id?: string | null;
          schedule_id?: string | null;
          duration_seconds?: number;
          played_at?: string;
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "training_sessions_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "training_sessions_gear_setup_id_fkey";
            columns: ["gear_setup_id"];
            isOneToOne: false;
            referencedRelation: "gear_setups";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "training_sessions_schedule_id_fkey";
            columns: ["schedule_id"];
            isOneToOne: false;
            referencedRelation: "training_schedules";
            referencedColumns: ["id"];
          },
        ];
      };
      training_schedules: {
        Row: {
          id: string;
          profile_id: string;
          day_of_week: number;
          start_time: string;
          duration_minutes: number;
          is_active: boolean;
        };
        Insert: {
          id?: string;
          profile_id: string;
          day_of_week: number;
          start_time: string;
          duration_minutes: number;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          profile_id?: string;
          day_of_week?: number;
          start_time?: string;
          duration_minutes?: number;
          is_active?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "training_schedules_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      friendships: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          requester_id: string;
          addressee_id: string;
          status: "pending" | "accepted";
        };
        Insert: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          requester_id: string;
          addressee_id: string;
          status?: "pending" | "accepted";
        };
        Update: {
          id?: string;
          created_at?: string;
          updated_at?: string;
          requester_id?: string;
          addressee_id?: string;
          status?: "pending" | "accepted";
        };
        Relationships: [
          {
            foreignKeyName: "friendships_requester_id_fkey";
            columns: ["requester_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "friendships_addressee_id_fkey";
            columns: ["addressee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      increment_stories_shared: {
        Args: {
          user_id: string;
        };
        Returns: undefined;
      };
      delete_user: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
      delete_or_hide_match: {
        Args: {
          p_match_id: string;
        };
        Returns: undefined;
      };
      has_planned_match_with_opponent: {
        Args: {
          p_opponent_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

// Helpers pratiques pour typer les composants et hooks
export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
