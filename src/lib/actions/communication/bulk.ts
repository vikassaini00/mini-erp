"use server";

import { createClient } from "@/lib/supabase/server";
import { createConversationAction } from "@/lib/actions/communication/conversations/create";

export async function sendBulkMessageAction(params: {
  preschoolId: string;
  subject: string;
  content: string;
  recipientId: string;
  recipientType: "group" | "parent" | "staff";
}): Promise<{ success: boolean; message?: string; newConversationId?: string }> {
  const { preschoolId, subject, content, recipientId, recipientType } = params;

  const supabase = await createClient();

  const parentIds = new Set<string>();
  const staffIds = new Set<string>();

  if (recipientType === "group") {
    if (recipientId === "group_all_parents") {
      const { data } = await supabase
        .from("parent")
        .select("parent_id")
        .eq("preschool_id", preschoolId);
      data?.forEach((p: { parent_id: string }) => parentIds.add(p.parent_id));
    } else if (recipientId === "group_all_staff") {
      const { data } = await supabase
        .from("staff")
        .select("staff_id")
        .eq("preschool_id", preschoolId);
      data?.forEach((s: { staff_id: string }) => staffIds.add(s.staff_id));
    } else if (recipientId.startsWith("class_")) {
      const classId = recipientId.replace("class_", "");
      const { data } = await supabase.rpc("get_parent_ids_for_class", { p_class_id: classId });
      data?.forEach((p: { parent_id: string }) => parentIds.add(p.parent_id));
    }
  } else if (recipientType === "parent") {
    parentIds.add(recipientId);
  } else if (recipientType === "staff") {
    staffIds.add(recipientId);
  }

  const parentIdList = Array.from(parentIds);
  const staffIdList = Array.from(staffIds);

  if (parentIdList.length === 0 && staffIdList.length === 0) {
    return { success: false, message: "No recipients found." };
  }

  let finalConversationId: string | undefined = undefined;

  if (parentIdList.length > 0) {
    const result = await createConversationAction(
      preschoolId,
      subject,
      content,
      parentIdList,
      "parent"
    );
    if (result.success) {
      finalConversationId = result.conversationId;
    } else {
      throw new Error(result.message);
    }
  }

  if (staffIdList.length > 0) {
    const result = await createConversationAction(
      preschoolId,
      subject,
      content,
      staffIdList,
      "staff"
    );
    if (result.success && !finalConversationId) {
      finalConversationId = result.conversationId;
    } else if (!result.success) {
      throw new Error(result.message);
    }
  }

  return {
    success: true,
    message: "Message sent successfully!",
    newConversationId: finalConversationId,
  };
}
