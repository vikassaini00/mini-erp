// === communication/messages.ts ===
import { createClient as createComponentClient } from "@/lib/supabase/component";
import { createClient as createActionClient } from "@/lib/supabase/server";
import { getAuthenticatedUserIdentity } from "./auth";
import { isValidUUID } from "./utils";
import { revalidatePath } from "next/cache";

export async function fetchMessagesForConversationAction(conversationId: string) {
  if (!isValidUUID(conversationId)) return [];
  const supabase = await createComponentClient();
  const identity = await getAuthenticatedUserIdentity(supabase);

  const { count } = await supabase.from("conversation_participants")
    .select("*", { count: "exact", head: true })
    .eq("conversation_id", conversationId)
    .or(`staff_id.eq.${identity.id},parent_id.eq.${identity.id}`);

  if (count === 0) throw new Error("Unauthorized");

  const { data, error } = await supabase.from("messages")
    .select(`*, sender_staff:sender_staff_id(first_name,last_name,profile_image_url), sender_parent:sender_parent_id(first_name,last_name,profile_image_url)`)
    .eq("conversation_id", conversationId)
    .order("sent_at", { ascending: true });

  if (error) return [];

  return (data || []).map(msg => ({
    message_id: msg.message_id,
    content: msg.content,
    sent_at: msg.sent_at,
    sender: {
      id: msg.sender_staff_id || msg.sender_parent_id,
      name: `${msg.sender_staff?.first_name || msg.sender_parent?.first_name || ''} ${msg.sender_staff?.last_name || msg.sender_parent?.last_name || ''}`.trim(),
      type: msg.sender_staff_id ? "staff" : "parent",
      avatar_url: msg.sender_staff?.profile_image_url || msg.sender_parent?.profile_image_url,
    }
  }));
}

export async function sendMessageAction(conversationId: string, content: string) {
  const supabase = await createActionClient();
  const identity = await getAuthenticatedUserIdentity(supabase);

  await supabase.from("messages").insert({
    conversation_id: conversationId,
    content,
    sender_staff_id: identity.type === "staff" ? identity.id : null,
    sender_parent_id: identity.type === "parent" ? identity.id : null,
  });

  await supabase.from("conversations")
    .update({ last_reply_at: new Date().toISOString() })
    .eq("conversation_id", conversationId);

  await supabase.from("conversation_participants")
    .update({ last_read_at: null })
    .eq("conversation_id", conversationId)
    .neq(identity.type === "staff" ? "staff_id" : "parent_id", identity.id);

  revalidatePath(`/communication`);
  revalidatePath(`/communication/${conversationId}`);

  return { success: true };
}