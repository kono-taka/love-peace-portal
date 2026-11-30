import { createClient } from "@supabase/supabase-js";

// Read-only client for the site. Row Level Security limits it to public rows.
export function publicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null; // allows building before Supabase is connected
  return createClient(url, key, { auth: { persistSession: false } });
}
