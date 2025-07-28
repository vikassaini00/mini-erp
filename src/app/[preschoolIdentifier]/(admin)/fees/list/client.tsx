"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MoreHorizontal, Receipt, Search, User, Printer, Mail, X, Download } from "lucide-react";
import { format } from "date-fns";
import { debounce } from "@/lib/utils";
import { type AdminFeeDueListItem, type ClassFilterItem } from "@/lib/types/feeTypes";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { Checkbox } from "@/components/ui/checkbox";

// --- Helper Functions ---

const formatCurrency = (paisa: number | null | undefined): string => {
  if (paisa === null || paisa === undefined) return "₹0.00";
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(paisa / 100);
};

type DueStatus = AdminFeeDueListItem['status'];

const getStatusBadgeVariant = (status: DueStatus): "default" | "secondary" | "destructive" | "outline" => {
  switch (status) {
    case 'Paid': return "default";
    case 'Partially Paid': return 'outline';
    case 'Due': return "secondary";
    case 'Overdue': return "destructive";
    case 'Waived': return "outline";
    default: return "secondary";
  }
};

// --- Main Component ---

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
  const currentPage = Number(searchParams.get('page')) || 1;

  // State for filters, selection
  const [searchTerm, setSearchTerm] = useState(currentFilters.query || '');
  const [classFilter, setClassFilter] = useState(currentFilters.classId || 'all');
  const [statusFilter, setStatusFilter] = useState(currentFilters.status || 'all');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  
  const isInitialRender = useRef(true);

  // Function to update the URL when filters change
  const updateURLWithFilters = useCallback(() => {
    const params = new URLSearchParams(); // Start with fresh params
    if (searchTerm) params.set('query', searchTerm);
    if (classFilter && classFilter !== 'all') params.set('classId', classFilter);
    if (statusFilter && statusFilter !== 'all') params.set('status', statusFilter);
    params.set('page', '1'); // Always reset to page 1 on filter change
    router.replace(`${pathname}?${params.toString()}`);
  }, [searchTerm, classFilter, statusFilter, router, pathname]);

  const debouncedUpdateURL = useMemo(() => debounce(updateURLWithFilters, 500), [updateURLWithFilters]);
  
  // Effect to trigger URL update when filter state changes
  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }
    debouncedUpdateURL();
  }, [searchTerm, classFilter, statusFilter, debouncedUpdateURL]);

  // Function to handle page changes from the pagination component
  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

  const totalPages = Math.ceil(totalCount / RECORDS_PER_PAGE);

  // Clear selection when data changes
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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Student Fee Dues</h1>
          <p className="text-muted-foreground">Manage, track, and take action on all student fee invoices.</p>
        </div>
        <div className="flex items-center gap-2">
            <Button asChild variant="outline"><Link href={`/${preschoolId}/fees/summaries`}>View Summaries</Link></Button>
            <Button asChild><Link href={`/${preschoolId}/fees/payments/new`}><Receipt className="mr-2 h-4 w-4" /> Record a Payment</Link></Button>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Filters</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by Student or Fee..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <Select value={classFilter} onValueChange={setClassFilter}>
            <SelectTrigger><SelectValue placeholder="Filter by Class" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              {availableClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger><SelectValue placeholder="Filter by Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Due">Due</SelectItem>
              <SelectItem value="Overdue">Overdue</SelectItem>
              <SelectItem value="Partially Paid">Partially Paid</SelectItem>
              <SelectItem value="Paid">Paid</SelectItem>
              <SelectItem value="Waived">Waived</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <div className="flex items-center justify-between">
                <CardTitle>Fee Dues ({totalCount} records found)</CardTitle>
                {selectedRows.length > 0 && (
                  <Button onClick={handleExportCsv} variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export {selectedRows.length} Selected
                  </Button>
                )}
            </div>
        </CardHeader>
        <CardContent className="p-0">
            <div className="border rounded-lg overflow-x-auto">
            <Table>
                <TableHeader>
                  <TableRow>
                      <TableHead className="w-[50px]">
                        <Checkbox 
                          checked={selectedRows.length === dues.length && dues.length > 0}
                          onCheckedChange={handleSelectAll}
                          aria-label="Select all rows on this page"
                        />
                      </TableHead>
                      <TableHead className="w-[60px]">S.No.</TableHead>
                      <TableHead>Student / Class</TableHead>
                      <TableHead>Fee Description</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                {dues.length > 0 ? (
                    dues.map((due, index) => {
                        const isPayable = due.status === 'Due' || due.status === 'Overdue' || due.status === 'Partially Paid';
                        return (
                            <TableRow 
                              key={due.due_id}
                              data-state={selectedRows.includes(due.due_id) ? "selected" : undefined}
                            >
                                <TableCell>
                                  <Checkbox 
                                    checked={selectedRows.includes(due.due_id)}
                                    onCheckedChange={() => handleRowSelect(due.due_id)}
                                    aria-label={`Select row for ${due.student_name}`}
                                  />
                                </TableCell>
                                <TableCell className="font-medium">{(currentPage - 1) * RECORDS_PER_PAGE + index + 1}</TableCell>
                                <TableCell className="font-medium">
                                  <Link href={`/${preschoolId}/students/${due.student_id}/fees`} className="hover:underline">{due.student_name}</Link>
                                  <div className="text-xs text-muted-foreground">{due.class_name || 'N/A'}</div>
                                </TableCell>
                                <TableCell>{due.fee_component_name}</TableCell>
                                <TableCell className="text-right font-semibold">{formatCurrency(due.total_amount_payable)}</TableCell>
                                <TableCell>{format(new Date(due.due_date), "dd MMM yyyy")}</TableCell>
                                <TableCell><Badge variant={getStatusBadgeVariant(due.status)}>{due.status}</Badge></TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem asChild><Link href={`/${preschoolId}/students/${due.student_id}/fees`}><User className="mr-2 h-4 w-4" /> View Student Ledger</Link></DropdownMenuItem>
                                            {isPayable && (<DropdownMenuItem asChild><Link href={`/${preschoolId}/fees/payments/new?dueIds=${due.due_id}`}><Receipt className="mr-2 h-4 w-4" /> Record Payment</Link></DropdownMenuItem>)}
                                            {due.status === 'Paid' && due.payment_id_for_receipt && (<DropdownMenuItem onClick={() => alert(`Printing receipt for payment ID: ${due.payment_id_for_receipt}`)}><Printer className="mr-2 h-4 w-4" /> View/Print Receipt</DropdownMenuItem>)}
                                            <DropdownMenuSeparator />
                                            {isPayable && (<DropdownMenuItem><Mail className="mr-2 h-4 w-4" /> Send Reminder</DropdownMenuItem>)}
                                            {isPayable && (<DropdownMenuItem className="text-destructive focus:text-destructive"><X className="mr-2 h-4 w-4" /> Waive This Due</DropdownMenuItem>)}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        );
                    })
                ) : (
                    <TableRow>
                        <TableCell colSpan={8} className="h-24 text-center">No fee dues found for the selected filters.</TableCell>
                    </TableRow>
                )}
                </TableBody>
            </Table>
            </div>
        </CardContent>
      </Card>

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