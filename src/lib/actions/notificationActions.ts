"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// ====================================================================
// TYPE DEFINITIONS
// ====================================================================

/**
 * Represents a single notification item for display in the notification bell.
 */
export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  created_at: string;
  link_to: string | null;
  is_read: boolean;
}

/**
 * Represents selectable recipients for the admin notification form.
 */
export interface ClassRecipient { id: string; name: string; }
export interface ParentRecipient { id: string; name: string; }
export interface StaffRecipient { id: string; name: string; role: string; }

export interface RecipientData {
  classes: ClassRecipient[];
  parents: ParentRecipient[];
  staff: StaffRecipient[];
}


// ====================================================================
// HELPER FUNCTION
// ====================================================================

/**
 * Gets the current user and their primary role from the staff table.
 */
async function getUserAndRole() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, role: null };

  const { data: profile } = await supabase
    .from('staff')
    .select('role')
    .eq('auth_user_id', user.id)
    .single();
    
  return { user, role: profile?.role || null };
}


// ====================================================================
// DATA FETCHING ACTIONS
// ====================================================================

/**
 * Fetches the COUNT of unread notifications for the currently logged-in user.
 * This is a lightweight action for the initial page load.
 */
export async function getUnreadNotificationCountForCurrentUser(): Promise<number> {
  const { user, role } = await getUserAndRole();
  if (!user) return 0;

  const supabase = await createClient();
  // This calls the performant PostgreSQL function we created
  const { data, error } = await supabase.rpc('get_unread_notifications_for_user', {
      p_user_id: user.id,
      p_user_role: role
  });

  if (error) {
      console.error("Error getting unread notification count from RPC:", error.message);
      return 0;
  }
  return data?.length || 0;
}

/**
 * Fetches the most recent notifications for the user, determining their read status.
 * This is used when the user clicks the notification bell.
 */
export async function fetchUserNotifications(): Promise<NotificationItem[]> {
  const supabase = await createClient();
  const { user, role } = await getUserAndRole();
  if (!user) return [];

  const { data, error } = await supabase.rpc('get_all_notifications_for_user', {
    p_user_id: user.id,
    p_user_role: role
  });

  if (error) {
    console.error("Error fetching all notifications via RPC:", error);
    return [];
  }
  return data || [];
}


// ====================================================================
// DATA MUTATION ACTIONS
// ====================================================================

/**
 * Marks a list of notifications as "read" for the current user.
 */
export async function markNotificationsAsReadAction(notificationIds: string[]): Promise<{ success: boolean }> {
  const { user } = await getUserAndRole();
  if (!user || notificationIds.length === 0) return { success: false };

  const supabase = await createClient();
  const statusesToInsert = notificationIds.map(id => ({
      notification_id: id,
      user_id: user.id,
      is_read: true,
  }));

  const { error } = await supabase.from('notification_read_status').upsert(statusesToInsert);
  if (error) {
    console.error("Error marking notifications as read:", error);
    return { success: false };
  }
  return { success: true };
}


/**
 * Zod schema for validating the "Send Notification" form data.
 */
const sendNotificationSchema = z.object({
  title: z.string().min(3, "Title is required."),
  message: z.string().min(10, "Message content is required."),
});

/**
 * ✅ THIS IS THE MISSING EXPORTED FUNCTION
 * Creates and sends a new broadcast notification from the admin panel.
 */
export async function sendNotificationAction(
  preschoolId: string,
  adminStaffId: string,
  formData: FormData
): Promise<{ success: boolean; message?: string }> {
  const supabase = await createClient();

  const validated = sendNotificationSchema.safeParse({
    title: formData.get('title'),
    message: formData.get('message'),
  });

  if (!validated.success) {
    return { success: false, message: validated.error.flatten().fieldErrors.title?.[0] || validated.error.flatten().fieldErrors.message?.[0] };
  }
  
  const { title, message } = validated.data;
  // Parse recipient arrays from their JSON string representation
  const recipientRoles = JSON.parse(formData.get('recipientRoles') as string || '[]');
  const recipientUserIds = JSON.parse(formData.get('recipientUserIds') as string || '[]');

  if (recipientRoles.length === 0 && recipientUserIds.length === 0) {
    return { success: false, message: "You must select at least one recipient group." };
  }

  const { error } = await supabase.from('notifications').insert({
    preschool_id: preschoolId,
    title,
    message,
    type: 'Broadcast',
    sender_staff_id: adminStaffId,
    recipient_roles: recipientRoles,
    recipient_user_ids: recipientUserIds,
  });

  if (error) {
    console.error("Error sending notification:", error);
    return { success: false, message: `Database error: ${error.message}` };
  }

  revalidatePath(`/${preschoolId}/admin-communication`);
  return { success: true, message: "Notification sent successfully." };
}