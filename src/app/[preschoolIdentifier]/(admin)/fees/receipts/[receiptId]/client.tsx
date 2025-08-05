"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import type { ReceiptPayment } from "@/lib/types/feeTypes";

// Type definition for the preschool details we expect to receive as a prop.
// This should match the shape of the data from your server action.
interface PreschoolDetails {
  id: string;
  name: string;
  address: string | null;
  logo_url: string | null;
}

// Updated props for the client component.
interface ReceiptPageClientProps {
  payment: ReceiptPayment | null;
  preschool: PreschoolDetails | null;
  preschoolIdentifier: string;
}

export default function ReceiptPageClient({
  payment,
  preschool,
  preschoolIdentifier,
}: ReceiptPageClientProps) {
  
  if (!payment || !preschool) {
    return (
      <main className="max-w-xl mx-auto mt-8 px-4 text-center">
        <h1 className="text-xl font-bold mb-4">Receipt Data Not Found</h1>
        <p className="text-muted-foreground mb-4">The payment record or school details could not be loaded.</p>
        <Link href={`/${preschoolIdentifier}/fees/payments`} className="inline-flex items-center text-sm text-blue-600 hover:underline">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Go Back to Payment History
        </Link>
      </main>
    );
  }

  const {
    receipt_number,
    amount_paid_paisa,
    payment_mode,
    transaction_reference,
    payment_date,
    student,
    staff,
    allocations = [],
  } = payment;

  const studentName = `${student?.first_name || ""} ${student?.last_name || ""}`.trim();
  const className = student?.class_name || "Unassigned";
  const recordedBy = `${staff?.first_name || ""} ${staff?.last_name || ""}`.trim() || "System";

  const handleDownload = () => window.print();

  return (
    <main className="max-w-xl mx-auto mt-8 px-4">
      <div className="flex justify-between items-center mb-4 print:hidden">
        <Link href={`/${preschoolIdentifier}/fees/payments`} className="inline-flex items-center text-sm text-blue-600 hover:underline">
          <ArrowLeft className="w-4 h-4 mr-1" /> Go Back
        </Link>
        <Button onClick={handleDownload} variant="outline" size="sm">
          <Download className="w-4 h-4 mr-1" /> Download PDF
        </Button>
      </div>

      <div id="receipt-to-download" className="p-6 border rounded shadow bg-white text-sm">
        {/* DYNAMIC HEADER: This section now uses the 'preschool' prop */}
        <div className="text-center mb-6">
          {preschool.logo_url ? (
            <Image 
              src={preschool.logo_url} 
              alt={`${preschool.name} Logo`} 
              width={120} 
              height={64} 
              className="mx-auto mb-2 object-contain h-16"
              priority 
            />
          ) : (
            <div className="h-16 flex items-center justify-center font-bold text-xl">
              {preschool.name}
            </div>
          )}
          <h2 className="text-lg font-bold">{preschool.name}</h2>
          {preschool.address && <p className="text-xs text-gray-500">{preschool.address}</p>}
        </div>
        
        <hr className="my-4" />
        <h1 className="text-xl font-bold text-center mb-4">Fee Payment Receipt</h1>
        
        <table className="w-full mb-4 text-sm">
          <tbody>
            <tr><td className="p-2 font-medium w-1/3">Receipt #</td><td className="p-2 font-mono text-right">{receipt_number}</td></tr>
            <tr><td className="p-2 font-medium">Date</td><td className="p-2 text-right">{format(new Date(payment_date), "dd MMM yyyy")}</td></tr>
            <tr><td className="p-2 font-medium">Student Name</td><td className="p-2 text-right">{studentName}</td></tr>
            <tr><td className="p-2 font-medium">Class</td><td className="p-2 text-right">{className}</td></tr>
            <tr><td className="p-2 font-medium">Payment Mode</td><td className="p-2 text-right">{payment_mode}</td></tr>
            {transaction_reference && (<tr><td className="p-2 font-medium">Transaction Ref</td><td className="p-2 font-mono text-xs text-right">{transaction_reference}</td></tr>)}
            <tr><td className="p-2 font-medium">Recorded By</td><td className="p-2 text-right">{recordedBy}</td></tr>
          </tbody>
        </table>

        {allocations.length > 0 && (
          <>
            <h2 className="text-base font-semibold mb-2 mt-6">Breakdown of Fees</h2>
            <table className="w-full text-sm mb-4">
              <thead className="bg-gray-50">
                <tr><th className="p-2 text-left font-medium border-b-2">Fee Head</th><th className="p-2 text-right font-medium border-b-2">Amount</th></tr>
              </thead>
              <tbody>
                {allocations.map((alloc, idx) => {
                  const baseDescription = alloc.due?.fee_structure_item?.fee_type?.name || alloc.due?.ad_hoc_description || "Unknown Fee";
                  let finalDescription = baseDescription;
                  if (['Tuition Fee', 'Transportation Fee'].includes(baseDescription) && alloc.due?.due_date) {
                    finalDescription = `${baseDescription} (${format(new Date(alloc.due.due_date), "MMMM yyyy")})`;
                  }
                  return (
                    <tr key={idx} className="border-b"><td className="p-2">{finalDescription}</td><td className="p-2 text-right">₹{(alloc.amount_allocated_paisa / 100).toFixed(2)}</td></tr>
                  );
                })}
                <tr className="font-bold bg-gray-50"><td className="p-2 text-right border-t-2">Total Paid</td><td className="p-2 text-right border-t-2">₹{(amount_paid_paisa / 100).toFixed(2)}</td></tr>
              </tbody>
            </table>
          </>
        )}
        <div className="text-xs text-center text-muted-foreground mt-6 italic">This is a system-generated receipt.</div>
      </div>
    </main>
  );
}