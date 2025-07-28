// src/lib/actions/classRosterActions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";


// Types needed by client and page
export interface StudentInRosterForAction {
  student_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string; // ISO Date string
  // Add profile_image_url if you want to display it in roster
}

export interface UnassignedStudentForAction {
  student_id: string;
  first_name: string;
  last_name: string;
  current_class_id?: string | null;
  current_class_name?: string | null; // Fetched via join
}

export interface ClassDetailsForRosterPage {
  class_id: string;
  name: string;
  section?: string | null;
  academic_year_name?: string | null; // If joined with academic_year
}

// --- Fetch basic details for the class being managed ---
export async function fetchClassDetailsForRosterPageAction(
  preschoolId: string, // Actual Preschool UUID
  classId: string
): Promise<ClassDetailsForRosterPage | null> {
  const supabase = await createClient();
  console.log(`[ROSTER_ACTION] Fetching class details for ClassID: ${classId}, PreschoolID: ${preschoolId}`);
  try {
    const { data, error } = await supabase
      .from('class')
      .select(`
        class_id,
        name,
        section,
        academic_year:academic_year_id (year_name)
      `)
      .eq('preschool_id', preschoolId)
      .eq('class_id', classId)
      .eq('is_active', true) // Consider if you want to manage roster for inactive classes
      .single();

    if (error || !data) {
      console.error(`[ROSTER_ACTION] Error fetching class details or class not found for ClassID ${classId}:`, error);
      return null;
    }
    return {
      class_id: data.class_id,
      name: data.name,
      section: data.section,
      academic_year_name: data.academic_year?.[0]?.year_name,
    };
  } catch (e) {
    const errorMessage = e instanceof Error ? e.message : String(e);
    console.error(`[ROSTER_ACTION] Unexpected error fetching class details:`, errorMessage);
    return null;
  }
}

// --- Fetch students in the current class AND students eligible to be added ---
export async function fetchClassRosterAndUnassignedStudentsAction(
  preschoolId: string, // Actual Preschool UUID
  classId: string
): Promise<{
  roster: StudentInRosterForAction[];
  unassignedStudents: UnassignedStudentForAction[];
  error?: string;
}> {
  const supabase = await createClient();
  console.log(`[ROSTER_ACTION] Fetching roster & unassigned for ClassID: ${classId}, PreschoolID: ${preschoolId}`);

  try {
    // Fetch all potentially relevant students from the preschool
    const { data: allStudents, error: studentError } = await supabase
      .from('student')
      .select(`
        student_id,
        first_name,
        last_name,
        date_of_birth,
        class_id,
        current_class:class_id (name, section) 
      `)
      .eq('preschool_id', preschoolId)
      .eq('status', 'Enrolled'); // Only enrolled students

    if (studentError) {
      console.error(`❌ [ROSTER_ACTION] Supabase query failed:`, studentError);
      return { roster: [], unassignedStudents: [], error: studentError.message };
    }

    const roster: StudentInRosterForAction[] = [];
    const unassignedStudents: UnassignedStudentForAction[] = [];

    (allStudents || []).forEach(student => {
      if (student.class_id === classId) {
        roster.push({
          student_id: student.student_id,
          first_name: student.first_name,
          last_name: student.last_name,
          date_of_birth: student.date_of_birth,
        });
      } else {
        unassignedStudents.push({
          student_id: student.student_id,
          first_name: student.first_name,
          last_name: student.last_name,
          current_class_id: student.class_id,
          current_class_name: (() => { // Use an Immediately Invoked Function Expression (IIFE) for clean logic
            // Safely get the first class object from the array
            const studentClass = student.current_class?.[0];

            if (studentClass) {
              // If the class object exists, format its name and section
              return `${studentClass.name} ${studentClass.section || ''}`.trim();
            }
    
            // Fallback logic if there's no class object
            return student.class_id ? "Other Class" : "Unassigned";
          })(),
        });
      }
    });
    
    // Sort for consistent display
    roster.sort((a, b) => a.last_name.localeCompare(b.last_name) || a.first_name.localeCompare(b.first_name));
    unassignedStudents.sort((a, b) => a.last_name.localeCompare(b.last_name) || a.first_name.localeCompare(b.first_name));


    console.log(`[ROSTER_ACTION] Roster count: ${roster.length}, Unassigned count: ${unassignedStudents.length}`);
    return { roster, unassignedStudents, error: undefined };

  } catch (e) {
    console.log(`[ROSTER_ACTION] Unexpected error fetching roster data:`, e);
    return { roster: [], unassignedStudents: [], error: e instanceof Error ? e.message : "Unknown error" };
  }
}


