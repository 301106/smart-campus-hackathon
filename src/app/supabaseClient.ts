import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://gpzyceloolcxtnxyxzeo.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdwenljZWxvb2xjeHRueHl4emVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQzMDA1MjMsImV4cCI6MjA5OTg3NjUyM30.0pgZG0LhLiq2c4ECziGtLEGB1RZRqZTiTKY0tWJfyJQ";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const isSupabaseConfigured = () => {
  return true;
};
