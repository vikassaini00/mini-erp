// REPLACE THIS FILE: src/lib/actions/gate-pass/getGatePassesForAdmin.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { type GatePassForAdmin } from '@/lib/types/gatePassTypes';

type StatusFilter = 'Pending' | 'Approved' | 'Rejected' | 'Used' | 'Expired';

export async function getGatePassesForAdmin(
  preschoolId: string,
  status?: StatusFilter
): Promise<GatePassForAdmin[]> {
  try {
    const supabase = await createClient();

    let query = supabase
      .from('gate_pass')
      .select(`
        *,
        student:student_id!inner (first_name, last_name),
        parent:parent_id!inner (first_name, last_name) 
      `) // ✅ FIX WAS HERE: Ensured '!inner' is on BOTH student and parent
      .eq('preschool_id', preschoolId)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }
    
    const { data, error } = await query;

    if (error) throw error;

    // The type assertion is safe now because the query is correct.
    return (data as GatePassForAdmin[]) || [];
  } catch (error) {
    console.error("Error in getGatePassesForAdmin action:", error);
    return [];
  }
}