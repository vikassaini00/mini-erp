"use client";

import React, { useMemo } from 'react';
import Link from "next/link";
import { ChevronLeft, Scale } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { type StudentLedgerData, type LedgerTransaction, type FeeDue, type Payment } from '@/lib/types/feeTypes';

interface StudentFeesClientPageProps {
  ledger: StudentLedgerData | null;
  preschoolIdentifier: string;
}

// Correctly converts PAISA to RUPEES for display.
const formatCurrency = (paisa: number | null | undefined): string => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format((paisa ?? 0) / 100);
};

// Helper to style status badges
const getStatusVariant = (status: string | null): "default" | "secondary" | "destructive" | "outline" => {
  switch (status?.toLowerCase()) {
    case "paid": return "default";
    case "overdue": return "destructive";
    case "due": return "secondary";
    case "partially paid": case "waived": return "outline";
    default: return "secondary";
  }
};

export default function StudentFeesClientPage({ ledger, preschoolIdentifier }: StudentFeesClientPageProps) {
  // `useMemo` hook transforms the raw data from the server into a clean,
  // chronological transaction list. It's the core of the UI logic.
  const transactions = useMemo((): LedgerTransaction[] => {
    if (!ledger) return [];
    
    const duesList: FeeDue[] = ledger.dues ?? [];
    const paymentsList: Payment[] = ledger.payments ?? [];

    // 1. Create "debit" (charge) items from the dues list
    const debits = duesList.flatMap(due => {
      const items: Omit<LedgerTransaction, 'balance_paisa'>[] = [];
      
      // Line item for the original fee amount
      items.push({
        date: new Date(due.due_date),
        description: due.ad_hoc_description || 'Fee Item',
        type: 'due',
        status: due.status,
        debit_paisa: due.original_amount_paisa || 0,
        credit_paisa: 0,
      });

      // Create a SEPARATE line item for the late fee, only if it exists
      if (due.accumulated_late_fee_paisa && due.accumulated_late_fee_paisa > 0) {
        items.push({
          date: new Date(due.due_date),
          description: `Late Fee for "${due.ad_hoc_description || 'Fee Item'}"`,
          type: 'late_fee',
          status: 'Overdue',
          debit_paisa: due.accumulated_late_fee_paisa,
          credit_paisa: 0,
        });
      }
      return items;
    });

    // 2. Create "credit" items from the payments list
    const credits: Omit<LedgerTransaction, 'balance_paisa'>[] = paymentsList.map(payment => ({
      date: new Date(payment.payment_date),
      description: `Payment Received (${payment.payment_mode})`,
      type: 'payment',
      status: 'Paid',
      debit_paisa: 0,
      credit_paisa: payment.amount_paid_paisa || 0,
    }));
    
    // 3. Combine everything, sort by date, and calculate the running balance
    const allTransactions = [...debits, ...credits].sort((a, b) => a.date.getTime() - b.date.getTime());

    let runningBalancePaisa = 0;
    return allTransactions.map(tx => {
      runningBalancePaisa += tx.debit_paisa - tx.credit_paisa;
      return { ...tx, balance_paisa: runningBalancePaisa };
    });
  }, [ledger]);

  // Guard clause to handle cases where data fetching failed
  if (!ledger || !ledger.summary || !ledger.student) {
    return (
      <div className="p-8 text-center text-destructive">
        Could not load ledger data for this student. It's possible no financial records exist yet.
      </div>
    );
  }

  // Destructure for cleaner access in the JSX
  const { summary, student, dues } = ledger;
  
  // Calculate display values for the summary card
  const totalLateFeesPaisa = dues.reduce((sum, due) => sum + (due.accumulated_late_fee_paisa || 0), 0);
  const totalOriginalFeesPaisa = summary.total_billed_paisa - totalLateFeesPaisa;

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex justify-between items-start border-b pb-4">
        <div>
          <h1 className="text-3xl font-bold">{`${student.first_name} ${student.last_name}`}</h1>
          <p className="text-muted-foreground">Financial Ledger for Class: {student.class_name || 'N/A'}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* --- Main Content: The Unified Ledger Table --- */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader><CardTitle>Transaction History</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Charges</TableHead>
                    <TableHead className="text-right">Payments</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.length > 0 ? (
                    transactions.map((tx, index) => (
                      <TableRow key={index} className={tx.type === 'payment' ? 'bg-green-50/50' : ''}>
                        <TableCell>{format(tx.date, "dd MMM yyyy")}</TableCell>
                        <TableCell className="font-medium">
                          {tx.description}
                          {tx.type === 'due' && <Badge variant={getStatusVariant(tx.status)} className="ml-2">{tx.status}</Badge>}
                        </TableCell>
                        <TableCell className="text-right font-mono text-destructive">{tx.debit_paisa > 0 ? formatCurrency(tx.debit_paisa) : '—'}</TableCell>
                        <TableCell className="text-right font-mono text-green-600">{tx.credit_paisa > 0 ? formatCurrency(tx.credit_paisa) : '—'}</TableCell>
                        <TableCell className="text-right font-mono font-semibold">{formatCurrency(tx.balance_paisa)}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow><TableCell colSpan={5} className="h-24 text-center">No transactions recorded.</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* --- Sidebar Summary --- */}
        <div className="lg:col-span-2">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Scale className="h-5 w-5 text-muted-foreground" />Financial Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex justify-between items-center border-b pb-2">
                <p className="text-muted-foreground">Total Fees Billed (Original)</p>
                <p className="font-semibold">{formatCurrency(totalOriginalFeesPaisa)}</p>
              </div>
              <div className="flex justify-between items-center border-b pb-2">
                <p className="text-muted-foreground">Total Late Fees</p>
                <p className="font-semibold">{formatCurrency(totalLateFeesPaisa)}</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-muted-foreground">Total Paid</p>
                <p className="font-semibold text-green-600">{formatCurrency(summary.total_paid_paisa)}</p>
              </div>
            </CardContent>
            <CardFooter className="bg-muted/50 p-4 mt-4">
              <div className="flex justify-between items-center w-full">
                <p className="text-lg font-bold">Outstanding Balance</p>
                <p className={`text-2xl font-bold ${summary.total_outstanding_paisa > 0 ? "text-destructive" : "text-green-700"}`}>
                  {formatCurrency(summary.total_outstanding_paisa)}
                </p>
              </div>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}