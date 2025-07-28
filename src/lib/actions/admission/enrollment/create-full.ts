"use server";

import { createClient as createActionClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { FullAdmissionSchema } from "@/lib/schemas/admissionSchemas";
import type { AdmissionFormActionState } from "@/lib/types/admissionTypes";

export async function createFullAdmission(
  prevState: AdmissionFormActionState,
  formData: FormData
): Promise<AdmissionFormActionState> {
  const supabase = await createActionClient();

  // --- Step 1: Validate Text Fields with Zod ---
  const formValues = Object.fromEntries(formData.entries());
  const textValuesForValidation = { ...formValues };
  for (const key in textValuesForValidation) {
    if (textValuesForValidation[key] instanceof File) {
      delete textValuesForValidation[key];
    }
  }
  const validatedFields = FullAdmissionSchema.safeParse(textValuesForValidation);

  if (!validatedFields.success) {
    const fieldErrors = validatedFields.error.flatten().fieldErrors;
    return {
      success: false,
      message: "Validation failed. Please check the form fields.",
      errors: Object.fromEntries(Object.entries(fieldErrors).map(([key, val]) => [key, val?.[0]])),
    };
  }
  const { preschoolId, recordedByStaffId, ...rpcParams } = validatedFields.data;

  try {
    // --- Step 2: Call the modified RPC Function ---
    const { data: rpcData, error: rpcError } = await supabase.rpc("create_full_admission", {
      // Pass all parameters as before
      p_preschool_id: preschoolId,
      p_recorded_by_staff_id: recordedByStaffId,
      p_student_first_name: rpcParams.studentFirstName,
      p_student_last_name: rpcParams.studentLastName,
      p_student_dob: rpcParams.studentDob,
      p_student_gender: rpcParams.studentGender,
      p_class_id: rpcParams.classId,
      p_enrollment_date: rpcParams.enrollmentDate,
      p_student_status: rpcParams.studentStatus,
      p_parent1_first_name: rpcParams.parent1FirstName,
      p_parent1_last_name: rpcParams.parent1LastName,
      p_parent1_email: rpcParams.parent1Email,
      p_parent1_phone: rpcParams.parent1Phone,
      p_parent1_relationship: rpcParams.parent1Relationship,
      p_fee_structure_id: rpcParams.feeStructureId,
    });

    if (rpcError) throw rpcError;
    
    // The RPC now returns an object, so we destructure the IDs
    const { studentId, admissionId } = rpcData;
    if (!studentId || !admissionId) throw new Error("RPC did not return necessary IDs.");

    // --- Step 3: Handle File Uploads using the new admissionId ---
    const { data: requiredDocs } = await supabase.from('required_documents').select('doc_type_id').eq('preschool_id', preschoolId);
    if (requiredDocs) {
      for (const doc of requiredDocs) {
        const file = formData.get(doc.doc_type_id) as File | null;
        if (file && file.size > 0) {
          const filePath = `${preschoolId}/admissions/${admissionId}/${doc.doc_type_id}-${file.name}`;
          const { error: uploadError } = await supabase.storage.from('admission_documents').upload(filePath, file);
          if (uploadError) throw new Error(`Upload failed for ${file.name}: ${uploadError.message}`);
          
          const { data: { publicUrl } } = supabase.storage.from('admission_documents').getPublicUrl(filePath);
          
          const { error: dbError } = await supabase.from('admission_documents').insert({
              admission_id: admissionId,
              doc_type_id: doc.doc_type_id,
              file_url: publicUrl,
              status: 'Verified',
          });
          if (dbError) throw dbError;
        }
      }
    }

    // --- Step 4: Success ---
    revalidatePath(`/${preschoolId}/admissions`);

    return {
      success: true,
      message: "Student successfully enrolled!",
      studentId: studentId,
      admissionId: admissionId, // Pass this to the client for redirect
    };

  } catch (error: unknown) {
  let errorMessage = "An unknown error occurred";

  if (error instanceof Error) {
    errorMessage = error.message;
  } else if (typeof error === "string") {
    errorMessage = error;
  }

  console.error("Admission process failed:", error);

  return {
    success: false,
    message: `An error occurred: ${errorMessage}`,
  };
}

}