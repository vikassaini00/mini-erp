// src/app/[preschoolIdentifier]/(admin)/fees/student-ledger/[studentId]/page.tsx

import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import { getStudentLedgerAction } from "@/lib/actions/fees";
import StudentLedgerClientPage from "./client";

export const metadata: Metadata = { title: "Student Fee Ledger" };

export default async function StudentLedgerServerPage({
  params,
}: {
  // Correctly type the params prop as a Promise
  params: Promise<{ preschoolIdentifier: string; studentId: string }>;
}) {
  // ✅ FIX 1: Await the params object to resolve it before accessing its properties.
  const resolvedParams = await params;
  const { preschoolIdentifier, studentId } = resolvedParams;

  // Fetch the data using the resolved parameters
  const ledgerData = await getStudentLedgerAction(preschoolIdentifier, studentId);

  // It's crucial to handle the case where the ledger data isn't found
  if (!ledgerData) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link href={`/${preschoolIdentifier}/fees/dues`} className="inline-flex items-center text-sm text-blue-600 hover:underline">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to All Dues
      </Link>
      
      <div className="pb-4 border-b">
        <h1 className="text-3xl font-bold tracking-tight">Fee Ledger</h1>
        
        {/* ✅ FIX 2: Add a null check before trying to render the student's name.
            This resolves the "'ledgerData.student' is possibly 'null'" error. */}
        {ledgerData.student ? (
          <p className="text-muted-foreground text-xl">
            {ledgerData.student.first_name} {ledgerData.student.last_name}
          </p>
        ) : (
          // Provide a fallback UI in case the student object is null
          <p className="text-muted-foreground text-xl text-red-500">
            Student Information Not Available
          </p>
        )}
      </div>
      
      <StudentLedgerClientPage ledgerData={ledgerData} />
    </div>
  );
}