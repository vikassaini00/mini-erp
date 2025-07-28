
import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { createClient } from "@/lib/supabase/server";
import AssignTeacherClientPage from "./client";

// ✅ 1. IMPORT THE OFFICIAL TYPES. This is correct.
import type { AssignedTeacher, Teacher as TeacherForSelection } from "@/lib/types/classTypes";

// The raw data shape from the RPC.
type AssignedTeacherFromDB = {
  class_teacher_id: string;
  teacher_id: string; // This is the staff_id from the staff table.
  is_primary_teacher: boolean | null;
  created_at: string | null;
  updated_at: string | null;
  staff: {
    first_name: string | null;
    last_name: string | null;
  }[] | null;
};

// --- DATA FETCHING & PROCESSING LOGIC ---

async function getPageData(classId: string, preschoolId: string): Promise<{
  className: string;
  assignedTeachers: AssignedTeacher[];
  availableTeachers: TeacherForSelection[];
  error: string | null;
}> {
    const supabase = await createClient();
    
    const [classDetailsResult, assignedTeachersResult, availableStaffResult] = await Promise.all([
        supabase.from('classes').select('name, section').eq('class_id', classId).single(),
        supabase.rpc<'get_assigned_teachers_for_class', AssignedTeacherFromDB[]>('get_assigned_teachers_for_class', { p_class_id: classId }),
        supabase.from('staff').select('staff_id, first_name, last_name').eq('preschool_id', preschoolId).eq('role', 'teacher')
    ]);

    let className = '';
    let assignedTeachers: AssignedTeacher[] = [];
    let availableTeachers: TeacherForSelection[] = [];

    if (classDetailsResult.error) {
        return { error: "Could not load class details.", className, assignedTeachers, availableTeachers };
    }
    className = `${classDetailsResult.data.name} ${classDetailsResult.data.section || ''}`.trim();

    if (assignedTeachersResult.error) {
        return { error: "Could not load assigned teachers.", className, assignedTeachers, availableTeachers };
    }
    
    // ✅ 2. THE FINAL FIX IS HERE.
    //    We construct the object to have ALL required fields, including both
    //    `teacher_id` and `staff_id`. We'll use the same source value for both.
    assignedTeachers = Array.isArray(assignedTeachersResult.data)
        ? assignedTeachersResult.data.map(item => ({
            // Properties from the RPC call
            class_teacher_id: item.class_teacher_id,
            
            // The official type requires BOTH `teacher_id` and `staff_id`.
            // The RPC returns the staff's UUID under the alias `teacher_id`.
            // So, we use `item.teacher_id` to satisfy both required fields.
            teacher_id: item.teacher_id,
            staff_id: item.teacher_id, 
            
            is_primary_teacher: item.is_primary_teacher ?? false,
            first_name: item.staff?.[0]?.first_name ?? 'N/A',
            last_name: item.staff?.[0]?.last_name ?? '',
            created_at: item.created_at ?? new Date().toISOString(),
            updated_at: item.updated_at ?? new Date().toISOString(),
            // Properties from the page context
            preschool_id: preschoolId,
            class_id: classId,
          }))
        : [];
        
    if (availableStaffResult.error) {
        return { error: "Could not load available teachers.", className, assignedTeachers, availableTeachers };
    }
    
    availableTeachers = (availableStaffResult.data || []).map(staff => ({
        staff_id: staff.staff_id,
        first_name: staff.first_name ?? '',
        last_name: staff.last_name ?? '',
    }));

    return { className, assignedTeachers, availableTeachers, error: null };
}

// --- REACT SERVER COMPONENT (The Page) ---

export default async function AssignTeacherServerPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string; classId: string }>;
}) {
  
  const { preschoolIdentifier, classId } = await params;

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }
  const preschoolId = layoutData.preschool.id;

  const { className, assignedTeachers, availableTeachers, error } = await getPageData(classId, preschoolId);

  if (error && assignedTeachers.length === 0 && availableTeachers.length === 0) {
    return (
      <div className="p-4">
        <h1 className="text-lg font-semibold text-destructive">Error</h1>
        <p>{error}</p>
      </div>
    );
  }
  
  return (
    <AssignTeacherClientPage
      className={className}
      initialAssignedTeachers={assignedTeachers}
      availableTeachers={availableTeachers}
      classId={classId}
      preschoolId={preschoolId}
    />
  );
}