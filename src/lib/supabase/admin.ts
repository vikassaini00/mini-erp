import { createClient } from "@supabase/supabase-js";

// Export a FUNCTION that CREATES and returns a client.
export const createSupabaseAdminClient = () => {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
};