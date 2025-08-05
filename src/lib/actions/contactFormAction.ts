"use server"; // This directive is essential for Server Actions

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// This interface defines the shape of the object returned to your client component.
interface FormState {
  success: boolean;
  message: string;
}

// Zod schema for server-side validation. This is your security layer.
const contactFormSchema = z.object({
  fullName: z.string().min(2, { message: "Full name must be at least 2 characters." }),
  schoolName: z.string().min(2, { message: "School name is required." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  phone: z.string().optional(),
  inquiryType: z.string().min(1, { message: "Please select an inquiry type." }),
  message: z.string().min(10, { message: "Message must be at least 10 characters long." }),
});

export async function submitContactFormAction(
  prevState: FormState, 
  formData: FormData
): Promise<FormState> {
  
  // 1. Extract and validate form data.
  const validationResult = contactFormSchema.safeParse({
    fullName: formData.get("fullName"),
    schoolName: formData.get("schoolName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    inquiryType: formData.get("inquiryType"),
    message: formData.get("message"),
  });

  // 2. If validation fails, return an error immediately.
  if (!validationResult.success) {
    const firstError = validationResult.error.errors[0].message;
    console.error("Contact Form Validation Error:", firstError);
    return { success: false, message: firstError };
  }
  
  // 3. Destructure the validated data. It's now safe to use.
  const { fullName, schoolName, email, phone, inquiryType, message } = validationResult.data;

  // 4. Save the lead to your 'product_leads' table in Supabase.
  const supabase = await createClient();
  const { error } = await supabase.from('product_leads').insert({
    // This object's keys perfectly match your table's column names.
    full_name: fullName,
    school_name: schoolName,
    email: email,
    phone: phone,
    inquiry_type: inquiryType,
    message: message,
    status: 'New' // Explicitly set status, matching your DB default.
    // 'assigned_to_user_id' and 'notes' are omitted, so they will be NULL by default.
  });

  // 5. Handle any potential database errors.
  if (error) {
    console.error("Supabase Insert Error in contactFormAction:", error.message);
    return {
      success: false,
      message: "A database error occurred. Please try again later.",
    };
  }

  // 6. If everything succeeds, return a success message.
  console.log(`Successfully saved new lead from ${schoolName}`);
  return {
    success: true,
    message: "Thank you! Your request has been submitted successfully.",
  };
}