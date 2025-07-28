"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FeeDetailsForParent, ParentFeeDueItem } from "@/lib/types/parentTypes"; // These types should now use `_paisa` for amounts
import { format } from "date-fns";

// ✅ The currency formatting helper
const formatToRupees = (paisa: number | null | undefined): string => {
  if (paisa === null || paisa === undefined) return "₹0.00";
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paisa / 100);
};

// This component remains the same, but the `variant` names in your Badge component might need adjusting
// if 'success' and 'warning' are not defined in your theme.
const getStatusBadgeVariant = (status: ParentFeeDueItem['status']) => {
  switch (status) {
    case 'Paid': return 'default'; // Or a custom green variant
    case 'Due': return 'secondary';
    case 'Overdue': return 'destructive';
    case 'Waived': return 'outline';
    case 'Partially Paid': return 'default'; // Or a custom yellow/orange variant
    default: return 'secondary';
  }
};

interface StudentFeeDetailsProps {
  feeData: FeeDetailsForParent;
}

export default function StudentFeeDetails({ feeData }: StudentFeeDetailsProps) {
  const { summary, dues, student_name } = feeData;

  // Recalculations are still valid, they just operate on integers now
  const totalOutstandingIncludingLateFees = useMemo(() => {
    return dues.reduce((total, due) => total + due.balance_paisa, 0);
  }, [dues]);

  const unpaidDues = useMemo(() => dues.filter((d) => d.balance_paisa > 0), [dues]);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Total Billed</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{formatToRupees(summary.total_billed_paisa)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Total Paid</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-green-600">{formatToRupees(summary.total_paid_paisa)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Total Outstanding</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-red-600">{formatToRupees(totalOutstandingIncludingLateFees)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Total Late Fees</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-yellow-600">{formatToRupees(summary.total_late_fees_paisa)}</p></CardContent>
        </Card>
      </div>

      {/* Main "Pay Now" Action */}
      {unpaidDues.length > 0 && (
        <div className="flex justify-end">
          <Button size="lg" className="bg-primary text-white" onClick={() => alert("Redirect to unified payment")}>
            Pay Outstanding {formatToRupees(totalOutstandingIncludingLateFees)}
          </Button>
        </div>
      )}

      {/* Fee Dues Table */}
      <Card>
        <CardHeader><CardTitle>Fee Breakdown for {student_name}</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Original</TableHead>
                <TableHead className="text-right">Late Fee</TableHead>
                <TableHead className="text-right">Payable</TableHead>
                <TableHead className="text-right">Balance</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dues.length > 0 ? dues.map(due => (
                <TableRow key={due.due_id}>
                  <TableCell>{due.description}</TableCell>
                  <TableCell>{format(new Date(due.due_date), "dd MMM yyyy")}</TableCell>
                  <TableCell className="text-right font-mono">{formatToRupees(due.original_paisa)}</TableCell>
                  <TableCell className="text-right font-mono text-yellow-600">{formatToRupees(due.late_fee_paisa)}</TableCell>
                  <TableCell className="text-right font-mono">{formatToRupees(due.payable_paisa)}</TableCell>
                  <TableCell className="text-right font-mono font-bold text-red-600">{formatToRupees(due.balance_paisa)}</TableCell>
                  <TableCell><Badge variant={getStatusBadgeVariant(due.status)}>{due.status}</Badge></TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center h-24">No fee records found for this student.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}