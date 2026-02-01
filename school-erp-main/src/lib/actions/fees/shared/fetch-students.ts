"use server";
import { createClient as createComponentClient } from "@/lib/supabase/component";
// ✅ Import the correct, specific type for what this function returns
import type { StudentSelectItem } from "@/lib/types/feeTypes";
import { isValidUUID } from "../utils";

// ✅ Change the return type here from Student[] to StudentSelectItem[]
export async function getStudentsForPaymentForm(preschoolId: string): Promise<StudentSelectItem[]> {
  if (!isValidUUID(preschoolId)) return [];
  const supabase = await createComponentClient();

  // Your Supabase query is good.
  const { data, error } = await supabase
    .from("student")
    .select(`student_id, first_name, last_name, class: class_id (name)`)
    .eq("preschool_id", preschoolId)
    .in("status", ["Enrolled", "On Hold"])
    .order("first_name", { ascending: true });

  if (error) {
    console.error("Error fetching students for payment form:", error.message);
    return [];
  }
  
  // The mapping logic is where the transformation happens.
  // The result of this map must match the function's return type.
  return (data || []).map((student) => ({
    student_id: student.student_id,
    first_name: student.first_name,
    last_name: student.last_name,
    // A slightly cleaner way to handle the class name
    class_name: (Array.isArray(student.class) && student.class.length > 0)
      ? student.class[0].name
      : "Unassigned",
  }));
}