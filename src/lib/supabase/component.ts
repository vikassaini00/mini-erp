// src/lib/supabase/component.ts
import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";


export const createClient = async () => {
  // ⛔ don't import `next/headers` globally
  const isServer = typeof window === "undefined" && !!process?.env?.NEXT_RUNTIME;

  if (isServer) {
    // ✅ Lazy-load next/headers only on server
    const { cookies } = await 
    import("next/headers");
    const cookieStore = await cookies();

    return createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value;
          },
          set: () => {},
          remove: () => {},
        },
      }
    );
  }

  // ✅ Safe fallback for client use
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
};
