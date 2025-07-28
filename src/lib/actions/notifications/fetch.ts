//src/lib/actions/notifications/fetch.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import type { NotificationItem } from "./types";

export async function fetchAllUserNotificationsHistoryAction(): Promise<NotificationItem[]> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];
  const userRole = user.user_metadata?.role as string | undefined;

  if (!userRole) {
    console.error("User role is missing from metadata.");
    return [];
  }

  try {
    const { data, error } = await supabase.rpc("get_notifications_for_user", {
      p_user_id: user.id,
      p_user_role: userRole,
      //p_user_role: userRole, will use once we need not send message to individual 
      // update this in rpc (OR recipient_roles @> to_jsonb(ARRAY[p_user_role])::jsonb)

    });

    if (error) throw error;
    return data || [];
  } catch (e) {
    const error = e as Error;
    console.error("Error fetching notification history:", error.message);
    return [];
  }
}

export async function fetchUserNotificationsAction(): Promise<NotificationItem[]> {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (!user || authError) {
    console.error("Auth error or user not found:", authError?.message);
    return [];
  }

  try {
    const { data, error } = await supabase.rpc("get_all_notifications_for_user", {
      p_user_id: user.id,
    });

    if (error) throw error;
    return data || [];
  } catch (e) {
    const error = e as Error;
    console.error("Error fetching notifications via RPC:", error.message);
    return [];
  }
}
