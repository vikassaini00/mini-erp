//src/lib/actions/notifications/create.ts

"use server";

import { createClient } from "@/lib/supabase/server";

type NotificationType = "broadcast" | "fee_reminder" | "holiday" | "message";

interface CreateNotificationProps {
  preschoolId: string;
  senderId: string;
  recipientUserIds?: string[];
  recipientRoles?: string[];
  title: string;
  message: string;
  type: NotificationType;
  link_to?: string;
}

/**
 * Creates a new notification for specific users or roles within a preschool.
 */
export async function createNotification({
  preschoolId,
  senderId,
  recipientUserIds = [],
  recipientRoles = [],
  title,
  message,
  type,
  link_to,
}: CreateNotificationProps): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  try {
    const { error } = await supabase.from("notifications").insert({
      preschool_id: preschoolId,
      sender_id: senderId,
      recipient_user_ids: recipientUserIds,
      recipient_roles: recipientRoles,
      title,
      message,
      type,
      link_to,
    });

    if (error) throw error;

    return { success: true };
  } catch (e: unknown) {
    let errorMessage = "An unknown error occurred.";
    if (e instanceof Error) {
      errorMessage = e.message;
    }

    console.error("Notification creation failed:", errorMessage);
    return { success: false, error: errorMessage };
  }
}
