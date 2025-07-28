// Path: src/lib/actions/communication/conversations/create-for-teacher.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ParentMessageFormState } from './create-for-parent'; // Reuse the same state type

// The Zod schema remains the same, it's a great way to define your data shape.
const TeacherMessageSchema = z.object({
  preschoolId: z.string().uuid(),
  teacherId: z.string().uuid(),
  recipientIds: z.array(z.string().uuid()).min(1, "You must select at least one recipient."),
  subject: z.string().min(3, "Subject is required."),
  content: z.string().min(1, "Message cannot be empty."),
});

export async function createTeacherMessageAction(
  prevState: ParentMessageFormState,
  formData: FormData
): Promise<ParentMessageFormState> {
  const supabase = await createClient();
  
  // Use a try-catch block for the JSON parsing step, as it can fail
  // if the form data is malformed for any reason.
  let recipientIdsParsed;
  try {
    recipientIdsParsed = JSON.parse(formData.get('recipientIds') as string || '[]');
  } catch (e) {
    console.error("JSON parsing error:", e);
    return { success: false, message: "A data formatting error occurred. Could not read recipients." };
  }

  const validatedFields = TeacherMessageSchema.safeParse({
    preschoolId: formData.get('preschoolId'),
    teacherId: formData.get('teacherId'),
    recipientIds: recipientIdsParsed, // Use the safely parsed data
    subject: formData.get('subject'),
    content: formData.get('content'),
  });

  // If Zod validation fails, return the specific error messages to the user.
  if (!validatedFields.success) {
    const errorMessages = validatedFields.error.issues.map(issue => issue.message).join(' ');
    return { success: false, message: `Validation Failed: ${errorMessages}` };
  }

  // If validation succeeds, destructure the clean data.
  const { preschoolId, teacherId, recipientIds, subject, content } = validatedFields.data;

  // --- Start of the key addition ---

  // Log the exact parameters being sent to the database function for debugging.
  // This will appear in your VS Code terminal.
  console.log("[createTeacherMessageAction] Calling RPC 'create_conversation_from_teacher' with params:", {
    p_preschool_id: preschoolId,
    p_creator_staff_id: teacherId,
    p_recipient_ids: recipientIds,
    p_subject: subject,
    p_initial_message: content
  });

  // Call the Supabase RPC function.
  const { error } = await supabase.rpc('create_conversation_from_teacher', {
    p_preschool_id: preschoolId,
    p_creator_staff_id: teacherId,
    p_recipient_ids: recipientIds,
    p_subject: subject,
    p_initial_message: content
  });

  // ✅ THIS IS THE CRITICAL CHANGE:
  // Instead of a generic error, we now check for a specific error from the database.
  if (error) {
    // Log the full, detailed error to the server console. This is vital for you, the developer.
    console.error("Supabase RPC Error:", error);

    // Return the specific, human-readable database error message to the user's screen.
    return { success: false, message: `Database Error: ${error.message}` };
  }

  // If there was no error, the action was successful.
  revalidatePath(`/${preschoolId}/teacher-communication`);
  return { success: true, message: "Message sent successfully!" };
}