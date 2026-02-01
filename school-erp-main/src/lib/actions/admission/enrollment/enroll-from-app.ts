//src/lib/actions/admission/enrollment/enroll-from-app.ts
"use server";
import { createClient as createActionClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function enrollStudentFromApplication(
    preschoolIdentifier: string,
    admissionId: string, 
    assignedClassId: string
): Promise<{ success: boolean; message: string; studentId?: string; }> {
    const supabase = await createActionClient();
    const { data: newStudentId, error } = await supabase.rpc('enroll_student_from_application', {
        p_admission_id: admissionId,
        p_assigned_class_id: assignedClassId
    });

    if (error) {
        console.error("Error enrolling student:", error);
        return { success: false, message: `Enrollment failed: ${error.message}` };
    }

    revalidatePath(`/${preschoolIdentifier}/admissions`);
    revalidatePath(`/${preschoolIdentifier}/students`);
    return { success: true, message: "Student enrolled successfully!", studentId: newStudentId };
}