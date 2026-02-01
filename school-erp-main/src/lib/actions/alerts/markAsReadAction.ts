// src/lib/actions/alerts/markAsReadAction.ts
"use server";
import { createClient } from "@/lib/supabase/server";

export async function markAlertsAsReadAction(alertIds: string[]) {
  if (!alertIds || alertIds.length === 0) return { success: true };
  const supabase = await createClient();

  // RLS ensures a user can only update their own alerts.
  const { error } = await supabase
    .from('user_alerts')
    .update({ is_read: true })
    .in('id', alertIds);

  if (error) {
    console.error("Error marking alerts as read:", error.message);
    return { success: false, error: "Database error." };
  }
  return { success: true };
}