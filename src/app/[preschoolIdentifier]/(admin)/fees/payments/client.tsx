// src/app/[preschoolId]/(admin)/fees/payments/client.tsx

"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MoreHorizontal, Filter, X, FileDown } from "lucide-react";
import { DateRange } from "react-day-picker";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

// Types
export interface PaymentHistoryItem {
  payment_id: string;
  receipt_number?: string;
  student_id: string;
  student_name: string;
  class_name?: string | null;
  amount_paid_paisa: number;
  payment_date: string;
  payment_mode: string;
  transaction_reference?: string | null;
  recorded_by: string;
}

export interface ClassFilterItem {
  id: string;
  name: string;
}

interface PaymentHistoryClientProps {
  preschoolId: string;
  initialPayments: PaymentHistoryItem[];
  availableClasses: ClassFilterItem[];
  totalCount: number;
  currentFilters: {
    query?: string;
    classId?: string;
    paymentMode?: string;
    dateStart?: string;
    dateEnd?: string;
  };
}

// ✅ FIX: Replaced 'any' with TypeScript generics for a type-safe debounce function.
function debounce<F extends (...args: TArgs) => TReturn, TArgs extends unknown[], TReturn>(
  func: F,
  waitFor: number
) {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: TArgs): Promise<TReturn> =>
    new Promise(resolve => {
      clearTimeout(timeout);
      timeout = setTimeout(() => resolve(func(...args)), waitFor);
    });
}


const PAGE_SIZE = 20;

export default function PaymentHistoryClientPage({
  preschoolId,
  initialPayments,
  availableClasses,
  totalCount,
  currentFilters,
}: PaymentHistoryClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPage = Number(searchParams.get("page") || "1");
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const [searchTerm, setSearchTerm] = useState(currentFilters.query || "");
  const [selectedClassId, setSelectedClassId] = useState(currentFilters.classId || "all");
  const [selectedPaymentMode, setSelectedPaymentMode] = useState(currentFilters.paymentMode || "all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => {
    if (currentFilters.dateStart) {
      return {
        from: new Date(currentFilters.dateStart),
        to: currentFilters.dateEnd ? new Date(currentFilters.dateEnd) : undefined,
      };
    }
    return undefined;
  });

  const isInitialRender = useRef(true);

  const updateURL = useCallback(
    (page = 1) => {
      const params = new URLSearchParams(searchParams.toString());
      if (searchTerm) params.set("query", searchTerm); else params.delete("query");
      if (selectedClassId && selectedClassId !== "all") params.set("classId", selectedClassId); else params.delete("classId");
      if (selectedPaymentMode && selectedPaymentMode !== "all") params.set("paymentMode", selectedPaymentMode); else params.delete("paymentMode");
      if (dateRange?.from) params.set("dateStart", format(dateRange.from, "yyyy-MM-dd")); else params.delete("dateStart");
      if (dateRange?.to) params.set("dateEnd", format(dateRange.to, "yyyy-MM-dd")); else params.delete("dateEnd");
      params.set("page", String(page));
      router.replace(`${pathname}?${params.toString()}`);
    },
    [searchTerm, selectedClassId, selectedPaymentMode, dateRange, pathname, router, searchParams]
  );
  
  const debouncedUpdateURL = useMemo(() => debounce(() => updateURL(1), 500), [updateURL]);
  
  useEffect(() => {
      if (isInitialRender.current) {
          isInitialRender.current = false;
          return;
      }
      debouncedUpdateURL();
  }, [searchTerm, selectedClassId, selectedPaymentMode, dateRange, debouncedUpdateURL]);


  const clearFilters = () => router.replace(pathname);
  const paymentModes = ["Cash", "Bank Transfer", "UPI", "Cheque", "Card", "Online Gateway"];
  const formatDate = (dateString: string) => format(new Date(dateString), "dd MMM yyyy");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Payment History</h1>
          <p className="text-muted-foreground">Browse {totalCount} total transactions.</p>
        </div>
        <Button variant="outline">
          <FileDown className="mr-2 h-4 w-4" />
          Export
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-4">
          <div className="flex-grow min-w-[250px]">
            <Label>Search</Label>
            <Input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <div className="flex-grow min-w-[180px]">
            <Label>Class</Label>
            <Select value={selectedClassId} onValueChange={setSelectedClassId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                {availableClasses.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-grow min-w-[180px]">
            <Label>Payment Mode</Label>
            <Select value={selectedPaymentMode} onValueChange={setSelectedPaymentMode}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Modes</SelectItem>
                {paymentModes.map((m) => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-grow min-w-[280px]">
            <Label>Date Range</Label>
            <DateRangePicker date={dateRange} onDateChange={setDateRange} />
          </div>
          <Button variant="ghost" onClick={clearFilters}>
            <X className="mr-2 h-4 w-4" />
            Clear
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Receipt #</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Mode</TableHead>
                  <TableHead>Recorded By</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {initialPayments.length > 0 ? (
                  initialPayments.map((p) => (
                    <TableRow key={p.payment_id}>
                      <TableCell>{formatDate(p.payment_date)}</TableCell>
                      <TableCell className="font-mono text-xs">{p.receipt_number || "N/A"}</TableCell>
                      <TableCell className="font-medium">{p.student_name}</TableCell>
                      <TableCell>{p.class_name || "N/A"}</TableCell>
                      <TableCell>₹{((p.amount_paid_paisa ?? 0) / 100).toFixed(2)}</TableCell>
                      <TableCell>{p.payment_mode}</TableCell>
                      <TableCell>{p.recorded_by}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            {p.receipt_number ? (
                              <DropdownMenuItem asChild>
                                <Link href={`/${preschoolId}/fees/receipts/${p.receipt_number}`}>
                                    View Receipt
                                </Link>
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem disabled>No Receipt</DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                      No payments found matching criteria.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => updateURL(currentPage - 1)}
                className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
            <PaginationItem>
              <span className="px-4 py-2 text-sm">
                Page {currentPage} of {totalPages}
              </span>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                onClick={() => updateURL(currentPage + 1)}
                className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}