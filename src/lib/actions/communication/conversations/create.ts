// src/lib/actions/communication/conversations/create.ts
"use server";
import { createClient as createActionClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getAuthenticatedUserIdentity } from "../helpers";

export async function createConversationAction(
  preschoolId: string,
  subject: string,
  initialMessage: string,
  recipientIds: string[],
  recipientType: 'staff' | 'parent'
): Promise<{ success: boolean; conversationId?: string; message?: string }> {
  
  const supabase = await createActionClient();
  
  try {
    const identity = await getAuthenticatedUserIdentity(supabase);

    const { data: conversation, error: convError } = await supabase
      .from('conversations')
      .insert({
        preschool_id: preschoolId,
        subject,
        created_by_staff_id: identity.role === 'staff' ? identity.id : null,
        status: 'sent',
        priority: 'normal',
      })
      .select('conversation_id')
      .single();
    if (convError) throw convError;

    const participants = recipientIds.map(id => ({
      conversation_id: conversation.conversation_id,
      [recipientType === 'staff' ? 'staff_id' : 'parent_id']: id,
    }));
    
    participants.push({
      conversation_id: conversation.conversation_id,
      [identity.role === 'staff' ? 'staff_id' : 'parent_id']: identity.id,
      last_read_at: new Date().toISOString(),
    });

    const { error: partError } = await supabase
      .from('conversation_participants')
      .insert(participants);
    if (partError) throw partError;

    const { error: msgError } = await supabase.from('messages').insert({
      conversation_id: conversation.conversation_id,
      content: initialMessage,
      sender_staff_id: identity.role === 'staff' ? identity.id : null,
      sender_parent_id: identity.role=== 'parent' ? identity.id : null,
    });
    if (msgError) throw msgError;

    revalidatePath(`/${preschoolId}/communication`);
    return { success: true, conversationId: conversation.conversation_id };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create conversation';
    return { success: false, message };
  }
}
