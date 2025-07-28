"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";


// Define the state for our form hook
export interface ParentMessageFormState {
  success: boolean;
  message: string;
}

// Zod schema for validating the form data
const ParentMessageSchema = z.object({
  preschoolId: z.string().uuid(),
  teacherId: z.string().uuid("You must select a teacher."),
  content: z.string().min(5, "Message must be at least 5 characters."),
  subject: z.string().min(5, "Subject must be at least 5 characters."),
});

export async function createParentToTeacherMessageAction(
  prevState: ParentMessageFormState,
  formData: FormData
): Promise<ParentMessageFormState> {
  const supabase = await createClient();
  
  // 1. Get the authenticated parent's info securely
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, message: "Authentication failed." };

  const { data: parent } = await supabase
    .from('parent')
    .select('parent_id')
    .eq('auth_user_id', user.id)
    .single();

  if (!parent) return { success: false, message: "Could not find your parent profile." };

  // 2. Validate the form data
  const validatedFields = ParentMessageSchema.safeParse({
    preschoolId: formData.get('preschoolId'),
    teacherId: formData.get('teacherId'),
    content: formData.get('content'),
    subject: formData.get('subject'),
  });

  if (!validatedFields.success) {
    // We get the flattened field errors from Zod
    const fieldErrors = validatedFields.error.flatten().fieldErrors;
    
    // Construct a user-friendly message based on which field failed first
    const errorMessage = 
      fieldErrors.teacherId?.[0] || 
      fieldErrors.subject?.[0] ||
      fieldErrors.content?.[0] ||
      "Please fix the errors in the form.";

    return { 
      success: false, 
      message: errorMessage // Return the specific error message
    };
  }
  
  const { preschoolId, teacherId, content, subject } = validatedFields.data;

  // 3. Use an RPC to create the conversation and participants atomically
  const { error } = await supabase.rpc('create_conversation_from_parent', {
    p_preschool_id: preschoolId,
    p_creator_parent_id: parent.parent_id,
    p_recipient_staff_id: teacherId,
    p_subject: subject,
    p_initial_message: content
  });

  if (error) {
    console.error("Error creating parent-teacher conversation:", error);
    return { success: false, message: "Database error: Could not send message." };
  }

  // 4. Revalidate the path to the main inbox so the new conversation appears
  revalidatePath(`/${preschoolId}/parent-communication`);
  return { success: true, message: "Message sent successfully!" };
}