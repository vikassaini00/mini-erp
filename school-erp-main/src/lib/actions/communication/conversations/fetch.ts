"use server";

import { createClient as createComponentClient } from "@/lib/supabase/component";
import { getAuthenticatedUserIdentity } from "../helpers";
import type { ConversationSummary } from "@/lib/types/communication";

export async function fetchConversationsAction(): Promise<ConversationSummary[]> {
  try {
    const supabase = await createComponentClient();
    const identity = await getAuthenticatedUserIdentity(supabase);

    const { data, error } = await supabase.rpc('get_user_conversations_summary', {
      p_staff_id: identity.role === 'staff' ? identity.id : null,
      p_parent_id: identity.role === 'parent' ? identity.id : null,
    });

    if (error) {
      console.error("Database error:", error);
      return [];
    }

    return data || [];
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Unknown error occurred in fetchConversationsAction";
    console.error("Error in fetchConversationsAction:", message);
    return [];
  }
}
