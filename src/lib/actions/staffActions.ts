"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/component";
import { revalidatePath } from "next/cache";
import type { StaffListItem , StaffOnboardingData } from "@/lib/types/staffTypes"
import { StaffFormSchema, StaffFormState } from "@/lib/types/staffTypes";

interface FetchStaffListParams {
    preschoolId: string;
    query?: string;
    role?: string;
    status?: 'active' | 'inactive' | 'all';
    page?: number;
    limit?: number;
}


// --- Server Actions ---

export async function getStaffOnboardingData(
  preschoolId: string, 
  staffId: string
): Promise<Partial<StaffOnboardingData> | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('staff')
    .select('first_name, last_name, email, phone_number, role, date_of_birth, gender, date_of_joining, designation, employee_id, qualifications')
    .eq('preschool_id', preschoolId)
    .eq('staff_id', staffId)
    .single();

  if (error) {
    return null;
  }
  return data;
}

export async function fetchStaffListAction({
  preschoolId,
  query,
  role,
  status,
  page = 1,
  limit = 15,
}: FetchStaffListParams): Promise<{ staff: StaffListItem[]; totalCount: number; error?: string }> {
  const supabase = await createClient();

  try {
    let supabaseQuery = supabase
      .from("staff")
      .select("*", { count: "exact" })
      .eq("preschool_id", preschoolId);

    if (query) {
      const searchQuery = `%${query}%`;
      supabaseQuery = supabaseQuery.or(
        `first_name.ilike.${searchQuery},last_name.ilike.${searchQuery},email.ilike.${searchQuery},role.ilike.${searchQuery}`
      );
    }

    if (role && role !== "all") {
      supabaseQuery = supabaseQuery.eq("role", role);
    }

    if (status && status !== "all") {
      supabaseQuery = supabaseQuery.eq("is_active", status === "active");
    }

    supabaseQuery = supabaseQuery
      .order("last_name", { ascending: true })
      .order("first_name", { ascending: true })
      .range((page - 1) * limit, page * limit - 1);

    const { data, error, count } = await supabaseQuery;

    if (error) throw error;

    // ✅ Explicit mapping to StaffListItem type
    const formattedStaff: StaffListItem[] =
      (data || []).map((s) => ({
        staff_id: s.staff_id,
        first_name: s.first_name,
        last_name: s.last_name,
        role: s.role,
        email: s.email || "",
        phone_number: s.phone_number || null,
        is_active: typeof s.is_active === "boolean" ? s.is_active : true,
        date_of_joining: s.date_of_joining || null,
      })) || [];

    return { staff: formattedStaff, totalCount: count || 0 };
  } catch (error) {
    console.error("[SA Staff] Unexpected error in fetchStaffListAction:", error);
    if (error instanceof Error) {
      return { staff: [], totalCount: 0, error: error.message };
    }
    return { staff: [], totalCount: 0, error: "An unexpected server error occurred." };
  }
}
export async function fetchStaffRolesAction(preschoolId: string): Promise<{ value: string; label: string; }[]> {
    const supabase = await createClient();
    try {
        const { data, error } = await supabase
            .from('staff')
            .select('role', { count: 'exact' })
            .eq('preschool_id', preschoolId)
            .not('role', 'is', null);

        if (error) throw error;
        
        const uniqueRoles = [...new Set((data || []).map(item => item.role).filter(Boolean))];
        return uniqueRoles.map(role => ({ value: role, label: role }));
    } catch (error) {
        console.error("[SA Staff] Unexpected error fetching staff roles:", error);
        return [];
    }
}

export async function createStaffAction(
  prevState: StaffFormState | undefined,
  formData: FormData
): Promise<StaffFormState> {
  const supabase = await createClient();
  const rawData = Object.fromEntries(formData.entries());

  const validatedFields = StaffFormSchema.safeParse(rawData);

  if (!validatedFields.success) {
    return { 
      success: false, 
      message: "Validation failed.", 
      fieldErrors: validatedFields.error.flatten().fieldErrors, 
      staffId: null // ✅ ensure always returned
    };
  }

  const dataToInsert = validatedFields.data as Omit<StaffOnboardingData, "staff_id">;

  try {
    const { data: newStaff, error } = await supabase
      .from("staff")
      .insert(dataToInsert)
      .select("staff_id")
      .single();

    if (error) throw error;

    revalidatePath(`/${validatedFields.data.preschool_id}/admin/staff`);
    return { 
      success: true, 
      message: "Staff member created successfully.", 
      staffId: newStaff.staff_id, 
      fieldErrors: null // ✅ clear errors on success
    };
  } catch (error) {
    console.error("[SA Staff] Unexpected error creating staff:", error);
    if (error instanceof Error) {
      return { 
        success: false, 
        message: `Database error: ${error.message}`, 
        staffId: null, 
        fieldErrors: null 
      };
    }
    return { 
      success: false, 
      message: "An unexpected error occurred.", 
      staffId: null, 
      fieldErrors: null 
    };
  }
}
const sanitizeDate = (dateString: FormDataEntryValue | null): string | null => {
    if (!dateString || typeof dateString !== 'string' || dateString.trim() === '') {
        return null; // Return null if the date is empty, null, or not a string
    }
    return dateString;
};

