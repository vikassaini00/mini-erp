import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getRoutesAndStops } from "@/lib/actions/transport/routes";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import { StudentTransportationClient } from "./client";
import { 
    type FormattedStudentAssignment,
    type TransportRouteWithDetails // Import this for type safety on `allRoutes`
} from "@/lib/types/transportTypes";

// Fetches the student's current assignment using a robust "flat" select.
async function getStudentTransportAssignment(studentId: string) {
    // As requested, using your custom createClient wrapper.
    // Note: For server components, the official recommendation is createServerClient from @supabase/ssr.
    const supabase = await createClient();
    
    console.log(`[Server] Fetching assignment for studentId: ${studentId}`);
    
    // This query fetches a single "flat" object, which is reliable.
    const { data: flatData, error } = await supabase
      .from('student_transport_assignments')
      .select(`
        *,
        transport_routes(*),
        transport_stops(*)
      `)
      .eq('student_id', studentId)
      .eq('status', 'Active')
      .single();

    // Log the raw data exactly as it comes from the database
    console.log("[Server] Raw data fetched:", JSON.stringify(flatData, null, 2));
    
    // Handle any unexpected errors. A "not found" error is normal for unassigned students.
    if (error && error.code !== 'PGRST116') {
        console.error("Error fetching flat student transport assignment:", error.message);
        return null;
    }

    // If no record was found, flatData will be null. Return it directly.
    if (!flatData) {
        console.log("[Server] No active assignment found. Returning null.");
        return null;
    }

    // This is the crucial transformation step.
    // It converts the flat object into the nested structure the client expects.
    if (!flatData.transport_routes || !flatData.transport_stops) {
        console.error("Data integrity error: Assignment exists but its route or stop is missing.", flatData);
        return null; // Prevent a crash if data is broken
    }
    
    const formattedData: FormattedStudentAssignment = {
        assignment_id: flatData.assignment_id,
        route: {
            route_id: flatData.transport_routes.route_id,
            route_name: flatData.transport_routes.route_name
        },
        stop: {
            stop_id: flatData.transport_stops.stop_id,
            stop_name: flatData.transport_stops.stop_name,
            monthly_fee: flatData.transport_stops.monthly_fee
        }
    };
    
    console.log("[Server] Successfully transformed data for client:", JSON.stringify(formattedData, null, 2));
    return formattedData;
}

async function getStudentInfo(studentId: string) {
    const supabase = await createClient();
    const { data } = await supabase.from('student').select('first_name, last_name').eq('student_id', studentId).single();
    return data;
}

export default async function StudentTransportationPage({ params }: { params: Promise<{ preschoolIdentifier: string; studentId: string }>; }) {
  const { preschoolIdentifier, studentId } = await params;

  const [layoutData, student, currentAssignment, allRoutes] = await Promise.all([
    getSharedLayoutData(preschoolIdentifier),
    getStudentInfo(studentId),
    getStudentTransportAssignment(studentId),
    getRoutesAndStops(preschoolIdentifier),
  ]);

  if (!layoutData || layoutData.role !== 'admin' || !student || !allRoutes) {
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
            currentAssignment={currentAssignment} // Pass the perfectly formatted data
            allRoutes={allRoutes as TransportRouteWithDetails[]} // Cast to ensure type safety
        />
    </div>
  );
}