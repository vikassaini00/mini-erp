"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// Zod validation schema
const UpdateVaccinationSchema = z.object({
  vaccinationId: z.string().uuid("Invalid vaccination ID."),
  preschoolId: z.string().uuid("Invalid preschool ID."),
  parentAuthUserId: z.string().uuid("Invalid user ID."), // Supabase Auth UID
  studentId: z.string().uuid("Invalid student ID."),
  vaccination_date: z.string().min(1, "Date is required."),
  administered_by: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export type VaccinationUpdateState = {
  success: boolean;
  message: string;
};

export async function updateVaccinationByParentAction(
  prevState: VaccinationUpdateState,
  formData: FormData
): Promise<VaccinationUpdateState> {
  const supabase = await createClient();

  const validated = UpdateVaccinationSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!validated.success) {
    return { success: false, message: "Invalid form data. Please check all fields." };
  }

  const {
    vaccinationId,
    preschoolId,
    parentAuthUserId,
    studentId,
    vaccination_date,
    administered_by,
    notes,
  } = validated.data;

  // ✅ Step 1: Fetch parent_id from auth UID
  const { data: parentProfile, error: parentError } = await supabase
    .from("parent")
    .select("parent_id")
    .eq("auth_user_id", parentAuthUserId)
    .single();

  if (parentError || !parentProfile?.parent_id) {
    return { success: false, message: "Authorization failed: Parent not found." };
  }

  // ✅ Step 2: Verify parent-student link
  const { data: link, error: linkError } = await supabase
    .from("student_parent_link")
    .select("id")
    .eq("student_id", studentId)
    .eq("parent_id", parentProfile.parent_id)
    .maybeSingle();

  if (linkError || !link) {
    return {
      success: false,
      message: "Unauthorized: You are not linked to this student.",
    };
  }

  // ✅ Step 3: Update vaccination record
  const { error } = await supabase
    .from("student_vaccination")
    .update({
      status: "completed",
      administered_on: vaccination_date,
      administered_by: administered_by,
      notes_by_parent: notes,
      updated_at: new Date().toISOString(),
    })
    .eq("vaccination_id", vaccinationId)
    .eq("preschool_id", preschoolId);

  if (error) {
    console.error("Vaccination update failed:", error);
    return { success: false, message: "Database update failed. Please try again." };
  }

  revalidatePath(`/${preschoolId}/parent/health`);
  return { success: true, message: "Vaccination record updated successfully." };
}
