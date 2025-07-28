"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type {
  HpcObservationFormState,
  StudentHpcObservationData,
} from "@/lib/types/hpcTypes";

import type {
  StudentRosterItem,
  StudentProfileData,
  StudentListItem,
  StudentStatus, // <-- IMPORTED HERE
} from "@/lib/types/studentTypes";
import type { ClassFilterItem } from "@/lib/types/feeTypes"
import { getTeacherAssignedClasses } from "./teacherActions";


type RawStudentWithClass = {
  student_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  status: string;
  class_id: string;
  class: { name: string } | null;
};

// =======================================================================
//   TEACHER-FACING ACTIONS
// =======================================================================

export async function getStudentsByClassId(
  preschoolId: string,
  classId: string
): Promise<StudentRosterItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("student")
    .select("student_id, first_name, last_name, date_of_birth, gender, status, profile_image_url")
    .eq("preschool_id", preschoolId)
    .eq("class_id", classId)
    .eq("status", "Enrolled")
    .order("last_name", { ascending: true })
    .order("first_name", { ascending: true });

  if (error || !data) {
    console.error("Error fetching enrolled students:", error);
    return [];
  }

  return data as StudentRosterItem[];
}

export async function getStudentsList(
  preschoolId: string
): Promise<StudentRosterItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("student")
    .select("student_id, first_name, last_name, date_of_birth, gender, status, profile_image_url")
    .eq("preschool_id", preschoolId)
    .eq("status", "Enrolled")
    .order("last_name", { ascending: true })
    .order("first_name", { ascending: true });

  if (error || !data) {
    console.error("Error fetching student list:", error?.message);
    return [];
  }

  return data as StudentRosterItem[];
}

export async function getStudentProfileForTeacher(
  studentId: string,
  teacherStaffId: string,
  preschoolId: string
): Promise<StudentProfileData | null> {
  const supabase = await createClient();

  const { data: student, error } = await supabase
    .from("student")
    .select("*, class:class_id (name)")
    .eq("student_id", studentId)
    .eq("preschool_id", preschoolId)
    .single();

  if (error || !student) {
    console.error(`[getStudentProfile] Student not found: ${studentId}`, error);
    return null;
  }

  const assigned = await getTeacherAssignedClasses(teacherStaffId);
  const isAuthorized = assigned.some((cls) => cls.class_id === student.class_id);

  if (!isAuthorized) {
    console.warn(`[AUTH_FAIL] Teacher ${teacherStaffId} unauthorized access to ${studentId}`);
    return null;
  }

  const [guardianRes, logRes, noteRes] = await Promise.all([
    supabase
      .from("student_parent")
      .select("relationship_type, is_primary_contact, parent:parent_id!inner(*)")
      .eq("student_id", studentId),
    supabase
      .from("daily_log")
      .select("activity_type, description, log_date")
      .eq("student_id", studentId)
      .order("log_date", { ascending: false })
      .order("log_time", { ascending: false })
      .limit(1)
      .single(),
    supabase
      .from("teacher_student_notes")
      .select("notes")
      .eq("student_id", studentId)
      .eq("teacher_id", teacherStaffId)
      .limit(1)
      .single(),
  ]);

  // FIX: Transform the guardians data safely without an unsafe 'as' cast.
  const guardians = (guardianRes.data || [])
    .map((g) => {
      // Safely extract the single parent object from the array returned by the query.
      const parentObject = g.parent?.[0];

      // If for some reason the parent object is missing, return null. We will filter these out.
      if (!parentObject) {
        return null;
      }

      // Construct the guardian object with the correct shape.
      return {
        parent_id: parentObject.parent_id,
        first_name: parentObject.first_name,
        last_name: parentObject.last_name,
        email: parentObject.email,
        phone_number: parentObject.phone_number,
        profile_image_url: parentObject.profile_image_url,
        relationship_type: g.relationship_type,
        is_primary_contact: g.is_primary_contact,
      };
    })
    // Filter out any null entries that resulted from missing parent data.
    .filter(g => g !== null);


  return {
    student: {
      student_id: student.student_id,
      classId: student.class_id,
      first_name: student.first_name,
      last_name: student.last_name,
      date_of_birth: student.date_of_birth,
      gender: student.gender,
      status: student.status,
      profile_image_url: student.profile_image_url,
      allergies: student.allergies,
      medical_conditions: student.medical_conditions,
      blood_group: student.blood_group,
      emergency_contact_name: student.emergency_contact_name,
      emergency_contact_phone: student.emergency_contact_phone,
    },
    className: student.class?.name ?? null,
    guardians: guardians, // Use the new, correctly formatted 'guardians' array
    latestLog: logRes.data ?? null,
    teacherNote: noteRes.data?.notes ?? null,
  };
}

