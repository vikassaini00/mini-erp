// src/lib/supabase/browser.ts


import { createClient } from "@supabase/supabase-js";

export const supabaseBrowser = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// src/lib/supabase/browser.ts
import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser‑side Supabase client.
 * Safe to import in `"use client"` files (does NOT touch `next/headers`).
 */
export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
