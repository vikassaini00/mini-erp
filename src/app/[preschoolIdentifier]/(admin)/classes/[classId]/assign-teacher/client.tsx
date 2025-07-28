// Path: src/app/[preschoolIdentifier]/(admin)/classes/[classId]/assign-teacher/client.tsx

"use client";

import React, { useEffect, useRef, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";


// Import the shared types from your central types file.
// ✅ Assuming 'Teacher' and 'AssignedTeacher' are defined in classTypes.
import type { Teacher, AssignedTeacher, ActionState } from '@/lib/types/classTypes';
// Import the server actions.
import { 
  assignTeacherToClassAction, 
  removeTeacherFromClassAction,
} from '@/lib/actions/class';

// Helper component for the submit button's state.
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button 
      type="submit" 
      disabled={pending} 
      className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {pending ? "Assigning..." : "Assign Teacher"}
    </button>
  );
}

// ✅ 1. ADD `className` to the Props interface.
interface Props {
  preschoolId: string;
  classId: string;
  availableTeachers: Teacher[];
  initialAssignedTeachers: AssignedTeacher[]; // Renamed for clarity
  className: string;
}

export default function AssignTeacherClient({
  preschoolId,
  classId,
  availableTeachers,
  initialAssignedTeachers, // Renamed for clarity
  className, // ✅ Destructure the new prop
}: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  
  // The list of assigned teachers is now controlled by the prop from the server.
  const assignedTeachers = initialAssignedTeachers;

  const initialState: ActionState = { success: false, message: "" };
  const [state, formAction] = useActionState(assignTeacherToClassAction, initialState);

  useEffect(() => {
    if (state.message) {
      if (state.success) {
        toast.success(state.message);
        formRef.current?.reset();
      } else {
        toast.error("Assignment Failed", { description: state.message });
      }
    }
  }, [state]);

  const handleRemove = async (teacher: AssignedTeacher) => {
    const confirmed = confirm(`Are you sure you want to remove ${teacher.first_name} ${teacher.last_name} from this class?`);
    if (confirmed) {
      toast.info("Unassigning teacher...");
      // The server action should call revalidatePath, which will cause the server page
      // to refetch data and pass down a new `initialAssignedTeachers` prop.
      const result = await removeTeacherFromClassAction(teacher.class_teacher_id, preschoolId, classId);

      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error("Removal Failed", { description: result.message });
      }
    }
  };

  // ✅ 2. FIX THE LOGIC BUG HERE.
  //    The `AssignedTeacher` type has `teacher_id`, not `staff_id`.
  const unassignedTeachers = availableTeachers.filter(
    (availTeacher) => !assignedTeachers.some((assigned) => assigned.teacher_id === availTeacher.staff_id)
  );

  return (
    <div className="space-y-8 max-w-4xl mx-auto p-4 sm:p-6">
      {/* 
        This is a personal preference, but usually a "Back" link isn't needed
        as browsers have a back button. You can keep it if you like.
        If you do, make sure `preschoolIdentifier` is passed in as a prop.
      */}
      {/* <Link href={`/${preschoolIdentifier}/classes/`}>Back to Classes</Link> */}
        
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Assign Teachers</h1>
        {/* ✅ 3. USE the new `className` prop in the UI. */}
        <p className="text-muted-foreground">
          For Class: <span className="font-semibold text-primary">{className}</span>
        </p>
      </div>

      <form ref={formRef} action={formAction} className="p-6 border rounded-lg bg-card text-card-foreground shadow-sm">
        <input type="hidden" name="preschoolId" value={preschoolId} />
        <input type="hidden" name="classId" value={classId} />
        
        <h3 className="text-lg font-semibold mb-4">Add a Teacher</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="teacherId" className="block font-medium text-sm mb-1">Teacher</label>
            <select name="teacherId" id="teacherId" defaultValue="" required className="w-full border p-2 rounded-md bg-background">
              <option value="" disabled>-- Choose a teacher --</option>
              {unassignedTeachers.length > 0 ? (
                unassignedTeachers.map((teacher) => (
                  <option key={teacher.staff_id} value={teacher.staff_id}>
                    {teacher.first_name} {teacher.last_name}
                  </option>
                ))
              ) : (
                <option value="" disabled>No available teachers to assign</option>
              )}
            </select>
          </div>
          <div className="flex items-end">
             <SubmitButton />
          </div>
        </div>
        <div className="flex items-center space-x-2 mt-4">
          <input type="checkbox" name="isPrimary" id="isPrimary" className="h-4 w-4" />
          <label htmlFor="isPrimary" className="text-sm">Set as Primary Teacher</label>
        </div>
      </form>

      <div>
        <h3 className="text-lg font-semibold mb-4">Currently Assigned Teachers</h3>
        <div className="border rounded-lg">
          {assignedTeachers.length === 0 ? (
            <p className="p-8 text-center text-muted-foreground">No teachers are assigned to this class.</p>
          ) : (
            <ul className="divide-y">
              {assignedTeachers.map((teacher) => (
                <li key={teacher.class_teacher_id} className="flex justify-between items-center p-4">
                  <div>
                    <span className="font-medium">{teacher.first_name} {teacher.last_name}</span>
                    {teacher.is_primary_teacher && <span className="ml-3 text-xs font-bold text-green-700 bg-green-100 px-2.5 py-1 rounded-full">Primary</span>}
                  </div>
                  <button
                    onClick={() => handleRemove(teacher)}
                    className="px-3 py-1 text-sm bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}