// =======================================================================
//   ADMIN-FACING ACTIONS
// =======================================================================

interface FetchStudentsListParams {
  preschoolId: string;
  query?: string;
  classId?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export async function fetchStudentsListAction({
  preschoolId,
  query,
  classId,
  status,
  page = 1,
  limit = 15,
}: FetchStudentsListParams): Promise<{
  students: StudentListItem[];
  totalCount: number;
  error?: string;
}> {
  const supabase = await createClient();

  let queryBuilder = supabase
    .from("student")
    .select("student_id, first_name, last_name, date_of_birth, status, class_id, class:class_id(name)", {
      count: "exact",
    })
    .eq("preschool_id", preschoolId);

  if (classId && classId !== "all") queryBuilder = queryBuilder.eq("class_id", classId);
  if (status && status !== "all") queryBuilder = queryBuilder.eq("status", status);
  if (query?.trim()) {
    const search = query.trim();
    queryBuilder = queryBuilder.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%`);
  }

  queryBuilder = queryBuilder
    .order("last_name", { ascending: true })
    .order("first_name", { ascending: true })
    .range((page - 1) * limit, page * limit - 1);

  const { data, error, count } = await queryBuilder.returns<RawStudentWithClass[]>();

  if (error || !data) {
    return {
      students: [],
      totalCount: 0,
      error: error?.message ?? "Unknown error",
    };
  }

  return {
    students: data.map((s): StudentListItem => ({
      student_id: s.student_id,
      first_name: s.first_name,
      last_name: s.last_name,
      date_of_birth: s.date_of_birth,
      class_id: s.class_id,
      class_name: s.class?.name ?? undefined,
      // This line now works because StudentStatus is imported
      status: s.status as StudentStatus,
    })),
    totalCount: count ?? 0,
  };
}


export async function fetchClassesForFilterAction(
  preschoolId: string
): Promise<ClassFilterItem[]> {
  
  // ✅ FIX: The createClient() function from lib/supabase/server.ts is synchronous.
  // It MUST NOT be awaited.
  const supabase = await createClient(); 

  try {
    const { data, error } = await supabase
      .from("class")
      .select("class_id, name")
      .eq("preschool_id", preschoolId)
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) {
      // If Supabase returns a specific error, throw it to be handled by the catch block.
      throw error;
    }

    if (!data) {
      // If the query succeeds but returns no data, return an empty array.
      return [];
    }

    // Map the raw database data to the clean ClassFilterItem shape.
    return data.map((c) => ({
      id: c.class_id,
      name: c.name,
    }));
  } catch (error) {
    // This will now log the REAL, detailed error to your server terminal, not just `{}`.
    console.error("Error fetching class filter data:", error);
    
    // Always return an empty array on failure so the UI doesn't crash.
    return []; 
  }
}
// =======================================================================
//   HPC Observation Save Action
// =======================================================================

const ObservationSchema = z.object({
  preschool_id: z.string(),
  student_id: z.string(),
  class_id: z.string(),
  academic_term_id: z.string(),
  indicator_id: z.string(),
  observed_by_staff_id: z.string(),
  observation_date: z.string().optional(),
  qualitative_notes: z.string().min(2, "Observation notes are required."),
  observed_level_scale_id: z.string().nullable().optional(),
  observation_id: z.string().optional(),
});

export async function saveStudentHpcObservationAction(
  prevState: HpcObservationFormState,
  formData: FormData
): Promise<HpcObservationFormState> {
  const input = Object.fromEntries(formData.entries());
  const parsed = ObservationSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const {
    preschool_id,
    student_id,
    class_id,
    academic_term_id,
    indicator_id,
    observed_by_staff_id,
    qualitative_notes,
    observed_level_scale_id,
    observation_id,
    observation_date,
  } = parsed.data;

  const supabase = await createClient();

  const payload = {
    preschool_id,
    student_id,
    class_id,
    academic_term_id,
    indicator_id,
    observed_by_staff_id,
    qualitative_notes,
    observed_level_scale_id: observed_level_scale_id || null,
    observation_date: observation_date || new Date().toISOString().split("T")[0],
  };

  const { data, error } = observation_id
    ? await supabase
        .from("student_hpc_observations")
        .update(payload)
        .eq("observation_id", observation_id)
        .select("*")
        .single()
    : await supabase
        .from("student_hpc_observations")
        .insert(payload)
        .select("*")
        .single();

  if (error || !data) {
    return {
      success: false,
      message: error?.message || "Failed to save observation.",
    };
  }

  return {
    success: true,
    message: "Observation saved successfully.",
    observation: data as StudentHpcObservationData,
  };
}