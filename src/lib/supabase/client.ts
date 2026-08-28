"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase client for the browser. Only ever uses the anon key, which
 * is safe to ship — every table is protected by row level security,
 * so what a visitor can read or write is decided by the database.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
