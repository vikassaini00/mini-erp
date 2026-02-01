import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation"; // Import redirect
import { getParentLayoutData } from "@/lib/actions/parentActions";
import AttendanceClientPage from "./client";
import { createClient } from "@/lib/supabase/server"; // Import Supabase client

export const metadata: Metadata = { title: "Attendance History" };

export default async function AttendanceServerPage(props: { params: Promise<{ preschoolIdentifier: string }> }) {
  const params = await props.params;
  const { preschoolIdentifier } = params;

  // --- REAL AUTHENTICATION ---
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    const callbackUrl = `/${preschoolIdentifier}/parent/attendance`;
    redirect(`/login?role=parent&callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  const parentAuthUserId = user.id;

  const layoutData = await getParentLayoutData(preschoolIdentifier, parentAuthUserId);
  if (!layoutData) {
    notFound();
  }
  // --- END AUTHENTICATION ---

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b">
        <h1 className="text-3xl font-bold tracking-tight">Attendance History</h1>
        <p className="text-muted-foreground">View monthly attendance records for your children.</p>
      </div>
      {/* Pass the verified data to the client component */}
      <AttendanceClientPage childrenInfo={layoutData.childrenInfo} />
    </div>
  );
}