// REPLACE THIS FILE: src/lib/actions/gate-pass/reviewGatePass.ts

'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// This Zod schema defines the parameters the CLIENT will send.
// It does NOT include staffId, because the server is responsible for that.
const reviewSchema = z.object({
  passId: z.string().uuid(),
  preschoolId: z.string().uuid(),
  parentId: z.string().uuid(),
  studentName: z.string(),
  decision: z.enum(['Approved', 'Rejected']),
  reviewNotes: z.string().optional(),
});

export async function reviewGatePass(params: z.infer<typeof reviewSchema>) {
  try {
    const supabase = await createClient();

    // STEP 1: Get the authenticated user from the secure cookie.
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new Error("Authentication failed: Could not get user.");
    }

    // STEP 2: Find the specific staff profile linked to this authenticated user.
    // This is crucial for getting the correct foreign key for 'reviewed_by_staff_id'.
    const { data: staffProfile, error: staffError } = await supabase
      .from('staff')
      .select('staff_id')
      .eq('auth_user_id', user.id) // Assumes 'staff' table has a link to 'auth.users'
      .single();

    if (staffError || !staffProfile) {
        throw new Error("Authorization failed: Staff profile not found for the logged-in user.");
    }
    
    const validated = reviewSchema.parse(params);

    // STEP 3: Perform the update using the securely obtained staffId.
    const { data: updatedPass, error } = await supabase
      .from('gate_pass')
      .update({
        status: validated.decision,
        review_notes: validated.reviewNotes || null,
        reviewed_by_staff_id: staffProfile.staff_id, // Use the ID from the staff profile
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', validated.passId)
      .select()
      .single();

    if (error) throw error;

    // ... Notification logic remains the same ...
    await supabase.from('notifications').insert({
      preschool_id: validated.preschoolId,
      recipient_user_ids: { ids: [validated.parentId] },
      title: `Gate Pass ${validated.decision}`,
      message: `Your gate pass request for ${validated.studentName} has been ${validated.decision.toLowerCase()}.`,
      link_to: `/gate-pass?highlight=${validated.passId}`,
      type: 'gate_pass_status',
    });

    revalidatePath(`/(admin)/gatepass`);
    revalidatePath(`/(parent)/gate-pass`);

    return { success: true, data: updatedPass };
  } catch(error) {
    console.error("Review Gate Pass Error:", error);
    const message = error instanceof Error ? error.message : "Failed to process request.";
    return { success: false, error: message };
  }
}