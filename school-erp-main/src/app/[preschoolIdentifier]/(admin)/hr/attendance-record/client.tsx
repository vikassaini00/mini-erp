"use client";

import React, { useState, useTransition, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getPayrollSummaryAction } from '@/lib/actions/hr/payroll'; // You will need to create this action
import { toast } from 'sonner';

// This type should match the return type of your RPC
type PayrollSummaryRow = {
  staff_id: string;
  staff_name: string;
  total_present: number;
  // This might be returned by your RPC now, add it if so
  total_half_days?: number; 
  total_absent: number;
  total_approved_leave: number;
  paid_leave_used: number;
  lwp_days: number;
  leave_balance_remaining: number;
};

// The props now receive the INITIAL data
interface PayrollSummaryClientProps {
  preschoolId: string;
  initialSummaryData: PayrollSummaryRow[];
  initialMonth: string; // Format: "YYYY-MM"
  initialError?: string;
}

export function PayrollSummaryClient({ preschoolId, initialSummaryData, initialMonth, initialError }: PayrollSummaryClientProps) {
  // ✅ State is now managed within the client
  const [summaryData, setSummaryData] = useState<PayrollSummaryRow[]>(initialSummaryData);
  const [selectedMonth, setSelectedMonth] = useState<string>(initialMonth);
  const [error, setError] = useState<string | undefined>(initialError);
  const [isPending, startTransition] = useTransition();

  // Show a toast if the initial data load had an error
  useEffect(() => {
    if (initialError) {
      toast.error("Failed to load initial data", { description: initialError });
    }
  }, [initialError]);

  // ✅ This function now fetches data on the client and updates state
  const handleMonthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newMonth = e.target.value;
    if (!newMonth) return;
    
    setSelectedMonth(newMonth);
    setError(undefined); // Clear previous errors

    startTransition(async () => {
      const [year, month] = newMonth.split('-').map(Number);
      
      toast.info(`Fetching summary for ${newMonth}...`);

      const result = await getPayrollSummaryAction({
        preschoolId,
        year,
        month,
      });
      
      if (result.error) {
        toast.error("Failed to fetch data", { description: result.error });
        setError(result.error);
        setSummaryData([]); // Clear data on error
      } else {
        setSummaryData(result.data || []);
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle>Monthly Attendance Summary for Payroll</CardTitle>
            <CardDescription>Review attendance records for the selected month to process payroll.</CardDescription>
          </div>
          <div className="w-full sm:w-auto">
            <Label htmlFor="month-select">Select Month</Label>
            <Input
              id="month-select"
              type="month"
              value={selectedMonth}
              onChange={handleMonthChange} // This now calls our client-side fetcher
              className="w-full sm:w-[200px]"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <div className="text-center py-20 text-muted-foreground">Loading...</div>
        ) : error ? (
          <div className="text-center text-red-500 py-10">{error}</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Employee Name</TableHead>
                <TableHead className="text-center">Present</TableHead>
                <TableHead className="text-center">Approved Leave</TableHead>
                <TableHead className="text-center text-orange-600">Paid Leave Used</TableHead>
                <TableHead className="text-center text-red-600">LWP Days</TableHead>
                <TableHead className="text-center">Balance Left</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {summaryData.length > 0 ? (
                summaryData.map(staff => (
                  <TableRow key={staff.staff_id}>
                    <TableCell className="font-medium">{staff.staff_name}</TableCell>
                    <TableCell className="text-center">{staff.total_present}</TableCell>
                    <TableCell className="text-center">{staff.total_approved_leave}</TableCell>
                    <TableCell className="text-center font-semibold text-orange-600">{staff.paid_leave_used}</TableCell>
                    <TableCell className="text-center font-bold text-red-600">{staff.lwp_days}</TableCell>
                    <TableCell className="text-center">{staff.leave_balance_remaining}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">
                    No attendance data found for the selected month.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}