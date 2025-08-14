"use server";

import { createClient } from "@/lib/supabase/server";
import type { StudentHPCData } from "@/lib/types/hpcTypes";

/**
 * A server action that acts as a wrapper for the powerful `get_student_hpc_profile_data`
 * SQL function in the database. This is the single source of truth for fetching HPC data.
 */
export async function getStudentHpcProfileDataByTerm(
  preschoolId: string,
  studentId: string,
  academicTermId: string | undefined
): Promise<StudentHPCData | null> {
  if (!academicTermId || academicTermId === "undefined") {
    return null;
  }

  const supabase = await createClient();

  try {
    const { data, error } = await supabase.rpc(
        "get_student_hpc_profile_data",
        {
          p_student_id: studentId,
          p_academic_term_id: academicTermId,
          p_preschool_id: preschoolId,
        }
      ).single();

    if (error) {
      console.error(`Error from RPC for student ${studentId}:`, error);
      return null;
    }
    
    // The RPC function is designed to return data in the exact shape of StudentHPCData
    return data as StudentHPCData;

  } catch (e) {
    const error = e as Error;
    console.error(`Critical error calling RPC for student ${studentId}: ${error.message}`);
    return null;
  }
}