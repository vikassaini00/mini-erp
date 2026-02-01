"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import type { FeeDetailsForParent, ParentFeeDueItem } from "@/lib/types/parentTypes";

// --- Helper Functions ---

const formatToRupees = (paisa: number | null | undefined): string => {
  if (paisa === null || paisa === undefined) return "₹0.00";
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paisa / 100);
};

const getStatusBadgeVariant = (status: ParentFeeDueItem["status"]): "default" | "destructive" | "outline" | "secondary" => {
  switch (status) {
    case "Paid": return "default";
    case "Partially Paid": return "default";
    case "Due": return "secondary";
    case "Overdue": return "destructive";
    case "Waived": return "outline";
    default: return "secondary";
  }
};

// --- Main Component ---

interface FeeDetailsClientProps {
  feeData: FeeDetailsForParent;
}

const DUES_PER_PAGE = 5; // Set to a small number for testing

export default function FeeDetailsClientPage({ feeData }: FeeDetailsClientProps) {
  const { summary, dues } = feeData;
  const totalOutstanding = summary.total_outstanding_paisa;

  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(dues.length / DUES_PER_PAGE);
  const startIndex = (currentPage - 1) * DUES_PER_PAGE;
  const endIndex = startIndex + DUES_PER_PAGE;
  
  const paginatedDues = dues.slice(startIndex, endIndex);

  // Debugging log to check calculations
  console.log({
    totalDues: dues.length,
    duesPerPage: DUES_PER_PAGE,
    calculatedTotalPages: totalPages,
    currentPage: currentPage,
  });

  const goToNextPage = () => {
    setCurrentPage((page) => Math.min(page + 1, totalPages));
  };
  const goToPreviousPage = () => {
    setCurrentPage((page) => Math.max(page - 1, 1));
  };

  return (
    <div className="space-y-6">
      {/* Summary Section */}
      <div className="grid gap-4 md:grid-cols-4 sm:grid-cols-2">
        <Card><CardHeader><CardTitle>Total Billed</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold">{formatToRupees(summary.total_billed_paisa)}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Total Paid</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold text-green-600">{formatToRupees(summary.total_paid_paisa)}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Total Outstanding</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold text-red-600">{formatToRupees(totalOutstanding)}</p></CardContent></Card>
        <Card><CardHeader><CardTitle>Total Late Fees</CardTitle></CardHeader><CardContent><p className="text-2xl font-bold text-yellow-600">{formatToRupees(summary.total_late_fees_paisa)}</p></CardContent></Card>
      </div>

      {/* Dues Table */}
      <Card>
        <CardHeader>
          <CardTitle>Dues Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-md overflow-hidden">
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
                {paginatedDues.length > 0 ? (
                  paginatedDues.map((due) => (
                    <TableRow key={due.due_id}>
                      <TableCell className="font-medium">{due.description}</TableCell>
                      <TableCell>{format(new Date(due.due_date), "dd MMM yyyy")}</TableCell>
                      <TableCell className="text-right font-mono">{formatToRupees(due.payable_paisa)}</TableCell>
                      <TableCell className="text-right font-mono text-green-600">{formatToRupees(due.paid_paisa)}</TableCell>
                      <TableCell className="text-right font-mono font-bold">{formatToRupees(due.balance_paisa)}</TableCell>
                      <TableCell><Badge variant={getStatusBadgeVariant(due.status)}>{due.status}</Badge></TableCell>
                      <TableCell className="text-right">{due.balance_paisa > 0 ? (<Button size="sm" onClick={() => alert(`Redirecting to pay for due ID: ${due.due_id}`)}>Pay Now</Button>) : null}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow><TableCell colSpan={7} className="text-center h-24">No fee records found for this student.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            // ✅ Added explicit text color and a border for debugging visibility
            <div className="flex justify-center pt-6 text-foreground border-t mt-6">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={goToPreviousPage}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                  <PaginationItem>
                    <span className="px-4 py-2 text-sm font-medium">
                      Page {currentPage} of {totalPages}
                    </span>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext
                      onClick={goToNextPage}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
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