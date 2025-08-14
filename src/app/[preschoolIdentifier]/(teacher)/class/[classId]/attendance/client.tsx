"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useActionState } from "react";
import {
  Save, Loader2, UserCheck, UserX, Clock3, ShieldCheck, AlertCircle, type LucideIcon
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

import {
  type StudentForAttendance,
  type AttendanceStatus,
  type SaveAttendanceFormState,
} from "@/lib/types/attendanceTypes";
import { saveAttendanceBatchAction } from '@/lib/actions/attendance'

interface AttendanceClientProps {
  preschoolId: string;
  classId: string;
  currentStaffId: string;
  initialAttendanceDate: string;
  formattedDate: string; // ✅ Server-formatted date string
  initialStudentsWithAttendance: StudentForAttendance[];
}

interface StudentAttendanceInput {
  status: AttendanceStatus | "";
  notes: string;
}

const statusStyles: Record<string, string> = {
  Present: "border-green-500 bg-green-50 dark:bg-green-900/30 dark:border-green-700",
  Absent: "border-red-500 bg-red-50 dark:bg-red-900/30 dark:border-red-700",
  Late: "border-yellow-500 bg-yellow-50 dark:bg-yellow-900/30 dark:border-yellow-700",
  Excused_Absent: "border-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:border-blue-700",
  "": "border-gray-300 dark:border-neutral-700",
};

const statusTextColors: Record<string, string> = {
  Present: "text-green-700 dark:text-green-300",
  Absent: "text-red-700 dark:text-red-300",
  Late: "text-yellow-700 dark:text-yellow-400",
  Excused_Absent: "text-blue-700 dark:text-blue-300",
};

export default function AttendanceClientPage({
  preschoolId,
  classId,
  currentStaffId,
  initialAttendanceDate,
  formattedDate,
  initialStudentsWithAttendance,
}: AttendanceClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const getSafeSearchParams = () => searchParams ?? new URLSearchParams();

  const [attendanceDate, setAttendanceDate] = useState(initialAttendanceDate);
  const [studentAttendanceInputs, setStudentAttendanceInputs] = useState<Record<string, StudentAttendanceInput>>({});

  useEffect(() => {
    const newInputs: Record<string, StudentAttendanceInput> = {};
    initialStudentsWithAttendance.forEach(student => {
      newInputs[student.student_id] = {
        status: (student.current_attendance_status as AttendanceStatus) || "",
        notes: student.current_attendance_notes || "",
      };
    });
    setAttendanceDate(initialAttendanceDate);
    setStudentAttendanceInputs(newInputs);
  }, [initialAttendanceDate, initialStudentsWithAttendance]);

  const initialFormState: SaveAttendanceFormState = { success: false, message: null, errors: [], fieldErrors: {} };
  const [state, formAction, isPending] = useActionState(saveAttendanceBatchAction, initialFormState);

  useEffect(() => {
    if (state.success) {
      toast.success(state.message || "Attendance saved successfully!");
    } else if (state.message || (Array.isArray(state.errors) && state.errors.length > 0)) {
      const msg = state.message || (Array.isArray(state.errors) ? state.errors.join(" ") : "") || "Failed to save attendance.";
      toast.error(msg, { duration: 5000 });
    }
  }, [state]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    const current = new URLSearchParams(getSafeSearchParams().toString());
    current.set("date", newDate);
    router.push(`${pathname}?${current.toString()}`, { scroll: false });
  };

  const handleStudentStatusChange = (studentId: string, status: AttendanceStatus) => {
    setStudentAttendanceInputs(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], status },
    }));
  };

  const handleStudentNotesChange = (studentId: string, notes: string) => {
    setStudentAttendanceInputs(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], notes },
    }));
  };

  const handleSubmitAttendance = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const attendancesToSubmit = Object.entries(studentAttendanceInputs)
      .filter(([, att]) => att.status !== "")
      .map(([student_id, att]) => ({
        student_id,
        status: att.status,
        notes: att.notes.trim() || null,
      }));

    if (attendancesToSubmit.length === 0) {
      toast.info("Please mark attendance for at least one student.");
      return;
    }

    const formData = new FormData();
    formData.append("preschool_id", preschoolId);
    formData.append("class_id", classId);
    formData.append("attendance_date", attendanceDate);
    formData.append("recorded_by_staff_id", currentStaffId);
    formData.append("attendances_json", JSON.stringify(attendancesToSubmit));

    formAction(formData);
  };

  const handleMarkAllAs = (status: AttendanceStatus) => {
    const newInputs: Record<string, StudentAttendanceInput> = {};
    initialStudentsWithAttendance.forEach(student => {
      newInputs[student.student_id] = {
        ...studentAttendanceInputs[student.student_id],
        status,
      };
    });
    setStudentAttendanceInputs(newInputs);
    toast.info(`All students marked as ${status.replace("_", " ")}`);
  };

  const attendanceSummary = useMemo(() => {
    const summary = { Present: 0, Absent: 0, Late: 0, Excused_Absent: 0, Not_Marked: 0 };
    initialStudentsWithAttendance.forEach(student => {
      const status = studentAttendanceInputs[student.student_id]?.status || "";
      if (summary[status as keyof typeof summary] !== undefined) {
        summary[status as keyof typeof summary]++;
      } else {
        summary.Not_Marked++;
      }
    });
    return summary;
  }, [studentAttendanceInputs, initialStudentsWithAttendance]);

  const attendanceOptions: { value: AttendanceStatus; label: string; icon: LucideIcon }[] = [
    { value: 'Present', label: 'Present', icon: UserCheck },
    { value: 'Absent', label: 'Absent', icon: UserX },
    { value: 'Late', label: 'Late', icon: Clock3 },
    { value: 'Excused_Absent', label: 'Excused', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6">
      <Card className="dark:bg-neutral-800/30">
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-xl">Mark Attendance</CardTitle>
              <CardDescription>For date: {formattedDate}</CardDescription>
            </div>
            <div className="w-full sm:w-fit max-w-xs">
              <Label htmlFor="attendance-date" className="sr-only">Attendance Date</Label>
              <Input id="attendance-date" type="date" value={attendanceDate} onChange={handleDateChange} className="text-sm h-9" />
            </div>
          </div>
        </CardHeader>

        {initialStudentsWithAttendance.length > 0 && (
          <CardContent className="pt-4 border-t dark:border-neutral-700">
            <div className="flex flex-wrap gap-2 mb-4">
              <Button size="sm" variant="outline" onClick={() => handleMarkAllAs("Present")}>Mark All Present</Button>
              <Button size="sm" variant="outline" onClick={() => handleMarkAllAs("Absent")}>Mark All Absent</Button>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mb-4">
              <span>Present: <strong className="text-green-600">{attendanceSummary.Present}</strong></span>
              <span>Absent: <strong className="text-red-600">{attendanceSummary.Absent}</strong></span>
              <span>Late: <strong className="text-yellow-600">{attendanceSummary.Late}</strong></span>
              <span>Excused: <strong className="text-blue-600">{attendanceSummary.Excused_Absent}</strong></span>
              {attendanceSummary.Not_Marked > 0 && (
                <span>Not Marked: <strong>{attendanceSummary.Not_Marked}</strong></span>
              )}
              <span>Total: <strong>{initialStudentsWithAttendance.length}</strong></span>
            </div>
          </CardContent>
        )}
      </Card>

      {initialStudentsWithAttendance.length > 0 ? (
        <form onSubmit={handleSubmitAttendance}>
          <div className="space-y-3">
            {initialStudentsWithAttendance.map(student => {
              const currentInput = studentAttendanceInputs[student.student_id] || { status: "", notes: "" };
              return (
                <Card key={student.student_id} className={cn("transition-all", statusStyles[currentInput.status])}>
                  <CardContent className="p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-[auto_1fr] md:grid-cols-[auto_1fr_200px] items-center gap-x-4 gap-y-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={student.profile_image_url || undefined} />
                        <AvatarFallback>{student.first_name?.[0]}{student.last_name?.[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className={cn("font-medium text-sm", statusTextColors[currentInput.status] || "text-foreground")}>
                          {student.first_name} {student.last_name}
                        </p>
                        {currentInput.status === "" && (
                          <p className="text-xs text-muted-foreground italic">Not marked</p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 justify-start sm:justify-center">
                      {attendanceOptions.map(option => (
                        <Button
                          key={option.value}
                          type="button"
                          variant={currentInput.status === option.value ? "default" : "outline"}
                          size="sm"
                          className={cn(
                            "text-xs h-8 px-2.5 py-1",
                            currentInput.status === option.value ? statusTextColors[option.value] : "text-muted-foreground"
                          )}
                          onClick={() => handleStudentStatusChange(student.student_id, option.value)}
                        >
                          <option.icon className="mr-1.5 h-3.5 w-3.5" />
                          {option.label}
                        </Button>
                      ))}
                    </div>
                    <div>
                      <Textarea
                        placeholder="Notes (e.g., reason, pickup time)"
                        value={currentInput.notes}
                        onChange={(e) => handleStudentNotesChange(student.student_id, e.target.value)}
                        rows={1}
                        className="text-xs min-h-[38px] resize-none"
                      />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <div className="flex justify-end mt-6">
            <Button type="submit" disabled={isPending} size="lg">
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving Attendance...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" /> Save All Attendance
                </>
              )}
            </Button>
          </div>
        </form>
      ) : (
        <Card>
          <CardContent className="p-10 text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No students are currently enrolled in this class.</p>
            <p className="text-xs text-muted-foreground mt-1">Please enroll students or contact an administrator.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
