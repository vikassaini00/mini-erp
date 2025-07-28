// In: src/app/[preschoolIdentifier]/(admin)/fees/payments/page.tsx

import PaymentHistoryClientPage from "./client";
import type { PaymentHistoryItem } from "./client";
import { fetchFullPaymentHistory, fetchClassFilterOptions } from "@/lib/actions/fees";
import { getSharedLayoutData } from '@/lib/actions/layout/layoutActions';
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

// Import the 'true' type definition from its central location
import type { AdminPaymentHistoryItem } from "@/lib/types/feeTypes";

export const metadata: Metadata = { title: "Payment History" };

export default async function PaymentHistoryServerPage({
  params,
  searchParams,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
  // This is the correct, more precise type for Next.js searchParams
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { preschoolIdentifier } = await params;
  const resolvedSearchParams = (await searchParams) || {};
  
  // FIX 1: Read each parameter from the searchParams object safely.
  // Provide default values for each one.
  const query = typeof resolvedSearchParams.query === 'string' ? resolvedSearchParams.query : undefined;
  const classId = typeof resolvedSearchParams.classId === 'string' ? resolvedSearchParams.classId : undefined;
  const paymentMode = typeof resolvedSearchParams.paymentMode === 'string' ? resolvedSearchParams.paymentMode : undefined;
  const dateStart = typeof resolvedSearchParams.dateStart === 'string' ? resolvedSearchParams.dateStart : undefined;
  const dateEnd = typeof resolvedSearchParams.dateEnd === 'string' ? resolvedSearchParams.dateEnd : undefined;
  const currentPage = Number(resolvedSearchParams.page) || 1;

  // --- Data Fetching ---
  const layoutData = await getSharedLayoutData(preschoolIdentifier);
  if (!layoutData) {
    // You should render a proper error component here
    return <div>Error: Could not load layout data. Please try again.</div>;
  }
  const actualPreschoolUUID = layoutData.preschool.id;

  const [paymentData, availableClasses] = await Promise.all([
    fetchFullPaymentHistory({
      preschoolId: actualPreschoolUUID,
      // Pass the safely extracted variables
      query, classId, paymentMode,
      page: currentPage,
    }),
    fetchClassFilterOptions(actualPreschoolUUID),
  ]);

  // FIX 2: Explicitly type the parameter in the map function.
  // This resolves the "Type 'AdminPaymentHistoryItem' is missing..." error
  // by ensuring we are using the one, true type definition.
  const initialPayments: PaymentHistoryItem[] = (paymentData.payments || []).map((p: AdminPaymentHistoryItem) => ({
    payment_id: p.payment_id,
    receipt_number: p.receipt_number ?? undefined,
    student_id: p.student_id,
    student_name: p.student_name,
    class_name: p.class_name,
    amount_paid_paisa: p.amount_paid_paisa,  // Map 'amount' from the source type
    payment_date: p.payment_date,
    payment_mode: p.payment_mode, // Map 'payment_method'
    transaction_reference: p.transaction_reference ?? undefined,
    recorded_by: p.recorded_by, // Map 'recorded_by'
  }));

  return (
    <div className="space-y-4 p-4 md:p-6">
      <Link href={`/${preschoolIdentifier}/fees`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
          <ChevronLeft className="mr-1 h-4 w-4"/> Back to Fees Dashboard
      </Link>
      <PaymentHistoryClientPage
        preschoolId={actualPreschoolUUID}
        initialPayments={initialPayments}
        availableClasses={availableClasses}
        totalCount={paymentData.totalCount}
        currentFilters={{ query, classId, paymentMode, dateStart, dateEnd }}
      />
    </div>
  );
}