// src/lib/supabase/client.ts
"use client"; // This file is designed for client-side use

import { createBrowserClient } from '@supabase/ssr';

/**
 * Creates a Supabase client for use in Browser/Client Components.
 * This is a singleton instance, meaning it's created once and reused.
 *
 * This function is SYNCHRONOUS and should NOT be awaited.
 */
export const createClient = () => {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
};