// --- Assign a student to a class ---
export async function assignStudentToClassAction(
  preschoolId: string,
  classId: string,
  studentId: string
): Promise<{ success: boolean; error?: string; assignedStudent?: StudentInRosterForAction }> {
  const supabase = await createClient();
  console.log(`[ROSTER_ACTION] Assigning StudentID: ${studentId} to ClassID: ${classId}, PreschoolID: ${preschoolId}`);

  try {
    // First, fetch student details to return after assignment
    const { data: studentData, error: fetchError } = await supabase
        .from('student')
        .select('student_id, first_name, last_name, date_of_birth')
        .eq('preschool_id', preschoolId)
        .eq('student_id', studentId)
        .single();

    if (fetchError || !studentData) {
        console.error(`[ROSTER_ACTION] Student ${studentId} not found for assignment:`, fetchError);
        return { success: false, error: "Student not found or does not belong to this preschool." };
    }

    // Update the student's class_id
    const { error: updateError } = await supabase
      .from('student')
      .update({ class_id: classId, updated_at: new Date().toISOString() }) // Also update updated_at
      .eq('student_id', studentId)
      .eq('preschool_id', preschoolId); // Ensure scoped update

    if (updateError) {
      console.error(`[ROSTER_ACTION] Error assigning student ${studentId} to class ${classId}:`, updateError);
      return { success: false, error: updateError.message };
    }

    revalidatePath(`/${preschoolId}/admin/classes/${classId}/roster`);
    revalidatePath(`/${preschoolId}/admin/classes`); // Also revalidate class list if it shows student counts

    return {
      success: true,
      assignedStudent: {
        student_id: studentData.student_id,
        first_name: studentData.first_name,
        last_name: studentData.last_name,
        date_of_birth: studentData.date_of_birth,
      }
    };
  } catch (e) {
    console.error(`[ROSTER_ACTION] Unexpected error assigning student:`, e instanceof Error ? e.message : e);
    return { success: false, error: e instanceof Error ? e.message : "Unknown error" };
  }
}

// --- Remove a student from a class (sets their class_id to NULL) ---
export async function removeStudentFromClassAction(
  preschoolId: string,
  classId: string, // For context and revalidation
  studentId: string
): Promise<{ success: boolean; error?: string; removedStudentInfo?: UnassignedStudentForAction }> {
  const supabase = await createClient();
  console.log(`[ROSTER_ACTION] Removing StudentID: ${studentId} from ClassID: ${classId}, PreschoolID: ${preschoolId}`);

  try {
    // Fetch student details before removing, to return for optimistic update of unassigned list
    const { data: studentData, error: fetchError } = await supabase
    .from('student')
    .select('student_id, first_name, last_name')
    .eq('preschool_id', preschoolId)
    .eq('student_id', studentId)
    .single();

    if (fetchError || !studentData) {
        console.error(`[ROSTER_ACTION] Student ${studentId} not found for removal:`, fetchError);
        return { success: false, error: "Student not found." };
    }

    const { error: updateError } = await supabase
      .from('student')
      .update({ class_id: null, updated_at: new Date().toISOString() }) // Set class_id to NULL
      .eq('student_id', studentId)
      .eq('preschool_id', preschoolId)
      .eq('class_id', classId); // Ensure they were in this class

    if (updateError) {
      console.error(`[ROSTER_ACTION] Error removing student ${studentId} from class ${classId}:`, updateError);
      return { success: false, error: updateError.message };
    }

    revalidatePath(`/${preschoolId}/admin/classes/${classId}/roster`);
    revalidatePath(`/${preschoolId}/admin/classes`);

    return {
        success: true,
        removedStudentInfo: { // For adding back to unassigned list on client
            student_id: studentData.student_id,
            first_name: studentData.first_name,
            last_name: studentData.last_name,
            current_class_name: "Unassigned"
        }
    };
  } catch (e) {
    console.error(`[ROSTER_ACTION] Unexpected error removing student:`, e instanceof Error ? e.message : e);
    return { success: false, error: e instanceof Error ? e.message : "Unknown error" };
  }
}