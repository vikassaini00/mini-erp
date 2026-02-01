// src/lib/actions/promotionActions.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { 
  PromotionPageData, 
  StudentForPromotion, 
  SelectOption,
  StudentPromotionDecision
} from "@/lib/types/promotionTypes";

// Raw type for Supabase query to avoid casting errors
type RawStudent = {
  student_id: string;
  first_name: string;
  last_name: string;
  class: { name: string }[] | null; // Supabase often returns relations as arrays
};

/**
 * Fetches all the data needed to render the student promotion page.
 */
export async function getPromotionPageData(params: {
  preschoolId: string;
  fromClassId?: string;
}): Promise<PromotionPageData> {
  const supabase = await createClient();

  // Fetch all static data (classes and years) and student data concurrently.
  const [classesResult, yearsResult, studentsResult] = await Promise.all([
    supabase.from("class").select("class_id, name").eq("preschool_id", params.preschoolId).order("name"),
    supabase.from("academic_year").select("academic_year_id, year_name").eq("preschool_id", params.preschoolId).order("start_date", { ascending: false }),
    // Only fetch students if a class has been selected.
    params.fromClassId
      ? supabase
          .from("student")
          .select("student_id, first_name, last_name, class(name)")
          .eq("preschool_id", params.preschoolId)
          .eq("class_id", params.fromClassId)
          .eq("status", "Enrolled") // Only fetch currently enrolled students
      : Promise.resolve({ data: [], error: null }),
  ]);

  // Error handling
  if (classesResult.error || yearsResult.error || studentsResult.error) {
    console.error("Error fetching promotion page data:", classesResult.error || yearsResult.error || studentsResult.error);
    return { students: [], allClasses: [], allAcademicYears: [] };
  }

  // Format the data to match our clean types
  const students: StudentForPromotion[] = (studentsResult.data as RawStudent[] || []).map(s => ({
      student_id: s.student_id,
      first_name: s.first_name,
      last_name: s.last_name,
      current_class_name: (Array.isArray(s.class) && s.class[0]?.name) || "N/A"
  }));

  const allClasses: SelectOption[] = (classesResult.data || []).map(c => ({ id: c.class_id, name: c.name }));
  const allAcademicYears: SelectOption[] = (yearsResult.data || []).map(y => ({ id: y.academic_year_id, name: y.year_name }));

  return { students, allClasses, allAcademicYears };
}


/**
 * Processes a batch of student promotions.
 * This should call a database RPC function for atomicity.
 */
export async function promoteStudentsBatchAction(params: {
  preschoolId: string;
  decisions: StudentPromotionDecision[];
  nextAcademicYearId: string;
}): Promise<{ success: boolean; message: string }> {
    const supabase = await createClient();

    // It's highly recommended to create an RPC function in Supabase
    // called `handle_student_promotions` to do this transactionally.
    const { error } = await supabase.rpc('handle_student_promotions', {
        p_preschool_id: params.preschoolId,
        p_next_academic_year_id: params.nextAcademicYearId,
        p_decisions: params.decisions
    });

    if (error) {
        console.error("RPC Error in promoteStudentsBatchAction:", error);
        return { success: false, message: `Database transaction failed: ${error.message}` };
    }
    
    revalidatePath(`/${params.preschoolId}/students/promote`);
    revalidatePath(`/${params.preschoolId}/students`);

    return { success: true, message: "Student promotions processed successfully!" };
}