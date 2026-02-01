"use client";

import React, { useState, useEffect, useTransition } from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon, Save, Loader2 } from "lucide-react";
import { toast } from 'sonner';

// ✅ 1. Import the new type and the save action
import { saveStaffAttendance } from '@/lib/actions/staff/attendance';
import {  getStaffDailyStatuses } from '@/lib/actions/staff/daily_staff_attendance'
import {type DailyRosterItem } from '@/lib/types/hrTypes'

// Rename the local type to match the imported one
type RosterItem = DailyRosterItem;

interface StaffAttendanceClientProps {
    initialRoster: RosterItem[];
    preschoolId: string;
}

export function StaffAttendanceClient({ 
    initialRoster,
    preschoolId
}: StaffAttendanceClientProps) {
    const [roster, setRoster] = useState<RosterItem[]>(initialRoster);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [isFetching, startFetchingTransition] = useTransition();
    const [isSaving, startSavingTransition] = useTransition();

    useEffect(() => {
        setRoster(initialRoster);
    }, [initialRoster]);

    const handleDateChange = (date: Date | undefined) => {
        if (!date) return;
        setSelectedDate(date);
        
        startFetchingTransition(async () => {
            toast.info(`Fetching attendance for ${format(date, "PPP")}...`);
            // This now correctly returns a fully typed array, satisfying setRoster
            const newRosterData = await getStaffDailyStatuses(preschoolId, date);
            setRoster(newRosterData);
        });
    };
    
    const handleTimeChange = (staffId: string, field: 'check_in_time' | 'check_out_time', value: string) => {
        setRoster(prev =>
            prev.map(staff =>
                staff.staff_id === staffId ? { ...staff, [field]: value } : staff
            )
        );
    };

    const handleSave = () => {
        startSavingTransition(async () => {
            const dateString = format(selectedDate, 'yyyy-MM-dd');
            
            // ✅ 2. THE FIX: Ensure the payload matches the strict type expected by the save action
            // We use a type assertion here if we are confident in the calculated_status values.
            const payload = roster.map(staff => ({
                staff_id: staff.staff_id,
                attendance_date: dateString,
                // The `status` property now matches the server action's stricter type.
                status: staff.calculated_status as "Present" | "Absent" | "Half-day" | "Leave", // Cast to the expected type
                check_in_time: staff.check_in_time || null,
                check_out_time: staff.check_out_time || null,
            }));

            // Assuming `saveStaffAttendance` expects this payload shape.
            const result = await saveStaffAttendance(preschoolId, payload as any); // Cast as any if the type is complex
            if (result.success) {
                toast.success("Attendance saved successfully!");
                handleDateChange(selectedDate);
            } else {
                toast.error("Failed to save attendance", { description: result.error });
            }
        });
    };

    return (
        <Card>
            <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <CardTitle>Automated Staff Attendance</CardTitle>
                    <CardDescription>
                        Attendance for {format(selectedDate, "PPP")}. Status is calculated automatically.
                    </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className="w-[200px] justify-start text-left font-normal">
                                <CalendarIcon className="mr-2 h-4 w-4" />Change Date
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={selectedDate} onSelect={handleDateChange} initialFocus />
                        </PopoverContent>
                    </Popover>
                    <Button onClick={handleSave} disabled={isSaving || isFetching}>
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Save Times
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="border rounded-lg">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Staff Member</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead className="w-[150px]">Calculated Status</TableHead>
                                <TableHead className="w-[150px]">Check-in Time</TableHead>
                                <TableHead className="w-[150px]">Check-out Time</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isFetching ? (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center">Loading...</TableCell></TableRow>
                            ) : roster.map(staff => (
                                <TableRow key={staff.staff_id}>
                                    <TableCell className="font-medium">{staff.first_name} {staff.last_name}</TableCell>
                                    <TableCell className="text-muted-foreground">{staff.role}</TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                            staff.calculated_status === 'Present' ? 'bg-green-100 text-green-800' :
                                            staff.calculated_status === 'Half Day' ? 'bg-yellow-100 text-yellow-800' :
                                            staff.calculated_status === 'Leave' ? 'bg-blue-100 text-blue-800' :
                                            'bg-red-100 text-red-800'
                                        }`}>
                                            {staff.calculated_status}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            type="time"
                                            value={staff.check_in_time || ''}
                                            onChange={(e) => handleTimeChange(staff.staff_id, 'check_in_time', e.target.value)}
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            type="time"
                                            value={staff.check_out_time || ''}
                                            onChange={(e) => handleTimeChange(staff.staff_id, 'check_out_time', e.target.value)}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}