"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import type { FeeDetailsForParent, ParentFeeDueItem } from "@/lib/types/parentTypes";
import { format } from "date-fns";

// --- Helper Functions ---

const formatToRupees = (paisa: number | null | undefined): string => {
  if (paisa === null || paisa === undefined) return "₹0.00";
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paisa / 100);
};

const getStatusBadgeVariant = (status: ParentFeeDueItem['status']) => {
  switch (status) {
    case 'Paid': return 'default';
    case 'Due': return 'secondary';
    case 'Overdue': return 'destructive';
    case 'Waived': return 'outline';
    case 'Partially Paid': return 'default';
    default: return 'secondary';
  }
};

interface StudentFeeDetailsProps {
  feeData: FeeDetailsForParent;
}

const DUES_PER_PAGE = 5;

export default function StudentFeeDetails({ feeData }: StudentFeeDetailsProps) {
  const { summary, dues, student_name } = feeData;

  // --- State and Logic for Pagination ---
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(dues.length / DUES_PER_PAGE);
  const startIndex = (currentPage - 1) * DUES_PER_PAGE;
  const endIndex = startIndex + DUES_PER_PAGE;
  
  const paginatedDues = dues.slice(startIndex, endIndex);

  const goToNextPage = () => setCurrentPage((page) => Math.min(page + 1, totalPages));
  const goToPreviousPage = () => setCurrentPage((page) => Math.max(page - 1, 1));

  // --- Logic for Calculations ---
  const totalOutstandingIncludingLateFees = useMemo(() => {
    return dues.reduce((total, due) => total + due.balance_paisa, 0);
  }, [dues]);

  const unpaidDues = useMemo(() => dues.filter((d) => d.balance_paisa > 0), [dues]);

  return (
    <div className="space-y-6">
      {/* ✅ RESPONSIVE SUMMARY CARDS */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Billed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl sm:text-2xl font-bold break-words">
              {formatToRupees(summary.total_billed_paisa)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl sm:text-2xl font-bold text-green-600 break-words">
              {formatToRupees(summary.total_paid_paisa)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Outstanding</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl sm:text-2xl font-bold text-red-600 break-words">
              {formatToRupees(totalOutstandingIncludingLateFees)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Late Fees</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl sm:text-2xl font-bold text-yellow-600 break-words">
              {formatToRupees(summary.total_late_fees_paisa)}
            </p>
          </CardContent>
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
          <div className="border rounded-md overflow-hidden">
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
                {paginatedDues.length > 0 ? paginatedDues.map(due => (
                  <TableRow key={due.due_id}>
                    <TableCell className="font-medium">{due.description}</TableCell>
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
          </div>
          
          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center pt-6 text-foreground border-t mt-6">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious onClick={goToPreviousPage} className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"} />
                  </PaginationItem>
                  <PaginationItem><span className="px-4 py-2 text-sm font-medium">Page {currentPage} of {totalPages}</span></PaginationItem>
                  <PaginationItem>
                    <PaginationNext onClick={goToNextPage} className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"} />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}