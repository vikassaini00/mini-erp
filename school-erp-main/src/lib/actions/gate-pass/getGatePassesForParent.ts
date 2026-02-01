// REPLACE THIS FILE: src/lib/actions/gate-pass/getGatePassesForParent.ts

'use server';

import { createClient } from '@/lib/supabase/server';
import { type GatePassForParent } from '@/lib/types/gatePassTypes'; 

export async function getGatePassesForParent(): Promise<GatePassForParent[]> {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.warn("getGatePassesForParent: User not authenticated.");
      return [];
    }

    const { data: parentData, error: parentError } = await supabase
      .from('parent')
      .select('parent_id')
      .eq('auth_user_id', user.id)
      .single();

    if (parentError || !parentData) {
      console.error("getGatePassesForParent: Parent profile lookup error:", parentError);
      return [];
    }

    const { data, error } = await supabase
      .from('gate_pass')
      // ✅ FIX 1: Use `*` to select ALL columns from the `gate_pass` table.
      // This ensures the data matches the `BaseGatePass` part of our type.
      .select(`
        *, 
        student:student_id!inner (
          first_name,
          last_name
        )
      `)
      .eq('parent_id', parentData.parent_id)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }
    if (!data) {
        return [];
    }

    // ✅ FIX 2: Manually map the result to the correct shape.
    // This acknowledges that `student` is an array and safely extracts the first element.
    const formattedData = data.map(pass => {
        // Safety check for data integrity
        if (!pass.student || !Array.isArray(pass.student) || pass.student.length === 0) {
            return null; // This pass has bad data, we'll filter it out
        }
        
        // Create the correctly shaped object
        return {
            ...pass, // Spread all the properties from the base pass (id, status, etc.)
            student: pass.student[0] // Overwrite the `student` array with the single student object
        };
    }).filter(Boolean); // Filter out any null entries from the safety check

    return formattedData as GatePassForParent[];

  } catch (error) {
    console.error("Error in getGatePassesForParent action:", error);
    return [];
  }
}