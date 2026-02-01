// Path: src/lib/supabase/session.ts
"use server";

import { createClient } from './server';
import { cache } from 'react';

/**
 * A cached function to get the Supabase session and user for the current request.
 * Using React's `cache` prevents multiple database calls for the same data.
 */
export const getSupabaseServerClientWithSession = cache(async () => {
  const supabase = await createClient();

  try {
    const {
      data: { session },
      error
    } = await supabase.auth.getSession();

    if (error) {
      console.error("[Session] Supabase auth error:", error.message);
    }

    if (!session) {
      console.warn("[Session] No session found");
    }

    return {
      session,
      user: session?.user ?? null,
    };
  } catch (error) {
    console.error("[Session] Error fetching session:", error);
    return {
      session: null,
      user: null,
    };
  }
});
