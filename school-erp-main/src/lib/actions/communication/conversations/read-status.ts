// src/lib/actions/communication/conversations/read-status.ts
"use server";

import { createClient as createActionClient } from "@/lib/supabase/server";
import { isValidUUID } from "../helpers";
import { getAuthenticatedUserIdentity } from "../helpers"; 

export async function markConversationAsReadAction(
  conversationId: string
): Promise<{ success: boolean; message?: string }> {
  if (!isValidUUID(conversationId)) {
    return { success: false, message: "Invalid conversation ID." };
  }

  const supabase = await createActionClient();
  try {
    const identity = await getAuthenticatedUserIdentity(supabase);

    const { error } = await supabase
      .from('conversation_participants')
      .update({ last_read_at: new Date().toISOString() })
      .eq('conversation_id', conversationId)
      .eq(identity.role === 'staff' ? 'staff_id' : 'parent_id', identity.id);

    if (error) throw error;

    return { success: true };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "An unexpected error occurred";
    return { success: false, message };
  }
}
