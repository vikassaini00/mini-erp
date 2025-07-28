"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type {
  PublicApplicationFormState,
  PublicTrackStatusState,
} from "@/lib/types/admissionTypes";

// --- Zod Schema for Application Submission ---
const applicationSchema = z
  .object({
    preschoolId: z.string().uuid(),
    childFirstName: z.string().min(2, "First name is required."),
    childLastName: z.string().min(2, "Last name is required."),
    childDateOfBirth: z.string().min(1, "Date of birth is required."),
    childGender: z.string().optional(),
    selectedClassId: z.string().uuid("Please select a class."),
    fatherFullName: z.string().min(2, "Father's name is required.").optional(),
    fatherContactNumber: z
      .string()
      .min(10, "A valid contact number is required.")
      .optional(),
    fatherEmail: z.string().email("A valid email is required.").optional(),
    motherFullName: z.string().min(2, "Mother's name is required.").optional(),
    motherContactNumber: z
      .string()
      .min(10, "A valid contact number is required.")
      .optional(),
    motherEmail: z.string().email("A valid email is required.").optional(),
    allergies: z.string().optional(),
    medicalConditions: z.string().optional(),
    consentAccurateInfo: z.enum(["on"]),
    consentMedicalTreatment: z.enum(["on"]),
  })
  .refine((data) => data.fatherFullName || data.motherFullName, {
    message: "At least one parent's name is required.",
    path: ["fatherFullName"],
  });

// --- Submit Application Action ---
export async function submitApplicationV2(
  _prevState: PublicApplicationFormState,
  formData: FormData
): Promise<PublicApplicationFormState> {
  const supabase = await createClient();
  const parsed = applicationSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!parsed.success) {
    const rawErrors = parsed.error.flatten().fieldErrors;
    const formattedErrors: Record<string, string> = {};

    for (const [key, value] of Object.entries(rawErrors)) {
      if (value?.length) {
        formattedErrors[key] = value[0];
      }
    }

    return {
      success: false,
      message: "Please correct the errors in the form.",
      errors: formattedErrors,
    };
  }

  const application_number = `APP-${Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase()}`;
  const { data } = parsed;

  const { error } = await supabase.from("applications").insert({
    preschool_id: data.preschoolId,
    application_number,
    status: "Pending",
    child_first_name: data.childFirstName,
    child_last_name: data.childLastName,
    child_dob: data.childDateOfBirth,
    child_gender: data.childGender,
    target_class_id: data.selectedClassId,
    father_full_name: data.fatherFullName,
    father_contact_number: data.fatherContactNumber,
    father_email: data.fatherEmail,
    mother_full_name: data.motherFullName,
    mother_contact_number: data.motherContactNumber,
    mother_email: data.motherEmail,
    allergies: data.allergies,
    medical_conditions: data.medicalConditions,
  });

  if (error) {
    return {
      success: false,
      message: `Database error: ${error.message}`,
    };
  }

  return {
    success: true,
    message: "Application submitted successfully!",
    referenceNumber: application_number,
  };
}

// --- Track Application Status Action ---
export async function trackApplicationStatusV2(
  _prevState: PublicTrackStatusState,
  formData: FormData
): Promise<PublicTrackStatusState> {
  const supabase = await createClient();

  const applicationNumber = formData.get("referenceNumber") as string;
  const preschoolId = formData.get("preschoolIdForTracking") as string;

  if (!applicationNumber || applicationNumber.trim() === "") {
    return { found: false, message: "Please enter an application number." };
  }

  const { data, error } = await supabase
    .from("applications")
    .select("child_first_name, child_last_name, created_at, status, id")
    .eq("preschool_id", preschoolId)
    .eq("application_number", applicationNumber.trim().toUpperCase())
    .single();

  if (error || !data) {
    return {
      found: false,
      message: "No application found with that number.",
    };
  }

  const { data: admissionData } = await supabase
    .from("admission")
    .select("application_status")
    .eq("application_id", data.id)
    .single();

  const finalStatus = admissionData?.application_status || data.status;

  return {
    found: true,
    studentName: `${data.child_first_name} ${data.child_last_name}`,
    applicationDate: new Date(data.created_at).toLocaleDateString(),
    status: finalStatus,
  };
}
