"use server";

import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedUserIdentity } from "../helpers";


export async function createBroadcastAction(params: {
  preschoolId: string;
  subject: string;
  content: string;
  recipientIds: string[]; // e.g., ['all_parents', 'all_staff', 'class_<id>']
  attachment_url?: string;
  attachment_name?: string;
}): Promise<{ success: boolean; message?: string }> {
  const { preschoolId, subject, content, recipientIds, attachment_url, attachment_name } = params;

  console.log("📤 Starting createBroadcastAction with:", params);

  if (!preschoolId || !subject || !content || recipientIds.length === 0) {
    console.error("❌ Missing required fields.");
    return { success: false, message: "Missing required fields for broadcast." };
  }

  const supabase = await createClient();

  try {
    // Get logged-in user identity (auth_user_id)
    const identity = await getAuthenticatedUserIdentity(supabase);
    console.log("✅ Authenticated user identity:", identity);

    if (!identity || identity.role !== "staff") {
      console.error("❌ Only staff can send broadcasts. User type:", identity.role);
      return { success: false, message: "Only staff can send broadcasts." };
    }

    // Fetch staff record by user_id (not auth_user_id!)
    const { data: staffRecords, error: staffError } = await supabase
      .from("staff")
      .select("staff_id, user_id")
      .eq("auth_user_id", identity.authUserId);

    if (staffError) {
      console.error("❌ Staff query error:", staffError);
      return { success: false, message: "Database error querying staff record." };
    } 

    console.log("ℹ️ Staff records found:", staffRecords);

    if (!staffRecords || staffRecords.length === 0) {
      console.error("❌ Staff record not found for user_id:", identity.id);
      return { success: false, message: "Staff record not found for current user." };
    }

    const staffId = staffRecords[0].staff_id;
    console.log("🧑‍🏫 Staff ID resolved:", staffId);

    // Gather recipients by groups
    const finalParentIds = new Set<string>();
    const finalStaffIds = new Set<string>();

    // Get all parents for 'all_parents'
    if (recipientIds.includes("all_parents")) {
      const { data: parents, error: parentsError } = await supabase
        .from("parent")
        .select("parent_id")
        .eq("preschool_id", preschoolId);

      if (parentsError) {
        console.error("❌ Error fetching parents:", parentsError);
        throw parentsError;
      }

      console.log(`ℹ️ Found ${parents?.length ?? 0} parents`);

      parents?.forEach((p) => finalParentIds.add(p.parent_id));
    }

    // Get all staff for 'all_staff'
    if (recipientIds.includes("all_staff")) {
      const { data: staff, error: staffGroupError } = await supabase
        .from("staff")
        .select("staff_id")
        .eq("preschool_id", preschoolId);

      if (staffGroupError) {
        console.error("❌ Error fetching staff group:", staffGroupError);
        throw staffGroupError;
      }

      console.log(`ℹ️ Found ${staff?.length ?? 0} staff members`);

      staff?.forEach((s) => finalStaffIds.add(s.staff_id));
    }

    // TODO: Add logic to handle class_<id> recipientIds if needed

    const parentIdList = Array.from(finalParentIds);
    const staffIdList = Array.from(finalStaffIds);
    const totalRecipients = parentIdList.length + staffIdList.length;

    console.log(`👨‍👩‍👧‍👦 Total Recipients — Parents: ${parentIdList.length} Staff: ${staffIdList.length}`);

    if (totalRecipients === 0) {
      console.warn("⚠️ No valid recipients found.");
      return { success: false, message: "No valid recipients found." };
    }

    // Fetch auth_user_ids for notification
    const { data: parentAuthIds, error: parentAuthError } = await supabase
      .from("parent")
      .select("auth_user_id")
      .in("parent_id", parentIdList);

    if (parentAuthError) {
      console.error("❌ Error fetching parent auth_user_ids:", parentAuthError);
      throw parentAuthError;
    }

    const { data: staffAuthIds, error: staffAuthError } = await supabase
      .from("staff")
      .select("auth_user_id")
      .in("staff_id", staffIdList);

    if (staffAuthError) {
      console.error("❌ Error fetching staff auth_user_ids:", staffAuthError);
      throw staffAuthError;
    }

    const allRecipientAuthIds = [
      ...(parentAuthIds?.map((p) => p.auth_user_id) || []),
      ...(staffAuthIds?.map((s) => s.auth_user_id) || []),
    ].filter((id) => id !== null && id !== undefined);

    console.log(`🔔 Total auth_user_ids to notify: ${allRecipientAuthIds.length}`);

    // Insert broadcast record
    const { data: newBroadcast, error: broadcastError } = await supabase
      .from("broadcasts")
      .insert({
        preschool_id: preschoolId,
        title: subject,
        content: content,
        sent_to_groups: recipientIds,
        recipient_count: totalRecipients,
        sent_by_staff_id: staffId,
        attachment_url: attachment_url ?? null,
        attachment_name: attachment_name ?? null,
      })
      .select("id")
      .single();

    if (broadcastError || !newBroadcast) {
      console.error("❌ Broadcast insert error:", broadcastError);
      throw broadcastError ?? new Error("Failed to create broadcast record");
    }

    console.log("📣 Broadcast created with ID:", newBroadcast.id);

    // Create conversations for parents
    if (parentIdList.length > 0) {
      const { error: convoError } = await supabase.rpc("create_broadcast_conversations", {
        p_creator_staff_id: staffId,
        p_initial_message: content,
        p_preschool_id: preschoolId,
        p_recipient_parent_ids: parentIdList,
        p_subject: `Announcement: ${subject}`,
      });

      if (convoError) {
        console.error("❌ Conversation RPC error:", convoError);
        throw convoError;
      }
      console.log("✅ Conversations created for parents");
    }

    // Create notification record for all recipients
    if (allRecipientAuthIds.length > 0) {
      const { error: notificationError } = await supabase.rpc("create_broadcast_and_notification", {
        p_preschool_id: preschoolId,
        p_sender_staff_id: staffId,
        p_recipient_user_ids: allRecipientAuthIds,
        p_title: `New Announcement: ${subject}`,
        p_message: content.substring(0, 100) + "...",
        p_type: "new_broadcast",
        p_link_to: `/communication/broadcasts/${newBroadcast.id}`,
        p_sent_to_groups: recipientIds,
      });

      if (notificationError) {
        console.error("❌ Notification RPC error:", notificationError);
        throw notificationError;
      }
      console.log("✅ Notifications created");
    }

    return { success: true, message: "Broadcast sent and notifications created." };

  } catch (error) {
    console.error(
    "❌ Broadcast creation process failed:",
    error instanceof Error ? error.message : error
    );
    return {
      success: false,
      message:
      error instanceof Error
        ? error.message
        : "A database error occurred during the broadcast process.",
    }
  }
}
