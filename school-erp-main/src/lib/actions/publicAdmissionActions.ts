"use server";

import { createClient } from "@/lib/supabase/server";
import { z } from "zod";

// ---------------------
// Zod Schema Definitions
// ---------------------

export const admissionApplicationSchema = z.object({
  preschoolId: z.string().uuid(),
  selectedClassId: z.string().uuid().nullable(),
  childFirstName: z.string().min(1),
  childLastName: z.string().optional().default(""),
  fatherName: z.string().optional(),
  motherName: z.string().optional(),
  childDateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  parentPhone: z.string().optional(),
  parentEmail: z.string().email().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
  parentProfession: z.string().optional(),
  spokenLanguages: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

const formSchema = z.object({
  preschoolId: z.string().uuid(),
  selectedClassId: z.string().uuid(),
  childFirstName: z.string(),
  childLastName: z.string(),
  childDateOfBirth: z.string(),
  childGender: z.string(),
  fatherName: z.string(),
  motherName: z.string(),
  parentPhone: z.string(),
  parentEmail: z.string().email(),
  parentProfession: z.string().optional(),
  addressLine1: z.string(),
  addressLine2: z.string().optional(),
  city: z.string(),
  state: z.string(),
  zipCode: z.string(),
  spokenLanguages: z.array(z.string()).optional(),
  allergies: z.string().optional(),
  medicalConditions: z.string().optional(),
});

// ---------------------
// Types
// ---------------------

type TrackStatusState = {
  found: boolean;
  message?: string;
  studentName?: string;
  applicationDate?: string;
  status?: string;
};

type AdmissionFormValues = z.infer<typeof admissionApplicationSchema>;
type PublicAdmissionFormValues = z.infer<typeof formSchema>;

// ---------------------
// Action: Track Application Status
// ---------------------

export async function trackApplicationStatus(
  previousState: TrackStatusState,
  formData: FormData
): Promise<TrackStatusState> {
  const supabase = await createClient();
  const referenceNumber = formData.get("referenceNumber") as string;

  if (!referenceNumber?.trim()) {
    return { found: false, message: "Please enter a reference number." };
  }

  const { data, error } = await supabase
    .from("applications")
    .select("student_name, application_date, status")
    .eq("reference_number", referenceNumber.trim().toUpperCase())
    .single();

  if (error || !data) {
    return { found: false, message: "No application found with that reference number." };
  }

  return {
    found: true,
    studentName: data.student_name,
    applicationDate: data.application_date,
    status: data.status,
  };
}

// ---------------------
// Action: Public Application Submission
// ---------------------

export async function submitApplication(
  _prevState: unknown,
  formData: FormData
): Promise<{ success: boolean; message?: string; errors?: Record<string, string[]> }> {
  const parsed = formSchema.safeParse(Object.fromEntries(formData.entries()));

  if (!parsed.success) {
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const values: PublicAdmissionFormValues = parsed.data;

  const student_name = `${values.childFirstName} ${values.childLastName}`;
  const parent_name = values.fatherName || values.motherName || "";
  const address = values.addressLine2
    ? `${values.addressLine1}, ${values.addressLine2}`
    : values.addressLine1;
  const notes = [values.allergies, values.medicalConditions].filter(Boolean).join(" | ");

  const supabase = await createClient();
  const { error } = await supabase.from("applications").insert({
    preschool_id: values.preschoolId,
    target_class_id: values.selectedClassId,
    student_name,
    parent_name,
    date_of_birth: values.childDateOfBirth,
    gender: values.childGender,
    parent_phone: values.parentPhone,
    parent_email: values.parentEmail,
    address,
    city: values.city,
    state: values.state,
    pincode: values.zipCode,
    parent_profession: values.parentProfession,
    spoken_languages: values.spokenLanguages ?? [],
    notes,
  });

  if (error) {
    return { success: false, message: "Error submitting application." };
  }

  return { success: true, message: "Application submitted successfully." };
}

// ---------------------
// Action: Authenticated Admission Form (used internally)
// ---------------------

export async function applyForAdmissionAction(
  _prevState: unknown,
  formData: FormData
): Promise<{ success: boolean; message?: string; errors?: Record<string, string[]> }> {
  const supabase = await createClient();

  const rawData: Record<string, FormDataEntryValue | FormDataEntryValue[]> = Object.fromEntries(formData.entries());

  // Handle spokenLanguages[] (checkboxes or multiselect)
  if (formData.getAll("spokenLanguages").length > 0) {
    rawData["spokenLanguages"] = formData.getAll("spokenLanguages");
  }

  const parsed = admissionApplicationSchema.safeParse(rawData);

  if (!parsed.success) {
    console.error("Validation failed:", parsed.error.flatten().fieldErrors);
    return { success: false, errors: parsed.error.flatten().fieldErrors };
  }

  const values: AdmissionFormValues = parsed.data;

  const student_name = `${values.childFirstName} ${values.childLastName ?? ""}`.trim();
  const parent_name = values.fatherName ?? values.motherName ?? "";

  const { error } = await supabase.from("applications").insert({
    preschool_id: values.preschoolId,
    student_name,
    parent_name,
    date_of_birth: values.childDateOfBirth || null,
    gender: values.gender || null,
    target_class_id: values.selectedClassId,
    parent_phone: values.parentPhone || null,
    parent_email: values.parentEmail || null,
    address: values.address || null,
    city: values.city || null,
    state: values.state || null,
    pincode: values.pincode || null,
    parent_profession: values.parentProfession || null,
    spoken_languages: values.spokenLanguages || null,
    notes: values.notes || null,
    application_date: new Date().toISOString().split("T")[0],
    status: "Pending",
  });

  if (error) {
    console.error("Supabase insert error:", error);
    return { success: false, message: "Failed to submit application." };
  }

  return { success: true, message: "Application submitted successfully." };
}
