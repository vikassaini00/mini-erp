//src/lib/actoins/parent/update-profile-by-admin.ts

"use server";

import { createClient as createActionClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// Zod schema for validation
const ParentProfileSchema = z.object({
  parentId: z.string().min(1, "Missing parent ID"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phoneNumber: z.string().min(5, "Phone number is too short"),
  occupation: z.string().optional().nullable(),
  isActive: z.boolean(),
});

type ParentProfileForm = z.infer<typeof ParentProfileSchema>;

type UpdateParentProfileState = {
  success: boolean;
  message: string;
};

export async function updateParentProfile(
  _prevState: UpdateParentProfileState,
  formData: FormData
): Promise<UpdateParentProfileState> {
  const supabase = await createActionClient();

  // Extract raw data
  const rawData = {
    parentId: formData.get("parent_id") as string,
    firstName: formData.get("first_name") as string,
    lastName: formData.get("last_name") as string,
    email: formData.get("email") as string,
    phoneNumber: formData.get("phone_number") as string,
    occupation: formData.get("occupation") as string | null,
    isActive: formData.get("is_active") === "on",
  };

  // Validate with Zod
  const parseResult = ParentProfileSchema.safeParse(rawData);

  if (!parseResult.success) {
    return {
      success: false,
      message: `Validation Error: ${parseResult.error.issues.map(i => i.message).join(", ")}`,
    };
  }

  const data: ParentProfileForm = parseResult.data;

  // Perform update
  const { error } = await supabase
    .from("parent")
    .update({
      first_name: data.firstName,
      last_name: data.lastName,
      email: data.email,
      phone_number: data.phoneNumber,
      occupation: data.occupation,
      is_active: data.isActive,
    })
    .eq("parent_id", data.parentId);

  if (error) {
    return {
      success: false,
      message: `Database Error: ${error.message}`,
    };
  }

  revalidatePath(`/admin/parents/${data.parentId}`);

  return {
    success: true,
    message: "Parent profile updated successfully.",
  };
}
