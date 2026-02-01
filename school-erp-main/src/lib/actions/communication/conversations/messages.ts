"use server";
import { createClient as createComponentClient } from "@/lib/supabase/server";
import { getAuthenticatedUserIdentity, isValidUUID } from "../helpers";
import type { Message } from "@/lib/types/communication";

export async function fetchMessagesForConversationAction(
  conversationId: string
): Promise<Message[]> {
  if (!isValidUUID(conversationId)) return [];
  
  const supabase = await createComponentClient();
  const identity = await getAuthenticatedUserIdentity(supabase);

  // Authorization check is good, no changes needed here.
  const { count } = await supabase.from('conversation_participants')
    .select('*', { count: 'exact', head: true })
    .eq('conversation_id', conversationId)
    .or(`staff_id.eq.${identity.id},parent_id.eq.${identity.id}`);

  if (count === 0) {
    console.error("Authorization Error: User does not have permission to view this conversation.");
    // It's better to return an empty array or throw an error than to crash.
    return [];
  }

  // The query is good, it selects all necessary fields.
  const { data, error } = await supabase.from('messages')
    .select(`*, sender_staff:sender_staff_id(first_name, last_name, profile_image_url), sender_parent:sender_parent_id(first_name, last_name, profile_image_url)`)
    .eq('conversation_id', conversationId)
    .order('sent_at', { ascending: true });
  
  if (error) {
    console.error("Error fetching messages:", error);
    return [];
  }

  // --- THIS IS THE CORRECTED MAPPING LOGIC ---
  return (data || []).map((msg): Message => { // Added explicit return type for clarity
    // Determine sender details
    const senderDetails = msg.sender_staff || msg.sender_parent;
    const senderName = senderDetails 
      ? `${senderDetails.first_name || ''} ${senderDetails.last_name || ''}`.trim() 
      : 'Unknown User';

    return {
      // --- Required properties from `Message` type ---
      id: msg.id, // Assuming `id` is the primary key from `*`
      created_at: msg.created_at, // Assuming `created_at` from `*`
      sender_staff_id: msg.sender_staff_id,
      sender_parent_id: msg.sender_parent_id,
      
      // --- Other properties ---
      content: msg.content,
      
      // --- Nested `sender` object for UI convenience ---
      sender: {
        id: msg.sender_staff_id || msg.sender_parent_id,
        name: senderName,
        type: msg.sender_staff_id ? 'staff' : 'parent',
        avatar_url: senderDetails?.profile_image_url || null,
      }
    };
  });
}