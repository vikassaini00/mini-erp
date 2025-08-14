//src/app/[preschoolIdentifier]/(admin)/fees/list/_components/FeeDuesFilters.tsx

"use client";

import React, { useState, useMemo, useEffect, useCallback, useTransition, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MoreHorizontal, Search, Filter, X, User, Receipt, Mail, Printer } from "lucide-react";
import { format } from "date-fns";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { waiveFeeDue } from "@/lib/actions/fees";
import {sendFeeReminder } from '@/lib/actions/fees/dues/send-reminder';
import { debounce } from "@/lib/utils";
import { type AdminFeeDueItem } from "@/lib/types/feeTypes";

// --- Helper Functions ---

/**
 * Converts an integer amount in paisa to a formatted INR currency string.
 * @param paisa - The amount in the smallest currency unit (integer).
 * @returns A formatted currency string, e.g., "₹1,200.00".
 */
const formatToRupees = (paisa: number | null | undefined): string => {
  if (paisa === null || paisa === undefined) {
    return "₹0.00";
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(paisa / 100);
};

// --- Type Definitions ---

type DueStatus = "Due" | "Paid" | "Waived" | "Overdue" | "Partially Paid";
export interface ClassFilterItem { id: string; name: string; }

interface ManageFeeDuesClientProps {
  preschoolId: string;
  initialDues: AdminFeeDueItem[]; // This now expects integers for money
  availableClasses: ClassFilterItem[];
  totalCount: number;
  currentFilters: {
    query?: string;
    classId?: string;
    status?: string;
    dueDateStart?: string;
    dueDateEnd?: string;
  };
}

// --- Main Component ---

export default function ManageFeeDuesClientPage({
  preschoolId, initialDues, availableClasses, totalCount, currentFilters
}: ManageFeeDuesClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { query, classId, status, dueDateStart, dueDateEnd } = currentFilters;

  const [searchTerm, setSearchTerm] = useState(query || '');
  const [selectedClassId, setSelectedClassId] = useState(classId || 'all');
  const [selectedStatus, setSelectedStatus] = useState<string>(status || 'all');
  const [dateRange, setDateRange] = useState({ start: dueDateStart || '', end: dueDateEnd || '' });
  const [isActionPending, startTransition] = useTransition();
  const isInitialRender = useRef(true);

  const updateURL = useCallback(() => {
    const params = new URLSearchParams();
    if (searchTerm) params.set('query', searchTerm);
    if (selectedClassId && selectedClassId !== 'all') params.set('classId', selectedClassId);
    if (selectedStatus && selectedStatus !== 'all') params.set('status', selectedStatus);
    if (dateRange.start) params.set('dueDateStart', dateRange.start);
    if (dateRange.end) params.set('dueDateEnd', dateRange.end);
    params.set('page', '1');
    router.replace(`${pathname}?${params.toString()}`);
  }, [searchTerm, selectedClassId, selectedStatus, dateRange, router, pathname]);
  
  const debouncedUpdateURL = useMemo(() => debounce(updateURL, 500), [updateURL]);

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false; return;
    }
    debouncedUpdateURL();
  }, [searchTerm, selectedClassId, selectedStatus, dateRange, debouncedUpdateURL]);

  const hasActiveFilters = searchTerm || (selectedClassId !== 'all') || (selectedStatus !== 'all') || dateRange.start || dateRange.end;
  const clearFilters = () => {
    setSearchTerm('');
    setSelectedClassId('all');
    setSelectedStatus('all');
    setDateRange({ start: '', end: '' });
    router.replace(pathname ?? '/');

  };

  const getStatusBadgeVariant = (status: DueStatus): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'Paid': return "default";
      case 'Partially Paid': return 'outline'; // A yellow/orange would be better
      case 'Due': return "secondary";
      case 'Overdue': return "destructive";
      case 'Waived': return "outline";
      default: return "outline";
    }
  };

  const handleSendReminder = (due: AdminFeeDueItem) => {
    startTransition(async () => {
      toast.info(`Sending reminder for ${due.student_name}...`);
      
      // Call the functional server action with the required parameters
      const result = await sendFeeReminder(due.due_id);
      
      if (result.success) {
        toast.success("Reminder Sent", {
          description: result.message,
        });
      } else {
        toast.error("Failed to Send", {
          description: result.error ?? "An unknown error occurred.",
        });
      }
    });
  };

  const handleWaiveFee = (dueId: string, feeName: string) => {
    if (confirm(`Are you sure you want to waive this fee: "${feeName}"? This action cannot be undone.`)) {
      startTransition(async () => {
        const result = await waiveFeeDue(preschoolId, dueId);
        if (result.success) toast.success(result.message); else toast.error(result.message ?? "An error occurred.");
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Student Fee Dues</h1>
          <p className="text-muted-foreground">Track all due and paid student fees ({totalCount} relevant dues).</p>
        </div>
        <Link href={`/${preschoolId}/fees/payments/new`}>
          <Button><Receipt className="mr-2 h-4 w-4" /> Record a Payment</Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between py-4">
          <CardTitle className="text-lg flex items-center gap-2"><Filter className="h-5 w-5"/> Filters</CardTitle>
          {hasActiveFilters && <Button onClick={clearFilters} variant="ghost" size="sm"><X className="mr-1 h-4 w-4" /> Clear All</Button>}
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 items-end gap-4">
          <div><Label htmlFor="search-dues">Search</Label><div className="relative mt-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input id="search-dues" placeholder="Student Name, Fee..." className="pl-10 w-full" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}/></div></div>
          <div><Label htmlFor="class-filter-dues">Class</Label><Select value={selectedClassId} onValueChange={setSelectedClassId}><SelectTrigger id="class-filter-dues" className="mt-1"><SelectValue placeholder="All Classes" /></SelectTrigger><SelectContent><SelectItem value="all">All Classes</SelectItem>{availableClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
          <div><Label htmlFor="status-filter-dues">Status</Label><Select value={selectedStatus} onValueChange={setSelectedStatus}><SelectTrigger id="status-filter-dues" className="mt-1"><SelectValue placeholder="All Statuses" /></SelectTrigger><SelectContent><SelectItem value="all">All Statuses</SelectItem>{(["Due", "Paid", "Waived", "Overdue", "Partially Paid"] as DueStatus[]).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></div>
          <div className="grid grid-cols-2 gap-2">
            <div><Label htmlFor="due-date-start">Due From</Label><Input id="due-date-start" type="date" value={dateRange.start} onChange={e => setDateRange(prev => ({...prev, start: e.target.value}))} /></div>
            <div><Label htmlFor="due-date-end">Due To</Label><Input id="due-date-end" type="date" value={dateRange.end} onChange={e => setDateRange(prev => ({...prev, end: e.target.value}))} /></div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader><CardTitle>Fee Dues List</CardTitle></CardHeader>
        <CardContent>
            <div className="border rounded-lg overflow-x-auto">
            <Table>
                <TableHeader>
                  <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Class</TableHead>
                      <TableHead>Fee Description</TableHead>
                      <TableHead>Due Ref #</TableHead>
                      <TableHead className="text-right">Amount Payable</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                {initialDues && initialDues.length > 0 ? (
                    initialDues.map((due) => {
                        const isPayable = due.status === 'Due' || due.status === 'Overdue' || due.status === 'Partially Paid';
                        return (
                        <TableRow key={due.due_id}>
                            <TableCell className="font-medium">{due.student_name}</TableCell>
                            <TableCell>{due.class_name || "N/A"}</TableCell>
                            <TableCell>{due.fee_component_name}</TableCell>
                            <TableCell>{due.due_reference_number || "N/A"}</TableCell>
                            {/* ✅ THE FIX: Using the formatter for the integer-based paisa value */}
                            <TableCell className="text-right font-semibold">
                              {formatToRupees(due.total_amount_payable)}
                            </TableCell>
                            <TableCell>{format(new Date(due.due_date), "dd MMM yyyy")}</TableCell>
                            {/* ✅ The status is now reliable, coming directly from the RPC function */}
                            <TableCell><Badge variant={getStatusBadgeVariant(due.status)}>{due.status}</Badge></TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 p-0" disabled={isActionPending}>
                                            <span className="sr-only">Open menu</span>
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                        <DropdownMenuItem asChild><Link href={`/${preschoolId}/students/${due.student_id}/fees`}><User className="mr-2 h-4 w-4" /> View Student Ledger</Link></DropdownMenuItem> 
                                        {isPayable && (<DropdownMenuItem asChild><Link href={`/${preschoolId}/fees/payments/new?studentId=${due.student_id}&dueIds=${due.due_id}`}><Receipt className="mr-2 h-4 w-4" /> Record Payment</Link></DropdownMenuItem>)}
                                        {due.status === 'Paid' && due.payment_id_for_receipt && (<DropdownMenuItem onClick={() => alert(`Printing receipt for payment ID: ${due.payment_id_for_receipt}`)}><Printer className="mr-2 h-4 w-4" /> View/Print Receipt</DropdownMenuItem>)}
                                        <DropdownMenuSeparator />
                                        {isPayable && (<DropdownMenuItem
      onClick={() => handleSendReminder(due)} // Pass the whole 'due' object
      disabled={isActionPending}
      className="cursor-pointer" // Add cursor-pointer for better UX
    >
      <Mail className="mr-2 h-4 w-4" /> Send Reminder
    </DropdownMenuItem>)}
                                        {isPayable && (<DropdownMenuItem onClick={() => handleWaiveFee(due.due_id, due.fee_component_name)} className="text-destructive focus:text-destructive" disabled={isActionPending}><X className="mr-2 h-4 w-4" /> Waive This Due</DropdownMenuItem>)}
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
    </div>
  );
}