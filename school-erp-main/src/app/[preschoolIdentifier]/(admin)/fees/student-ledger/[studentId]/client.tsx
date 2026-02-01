// src/app/[preschoolIdentifier]/(admin)/fees/student-ledger/[studentId]/client.tsx
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import type { StudentLedgerData } from "@/lib/types/feeTypes";
import { format } from "date-fns";
import { Scale } from "lucide-react";

export default function StudentLedgerClientPage({ ledgerData }: { ledgerData: StudentLedgerData | null }) {
  const getStatusVariant = (
    status: string | null
  ): "default" | "secondary" | "destructive" | "outline" => {
    switch (status?.toLowerCase()) {
      case "paid":
        return "default";
      case "overdue":
        return "destructive";
      case "due":
        return "secondary";
      case "partially paid":
      case "waived":
        return "outline";
      default:
        return "secondary";
    }
  };

  if (!ledgerData) {
    return <div className="text-center py-10">Error: Could not load student ledger data.</div>;
  }

  return (
    <div className="grid lg:grid-cols-5 gap-6">
      {/* Main Content */}
      <div className="lg:col-span-3 space-y-6">
        {/* Dues Table */}
        <Card>
          <CardHeader>
            <CardTitle>Fee Dues Generated</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ledgerData.dues.length > 0 ? (
                  ledgerData.dues.map((due) => (
                    <TableRow key={due.due_id}>
                      <TableCell className="font-medium">{due.ad_hoc_description || "—"}</TableCell>
                      <TableCell>
                        {due.due_date ? format(new Date(due.due_date), "dd MMM yyyy") : "N/A"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(due.status)}>{due.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        ₹{(((due.original_amount_paisa || 0) + (due.accumulated_late_fee_paisa || 0)) / 100).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No dues have been generated for this student.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Payment History */}
        <Card>
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Payment Date</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Receipt #</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ledgerData.payments.length > 0 ? (
                  ledgerData.payments.map((p) => (
                    <TableRow key={p.payment_id}>
                      <TableCell>
                        {p.payment_date ? format(new Date(p.payment_date), "dd MMM yyyy") : "N/A"}
                      </TableCell>
                      <TableCell>{p.payment_mode}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {p.receipt_number ?? "N/A"}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        ₹{((p.amount_paid_paisa ?? 0) / 100).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      No payments have been recorded for this student.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Sidebar Summary */}
      <div className="lg:col-span-2 space-y-6">
        <Card className="sticky top-20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-muted-foreground" />
              Financial Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-baseline p-3 border-b">
              <p className="text-muted-foreground">Total Billed</p>
              <p className="text-lg font-semibold">
                ₹{((ledgerData.summary.total_billed_paisa ?? 0) / 100).toFixed(2)}
              </p>
            </div>
            <div className="flex justify-between items-baseline p-3 border-b">
              <p className="text-muted-foreground">Total Paid</p>
              <p className="text-lg font-semibold text-green-600">
                - ₹{((ledgerData.summary.total_paid_paisa ?? 0) / 100).toFixed(2)}
              </p>
            </div>
          </CardContent>
          <CardFooter className="bg-muted/50 p-4">
            <div className="flex justify-between items-center w-full">
              <p className="text-lg font-bold">Outstanding Balance</p>
              <p
                className={`text-2xl font-bold ${
                  (ledgerData.summary.total_outstanding_paisa ?? 0) > 0
                    ? "text-destructive"
                    : "text-green-700"
                }`}
              >
                ₹{((ledgerData.summary.total_outstanding_paisa ?? 0) / 100).toFixed(2)}
              </p>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
