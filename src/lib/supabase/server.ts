// src/lib/supabase/server.ts (Corrected with await as required)

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { createClient as createAdminSupabaseClient } from '@supabase/supabase-js'

/**
 * Creates a Supabase client for use in Server Components, Server Actions, and Route Handlers.
 * This function is now ASYNC to correctly handle the dynamic nature of cookies().
 */
export const createClient = async () => {
  // ✅ THE FIX: Awaiting the cookies() function as your environment requires.
  // This resolves the Promise and provides the cookieStore object.
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // The `cookieStore` variable is now correctly typed as the resolved object,
        // so `.getAll()` is available and the TypeScript error is gone.
        getAll() {
          return cookieStore.getAll()
        },
        // The `setAll` method uses the resolved cookieStore.
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch (error) {
            // This can be ignored if you have middleware refreshing user sessions.
          }
        },
      },
    }
  )
}

/**
 * Creates a Supabase Admin client for use in server-side operations
 * that need to bypass Row-Level Security (RLS).
 */
export const createAdminClient = () => {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set in environment variables.')
  }

  return createAdminSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}