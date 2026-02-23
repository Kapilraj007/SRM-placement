import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing Supabase environment variables. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file"
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      companies_json: {
        Row: {
          json_id: number;
          company_id: number;
          short_json: Record<string, any>;
          full_json: Record<string, any>;
        };
        Insert: {
          json_id?: number;
          company_id: number;
          short_json: Record<string, any>;
          full_json: Record<string, any>;
        };
        Update: {
          json_id?: number;
          company_id?: number;
          short_json?: Record<string, any>;
          full_json?: Record<string, any>;
        };
      };
      innovx_json: {
        Row: {
          id: number;
          company_id: number;
          name: string;
          json_data: Record<string, any>;
        };
        Insert: {
          id?: number;
          company_id: number;
          name: string;
          json_data: Record<string, any>;
        };
        Update: {
          id?: number;
          company_id?: number;
          name?: string;
          json_data?: Record<string, any>;
        };
      };
      job_role_details_json: {
        Row: {
          id: number;
          company_id: number;
          company_name: string;
          job_role_json: Record<string, any>;
        };
        Insert: {
          id?: number;
          company_id: number;
          company_name: string;
          job_role_json: Record<string, any>;
        };
        Update: {
          id?: number;
          company_id?: number;
          company_name?: string;
          job_role_json?: Record<string, any>;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
