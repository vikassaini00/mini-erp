'use server';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { ActiveVisitor, StaffForSelect } from '@/lib/types/visitorType';

// ====================================================================
// Data Fetching Actions
// ====================================================================

/**
 * Fetches a paginated list of active visitors by calling the high-performance
 * 'get_active_visitors_paginated' RPC function in the database.
 * This is now the primary function for fetching visitor data.
 */

interface RpcVisitorRow {
  id: string; // uuid is a string in JS/TS
  full_name: string;
  phone_number: string;
  check_in_time: string; // TIMESTAMPTZ comes as an ISO string
  person_to_meet_first_name: string | null;
  person_to_meet_last_name: string | null;
  total_count: number;
}
export async function getActiveVisitorsWithPagination(
  preschoolId: string,
  page: number,
  limit: number
): Promise<{ visitors: ActiveVisitor[]; totalCount: number }> {
  try {
    console.log(`[SERVER ACTION] Calling RPC for page ${page} with limit ${limit}`);
    const supabase = await createClient();

    const { data: rpcData, error: rpcError } = await supabase.rpc('get_active_visitors_paginated', {
      p_preschool_id: preschoolId,
      p_page: page,
      p_limit: limit,
    });

    if (rpcError) throw rpcError;
    if (!rpcData) return { visitors: [], totalCount: 0 };

    // ✅ 2. EXPLICITLY TYPE THE RPC DATA
    // We cast the generic 'rpcData' to our specific type.
    const typedRpcData = rpcData as RpcVisitorRow[];

    // ✅ 3. THE FIX: Now, inside the .map(), the 'row' parameter is
    // strongly typed as `RpcVisitorRow`, and the "any" error is gone.
    const visitors: ActiveVisitor[] = typedRpcData.map((row: RpcVisitorRow) => ({
      id: row.id,
      full_name: row.full_name,
      phone_number: row.phone_number,
      check_in_time: row.check_in_time,
      person_to_meet: row.person_to_meet_first_name
        ? {
            first_name: row.person_to_meet_first_name,
            last_name: row.person_to_meet_last_name,
          }
        : null,
    }));

    const totalCount = typedRpcData.length > 0 ? Number(typedRpcData[0].total_count) : 0;
    
    console.log(`[SERVER ACTION] RPC returned ${visitors.length} visitors. Total active count: ${totalCount}`);
    return { visitors, totalCount };
  } catch (error) {
    console.error("Error fetching paginated visitors via RPC:", error);
    return { visitors: [], totalCount: 0 };
  }
}

/** 
 * DEPRECATED (but kept for compatibility). 
 * This now calls the paginated function to get the first 1000 active visitors.
 * It's better to use getActiveVisitorsWithPagination directly.
 */
export async function getActiveVisitors(preschoolId: string): Promise<ActiveVisitor[]> {
  console.warn("`getActiveVisitors` is deprecated. Use `getActiveVisitorsWithPagination` for better performance.");
  const { visitors } = await getActiveVisitorsWithPagination(preschoolId, 0, 1000); // Get first 1000
  return visitors;
}


/** Fetches all active staff members for the "Person to Meet" dropdown. */
export async function getStaffForSelect(preschoolId: string): Promise<StaffForSelect[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('staff')
      .select('staff_id, first_name, last_name')
      .eq('preschool_id', preschoolId)
      .eq('is_active', true)
      .order('first_name');
    if (error) throw error;
    return data.map(s => ({ staff_id: s.staff_id, full_name: `${s.first_name} ${s.last_name}` }));
  } catch (error) {
    console.error("Error fetching staff for select:", error);
    return [];
  }
}


// ====================================================================
// Data Mutation Actions (These remain unchanged)
// ====================================================================

const checkInSchema = z.object({
  full_name: z.string().min(3, "Full name is required."),
  phone_number: z.string().min(10, "A valid phone number is required."),
  company: z.string().optional(),
  purpose_of_visit: z.string().min(5, "Purpose of visit is required."),
  person_to_meet_staff_id: z.string().uuid().optional().nullable(),
  badge_number: z.string().optional(),
});
export type CheckInFormData = z.infer<typeof checkInSchema>;

/** Checks in a new visitor. */
export async function checkInVisitor(preschoolId: string, formData: CheckInFormData) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated.");
    
    const { data: staff } = await supabase.from('staff').select('staff_id').eq('auth_user_id', user.id).single();
    if (!staff) throw new Error("Staff profile not found.");
    
    const validatedData = checkInSchema.parse(formData);

    const { error } = await supabase.from('visitor_log').insert({
      preschool_id: preschoolId,
      checked_in_by_staff_id: staff.staff_id,
      ...validatedData,
    });
    if (error) throw error;
    
    // Using revalidatePath is good for on-demand revalidation.
    revalidatePath('/[preschoolIdentifier]/(security)/visitors-pass', 'page');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

/** Checks out an existing visitor. */
export async function checkOutVisitor(visitorId: string) {
  try {
    const supabase = await createClient();
    const { error } = await supabase.from('visitor_log').update({
      status: 'CheckedOut',
      check_out_time: new Date().toISOString(),
    }).eq('id', visitorId);
    if (error) throw error;
    
    revalidatePath('/[preschoolIdentifier]/(security)/visitors-pass', 'page');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}