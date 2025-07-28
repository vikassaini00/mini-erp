"use client";

import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { type MonthlyAttendanceRecord } from '@/lib/types/attendanceTypes';
import { CorrectionRequestDialog } from './CorrectionRequestDialog';
import { format } from 'date-fns';

interface TableProps {
    attendanceHistory: MonthlyAttendanceRecord[];
    isLoading: boolean;
    preschoolId: string;
    staffId: string;
}

export function AttendanceTable({ attendanceHistory, isLoading, preschoolId, staffId }: TableProps) {
    const [selectedRecord, setSelectedRecord] = useState<MonthlyAttendanceRecord | null>(null);

    if (isLoading) {
        return <div className="text-center p-8">Loading history...</div>;
    }
    if (attendanceHistory.length === 0) {
        return <div className="text-center p-8 text-muted-foreground">No records found for this month.</div>;
    }

    return (
        <>
            <div className="border rounded-lg">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Check-in</TableHead>
                            <TableHead>Check-out</TableHead>
                            <TableHead className="text-right">Working Hours</TableHead>
                            <TableHead className="text-center">Action</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {attendanceHistory.map((record) => {
                            const isShortHours = record.working_hours > 0 && record.working_hours < 9;
                            return (
                                <TableRow key={record.attendance_date}>
                                    <TableCell className="font-medium">{format(new Date(record.attendance_date), 'EEE, dd MMM yyyy')}</TableCell>
                                    <TableCell>{record.status}</TableCell>
                                    <TableCell>{record.check_in_time || '--:--'}</TableCell>
                                    <TableCell>{record.check_out_time || '--:--'}</TableCell>
                                    <TableCell className={`text-right font-semibold ${isShortHours ? 'text-red-500' : ''}`}>
                                        {record.working_hours > 0 ? `${record.working_hours.toFixed(2)} hrs` : '—'}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <Button variant="outline" size="sm" onClick={() => setSelectedRecord(record)}>
                                            Request Correction
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </div>
            {selectedRecord && (
                <CorrectionRequestDialog 
                    record={selectedRecord} 
                    onOpenChange={() => setSelectedRecord(null)}
                    preschoolId={preschoolId}
                    staffId={staffId}
                />
            )}
        </>
    );
}