//src/app/lib/auth/session.ts
// This file contains the server-side logic to get the authenticated user session from Supabase.


"use server";

import { createClient } from "@/lib/supabase/server";
import type { Session, User } from "@supabase/supabase-js";
import { cache } from "react";

/**
 * A cached function to get the Supabase session and authenticated user from server-side components.
 * It uses `getUser()` to ensure the user is authenticated from Supabase Auth server.
 */
export const getSupabaseServerClientWithSession = cache(async () => {
  const supabase = await createClient();

  try {
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error) {
      console.error("Error fetching user:", error.message);
      return { session: null, user: null };
    }

    return { session: null, user };

  } catch (err: unknown) {
    if (err instanceof Error) {
      console.error("Unexpected error in getSupabaseServerClientWithSession:", err.message);
    } else {
      console.error("Unexpected non-error thrown in getSupabaseServerClientWithSession:", err);
    }
    return { session: null, user: null };
  }
});

export type { Session, User };
