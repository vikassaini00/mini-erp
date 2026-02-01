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

export type NotificationActionState = {
  success: boolean;
  message: string;
};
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
// ... (imports and other functions remain the same)

const sendNotificationSchema = z.object({
  title: z.string().min(3, "Title is required."),
  content: z.string().min(10, "Message content is required."),
  recipientRoles: z.array(z.string()).min(1, "You must select at least one recipient group."),
});

export async function sendNotificationAction(
  preschoolId: string,
  adminStaffId: string,
  prevState: NotificationActionState,
  formData: FormData
): Promise<NotificationActionState> {
  const supabase = await createClient();
  const logPrefix = "[sendNotificationAction]";

  const validated = sendNotificationSchema.safeParse({
    title: formData.get('title'),
    content: formData.get('content'),
    recipientRoles: formData.getAll('recipientRoles'),
  });

  if (!validated.success) {
    const firstError = Object.values(validated.error.flatten().fieldErrors)[0]?.[0];
    return { success: false, message: firstError || "Invalid data provided." };
  }
  
  const { title, content, recipientRoles } = validated.data;
  
  // ✅ THE FIX: Call the RPC function to handle all database logic.
  console.log(`${logPrefix} Calling RPC 'create_broadcast_and_fanout_alerts' for roles:`, recipientRoles);
  
  const { data: newNotificationId, error } = await supabase
    .rpc('create_broadcast_and_fanout_alerts', {
      p_preschool_id: preschoolId,
      p_sender_staff_id: adminStaffId,
      p_title: title,
      p_message: content,
      p_link_to: `/${preschoolId}/admin-communication/broadcasts`, // Example link
      p_recipient_roles: recipientRoles, // Pass the array of roles
    });

  if (error) {
    console.error(`${logPrefix} Error creating broadcast via RPC:`, error);
    return { success: false, message: `Database error: ${error.message}` };
  }

  console.log(`${logPrefix} Broadcast and user alerts created successfully. Notification ID:`, newNotificationId);
  revalidatePath(`/${preschoolId}/admin-communication`);
  return { success: true, message: "Notification sent successfully." };
}