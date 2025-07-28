// src/lib/supabase/middleware.ts

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export const createClient = (request: NextRequest) => {
  // Create an unmodified response
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });
  console.log("[MIDDLEWARE_CLIENT] SUPABASE_URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);
  console.log("[MIDDLEWARE_CLIENT] SUPABASE_ANON_KEY:", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'Loaded' : 
  'MISSING or UNDEFINED');
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // ✅ THE FIX: Use the new, recommended methods.
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // The `setAll` method receives an array of cookies to set.
          // We loop over them and set each one on the request and response.
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  return { supabase, response };
};