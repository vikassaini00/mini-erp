import { notFound } from "next/navigation";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { createClient } from "@/lib/supabase/server";
import { getRoutesAndStops } from "@/lib/actions/transport/routes";
import { StudentTransportationClient } from "./client";

// Fetches the student's current active transport assignment
async function getStudentTransportAssignment(studentId: string) {
    const supabase = await createClient();
    
    // ✅ THE FINAL FIX IS HERE:
    // Specify the foreign key column names in the join syntax.
    // This tells Supabase it's a one-to-one join on that column.
    const { data, error } = await supabase
      .from('student_transport_assignments')
      .select(`
        assignment_id,
        route: transport_routes!student_transport_assignments_route_id_fkey ( route_id, route_name ),
        stop: transport_stops!student_transport_assignments_stop_id_fkey ( stop_id, stop_name, monthly_fee )
      `)
      .eq('student_id', studentId)
      .eq('status', 'Active')
      .maybeSingle(); // This ensures the *outer* query returns a single object or null
    
    if (error) {
        console.error("Error fetching student transport assignment:", error);
        return null;
    }
    // Now, `data` will perfectly match your client-side `currentAssignment` type.
    return data;
}

// Fetches basic student info for the header
async function getStudentInfo(studentId: string) {
    const supabase = await createClient();
    const { data } = await supabase.from('student').select('first_name, last_name').eq('student_id', studentId).single();
    return data;
}

export default async function StudentTransportationPage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string; studentId: string }>;
}) {
  const { preschoolIdentifier, studentId } = await  params;

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }
  const preschoolId = layoutData.preschool.id;

  const [student, currentAssignment, allRoutes] = await Promise.all([
    getStudentInfo(studentId),
    getStudentTransportAssignment(studentId),
    getRoutesAndStops(preschoolId),
  ]);

  if (!student) {
    notFound();
  }

  return (
    <div className="space-y-6">
        <div className="border-b pb-4">
            <h1 className="text-3xl font-bold">Manage Transport for {student.first_name} {student.last_name}</h1>
            <p className="text-muted-foreground">Assign, change, or remove this student from the transport service.</p>
        </div>
        <StudentTransportationClient
            studentId={studentId}
            currentAssignment={currentAssignment}
            allRoutes={allRoutes}
        />
    </div>
  );
}