export async function updateStaffAction(prevState: any, formData: FormData) {
  const supabase = await createClient();
  
  const preschoolId = formData.get('preschool_id') as string;
  const staffId = formData.get('staff_id') as string;
  
  // ✅ THE FIX IS HERE: Sanitize the date fields before using them.
  const staffUpdatePayload = {
      first_name: formData.get('first_name'),
      last_name: formData.get('last_name'),
      // Use the helper to convert empty strings to null
      date_of_birth: sanitizeDate(formData.get('date_of_birth')),
      date_of_joining: sanitizeDate(formData.get('date_of_joining')),
      // ... include all other fields for the 'staff' table
      email: formData.get('email'),
      phone_number: formData.get('phone_number'),
      designation: formData.get('designation'),
      role: formData.get('role'),
      employee_id: formData.get('employee_id'),
  };
  
  const salaryUpdatePayload = {
      staff_id: staffId,
      preschool_id: preschoolId,
      // The 'effective_from_date' is required, so it should have a value.
      // Add validation with Zod later to enforce this.
      effective_from_date: formData.get('effective_from_date'),
      basic_salary: Number(formData.get('basic_salary')),
      hra: Number(formData.get('hra')),
      special_allowance: Number(formData.get('special_allowance')),
      is_active: true,
  };
  
  // ... (The rest of your try...catch block is correct)
  try {
    const { error: staffError } = await supabase
      .from('staff')
      .update(staffUpdatePayload)
      .eq('staff_id', staffId);

    if (staffError) {
      console.error("[SA Staff] Error updating staff table:", staffError);
      throw new Error(`Failed to update staff details: ${staffError.message}`);
    }

    const { error: salaryError } = await supabase
      .from('staff_salary_structure')
      .upsert(salaryUpdatePayload, { onConflict: 'staff_id' });

    if (salaryError) {
      console.error("[SA Staff] Error upserting salary structure:", salaryError);
      throw new Error(`Failed to update salary details: ${salaryError.message}`);
    }

    revalidatePath(`/${preschoolId}/staff`);
    revalidatePath(`/${preschoolId}/staff/${staffId}/edit`);
    return { success: true, message: 'Staff profile updated successfully.' };

  } catch (error: any) {
    console.error("[SA Staff] Unexpected error updating staff:", error);
    return { success: false, message: error.message || 'An unknown error occurred.' };
  }
}

export async function toggleStaffStatusAction(preschoolId: string, staffId: string, newStatus: boolean): Promise<{ success: boolean; error?: string }> {
    const supabase = await createClient();
    try {
        const { error } = await supabase
            .from('staff')
            .update({ is_active: newStatus, updated_at: new Date().toISOString() })
            .eq('staff_id', staffId)
            .eq('preschool_id', preschoolId);

        if (error) throw error;
        
        revalidatePath(`/${preschoolId}/admin/staff`);
        return { success: true };
    } catch (error) { // ✅ FIX: Catch as unknown
        console.error("[SA Staff] Unexpected error toggling staff status:", error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: "An unexpected error occurred." };
    }
}

export async function deleteStaffAction(preschoolId: string, staffId: string): Promise<{success: boolean; error?: string}> {
    const supabase = await createClient();
    try {
        const { error } = await supabase
            .from('staff')
            .delete()
            .eq('staff_id', staffId)
            .eq('preschool_id', preschoolId);

        if (error) throw error;

        revalidatePath(`/${preschoolId}/admin/staff`);
        return { success: true };
    } catch (error) { // ✅ FIX: Catch as unknown
        console.error("[SA Staff] Unexpected error deleting staff:", error);
        if (error instanceof Error) {
            return { success: false, error: error.message };
        }
        return { success: false, error: "An unexpected error occurred." };
    }
}