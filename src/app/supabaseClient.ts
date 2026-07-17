import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://gpzyceloolcxtnxyxzeo.supabase.co";
// Fallback to empty string if not configured in .env yet
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Check if credentials are fully configured
export const isSupabaseConfigured = () => {
  return !!supabaseAnonKey;
};
