"use server";

import { createClient } from "@/lib/supabase/server";

/**
 * Generates a short-lived Supabase session JWT that can be used
 * to authenticate a single API request, like a file download.
 * @returns A promise that resolves to the access token string or null.
 */
export async function generateDownloadToken(): Promise<string | null> {
  const supabase = await createClient();

  // This will get the currently logged-in user's session from the secure cookie.
  const { data: { session }, error } = await supabase.auth.getSession();

  if (error || !session) {
    console.error("Could not get session to generate download token:", error);
    return null;
  }

  // The access_token is a secure, short-lived JWT.
  return session.access_token;
}