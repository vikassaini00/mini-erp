"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { 
  StaffFormSchema, // Or StaffUpdateSchema if you have a separate one
  type StaffFormState 
} from "@/lib/types/staffTypes";



// ✅ THE FIX IS HERE: Update the type to accept `undefined`.
const sanitizeDate = (dateValue: string | null | undefined): string | null => {
    // The logic now correctly handles undefined, null, and empty strings.
    if (!dateValue || typeof dateValue !== 'string' || dateValue.trim() === '') {
        return null;
    }
    return dateValue;
};

export async function updateStaffAction(
  prevState: StaffFormState, 
  formData: FormData
): Promise<StaffFormState> {
  const supabase = await createClient();
  
  const rawData = Object.fromEntries(formData);
  const parsed = StaffFormSchema.safeParse(rawData);

  if (!parsed.success) {
    return { 
      success: false, 
      message: "Validation failed. Please check the fields.", 
      fieldErrors: parsed.error.flatten().fieldErrors,
      staffId: null
    };
  }

  const { staff_id, preschool_id, ...validatedData } = parsed.data;

  const staffUpdatePayload = {
      first_name: validatedData.first_name,
      last_name: validatedData.last_name,
      // This call is now type-safe because sanitizeDate can handle `undefined`.
      date_of_birth: sanitizeDate(validatedData.date_of_birth),
      date_of_joining: sanitizeDate(validatedData.date_of_joining),
      email: validatedData.email,
      phone_number: validatedData.phone_number,
      designation: validatedData.designation,
      role: validatedData.role,
      employee_id: validatedData.employee_id,
  };
  
  const salaryUpdatePayload = {
      staff_id: staff_id,
      preschool_id: preschool_id,
      effective_from_date: validatedData.effective_from_date,
      basic_salary: validatedData.basic_salary,
      hra: validatedData.hra,
      special_allowance: validatedData.special_allowance,
      is_active: true,
  };

  try {
    const { error: staffError } = await supabase
      .from('staff')
      .update(staffUpdatePayload)
      .eq('staff_id', staff_id);

    if (staffError) throw new Error(staffError.message);

    const { error: salaryError } = await supabase
      .from('staff_salary_structure')
      .upsert(salaryUpdatePayload, { onConflict: 'staff_id' });

    if (salaryError) throw new Error(salaryError.message);

    revalidatePath(`/${preschool_id}/staff`);
    revalidatePath(`/${preschool_id}/staff/${staff_id}/edit`);

    return { 
      success: true, 
      message: 'Staff profile updated successfully.',
      fieldErrors: null,
      staffId: null
    };

  } catch (error: any) {
    return { 
      success: false, 
      message: error.message || 'An unexpected error occurred.',
      fieldErrors: null,
      staffId: null
    };
  }
}

