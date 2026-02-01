"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { debounce } from "@/lib/utils";
import { type AdminFeeDueListItem, type ClassFilterItem } from "@/lib/types/feeTypes";
import { PaginationControls } from "@/components/ui/pagination-controls";

import { FeeDuesHeader } from './_components/FeeDuesHeader';
import { FeeDuesFilters } from './_components/FeeDuesFilters';
import { FeeDuesTable } from './_components/FeeDuesTable';

interface ClientProps {
  preschoolId: string;
  dues: AdminFeeDueListItem[];
  totalCount: number;
  availableClasses: ClassFilterItem[];
  currentFilters: {
    query?: string;
    classId?: string;
    status?: string;
  };
}

const RECORDS_PER_PAGE = 10;

export default function FeeDuesClientPage({
  preschoolId,
  dues,
  totalCount,
  availableClasses,
  currentFilters,
}: ClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const safeParams = searchParams ?? new URLSearchParams();
  const currentPage = Number(safeParams.get("page")) || 1;

  const [searchTerm, setSearchTerm] = useState(currentFilters.query || '');
  const [classFilter, setClassFilter] = useState(currentFilters.classId || 'all');
  const [statusFilter, setStatusFilter] = useState(currentFilters.status || 'all');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  
  const isInitialRender = useRef(true);

  const updateURLWithFilters = useCallback(() => {
    const params = new URLSearchParams();
    if (searchTerm) params.set('query', searchTerm);
    if (classFilter && classFilter !== 'all') params.set('classId', classFilter);
    if (statusFilter && statusFilter !== 'all') params.set('status', statusFilter);
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  }, [searchTerm, classFilter, statusFilter, router, pathname]);

  const debouncedUpdateURL = useMemo(() => debounce(updateURLWithFilters, 500), [updateURLWithFilters]);
  
  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }
    debouncedUpdateURL();
  }, [searchTerm, classFilter, statusFilter, debouncedUpdateURL]);

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(safeParams.toString());
    params.set('page', page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  const totalPages = Math.ceil(totalCount / RECORDS_PER_PAGE);

  useEffect(() => {
    setSelectedRows([]);
  }, [dues]);

  const handleRowSelect = (dueId: string) => {
    setSelectedRows(prev => 
      prev.includes(dueId) 
        ? prev.filter(id => id !== dueId)
        : [...prev, dueId]
    );
  };

  const handleSelectAll = (checked: boolean | 'indeterminate') => {
    if (checked) {
      setSelectedRows(dues.map(due => due.due_id));
    } else {
      setSelectedRows([]);
    }
  };

  const handleExportCsv = () => {
    const selectedDues = dues.filter(due => selectedRows.includes(due.due_id));
    if (selectedDues.length === 0) return;

    const headers = ["Student Name", "Class", "Fee Description", "Due Date", "Status", "Amount (INR)"];
    const csvRows = selectedDues.map(due => [
      `"${due.student_name.replace(/"/g, '""')}"`,
      `"${(due.class_name || 'N/A').replace(/"/g, '""')}"`,
      `"${due.fee_component_name.replace(/"/g, '""')}"`,
      format(new Date(due.due_date), "yyyy-MM-dd"),
      due.status,
      (due.total_amount_payable / 100).toFixed(2)
    ].join(','));

    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `fee_dues_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <FeeDuesHeader preschoolId={preschoolId} />
      <FeeDuesFilters
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        classFilter={classFilter}
        setClassFilter={setClassFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        availableClasses={availableClasses}
        selectedRowCount={selectedRows.length}
        onExport={handleExportCsv}
      />
      <FeeDuesTable
        dues={dues}
        preschoolId={preschoolId}
        totalCount={totalCount}
        currentPage={currentPage}
        selectedRows={selectedRows}
        onRowSelect={handleRowSelect}
        onSelectAll={handleSelectAll}
      />
      <div className="flex justify-center pt-4">
        <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChangeAction={handlePageChange}
        />
      </div>
    </div>
  );
}