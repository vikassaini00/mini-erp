// src/lib/actions/alerts/createAlertAction.ts
"use server";
import { createClient } from "@/lib/supabase/server";

interface AlertPayload {
  preschoolId: string;
  // ✅ This is now an array of strings
  recipientUserIds: string[]; 
  title: string;
  message: string;
  type: string;
  linkTo?: string;
  actorStaffId?: string;
}

export async function createAlertAction(payload: AlertPayload) {
  if (!payload.recipientUserIds || payload.recipientUserIds.length === 0) {
    console.warn("createAlertAction called with no recipients.");
    return { success: true }; // No error, just nothing to do.
  }

  console.log('[ACTION] Creating new user alert(s):', payload);
  const supabase = await createClient();

  // ✅ Create an array of alert objects to insert in a single batch
  const alertsToInsert = payload.recipientUserIds.map(userId => ({
    preschool_id: payload.preschoolId,
    recipient_user_id: userId,
    title: payload.title,
    message: payload.message,
    type: payload.type,
    link_to: payload.linkTo,
    actor_staff_id: payload.actorStaffId,
  }));

  const { error } = await supabase.from('user_alerts').insert(alertsToInsert);

  if (error) {
    console.error("Error creating user alert(s):", error.message);
    return { success: false, error: "Database error." };
  }

  return { success: true };
}