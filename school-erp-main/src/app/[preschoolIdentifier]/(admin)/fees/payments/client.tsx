"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { type DateRange } from "react-day-picker";
import { Pagination, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

// Refactored Component Imports
import { PaymentHistoryHeader } from "./_components/PaymentHistoryHeader";
import { PaymentHistoryFilters } from "./_components/PaymentHistoryFilters";
import { PaymentHistoryTable } from "./_components/PaymentHistoryTable";

// --- Type Definitions ---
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

const debounce = <F extends (...args: any[]) => any>(func: F, waitFor: number) => {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<F>): Promise<ReturnType<F>> =>
    new Promise(resolve => {
      clearTimeout(timeout);
      timeout = setTimeout(() => resolve(func(...args)), waitFor);
    });
};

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
  

  const getSafeSearchParams = () => searchParams ?? new URLSearchParams();
  const currentPage = Number(getSafeSearchParams().get("page") || "1");
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);


  // --- All State is Managed Here ---
  const [searchTerm, setSearchTerm] = useState(currentFilters.query || "");
  const [selectedClassId, setSelectedClassId] = useState(currentFilters.classId || "all");
  const [selectedPaymentMode, setSelectedPaymentMode] = useState(currentFilters.paymentMode || "all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => {
    return currentFilters.dateStart ? { from: new Date(currentFilters.dateStart), to: currentFilters.dateEnd ? new Date(currentFilters.dateEnd) : undefined } : undefined;
  });
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const isInitialRender = useRef(true);

  // --- All Handlers are Managed Here ---

  const updateURL = useCallback((page = 1) => {
    const params = new URLSearchParams(getSafeSearchParams().toString());
    if (searchTerm) params.set("query", searchTerm); else params.delete("query");
    if (selectedClassId && selectedClassId !== "all") params.set("classId", selectedClassId); else params.delete("classId");
    if (selectedPaymentMode && selectedPaymentMode !== "all") params.set("paymentMode", selectedPaymentMode); else params.delete("paymentMode");
    if (dateRange?.from) params.set("dateStart", format(dateRange.from, "yyyy-MM-dd")); else params.delete("dateStart");
    if (dateRange?.to) params.set("dateEnd", format(dateRange.to, "yyyy-MM-dd")); else params.delete("dateEnd");
    params.set("page", String(page));
    router.replace(`${pathname}?${params.toString()}`);
  }, [searchTerm, selectedClassId, selectedPaymentMode, dateRange, pathname, router, searchParams]);

  const debouncedUpdateURL = useMemo(() => debounce(() => updateURL(1), 500), [updateURL]);

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }
    debouncedUpdateURL();
  }, [searchTerm, selectedClassId, selectedPaymentMode, dateRange, debouncedUpdateURL]);

  const clearFilters = () => router.replace(pathname ?? "/");
  const paymentModes = ["Cash", "Bank Transfer", "UPI", "Cheque", "Card", "Online Gateway"];

  useEffect(() => { setSelectedRows([]); }, [initialPayments]);

  const handleRowSelect = (id: string) => {
    setSelectedRows(prev => prev.includes(id) ? prev.filter(rowId => rowId !== id) : [...prev, id]);
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectedRows(checked ? initialPayments.map(p => p.payment_id) : []);
  };

  // ✅ THE FIX: The `handleExport` function is now defined in this component's scope.
  const handleExport = () => {
    const dataToExport = initialPayments.filter(p => selectedRows.includes(p.payment_id));
    if (dataToExport.length === 0) return;
    const headers = ["Date", "Receipt #", "Student", "Class", "Amount (INR)", "Mode", "Recorded By"];
    const csvRows = dataToExport.map(p => [
      format(new Date(p.payment_date), "yyyy-MM-dd"),
      `"${p.receipt_number || 'N/A'}"`,
      `"${p.student_name.replace(/"/g, '""')}"`,
      `"${p.class_name || 'N/A'}"`,
      (p.amount_paid_paisa / 100).toFixed(2),
      p.payment_mode,
      `"${p.recorded_by.replace(/"/g, '""')}"`
    ].join(','));
    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `payment_history_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <div className="space-y-6">
      {/* The Header is a simple display component */}
      <PaymentHistoryHeader totalCount={totalCount} />

      {/* The Filters component receives all filter state and the export functionality */}
      <PaymentHistoryFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        selectedClassId={selectedClassId}
        setSelectedClassId={setSelectedClassId}
        selectedPaymentMode={selectedPaymentMode}
        setSelectedPaymentMode={setSelectedPaymentMode}
        dateRange={dateRange}
        setDateRange={setDateRange}
        availableClasses={availableClasses}
        paymentModes={paymentModes}
        onClearFilters={clearFilters}
        hasActiveFilters={!!(currentFilters.query || currentFilters.classId || currentFilters.paymentMode || currentFilters.dateStart)}
        selectedRowCount={selectedRows.length}
        onExport={handleExport}
      />

      {/* The Table component receives data and selection handlers */}
      <PaymentHistoryTable
        preschoolId={preschoolId}
        payments={initialPayments}
        selectedRows={selectedRows}
        onRowSelect={handleRowSelect}
        onSelectAll={handleSelectAll}
      />

      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem><PaginationPrevious onClick={() => updateURL(currentPage - 1)} className={currentPage === 1 ? "pointer-events-none opacity-50" : ""} /></PaginationItem>
            <PaginationItem><span className="px-4 py-2 text-sm">Page {currentPage} of {totalPages}</span></PaginationItem>
            <PaginationItem><PaginationNext onClick={() => updateURL(currentPage + 1)} className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""} /></PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}