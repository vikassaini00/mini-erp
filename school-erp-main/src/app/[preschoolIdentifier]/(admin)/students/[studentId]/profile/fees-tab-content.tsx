"use client";

import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { DollarSign, FilePlus, Receipt, CheckCircle, BarChart2 } from 'lucide-react';
import { format } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { type StudentLedgerData, type LedgerFeeDue, type LedgerPayment } from "@/lib/types/feeTypes";

interface FeesTabContentProps {
  ledgerData: StudentLedgerData | null;
  preschoolIdentifier: string;
  studentId: string;
}

const formatCurrency = (paisa: number | null | undefined): string =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format((paisa ?? 0) / 100);



export function FeesTabContent({ ledgerData, preschoolIdentifier, studentId }: FeesTabContentProps) {
  
  // ✅ THE FIX IS HERE:
  // A robust guard clause that handles the `null` case at the very top.
  if (!ledgerData) {
    return (
      <div className="text-center py-10 mt-4 border rounded-lg">
        <p className="text-muted-foreground">No financial records found for this student.</p>
        <Button asChild className="mt-4">
          <Link href={`/${preschoolIdentifier}/fees/dues/new?studentId=${studentId}`}>
            <FilePlus className="mr-2 h-4 w-4" /> Generate First Due
          </Link>
        </Button>
      </div>
    );
  }

  // ✅ NO MORE useMemo! We directly use the pre-calculated, reliable data from the server.
  const { summary, dues, payments: payment_history } = ledgerData;
  const hasNoDues = summary.total_outstanding_paisa <= 0;
  const totalLateFees = (dues ?? []).reduce((acc, due) => acc + (due.accumulated_late_fee_paisa ?? 0), 0);
  const totalBilledOriginal = summary.total_billed_paisa - totalLateFees;

  return (
    <div className="space-y-6 mt-4">
      {/* --- Summary Cards --- */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Fees Billed</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold">{formatCurrency(totalBilledOriginal)}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Late Fees</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-orange-600">{formatCurrency(totalLateFees)}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-2xl font-bold text-green-600">{formatCurrency(summary.total_paid_paisa)}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Balance</CardTitle>
            <DollarSign className={hasNoDues ? 'h-4 w-4 text-green-500' : 'h-4 w-4 text-destructive'} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${hasNoDues ? 'text-green-600' : 'text-destructive'}`}>
              {formatCurrency(summary.total_outstanding_paisa)}
            </div>
          </CardContent>
        </Card>
      </div>

      {hasNoDues && (
        <div className="flex items-center justify-center gap-3 rounded-lg border-2 border-dashed border-green-300 bg-green-50 p-6 text-center text-green-700">
          <CheckCircle className="h-8 w-8" />
          <div>
            <h3 className="text-lg font-semibold">All Dues Cleared</h3>
            <p className="text-sm">This student has no outstanding balance.</p>
          </div>
        </div>
      )}

      {/* --- Dues and Payments Side-by-Side --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Fee Dues History</CardTitle>
            <Button size="sm" asChild>
              <Link href={`/${preschoolIdentifier}/fees/dues/new?studentId=${studentId}`}><FilePlus className="mr-2 h-4 w-4" /> Add Ad-hoc Due</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Description</TableHead><TableHead>Due Date</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
              <TableBody>
                {/* ✅ Safe access with fallback */}
                {(dues ?? []).length > 0 ? (
                  dues.map((due: LedgerFeeDue) => (
                    <TableRow key={due.due_id}>
                      <TableCell className="font-medium">{due.ad_hoc_description || 'Fee Component'}</TableCell>
                      <TableCell>{format(new Date(due.due_date), 'dd MMM yyyy')}</TableCell>
                      <TableCell className="text-right font-mono">{formatCurrency((due.original_amount_paisa || 0) + (due.accumulated_late_fee_paisa || 0))}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={3} className="h-24 text-center">No fee dues found.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Payment History</CardTitle>
            <Button size="sm" asChild>
              <Link href={`/${preschoolIdentifier}/fees/payments/new?studentId=${studentId}`}><Receipt className="mr-2 h-4 w-4" /> Record Payment</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Mode</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
              <TableBody>
                {/* ✅ Safe access with fallback */}
                {(payment_history ?? []).length > 0 ? (
                  payment_history.map((payment: LedgerPayment) => (
                    <TableRow key={payment.payment_id}>
                      <TableCell>{format(new Date(payment.payment_date), 'dd MMM yyyy')}</TableCell>
                      <TableCell><Badge variant="secondary">{payment.payment_mode}</Badge></TableCell>
                      <TableCell className="text-right font-mono">{formatCurrency(payment.amount_paid_paisa)}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={3} className="h-24 text-center">No payments found.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="text-center pt-4">
        <Button variant="outline" asChild>
          <Link href={`/${preschoolIdentifier}/students/${studentId}/fees`}>
            <BarChart2 className="mr-2 h-4 w-4" /> View Full Transaction Ledger
          </Link>
        </Button>
      </div>
    </div>
  );
}