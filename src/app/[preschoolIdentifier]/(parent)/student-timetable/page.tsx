import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ParentTimetableClient } from "./client";

// Define the shape of the resolved params
interface ParentTimetablePageParams {
  preschoolIdentifier: string;
}

export default async function ParentTimetablePage({
  params,
}: {
  params: Promise<ParentTimetablePageParams>;
}) {
  try {
    // Await the params promise to get its resolved value
    const { preschoolIdentifier } = await params;
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return notFound();

    // 1. Find the parent_id for the logged-in user
    const { data: parentProfile } = await supabase
        .from('parent')
        .select('parent_id')
        .eq('auth_user_id', user.id)
        .single();

    if (!parentProfile) throw new Error("Could not find a parent profile for the logged-in user.");

    // 2. Find all children linked to that parent_id
    const { data: linkedStudents } = await supabase
        .from('student_parent')
        .select('student_id')
        .eq('parent_id', parentProfile.parent_id);

    if (!linkedStudents || linkedStudents.length === 0) {
        // This is a valid state, not an error. The client will handle it.
        return (
          <div className="space-y-6 p-4 sm:p-6">
            <h1 className="text-3xl font-bold">Child's Timetable</h1>
            <ParentTimetableClient children={[]} timetables={[]} />
          </div>
        );
    }
    
    const studentIds = linkedStudents.map(s => s.student_id);

    // 3. Get the details (name, class) for all those children
    const { data: childrenInfo, error: childrenError } = await supabase
        .from('student')
        .select('student_id, first_name, class_id')
        .in('student_id', studentIds);

    if (childrenError) throw childrenError;

    // 4. Fetch the timetable for each child's class in parallel
    const timetables = await Promise.all(
      childrenInfo.map(async (child) => {
        if (!child.class_id) {
          return { studentId: child.student_id, entries: [] };
        }
        const { data: entries } = await supabase.rpc('get_timetable_for_class', {
          p_class_id: child.class_id,
        });
        return { studentId: child.student_id, entries: entries || [] };
      })
    );

    return (
      <div className="space-y-6 p-4 sm:p-6">
        <div>
          <h1 className="text-3xl font-bold">Child's Timetable</h1>
          <p className="text-muted-foreground">View the weekly schedule for your child.</p>
        </div>
        <ParentTimetableClient children={childrenInfo} timetables={timetables} />
      </div>
    );
  } catch (err: any) {
    console.error("Error rendering Parent Timetable page:", err.message);
    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold text-destructive">An Error Occurred</h1>
            <p className="text-muted-foreground mt-2">Could not load the timetable data. Please try again later.</p>
        </div>
    );
  }
}