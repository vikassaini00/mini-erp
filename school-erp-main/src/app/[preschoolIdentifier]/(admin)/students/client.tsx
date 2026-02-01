"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Papa from 'papaparse';
import { toast } from 'sonner';

import type { StudentListItem } from "@/lib/types/studentTypes";
import type { ClassFilterItem } from "@/lib/types/feeTypes";

// Import the smaller, presentational components
import { StudentFilters, ALL_CLASSES_VALUE, ALL_STATUSES_VALUE } from "./_components/StudentFilters";
import { StudentTable } from "./_components/StudentTable";
import { StudentPagination } from "./_components/StudentPagination";

// A small debounce helper, can be moved to a utils file
function debounce<F extends (...args: any[]) => void>(func: F, waitFor: number) {
    let timeout: NodeJS.Timeout;
    return (...args: Parameters<F>): void => {
        clearTimeout(timeout);
        timeout = setTimeout(() => func(...args), waitFor);
    };
}

const STUDENTS_PER_PAGE = 15;

interface ManageStudentsClientProps {
  preschoolId: string;
  initialStudents: StudentListItem[];
  availableClasses: ClassFilterItem[];
  totalCount: number;
}

export default function ManageStudentsClientPage({
  preschoolId,
  initialStudents,
  availableClasses,
  totalCount,
}: ManageStudentsClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const getSafeSearchParams = () => searchParams ?? new URLSearchParams();
  const safeParams = getSafeSearchParams();


  // --- STATE MANAGEMENT ---
  const [searchTerm, setSearchTerm] = useState(safeParams.get("query") || "");
  const [classFilter, setClassFilter] = useState(safeParams.get("class") || ALL_CLASSES_VALUE);
  const [statusFilter, setStatusFilter] = useState(safeParams.get("status") || ALL_STATUSES_VALUE);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());

  // --- URL & FILTER LOGIC ---
  const updateUrl = useCallback((newParams: URLSearchParams) => {
      router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
  }, [router, pathname]);

  const debouncedUpdateUrl = useMemo(() => debounce(updateUrl, 500), [updateUrl]);

  useEffect(() => {
    // This effect handles the debounced search input
    const params = new URLSearchParams(safeParams.toString());
    if (searchTerm.trim()) {
      params.set('query', searchTerm.trim());
    } else {
      params.delete('query');
    }
    params.delete('page'); // Reset to page 1 on search
    debouncedUpdateUrl(params);
  }, [searchTerm, searchParams, debouncedUpdateUrl]);

  const handleFilterChange = (key: 'class' | 'status', value: string) => {
    if (key === 'class') setClassFilter(value);
    if (key === 'status') setStatusFilter(value);
    
    const params = new URLSearchParams(safeParams.toString());
    if (value !== ALL_CLASSES_VALUE && value !== ALL_STATUSES_VALUE) {
        params.set(key, value);
    } else {
        params.delete(key);
    }
    params.delete('page'); // Reset to page 1 on filter change
    updateUrl(params);
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setClassFilter(ALL_CLASSES_VALUE);
    setStatusFilter(ALL_STATUSES_VALUE);
    router.push(pathname ?? "/", { scroll: false });
  };
  
  const hasActiveFilters =
    !!safeParams.get("query") || !!safeParams.get("class") || !!safeParams.get("status");

  // --- PAGINATION LOGIC ---
  const currentPage = Number(safeParams.get("page")) || 1;
  const totalPages = Math.ceil(totalCount / STUDENTS_PER_PAGE);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    const params = new URLSearchParams(safeParams.toString());
    params.set('page', page.toString());
    updateUrl(params);
  };
  
  // --- CHECKBOX & EXPORT LOGIC ---
  const handleSelectAll = (checked: boolean) => {
    setSelectedRows(checked ? new Set(initialStudents.map(s => s.student_id)) : new Set());
  };
  const handleRowSelect = (studentId: string, checked: boolean) => {
    const newSelected = new Set(selectedRows);
    checked ? newSelected.add(studentId) : newSelected.delete(studentId);
    setSelectedRows(newSelected);
  };
  
  const handleExportCSV = () => {
    if (selectedRows.size === 0) {
      toast.warning("Please select at least one student to export.");
      return;
    }
    
    toast.info(`Exporting ${selectedRows.size} student(s)...`);
    
    const dataToExport = initialStudents
      .filter(student => selectedRows.has(student.student_id))
      .map(student => ({
        "Student ID": student.student_id,
        "First Name": student.first_name,
        "Last Name": student.last_name,
        "Date of Birth": student.date_of_birth,
        "Class": student.class_name || 'N/A',
        "Status": student.status,
      }));

    const csv = Papa.unparse(dataToExport);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `student_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Student Management</h1>
        <p className="text-muted-foreground">View, add, and manage student records ({totalCount} total students found).</p>
      </div>

      <StudentFilters
        searchTerm={searchTerm}
        onSearchTermChange={setSearchTerm}
        classFilter={classFilter}
        onClassFilterChange={(value) => handleFilterChange('class', value)}
        statusFilter={statusFilter}
        onStatusFilterChange={(value) => handleFilterChange('status', value)}
        availableClasses={availableClasses}
        hasActiveFilters={hasActiveFilters}
        onClearAllFilters={clearAllFilters}
        selectedRowCount={selectedRows.size}
        totalStudentCount={totalCount}
        onExportClick={handleExportCSV}
      />

      {/* ✅ The action bar div has been REMOVED from here */}

      <StudentTable
        preschoolId={preschoolId}
        students={initialStudents}
        selectedRows={selectedRows}
        onSelectAll={handleSelectAll}
        onRowSelect={handleRowSelect}
        hasActiveFilters={hasActiveFilters}
        onClearAllFilters={clearAllFilters}
      />
      
      <StudentPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
}