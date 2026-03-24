export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      diseases: {
        Row: {
          crop_type: string;
          description: string | null;
          id: string;
          name: string;
          severity: Database["public"]["Enums"]["disease_severity"];
          thumbnail_url: string | null;
        };
        Insert: {
          crop_type: string;
          description?: string | null;
          id?: string;
          name: string;
          severity: Database["public"]["Enums"]["disease_severity"];
          thumbnail_url?: string | null;
        };
        Update: {
          crop_type?: string;
          description?: string | null;
          id?: string;
          name?: string;
          severity?: Database["public"]["Enums"]["disease_severity"];
          thumbnail_url?: string | null;
        };
      };
      preventions: {
        Row: {
          description: string | null;
          disease_id: string;
          id: string;
          priority_order: number | null;
          title: string;
          type: Database["public"]["Enums"]["prevention_type"];
        };
        Insert: {
          description?: string | null;
          disease_id: string;
          id?: string;
          priority_order?: number | null;
          title: string;
          type: Database["public"]["Enums"]["prevention_type"];
        };
        Update: {
          description?: string | null;
          disease_id?: string;
          id?: string;
          priority_order?: number | null;
          title?: string;
          type?: Database["public"]["Enums"]["prevention_type"];
        };
      };
      profiles: {
        Row: {
          created_at: string | null;
          email: string;
          full_name: string | null;
          id: string;
        };
        Insert: {
          created_at?: string | null;
          email: string;
          full_name?: string | null;
          id: string;
        };
        Update: {
          created_at?: string | null;
          email?: string;
          full_name?: string | null;
          id?: string;
        };
      };
      scan_results: {
        Row: {
          confidence_score: number;
          created_at: string | null;
          disease_id: string;
          id: string;
          scan_id: string;
        };
        Insert: {
          confidence_score: number;
          created_at?: string | null;
          disease_id: string;
          id?: string;
          scan_id: string;
        };
        Update: {
          confidence_score?: number;
          created_at?: string | null;
          disease_id?: string;
          id?: string;
          scan_id?: string;
        };
      };
      scans: {
        Row: {
          created_at: string | null;
          id: string;
          image_url: string;
          status: Database["public"]["Enums"]["scan_status"] | null;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: string;
          image_url: string;
          status?: Database["public"]["Enums"]["scan_status"] | null;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          image_url?: string;
          status?: Database["public"]["Enums"]["scan_status"] | null;
          updated_at?: string | null;
          user_id?: string;
        };
      };
      treatments: {
        Row: {
          description: string | null;
          disease_id: string;
          id: string;
          product_name: string | null;
          step_order: number;
          title: string;
        };
        Insert: {
          description?: string | null;
          disease_id: string;
          id?: string;
          product_name?: string | null;
          step_order: number;
          title: string;
        };
        Update: {
          description?: string | null;
          disease_id?: string;
          id?: string;
          product_name?: string | null;
          step_order?: number;
          title?: string;
        };
      };
    };
    Enums: {
      disease_severity: "low" | "medium" | "high" | "critical";
      prevention_type: "chemical" | "organic" | "cultural" | "biological";
      scan_status: "pending" | "processing" | "completed" | "failed";
    };
  };
}
