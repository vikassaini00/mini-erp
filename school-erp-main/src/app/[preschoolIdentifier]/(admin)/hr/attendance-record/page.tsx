import { getPayrollSummaryAction } from "@/lib/actions/hr/payroll";
import { PayrollSummaryClient } from "./client";
import { format } from 'date-fns';

export default async function StaffAttendancePage({
  params,
}: {
  params: Promise<{ preschoolIdentifier: string }>;
}) {
  const { preschoolIdentifier } = await params;

  // Fetch data ONLY for the current month for the initial page load.
  const initialSelectedMonth = format(new Date(), 'yyyy-MM');
  const [year, month] = initialSelectedMonth.split('-').map(Number);

  const { data: initialSummaryData, error: initialError } = await getPayrollSummaryAction({
    preschoolId: preschoolIdentifier,
    year,
    month,
  });

  return (
    <div className="p-4 space-y-4">
      <PayrollSummaryClient
        preschoolId={preschoolIdentifier}
        initialSummaryData={initialSummaryData || []}
        initialMonth={initialSelectedMonth}
        initialError={initialError}
      />
    </div>
  );
}