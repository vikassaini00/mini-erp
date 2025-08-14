'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { createAlertAction } from '@/lib/actions/alerts/createAlertAction';

// Zod schema for input validation
const reviewSchema = z.object({
  passId: z.string().uuid(),
  preschoolId: z.string().uuid(),
  parentId: z.string().uuid(), // This seems to be the parent's profile ID, not auth ID
  studentName: z.string(),
  decision: z.enum(['Approved', 'Rejected']),
  reviewNotes: z.string().optional(),
});

export async function reviewGatePass(params: z.infer<typeof reviewSchema>) {
  try {
    const supabase = await createClient();
    const validated = reviewSchema.parse(params);

    // Get the authenticated user (the reviewing admin/staff)
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new Error("Authentication failed: Could not get user.");
    }

    // Find the staff profile for the authenticated user to link as the reviewer
    const { data: staffProfile, error: staffError } = await supabase
      .from('staff')
      .select('staff_id')
      .eq('auth_user_id', user.id)
      .single();

    if (staffError || !staffProfile) {
        throw new Error("Authorization failed: Staff profile not found for the logged-in user.");
    }
    
    // Update the gate pass status
    const { data: updatedPass, error } = await supabase
      .from('gate_pass')
      .update({
        status: validated.decision,
        review_notes: validated.reviewNotes || null,
        reviewed_by_staff_id: staffProfile.staff_id,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', validated.passId)
      .select()
      .single();

    if (error) throw error;

    // --- TRIGGER ALERT FOR PARENT ---
    try {
      // Find the parent's auth_user_id to send them the alert
      const { data: parentData } = await supabase
        .from('parent')
        .select('auth_user_id')
        .eq('parent_id', validated.parentId)
        .single();
      
      const parentUserId = parentData?.auth_user_id;

      if (parentUserId) {
        await createAlertAction({
          preschoolId: validated.preschoolId,
          recipientUserIds: [parentUserId], // Target the specific parent
          title: `Gate Pass ${validated.decision}`,
          message: `Your gate pass request for ${validated.studentName} has been ${validated.decision.toLowerCase()}.`,
          type: validated.decision === 'Approved' ? 'approval' : 'alert',
          linkTo: `/${validated.preschoolId}/gate-pass`,
          actorStaffId: staffProfile.staff_id
        });
      }
    } catch (alertError) {
      console.error("Failed to send gate pass review alert to parent:", alertError);
      // Do not block the main function if alerting fails.
    }
    // --- END OF ALERT TRIGGER ---

    // ⛔️ IMPORTANT: THE OLD NOTIFICATION LOGIC IS NOW REMOVED.
    // The line `await supabase.from('notifications').insert(...)` is deleted.

    revalidatePath(`/(admin)/gatepass`);
    revalidatePath(`/(parent)/gate-pass`);

    return { success: true, data: updatedPass };
  } catch(error) {
    console.error("Review Gate Pass Error:", error);
    const message = error instanceof Error ? error.message : "Failed to process request.";
    return { success: false, error: message };
  }
}