// File: src/lib/actions/notifications/getUnreadNotification.ts

"use server";

import { createClient } from "@/lib/supabase/server";

/**
 * Fetches the count of unread notifications for the currently authenticated user
 * by calling a secure and efficient database RPC.
 * @returns A promise that resolves to the number of unread notifications.
 */
export async function getUnreadNotificationsCountForUser(): Promise<number> {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    // A logged-out user has 0 unread notifications.
    return 0;
  }

  // ✅ THE FIX: Call the new, simple, and secure RPC.
  // It requires no parameters because it uses auth.uid() internally.
  const { data, error } = await supabase.rpc('count_unread_notifications');

  if (error) {
    // This will now catch any real database errors.
    console.error("Error calling RPC count_unread_notifications:", error.message);
    return 0; // Return 0 on error to prevent UI crashes.
  }
  
  // The RPC directly returns the integer count.
  return data ?? 0;
}