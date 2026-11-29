import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { isFramedWindow, supabaseAuthOptions } from "@/lib/auth/frameSession";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "Supabase credentials not found. Running in demo mode with mock data. " +
      "See .env.example for configuration."
  );
}

export const supabase = createClient<Database>(
  supabaseUrl || "https://placeholder.supabase.co",
  supabaseAnonKey || "placeholder-key",
  {
    auth: supabaseAuthOptions(isFramedWindow(typeof window === "undefined" ? undefined : window)),
  }
);

/** Returns true when Supabase credentials are properly configured */
export const isSupabaseConfigured = (): boolean =>
  Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      !supabaseUrl.includes("placeholder") &&
      !supabaseAnonKey.includes("placeholder")
  );
