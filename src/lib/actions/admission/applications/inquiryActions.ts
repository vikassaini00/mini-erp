"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Schema for validating the inquiry form
const inquirySchema = z.object({
  parent_name: z.string().min(3, "Parent name is required."),
  parent_phone: z.string().min(10, "A valid phone number is required."),
  parent_email: z.string().email("Invalid email address.").optional().or(z.literal('')),
  child_name: z.string().optional(),
  child_dob: z.coerce.date().optional().nullable(),
  target_class_id: z.string().uuid().optional().nullable(),
  source: z.string().optional().nullable(),
  status: z.string().min(1, "Status is required."),
  notes: z.string().optional(),
  next_follow_up_date: z.coerce.date().optional().nullable(),
  assigned_to_staff_id: z.string().uuid().optional().nullable(),
});

const interactionLogSchema = z.object({
  inquiry_id: z.string().uuid("Invalid inquiry ID."),
  notes: z.string().min(5, "Notes are required to log an interaction."),
  next_follow_up_date: z.coerce.date().optional().nullable(),
  new_status: z.string().min(1, "A new status is required."),
  staff_id: z.string().uuid("Staff ID is missing or invalid."), 
  interaction_type: z.string().min(1, "Interaction type is required."),
});

const publicInquirySchema = z.object({
  parent_name: z.string().min(2, "Please enter your name."),
  parent_phone: z.string().min(10, "Please enter a valid phone number."),
  parent_email: z.string().email("Please enter a valid email address."),
  child_name: z.string().optional(),
  preschool_id: z.string().uuid("Invalid school identifier."),
});

type InquiryPayload = z.infer<typeof inquirySchema> & {
  inquiry_id?: string;
  preschool_id: string;
};

// Action to create or update an inquiry
export async function createOrUpdateInquiry(payload: InquiryPayload) {
  console.log("[Action] createOrUpdateInquiry called with:", payload);

  const { inquiry_id, preschool_id, ...inquiryData } = payload;

  const validated = inquirySchema.safeParse(inquiryData);
  if (!validated.success) {
    console.error("[Validation Error] inquirySchema:", validated.error.flatten().fieldErrors);
    return { error: validated.error.flatten().fieldErrors };
  }

  console.log("[Validation] inquirySchema passed");

  const supabase = await createClient();
  const dataToUpsert = {
    ...validated.data,
    preschool_id,
  };

  console.log(inquiry_id ? "[DB] Updating inquiry..." : "[DB] Creating new inquiry...", dataToUpsert);

  if (inquiry_id) {
    const { error } = await supabase.from("inquiries").update(dataToUpsert).eq("inquiry_id", inquiry_id);
    if (error) {
      console.error("[DB Error] Update failed:", error.message);
      return { serverError: error.message };
    }
    console.log("[DB] Inquiry updated successfully");
  } else {
    const { error } = await supabase.from("inquiries").insert(dataToUpsert);
    if (error) {
      console.error("[DB Error] Insert failed:", error.message);
      return { serverError: error.message };
    }
    console.log("[DB] Inquiry created successfully");
  }

  console.log("[Revalidate] /[preschoolIdentifier]/admissions/inquiries");
  revalidatePath(`/[preschoolIdentifier]/admissions/inquiries`, 'page');

  return { success: true };
}

export async function logInquiryInteraction(
  payload: z.infer<typeof interactionLogSchema>
) {
  const validated = interactionLogSchema.safeParse(payload);

  if (!validated.success) {
    console.error("Validation failed:", validated.error.flatten().fieldErrors);
    return { error: "Invalid data provided." };
  }

  const { inquiry_id, notes, next_follow_up_date, new_status, staff_id, interaction_type } = validated.data;
  const supabase = await createClient();
  
  // To ensure data integrity, we need the preschool_id for the interaction log.
  const { data: inquiry, error: fetchError } = await supabase.from('inquiries').select('preschool_id').eq('inquiry_id', inquiry_id).single();
  if (fetchError || !inquiry) {
      return { serverError: "The inquiry you are trying to log against could not be found." };
  }
  
  try {
    // --- OPERATION 1: Create the permanent historical record in the new table ---
    const { error: interactionError } = await supabase.from('admission_interactions').insert({
      preschool_id: inquiry.preschool_id,
      inquiry_id: inquiry_id,
      staff_id: staff_id,
      interaction_type: interaction_type,
      notes: notes,
    });

    if (interactionError) throw interactionError;

    // --- OPERATION 2: Update the main `inquiries` record with the latest status ---
    const { error: inquiryUpdateError } = await supabase.from('inquiries')
      .update({
        notes: notes, // Update the main notes field to show the latest summary
        next_follow_up_date: next_follow_up_date ? next_follow_up_date.toISOString() : null,
        status: new_status,
        assigned_to_staff_id: staff_id, // Keep track of the last person who interacted
      })
      .eq('inquiry_id', inquiry_id);

    if (inquiryUpdateError) throw inquiryUpdateError;

    revalidatePath(`/[preschoolIdentifier]/admissions/inquiries`, 'page');
    return { success: true };

  } catch (error) { // ✅ Let TypeScript infer `error` as `unknown`
    console.error("Error logging interaction:", error);
    
    // ✅ Use a type guard to safely check the error type.
    if (error instanceof Error) {
      // Inside this block, TypeScript knows `error` has a `.message` property.
      return { serverError: "Failed to save the interaction. " + error.message };
    }
    
    // Fallback for cases where something other than an Error was thrown.
    return { serverError: "An unexpected error occurred while saving the interaction." };
  }
}
// Action to fetch all inquiries for the list page
export async function getInquiriesList(preschoolId: string) {
  console.log("[Action] getInquiriesList for preschool:", preschoolId);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inquiries")
    .select(`*, class:target_class_id ( name ), staff:assigned_to_staff_id ( first_name, last_name )`)
    .eq("preschool_id", preschoolId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error("[DB Error] Fetching inquiries failed:", error.message);
    return [];
  }

  console.log("[DB] Inquiries fetched:", data.length);
  return data;
}

// Public-facing inquiry form submission
export async function submitPublicInquiry(
  prevState: { success: boolean, message: string },
  formData: FormData
): Promise<{ success: boolean, message: string }> {
  console.log("[Action] submitPublicInquiry called");

  const rawData = Object.fromEntries(formData.entries());
  console.log("[Raw FormData]", rawData);

  const validated = publicInquirySchema.safeParse(rawData);

  if (!validated.success) {
    console.error("[Validation Error] publicInquirySchema:", validated.error.flatten().fieldErrors);
    return {
      success: false,
      message: "Please check your input and try again.",
    };
  }

  console.log("[Validation] publicInquirySchema passed");

  const supabase = await createClient();

  const inquiryData = {
    ...validated.data,
    source: 'Public Form',
    status: 'New',
  };

  console.log("[DB] Inserting public inquiry:", inquiryData);

  const { error } = await supabase.from('inquiries').insert(inquiryData);

  if (error) {
    console.error("[DB Error] insert failed:", error.message);
    return {
      success: false,
      message: "Sorry, there was a server error. Please try again later.",
    };
  }

  console.log("[DB] Public inquiry inserted successfully");

  return {
    success: true,
    message: "Thank you! We have received your inquiry and will contact you shortly.",
  };
}
