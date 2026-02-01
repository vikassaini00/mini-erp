"use server";
import { createClient } from "@/lib/supabase/server";

// Start a new conversation
export async function startConversation(
  senderId: string,
  recipientId: string,
  message: string,
  isTeacherSender: boolean
) {
  const supabase = await createClient();
  
  // 1. Create conversation
  const { data: conversation, error } = await supabase
    .from("conversations")
    .insert({
      subject: "New message",
      is_announcement: false,
    })
    .select("conversation_id")
    .single();

  if (error) throw error;

  // 2. Add participants
  await supabase.from("conversation_participants").insert([
    {
      conversation_id: conversation.conversation_id,
      staff_id: isTeacherSender ? senderId : recipientId,
      parent_id: isTeacherSender ? recipientId : senderId,
    },
  ]);

  // 3. Send initial message
  await supabase.from("messages").insert({
    conversation_id: conversation.conversation_id,
    content: message,
    sender_staff_id: isTeacherSender ? senderId : null,
    sender_parent_id: isTeacherSender ? null : senderId,
  });

  return { success: true };
}