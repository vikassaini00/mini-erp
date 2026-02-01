// REPLACE THIS FILE: src/lib/actions/gate-pass/getStudentsForParent.ts

'use server';
import { createClient } from '@/lib/supabase/server';
import { type StudentParentSelectData } from '@/lib/types/gatePassTypes';

export async function getStudentsForParent(): Promise<StudentParentSelectData[]> {
  try {
    const supabase = await createClient();

    // STEP 1: Securely identify the logged-in user from their session cookie.
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.log("[ACTION DEBUG] FAILED at Step 1: No authenticated user session found.");
      return [];
    }
    console.log(`[ACTION DEBUG] Step 1 OK: Authenticated as user ${user.id}`);

    // STEP 2: Find the 'parent' profile linked to this authenticated user.
    const { data: parentProfile } = await supabase
      .from('parent')
      .select('parent_id, first_name, last_name')
      .eq('auth_user_id', user.id)
      .single();

    if (!parentProfile) {
      console.log(`[ACTION DEBUG] FAILED at Step 2: No parent profile found with auth_user_id = ${user.id}. Check your 'parent' table.`);
      return [];
    }
    console.log(`[ACTION DEBUG] Step 2 OK: Found parent profile ${parentProfile.parent_id}`);
    
    // STEP 3: Find all student links for this parent profile.
    const { data: links, error } = await supabase
      .from('student_parent_link')
      .select(`student:student_id(student_id, first_name, last_name, status)`) // Fetch status for debugging
      .eq('parent_id', parentProfile.parent_id);

    if (error) throw error;
    if (!links || links.length === 0) {
        console.log(`[ACTION DEBUG] FAILED at Step 3: No student links found for parent_id = ${parentProfile.parent_id}. Check your 'student_parent_link' table.`);
        return [];
    }
    console.log(`[ACTION DEBUG] Step 3 OK: Found ${links.length} student links.`);

    // STEP 4: Filter for enrolled students and format the data.
    const formattedData = links.reduce((accumulator: StudentParentSelectData[], link) => {
        const student = Array.isArray(link.student) ? link.student[0] : link.student;
        if (student && student.status === 'Enrolled') { // The final filter
          accumulator.push({
            student_id: student.student_id,
            student_name: `${student.first_name} ${student.last_name}`,
            parent_id: parentProfile.parent_id,
            parent_name: `${parentProfile.first_name} ${parentProfile.last_name}`
          });
        } else if (student) {
            console.log(`[ACTION DEBUG] Skipped student ${student.student_id} due to status: '${student.status}' (needs to be 'Enrolled')`);
        }
        return accumulator;
    }, []);

    console.log(`[ACTION DEBUG] Step 4 OK: Returning ${formattedData.length} formatted and filtered student records.`);
    return formattedData;
    
  } catch (error) {
    console.error("CRITICAL ERROR in getStudentsForParent:", error);
    return [];
  }
}