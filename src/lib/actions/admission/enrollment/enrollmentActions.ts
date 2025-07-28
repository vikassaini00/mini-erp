"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// Define the shape of the form's state for useActionState
export type EnrollmentFormState = {
  success: boolean;
  message?: string | null;
  studentId?: string;
  fieldErrors?: Record<string, string[]>;
};

// Zod schema for server-side validation, covering all fields from your schema
const enrollmentSchema = z.object({
  admission_id: z.string().uuid(),
  preschool_id: z.string().uuid(),
  student_first_name: z.string().min(2, "First name is required."),
  student_last_name: z.string().min(2, "Last name is required."),
  student_dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  student_gender: z.string().optional(),
  enrollment_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  class_id: z.string().uuid("A class must be assigned."),
  blood_group: z.string().optional(),
  nationality: z.string().optional(),
  allergies: z.string().optional(), // Handled as comma-separated
  medical_conditions: z.string().optional(),
  parent1_first_name: z.string().min(2),
  parent1_last_name: z.string().min(2),
  parent1_email: z.string().email(),
  parent1_phone: z.string().min(10),
  parent1_relationship: z.string().min(2),
  fee_structure_id: z.string().uuid("A fee structure is required."),
  transport_route_id: z.string().uuid().optional().nullable(),
  transport_stop_id: z.string().uuid().optional().nullable(),
});


export async function finalizeEnrollmentAction(
  prevState: EnrollmentFormState,
  formData: FormData
): Promise<EnrollmentFormState> {
  const supabase = await createClient();
  const rawData = Object.fromEntries(formData.entries());

  const validated = enrollmentSchema.safeParse(rawData);
  if (!validated.success) {
    return { success: false, fieldErrors: validated.error.flatten().fieldErrors };
  }

  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Authentication failed.");
    const { data: staff } = await supabase.from('staff').select('staff_id').eq('auth_user_id', user.id).single();
    if (!staff) throw new Error("Staff profile not found.");

    const { data: newStudentId, error: rpcError } = await supabase.rpc('finalize_student_enrollment', {
      p_admission_id: validated.data.admission_id,
      p_preschool_id: validated.data.preschool_id,
      p_recorded_by_staff_id: staff.staff_id,
      p_student_first_name: validated.data.student_first_name,
      p_student_last_name: validated.data.student_last_name,
      p_student_dob: validated.data.student_dob,
      p_student_gender: validated.data.student_gender,
      p_enrollment_date: validated.data.enrollment_date,
      p_class_id: validated.data.class_id,
      p_blood_group: validated.data.blood_group,
      p_nationality: validated.data.nationality,
      p_allergies: validated.data.allergies?.split(',').map(s => s.trim()) || [],
      p_medical_conditions: validated.data.medical_conditions,
      p_parent1_first_name: validated.data.parent1_first_name,
      p_parent1_last_name: validated.data.parent1_last_name,
      p_parent1_email: validated.data.parent1_email,
      p_parent1_phone: validated.data.parent1_phone,
      p_parent1_relationship: validated.data.parent1_relationship,
      p_fee_structure_id: validated.data.fee_structure_id,
      p_transport_route_id: validated.data.transport_route_id || null,
      p_transport_stop_id: validated.data.transport_stop_id || null,
    });

    if (rpcError) throw rpcError;
    
    revalidatePath(`/${validated.data.preschool_id}/admissions`, 'layout');
    revalidatePath(`/${validated.data.preschool_id}/students`, 'layout');
    return { success: true, message: "Student enrolled successfully!", studentId: newStudentId };

  } catch (error) {
    const err = error as Error;
    return { success: false, message: err.message };
  }
}