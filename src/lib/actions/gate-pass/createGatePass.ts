// CREATE/REPLACE THIS FILE: src/lib/actions/gate-pass/createGatePass.ts

'use server';

import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { type CreateGatePassPayload } from '@/lib/types/gatePassTypes';

const serverSchema = z.object({
  preschool_id: z.string().uuid(),
  student_id: z.string().uuid(),
  parent_id: z.string().uuid(),
  parent_name: z.string().min(1),
  student_name: z.string().min(1),
  pass_type: z.enum(['gate', 'pickup']),
  purpose: z.string().min(5),
  delegated_to_name: z.string().optional().nullable(),
  delegated_to_phone: z.string().optional().nullable(),
});

export async function createGatePass(formData: CreateGatePassPayload) {
  try {
    const supabase = await createClient();
    const validatedData = serverSchema.parse(formData);
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Authentication failed.");
    const { data: staffProfile } = await supabase.from('staff').select('staff_id, role').eq('auth_user_id', user.id).single();
    
    const isAdminCreating = !!staffProfile;
    const initialStatus = isAdminCreating ? 'Approved' : 'Pending';
    const reviewed_by_staff_id = isAdminCreating ? staffProfile?.staff_id : null;
    const reviewed_at = isAdminCreating ? new Date().toISOString() : null;
    const now = new Date();
    
    const { data: newPass, error } = await supabase
      .from('gate_pass')
      .insert({
        preschool_id: validatedData.preschool_id,
        student_id: validatedData.student_id,
        parent_id: validatedData.parent_id,
        pass_type: validatedData.pass_type,
        purpose: validatedData.purpose,
        delegated_to_name: validatedData.delegated_to_name,
        delegated_to_phone: validatedData.delegated_to_phone,
        status: initialStatus,
        reviewed_by_staff_id: reviewed_by_staff_id,
        reviewed_at: reviewed_at,
        valid_from: now.toISOString(),
        valid_until: new Date(now.setHours(23, 59, 59, 999)).toISOString(),
      })
      .select(`*, student:student_id!inner(first_name, last_name)`)
      .single();

    if (error) throw error;
    
    // Notification logic here...
    
    revalidatePath(`/(parent)/gate-pass`, 'layout');
    revalidatePath(`/(admin)/gatepass`, 'layout');

    return { success: true, data: newPass };
  } catch (error: any) {
    console.error("Create Gate Pass Error:", error);
    if (error.code && error.message) {
        return { success: false, error: `Database Error (${error.code}): ${error.message}`, data: null };
    }
    return { success: false, error: "An unexpected error occurred.", data: null };
  }
}