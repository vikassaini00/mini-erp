import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { TeacherTimetableClient } from "./client";

// This interface defines the shape of the resolved params object
interface TeacherTimetablePageParams {
  preschoolIdentifier: string;
}

// ✅ 1. Correctly type the props object to receive a Promise for params
export default async function TeacherTimetablePage({
  params,
}: {
  params: Promise<TeacherTimetablePageParams>;
}) {
  try {
    // ✅ 2. Await the params Promise at the beginning to get the resolved values
    const { preschoolIdentifier } = await params;
    
    // As requested, using your createClient function
    const supabase = await createClient();
    
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return notFound();
    }

    const { data: staffProfile, error: staffError } = await supabase
      .from('staff')
      .select('staff_id')
      .eq('auth_user_id', user.id)
      .single();

    if (staffError || !staffProfile) {
      console.error("Error fetching teacher profile:", staffError);
      return <div className="p-6">Error: Could not find your teacher profile. Please contact support.</div>;
    }
    
    // ✅ 3. Now you can safely use the resolved `preschoolIdentifier`
    const { data: timetableEntries, error: rpcError } = await supabase.rpc('get_timetable_for_teacher', {
      p_preschool_id: preschoolIdentifier,
      p_teacher_id: staffProfile.staff_id,
    });

    if (rpcError) {
      // Throw the error to be caught by the catch block
      throw new Error(rpcError.message);
    }

    return (
      <div className="space-y-6 p-4 sm:p-6">
        <div>
          <h1 className="text-3xl font-bold">My Weekly Schedule</h1>
          <p className="text-muted-foreground">Here are your scheduled classes for the week.</p>
        </div>
        <TeacherTimetableClient entries={timetableEntries || []} />
      </div>
    );
  } catch (err: any) {
    console.error("Error rendering Teacher Timetable page:", err.message);
    return (
        <div className="p-6">
            <h1 className="text-3xl font-bold text-destructive">An Error Occurred</h1>
            <p className="text-muted-foreground mt-2">Could not load your timetable. Please try again later.</p>
        </div>
    );
  }
}