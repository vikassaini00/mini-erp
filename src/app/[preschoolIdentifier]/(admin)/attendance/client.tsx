// src/app/[preschoolIdentifier]/(admin)/attendance/client.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, CheckCircle, XCircle, UserMinus, Clock, Edit, Save, XIcon, Loader2, AlertCircle, Filter, UserCircle } from "lucide-react";
import { format, parseISO } from "date-fns"; // For date formatting
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

import {
  type ClassBasicInfoForAdmin,
  type StudentAttendanceRecordForAdmin,
  type AttendanceStatus,
  type UpdateAttendanceFormState,
} from "@/lib/types/attendanceTypes";
import { adminUpdateStudentAttendanceAction } from "@/lib/actions/attendance";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface AttendanceManagementClientProps {
  preschoolId: string;
  adminStaffId: string; // Admin's staff_id for recording who made changes
  initialClasses: ClassBasicInfoForAdmin[];
  initialSelectedClassId?: string;
  initialSelectedDate: string; // YYYY-MM-DD
  initialAttendanceData: StudentAttendanceRecordForAdmin[];
}

// Define styles for different attendance statuses
const statusStyles: Record<string, string> = {
  Present: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  Absent: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  Late: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  Excused_Absent: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
};
const statusIcons: Record<string, React.ElementType> = {
  Present: CheckCircle, Absent: XCircle, Late: Clock, Excused_Absent: UserMinus,
};


