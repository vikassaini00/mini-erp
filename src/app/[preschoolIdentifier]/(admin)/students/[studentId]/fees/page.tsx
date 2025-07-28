"use server";

import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSharedLayoutData } from "@/lib/actions/layout/layoutActions";
import StudentFeesClientPage from "./client";
// ✅ Import only the final, authoritative type for the whole page.
import { type StudentLedgerData } from "@/lib/types/feeTypes";

/**
 * Fetches the complete, correctly-typed ledger data for a student.
 * This is a clean wrapper around our robust RPC function.
 * @param studentId The UUID of the student.
 * @returns A promise that resolves to the ledger data or null on error.
 */
async function getLedgerDataForStudent(studentId: string): Promise<StudentLedgerData | null> {
  const supabase = await createClient();
  
  // 1. Call the single, authoritative RPC function.
  const { data, error } = await supabase.rpc('get_student_fee_ledger', { p_student_id: studentId });

  // Optional: Keep this log for debugging during development.
  console.log("RAW DATA FROM RPC `get_student_fee_ledger`:", JSON.stringify(data, null, 2));

  if (error) {
    console.error("[Server Action] FATAL: Error fetching student ledger from RPC:", error);
    return null;
  }
  
  if (!data) {
    console.warn("[Server Action] WARNING: RPC returned no data for this student.");
    return null;
  }

  // 2. ✅ NO PARSING NEEDED!
  // Our new RPC function returns data with the correct types (numbers, not strings).
  // We can directly cast the result to our authoritative TypeScript type.
  return data as StudentLedgerData;
}

// The main server component for the page
export default async function StudentLedgerServerPage({
  params,
}: {
  params: Promise <{ preschoolIdentifier: string; studentId: string }>;
}) {
  const { preschoolIdentifier, studentId } = await params;

  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData || layoutData.role !== 'admin') {
    notFound();
  }

  const ledger = await getLedgerDataForStudent(studentId);

  // 3. Pass the clean, correctly-typed data to the client component.
  return (
    <StudentFeesClientPage
      ledger={ledger}
      preschoolIdentifier={preschoolIdentifier}
    />
  );
}