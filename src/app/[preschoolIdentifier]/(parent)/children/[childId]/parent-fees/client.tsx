"use client";

import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
// Import the corrected, integer-based types
import type { FeeDetailsForParent, ParentFeeDueItem } from "@/lib/types/parentTypes";

// --- Helper Functions ---

/**
 * Converts an integer amount in paisa to a formatted INR currency string.
 * This is the single source of truth for displaying all monetary values.
 * Example: 12550 -> "₹125.50"
 * @param paisa - The amount in the smallest currency unit (integer).
 * @returns A formatted currency string.
 */
const formatToRupees = (paisa: number | null | undefined): string => {
  if (paisa === null || paisa === undefined) {
    return "₹0.00";
  }
  // Use the browser's Intl API for proper, locale-aware currency formatting
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(paisa / 100);
};

/**
 * Determines the visual style of the status badge based on the fee status.
 */
const getStatusBadgeVariant = (
  status: ParentFeeDueItem["status"]
): "default" | "destructive" | "outline" | "secondary" => {
  switch (status) {
    case "Paid":
      return "default"; // Consider adding a "success" variant to your Badge for a green color
    case "Partially Paid":
      return "default"; // Consider adding a "warning" variant for a yellow/orange color
    case "Due":
      return "secondary";
    case "Overdue":
      return "destructive";
    case "Waived":
      return "outline";
    default:
      return "secondary";
  }
};

// --- Main Component ---

interface FeeDetailsClientProps {
  feeData: FeeDetailsForParent;
}

export default function FeeDetailsClientPage({ feeData }: FeeDetailsClientProps) {
  // The `summary` and `dues` props now contain all monetary values as integers in paisa,
  // accurately calculated by the server.
  const { summary, dues } = feeData;

  // We trust the summary data from the server, no need to recalculate on the client.
  const totalOutstanding = summary.total_outstanding_paisa;

  return (
    <div className="space-y-6">
      {/* Summary Section */}
      <div className="grid gap-4 md:grid-cols-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Total Billed</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Use the formatter and the correct `_paisa` property */}
            <p className="text-2xl font-bold">{formatToRupees(summary.total_billed_paisa)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">{formatToRupees(summary.total_paid_paisa)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Outstanding</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">{formatToRupees(totalOutstanding)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Late Fees</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-yellow-600">{formatToRupees(summary.total_late_fees_paisa)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Dues Table */}
      <Card>
        <CardHeader>
          <CardTitle>Dues Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Payable Amount</TableHead>
                <TableHead className="text-right">Amount Paid</TableHead>
                <TableHead className="text-right">Balance</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dues.length > 0 ? (
                dues.map((due) => (
                  <TableRow key={due.due_id}>
                    <TableCell className="font-medium">{due.description}</TableCell>
                    <TableCell>{format(new Date(due.due_date), "dd MMM yyyy")}</TableCell>
                    {/* Use the formatter and the correct `_paisa` properties for all currency fields */}
                    <TableCell className="text-right font-mono">{formatToRupees(due.payable_paisa)}</TableCell>
                    <TableCell className="text-right font-mono text-green-600">{formatToRupees(due.paid_paisa)}</TableCell>
                    <TableCell className="text-right font-mono font-bold">{formatToRupees(due.balance_paisa)}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(due.status)}>{due.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {/* The condition now correctly checks the integer balance */}
                      {due.balance_paisa > 0 ? (
                        <Button
                          size="sm"
                          onClick={() => alert(`Redirecting to pay for due ID: ${due.due_id}`)}
                        >
                          Pay Now
                        </Button>
                      ) : null}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center h-24">
                    No fee records found for this student.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}