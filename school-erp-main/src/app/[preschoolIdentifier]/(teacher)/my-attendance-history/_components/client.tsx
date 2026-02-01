"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Download } from 'lucide-react';
import { format } from 'date-fns';
import { PaginationControls } from "@/components/ui/pagination-controls";
import type { PaginatedAttendanceRecord } from '@/lib/actions/staff/paginated_attendance';
import { CorrectionRequestDialog } from './CorrectionRequestDialog';

interface ClientProps {
    staffId: string;
    preschoolId: string;
    initialHistory: PaginatedAttendanceRecord[];
    totalCount: number;
    currentFilters: {
        limit: number;
        month: number;
        year: number;
        page: number;
    };
}

export function AttendanceHistoryClient({ staffId, preschoolId, initialHistory, totalCount, currentFilters }: ClientProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const getSafeSearchParams = () => searchParams ?? new URLSearchParams();
    
    const [selectedRows, setSelectedRows] = useState<string[]>([]); // Uses attendance_date as the unique ID
    const [selectedRecordForCorrection, setSelectedRecordForCorrection] = useState<PaginatedAttendanceRecord | null>(null);

    // This single function handles all navigation changes (filters, page size, and page number).
    // It updates the URL, which triggers the server to refetch the correct data.
    const handleNavigation = (key: 'month' | 'year' | 'limit' | 'page', value: string | number) => {
        const params = new URLSearchParams(getSafeSearchParams().toString());
        params.set(key, String(value));
        
        // When any filter is changed, we should always go back to the first page.
        if (key !== 'page') {
            params.set('page', '1');
        }
        
        router.push(`${pathname}?${params.toString()}`);
    };

    // This effect clears the user's selection whenever the data reloads
    // (e.g., when they change page or filters).
    useEffect(() => {
        setSelectedRows([]);
    }, [initialHistory]);

    const handleSelectAll = (checked: boolean | 'indeterminate') => {
        if (checked) {
            setSelectedRows(initialHistory.map(rec => rec.attendance_date));
        } else {
            setSelectedRows([]);
        }
    };

    const handleRowSelect = (date: string) => {
        setSelectedRows(prev => prev.includes(date) ? prev.filter(d => d !== date) : [...prev, date]);
    };
    
    const handleExportCsv = () => {
        const selectedData = initialHistory.filter(rec => selectedRows.includes(rec.attendance_date));
        if (selectedData.length === 0) return;

        const headers = ["Date", "Status", "Check In", "Check Out", "Working Hours"];
        const csvRows = selectedData.map(r => [
            r.attendance_date,
            r.status,
            r.check_in_time || 'N/A',
            r.check_out_time || 'N/A',
            r.working_hours.toFixed(2)
        ].join(','));

        const csvContent = [headers.join(','), ...csvRows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `attendance_export_${currentFilters.year}-${currentFilters.month}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const months = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: new Date(0, i).toLocaleString('default', { month: 'long' }) }));
    const years = [new Date().getFullYear(), new Date().getFullYear() - 1];
    const pageSizes = [10, 15, 20, 30];
    const totalPages = Math.ceil(totalCount / currentFilters.limit);

    return (
        <Card>
            <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <CardTitle>Attendance Log ({totalCount} records)</CardTitle>
                <div className="flex flex-wrap items-center gap-2">
                    <Select value={currentFilters.month.toString()} onValueChange={(val) => handleNavigation('month', val)}>
                        <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
                        <SelectContent>{months.map(m => <SelectItem key={m.value} value={m.value.toString()}>{m.label}</SelectItem>)}</SelectContent>
                    </Select>
                    <Select value={currentFilters.year.toString()} onValueChange={(val) => handleNavigation('year', val)}>
                        <SelectTrigger className="w-[100px]"><SelectValue /></SelectTrigger>
                        <SelectContent>{years.map(y => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}</SelectContent>
                    </Select>
                    <Select value={currentFilters.limit.toString()} onValueChange={(val) => handleNavigation('limit', val)}>
                        <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
                        <SelectContent>{pageSizes.map(s => <SelectItem key={s} value={s.toString()}>Show {s}</SelectItem>)}</SelectContent>
                    </Select>
                    {selectedRows.length > 0 && (
                        <Button onClick={handleExportCsv} variant="outline" size="sm">
                            <Download className="mr-2 h-4 w-4" /> Export {selectedRows.length}
                        </Button>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                <div className="border rounded-lg">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[50px]"><Checkbox checked={selectedRows.length === initialHistory.length && initialHistory.length > 0} onCheckedChange={handleSelectAll} /></TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Check-in</TableHead>
                                <TableHead>Check-out</TableHead>
                                <TableHead className="text-right">Working Hours</TableHead>
                                <TableHead className="text-center">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {initialHistory.length > 0 ? initialHistory.map(record => {
                                const isShortHours = record.working_hours > 0 && record.working_hours < 9;
                                return (
                                <TableRow key={record.attendance_date} data-state={selectedRows.includes(record.attendance_date) ? "selected" : undefined}>
                                    <TableCell><Checkbox checked={selectedRows.includes(record.attendance_date)} onCheckedChange={() => handleRowSelect(record.attendance_date)} /></TableCell>
                                    <TableCell className="font-medium">{format(new Date(record.attendance_date), 'EEE, dd MMM yyyy')}</TableCell>
                                    <TableCell>{record.status}</TableCell>
                                    <TableCell>{record.check_in_time || '--:--'}</TableCell>
                                    <TableCell>{record.check_out_time || '--:--'}</TableCell>
                                    <TableCell className={`text-right font-semibold ${isShortHours ? 'text-red-500' : ''}`}>
                                        {record.working_hours > 0 ? `${record.working_hours.toFixed(2)} hrs` : '—'}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <Button variant="outline" size="sm" onClick={() => setSelectedRecordForCorrection(record)}>
                                            Request Correction
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            )}) : (
                                <TableRow><TableCell colSpan={7} className="h-24 text-center">No attendance records found for this period.</TableCell></TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
                <div className="flex justify-center pt-4">
                    <PaginationControls
                        currentPage={currentFilters.page}
                        totalPages={totalPages}
                        onPageChangeAction={(page) => handleNavigation('page', page)}
                    />
                </div>
            </CardContent>
             {selectedRecordForCorrection && (
                <CorrectionRequestDialog 
                    record={selectedRecordForCorrection} 
                    onOpenChange={() => setSelectedRecordForCorrection(null)}
                    preschoolId={preschoolId}
                    staffId={staffId}
                />
            )}
        </Card>
    );
}