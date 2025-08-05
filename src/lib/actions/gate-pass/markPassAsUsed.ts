// REPLACE THIS FILE: src/lib/actions/gate-pass/markPassAsUsed.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function markPassAsUsed(passId: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createClient();
    
    // Security Check: Get the logged-in user and their staff profile
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Authentication required.");

    const { data: staffProfile } = await supabase
        .from('staff')
        .select('staff_id')
        .eq('auth_user_id', user.id)
        .single();
    if (!staffProfile) throw new Error("Staff profile not found.");

    const { data: usedPass, error } = await supabase
      .from('gate_pass')
      .update({
        status: 'Used',
        used_at: new Date().toISOString(),
        // AUDIT TRAIL: Record which staff member verified the pass at the gate
        verified_at_gate_by: staffProfile.staff_id, 
      })
      .eq('id', passId)
      .eq('status', 'Approved')
      .select('id')
      .single();
      
    if (error || !usedPass) {
      throw new Error('Failed to use pass. It may have already been used or was not approved.');
    }
    
    revalidatePath(`/(admin)/gatepass`, 'layout');
    revalidatePath(`/(parent)/gate-pass`, 'layout');

    return { success: true };
  } catch(error) {
    console.error("Mark Pass as Used Error:", error);
    const message = error instanceof Error ? error.message : "Failed to process request.";
    return { success: false, error: message };
  }
}