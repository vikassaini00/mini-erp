"use server";
import { createClient } from '@/lib/supabase/server';
import type { StudentSearchResult } from '@/lib/types/certificateTypes'
import {z} from 'zod'

const contactFormSchema = z.object({
  fullName: z.string().min(3, "Full name is required."),
  schoolName: z.string().min(2, "School name is required."),
  email: z.string().email("A valid email is required."),
  phone: z.string().optional(),
  inquiryType: z.enum(["demo", "pricing", "partnership", "general"]),
  message: z.string().min(10, "Message must be at least 10 characters.").max(1000),
});


const certificateSaveSchema = z.object({
  preschool_id: z.string().uuid(),
  student_id: z.string().uuid(),
  certificate_type: z.literal('transfer_certificate'), // Or others later
  promotion_status: z.string(),
  dues_paid_month: z.string(),
  total_working_days: z.coerce.number().int().optional().nullable(),
  days_present: z.coerce.number().int().optional().nullable(), // From prefillData
  fee_concession: z.string().optional().nullable(),
  general_conduct: z.string(),
  reason_for_leaving: z.string(),
  remarks: z.string().optional().nullable(),
});

/**
 * Saves a new certificate record to the database.
 * This should be called when the admin confirms the preview (e.g., clicks "Download PDF").
 * @param certificateData The final data for the certificate.
 * @returns An object indicating success or failure, and the new record's ID.
 */
export async function saveCertificateAction(certificateData: unknown) {
  const validation = certificateSaveSchema.safeParse(certificateData);
  if (!validation.success) {
    console.error("Certificate data validation failed:", validation.error);
    return { success: false, error: "Invalid certificate data." };
  }
  
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  try {
    // Generate a unique TC number (you might have a more complex sequence)
    const tc_number = `TC/${new Date().getFullYear()}/${Math.floor(1000 + Math.random() * 9000)}`;

    const { data: newRecord, error } = await supabase
      .from('generated_certificates')
      .insert({
        ...validation.data,
        tc_number: tc_number,
        generated_by_staff_id: user?.id, // Or a more specific staff ID
      })
      .select()
      .single();

    if (error) throw error;
    
    // In a real implementation, you would generate the PDF here and save its URL
    // For now, we'll just return the record ID.
    console.log("Successfully saved certificate with ID:", newRecord.id);
    return { success: true, recordId: newRecord.id };

  } catch (err: any) {
    console.error("Error saving certificate:", err);
    return { success: false, error: err.message };
  }
}
export async function getStudentCertificateDataAction(studentId: string) {
  if (!studentId) return { error: "Student ID is required." };
  
  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc('get_student_data_for_certificate', { p_student_id: studentId })
    .single();

  if (error) {
    console.error("Error fetching certificate data:", error);
    return { error: error.message };
  }
  return { data };
}

export async function searchStudentsAction(query: string): Promise<StudentSearchResult[] | null> {
  const supabase = await createClient();
  
  // Use a text search query on a concatenated full name for better results.
  const { data, error } = await supabase
    .from('student')
    .select('student_id, first_name, last_name')
    .ilike('first_name', `%${query}%`) // Basic search, can be improved
    .eq('status', 'Enrolled') // Or 'active'
    .limit(10);

  if (error) {
    console.error("Error searching students:", error);
    return null;
  }
  
  return data;
}