export default function AttendanceManagementClient({
  preschoolId, adminStaffId, initialClasses,
  initialSelectedClassId, initialSelectedDate, initialAttendanceData,
}: AttendanceManagementClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedDate, setSelectedDate] = useState<Date>(parseISO(initialSelectedDate)); // Store as Date object
  const [selectedClassId, setSelectedClassId] = useState<string | undefined>(initialSelectedClassId);
  const [attendanceRecords, setAttendanceRecords] = useState<StudentAttendanceRecordForAdmin[]>(initialAttendanceData);
  const [isLoading] = useState(false); // For overall loading if needed for client-side fetch

  // Editing state for individual records
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<AttendanceStatus | null>(null);
  const [editNotes, setEditNotes] = useState<string>("");

  const initialFormState: UpdateAttendanceFormState = { success: false };
  const [updateState, formAction, isUpdatePending] = useActionState(adminUpdateStudentAttendanceAction, initialFormState);

  useEffect(() => {
    console.log("[ADMIN_ATTENDANCE_CLIENT] Props updated. Date:", initialSelectedDate, "Class:", initialSelectedClassId, "Records:", initialAttendanceData.length);
    setSelectedDate(parseISO(initialSelectedDate));
    setSelectedClassId(initialSelectedClassId);
    setAttendanceRecords(initialAttendanceData);
  }, [initialSelectedClassId, initialSelectedDate, initialAttendanceData]);
  
  useEffect(() => {
    if (updateState && (updateState.success || updateState.message)) {
        if (updateState.success && updateState.updatedRecord) {
            toast.success(updateState.message || "Attendance updated.");
            setAttendanceRecords(prev => prev.map(r => 
                r.student_id === updateState.updatedRecord!.student_id ? updateState.updatedRecord! : r
            ));
            setEditingRecordId(null); // Exit edit mode
        } else if (!updateState.success && updateState.message) {
            toast.error(updateState.message || "Failed to update attendance.");
        }
    }
  }, [updateState]);


  const handleFilterChange = () => {
    const safeParams = searchParams ?? new URLSearchParams();
    const newParams = new URLSearchParams(safeParams.toString());

    if (selectedClassId) newParams.set("classId", selectedClassId); else newParams.delete("classId");
    newParams.set("date", format(selectedDate, "yyyy-MM-dd"));
    router.push(`${pathname}?${newParams.toString()}`, { scroll: false });
  };

  const startEdit = (record: StudentAttendanceRecordForAdmin) => {
    setEditingRecordId(record.student_id);
    setEditStatus(record.status);
    setEditNotes(record.notes || "");
  };

  const cancelEdit = () => {
    setEditingRecordId(null);
  };

  const saveEdit = (studentId: string) => {
    const formData = new FormData();
    formData.append("preschool_id", preschoolId);
    formData.append("class_id", selectedClassId!); // classId must be selected to reach here
    formData.append("student_id", studentId);
    formData.append("attendance_date", format(selectedDate, "yyyy-MM-dd"));
    formData.append("status", editStatus || ""); // Send empty if null to be handled by action
    formData.append("notes", editNotes);
    formData.append("recorded_by_staff_id", adminStaffId);
    const existingRecord = attendanceRecords.find(r => r.student_id === studentId);
    if(existingRecord?.attendance_id) {
        formData.append("attendance_id", existingRecord.attendance_id);
    }
    formAction(formData);
  };

  const attendanceOptions: AttendanceStatus[] = ['Present', 'Absent', 'Late', 'Excused_Absent'];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Manage Student Attendance</CardTitle>
          <CardDescription>Select a class and date to view or modify attendance records.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-grow sm:flex-none sm:w-auto">
            <Label htmlFor="class-select">Class</Label>
            <Select value={selectedClassId || ""} onValueChange={setSelectedClassId} disabled={initialClasses.length === 0}>
              <SelectTrigger id="class-select" className="w-full sm:w-[280px] mt-1">
                <SelectValue placeholder="Select a class..." />
              </SelectTrigger>
              <SelectContent>
                {initialClasses.map(c => (
                  <SelectItem key={c.class_id} value={c.class_id}>{c.name}</SelectItem>
                ))}
                {initialClasses.length === 0 && <SelectItem value="no_classes_available" disabled>No classes available</SelectItem>}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-grow sm:flex-none sm:w-auto">
            <Label htmlFor="date-select-trigger">Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button id="date-select-trigger" variant={"outline"} className={cn("w-full sm:w-[280px] justify-start text-left font-normal mt-1", !selectedDate && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={selectedDate} onSelect={(date) => date && setSelectedDate(date)} initialFocus disabled={(date) => date > new Date() || date < new Date("2000-01-01")} /></PopoverContent>
            </Popover>
          </div>
          <Button onClick={handleFilterChange} disabled={!selectedClassId || !selectedDate || isLoading} className="w-full sm:w-auto h-10">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Filter className="mr-2 h-4 w-4" />} Load Attendance
          </Button>
        </CardContent>
      </Card>

      {isLoading && <div className="text-center p-10"><Loader2 className="h-8 w-8 animate-spin text-primary mx-auto"/> <p className="text-muted-foreground mt-2">Loading attendance data...</p></div>}

      {!isLoading && selectedClassId && selectedDate && (
        attendanceRecords.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>
                Attendance for: {initialClasses.find(c => c.class_id === selectedClassId)?.name || "Selected Class"}
            </CardTitle>
            <CardDescription>
                Date: {format(selectedDate, "PPP")} - {attendanceRecords.length} student(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[200px]">Student</TableHead>
                  <TableHead className="w-[150px]">Status</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="w-[120px] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendanceRecords.map(record => {
                  const Icon = statusIcons[record.status!] || UserCircle;
                  return (
                  <TableRow key={record.student_id} className={editingRecordId === record.student_id ? "bg-muted/50 dark:bg-neutral-700/30" : ""}>
                    <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={record.profile_image_url || undefined} />
                                <AvatarFallback>{record.student_name?.[0]?.toUpperCase()}</AvatarFallback>
                            </Avatar>
                            {record.student_name}
                        </div>
                    </TableCell>
                    <TableCell>
                      {editingRecordId === record.student_id ? (
                        <Select value={editStatus || ""} onValueChange={(val) => setEditStatus(val as AttendanceStatus)}>
                            <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Set status..."/></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">- Not Marked -</SelectItem>
                                {attendanceOptions.map(opt => <SelectItem key={opt} value={opt}>{opt.replace('_', ' ')}</SelectItem>)}
                            </SelectContent>
                        </Select>
                      ) : (
                        <Badge variant="outline" className={cn("text-xs", statusStyles[record.status!] || "")}>
                          <Icon className="mr-1.5 h-3.5 w-3.5"/>
                          {record.status ? record.status.replace('_', ' ') : "Not Marked"}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {editingRecordId === record.student_id ? (
                        <Textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Add notes..." rows={1} className="text-xs min-h-[36px]"/>
                      ) : (
                        <p className="text-xs text-muted-foreground truncate max-w-xs" title={record.notes || ""}>{record.notes || "-"}</p>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {editingRecordId === record.student_id ? (
                        <div className="flex gap-1 justify-end">
                          <Button size="sm" onClick={() => saveEdit(record.student_id)} disabled={isUpdatePending}>
                            {isUpdatePending ? <Loader2 className="h-3 w-3 animate-spin"/> : <Save className="h-3 w-3"/>}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={cancelEdit}><XIcon className="h-3 w-3"/></Button>
                        </div>
                      ) : (
                        <Button variant="outline" size="sm" onClick={() => startEdit(record)}>
                          <Edit className="mr-1 h-3 w-3" /> Edit
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )})}
              </TableBody>
            </Table>
            </div>
          </CardContent>
        </Card>
        ) : (
            <Card>
                <CardContent className="p-10 text-center">
                    <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4"/>
                    <p className="text-muted-foreground">No students found for this class to display attendance.</p>
                    <p className="text-xs text-muted-foreground mt-1">Ensure students are enrolled in this class.</p>
                </CardContent>
            </Card>
        )
      )}
      {!isLoading && selectedClassId && selectedDate && initialAttendanceData.length === 0 && (
        <Card>
            <CardContent className="p-10 text-center text-muted-foreground">
                Attendance has not been marked for this class on {format(selectedDate, "PPP")}, or no students were present.
            </CardContent>
        </Card>
      )}
    </div>
  );
}