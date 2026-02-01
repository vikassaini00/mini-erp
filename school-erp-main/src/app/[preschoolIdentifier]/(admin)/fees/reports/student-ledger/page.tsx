// src/app/[preschoolIdentifier]/(admin)/fees/reports/student-ledger/page.tsx
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Student Ledger",
};


export default function StudentLedgerPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Student Ledger Report</h1>
      <p className="text-muted-foreground mt-2">This page will display student-wise ledger entries.</p>
    </div>
  );
}
