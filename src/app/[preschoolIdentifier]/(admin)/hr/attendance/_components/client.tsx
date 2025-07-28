"use client";

import { useState, useEffect, useTransition } from 'react';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { toast } from 'sonner';

// Import the necessary types and server actions
import { type StaffWithAttendance, type MutableStaffRosterItem } from '@/lib/types/hrTypes';
import { getStaffAttendanceByDate, saveStaffAttendance } from '@/lib/actions/staff/attendance';

interface StaffAttendanceClientProps {
    initialRoster: StaffWithAttendance[];
    preschoolId: string;
}

export function StaffAttendanceClient({ 
    initialRoster,
    preschoolId
}: StaffAttendanceClientProps) {
    // State for the mutable roster that the user can edit
    const [roster, setRoster] = useState<MutableStaffRosterItem[]>([]);
    // State for the currently selected date, defaulting to today
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    // Transitions to manage loading states for fetching and saving
    const [isFetching, startFetchingTransition] = useTransition();
    const [isSaving, startSavingTransition] = useTransition();

    // This effect runs whenever the initial roster from the server changes.
    // It transforms the prop data into a mutable state that the form can use.
    useEffect(() => {
        setRoster(initialRoster.map(staff => ({
            ...staff,
            status: staff.attendance?.status as MutableStaffRosterItem['status'] || 'Present',
            check_in_time: staff.attendance?.check_in_time || '',
            check_out_time: staff.attendance?.check_out_time || '',
        })));
    }, [initialRoster]);

    // This function is called when the user selects a new date in the calendar.
    const handleDateChange = (date: Date | undefined) => {
        if (!date) return;

        setSelectedDate(date);
        
        // Use a transition to fetch new data without blocking the UI
        startFetchingTransition(async () => {
            const dateString = format(date, 'yyyy-MM-dd');
            toast.info(`Fetching attendance for ${format(date, "PPP")}...`);
            
            // Call the server action directly to get the new roster
            const newRosterData = await getStaffAttendanceByDate(preschoolId, dateString);
            
            // Update the local state with the newly fetched data
            setRoster(newRosterData.map(staff => ({
                ...staff,
                status: staff.attendance?.status as MutableStaffRosterItem['status'] || 'Present',
                check_in_time: staff.attendance?.check_in_time || '',
                check_out_time: staff.attendance?.check_out_time || '',
            })));
        });
    };
    
    // This function updates a single staff member's record in the local state.
    const handleRosterChange = (staffId: string, field: keyof MutableStaffRosterItem, value: string) => {
        setRoster(prev =>
            prev.map(staff =>
                staff.staff_id === staffId ? { ...staff, [field]: value } : staff
            )
        );
    };

    // This function sends the current state of the roster to the server to be saved.
    const handleSave = () => {
        startSavingTransition(async () => {
            const dateString = format(selectedDate, 'yyyy-MM-dd');
            const payload = roster.map(staff => ({
                staff_id: staff.staff_id,
                attendance_date: dateString,
                status: staff.status,
                check_in_time: staff.status !== 'Absent' ? staff.check_in_time : null,
                check_out_time: staff.status !== 'Absent' ? staff.check_out_time : null,
            }));

            const result = await saveStaffAttendance(preschoolId, payload);
            if (result.success) {
                toast.success("Attendance saved successfully!");
            } else {
                toast.error("Failed to save attendance", { description: result.error });
            }
        });
    };

    return (
        <Card>
            <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                    <CardTitle>Attendance Roster</CardTitle>
                    <p className="text-muted-foreground text-sm">Attendance for: {format(selectedDate, "PPP")}</p>
                </div>
                <div className="flex items-center gap-2">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className="w-[200px] justify-start text-left font-normal">
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                Change Date
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                            <Calendar mode="single" selected={selectedDate} onSelect={handleDateChange} initialFocus />
                        </PopoverContent>
                    </Popover>
                    <Button onClick={handleSave} disabled={isSaving || isFetching}>
                        {isSaving ? 'Saving...' : 'Save Attendance'}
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
                                <TableHead className="w-[150px]">Status</TableHead>
                                <TableHead className="w-[150px]">Check-in</TableHead>
                                <TableHead className="w-[150px]">Check-out</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isFetching ? (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center">Loading...</TableCell></TableRow>
                            ) : roster.length > 0 ? (
                                roster.map(staff => (
                                    <TableRow key={staff.staff_id}>
                                        <TableCell className="font-medium">{staff.first_name} {staff.last_name}</TableCell>
                                        <TableCell className="text-muted-foreground">{staff.role}</TableCell>
                                        <TableCell>
                                            <Select value={staff.status} onValueChange={(value) => handleRosterChange(staff.staff_id, 'status', value)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Present">Present</SelectItem>
                                                    <SelectItem value="Absent">Absent</SelectItem>
                                                    <SelectItem value="Half-day">Half-day</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </TableCell>
                                        <TableCell>
                                            <Input
                                                type="time"
                                                value={staff.check_in_time || ''}
                                                onChange={(e) => handleRosterChange(staff.staff_id, 'check_in_time', e.target.value)}
                                                disabled={staff.status === 'Absent'}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Input
                                                type="time"
                                                value={staff.check_out_time || ''}
                                                onChange={(e) => handleRosterChange(staff.staff_id, 'check_out_time', e.target.value)}
                                                disabled={staff.status === 'Absent'}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center">No staff records found for this date.</TableCell></TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}