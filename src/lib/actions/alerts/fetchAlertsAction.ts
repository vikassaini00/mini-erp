// src/lib/actions/alerts/fetchAlertsAction.ts
"use server";
import { createClient } from "@/lib/supabase/server";
import type { UserAlert } from "@/lib/types/alertTypes"; // Import the type from our new file

/**
 * Fetches the 10 most recent alerts for the user's dropdown preview.
 */
export async function fetchUserAlertsPreview(): Promise<UserAlert[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  // RLS ensures this query is secure
  const { data, error } = await supabase
    .from('user_alerts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10); 

  if (error) {
    console.error("Error fetching user alert preview:", error.message);
    return [];
  }
  return data;
}

/**
 * Fetches ALL alerts for the user for the dedicated /alerts page.
 */
export async function fetchAllUserAlerts(): Promise<UserAlert[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('user_alerts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching all user alerts:", error.message);
    return [];
  }
  return data;
}