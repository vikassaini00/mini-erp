// src/lib/actions/communication/conversations/send-message.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionState } from "@/lib/types/communication";

// A reusable helper to get the current user's role-specific ID
async function getAuthenticatedUserIdentity() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  // Check for parent first
  const { data: parent } = await supabase
    .from("parent")
    .select("parent_id")
    .eq("auth_user_id", user.id)
    .single();
  if (parent) return { id: parent.parent_id, type: "parent" as const };

  // Then check for staff
  const { data: staff } = await supabase
    .from("staff")
    .select("staff_id")
    .eq("auth_user_id", user.id)
    .single();
  if (staff) return { id: staff.staff_id, type: "staff" as const };

  throw new Error("User profile not found");
}

const SendMessageSchema = z.object({
  conversationId: z.string().uuid("Invalid conversation ID."),
  content: z.string().min(1, "Message cannot be empty."),
});

export async function sendMessageAction(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const validatedFields = SendMessageSchema.safeParse({
    conversationId: formData.get("conversationId"),
    content: formData.get("content"),
  });

  if (!validatedFields.success) {
    const errorMessage =
      validatedFields.error.flatten().fieldErrors.content?.[0] || "Invalid data.";
    return { success: false, message: errorMessage };
  }

  const { conversationId, content } = validatedFields.data;
  const supabase = await createClient();

  try {
    const identity = await getAuthenticatedUserIdentity();

    const { error } = await supabase.from("messages").insert({
      conversation_id: conversationId,
      content,
      sender_parent_id: identity.type === "parent" ? identity.id : null,
      sender_staff_id: identity.type === "staff" ? identity.id : null,
    });
    if (error) throw error;

    await supabase
      .from("conversations")
      .update({ last_reply_at: new Date().toISOString() })
      .eq("conversation_id", conversationId);

    revalidatePath(`/communication/${conversationId}`, "page");

    return { success: true, message: "Message sent." };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to send message.";
    console.error("Error sending message:", message);
    return { success: false, message };
  }
}
