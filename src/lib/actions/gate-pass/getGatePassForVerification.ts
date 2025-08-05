// REPLACE THIS FILE: src/lib/actions/gate-pass/getGatePassForVerification.ts

'use server';
import { createClient } from '@/lib/supabase/server';
import { type VerificationData } from '@/lib/types/gatePassTypes';

const PASS_EXPIRY_MINUTES = 120; // 2 hours

export async function getGatePassForVerification(passId: string): Promise<{ success: boolean; data?: VerificationData; error?: string }> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Authentication required.");

    const { data, error } = await supabase
      .from('gate_pass')
      .select(`
        id, status, delegated_to_name, delegated_to_phone, created_at,
        student:student_id(
          first_name, last_name, profile_image_url, 
          class:class_id(name)
        ),
        parent:parent_id(first_name, last_name)
      `)
      .eq('id', passId)
      .single();

    if (error || !data) {
        throw new Error("Pass not found.");
    }

    // ✅ THE DEFINITIVE FIX:
    // We accept that `student` and `parent` are returned as arrays.
    // We add robust safety checks to ensure they are not empty before accessing them.

    if (!data.student || !Array.isArray(data.student) || data.student.length === 0) {
      throw new Error("Data integrity issue: Student link is missing for this pass.");
    }
    const student = data.student[0]; // Safely extract the student object

    if (!data.parent || !Array.isArray(data.parent) || data.parent.length === 0) {
      throw new Error("Data integrity issue: Parent link is missing for this pass.");
    }
    const parent = data.parent[0]; // Safely extract the parent object

    // Now we can use `student` and `parent` as single objects.
    if (data.status !== 'Approved') {
      return { success: false, error: `This pass cannot be used. Current status: ${data.status}.` };
    }

    // Critical Security Check for expiry
    const passCreationTime = new Date(data.created_at!);
    const expiryTime = new Date(passCreationTime.getTime() + PASS_EXPIRY_MINUTES * 60 * 1000);
    if (new Date() > expiryTime) {
        return { success: false, error: `This pass has expired (older than ${PASS_EXPIRY_MINUTES} minutes).` };
    }

    // ✅ FIX FOR NESTED ARRAY:
    // We also handle the nested `class` property as a potential array.
    const className = (student.class && Array.isArray(student.class) && student.class.length > 0)
      ? student.class[0].name
      : 'N/A';

    const verificationData: VerificationData = {
      id: data.id,
      status: data.status,
      student_name: `${student.first_name} ${student.last_name}`,
      student_photo_url: student.profile_image_url,
      class_name: className,
      pickup_person_name: data.delegated_to_name || `${parent.first_name} ${parent.last_name}`,
      pickup_person_phone: data.delegated_to_phone,
      parent_name: `${parent.first_name} ${parent.last_name}`,
    };

    return { success: true, data: verificationData };
  } catch (error) {
    const message = error instanceof Error ? error.message : "An unexpected error occurred.";
    return { success: false, error: message };
  }
}