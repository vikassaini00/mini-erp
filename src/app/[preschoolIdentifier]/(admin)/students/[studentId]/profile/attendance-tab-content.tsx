"use client";

import React, { useState,useMemo, useTransition } from 'react';
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { format, startOfMonth, getMonth, getYear } from 'date-fns';
import { getStudentMonthlyAttendanceAction } from '@/lib/actions/attendance/fetch-for-parent';
import type { DetailedAttendanceRecord, StudentAttendanceStatus } from '@/lib/types/studentTypes';
import type { AttendanceStatus } from '@/lib/types/attendanceTypes';
import { cn } from '@/lib/utils';

import { 
  type StudentMonthlyAttendanceRecord, 
} from '@/lib/types/studentTypes'; 

const statusBackgroundStyles: Record<AttendanceStatus, string> = {
  Present: 'bg-green-500',
  Absent: 'bg-red-500',
  Late: 'bg-yellow-500',
  Excused_Absent: 'bg-blue-500',
};
interface AttendanceTabProps {
  studentId: string;
  initialData: DetailedAttendanceRecord[]; 
  initialMonth: Date;
}

export function AttendanceTabContent({
  studentId,
  initialData = [],
  initialMonth
}: AttendanceTabProps) {
  const [currentMonth, setCurrentMonth] = useState<Date>(initialMonth);
  const [attendanceData, setAttendanceData] = useState<StudentMonthlyAttendanceRecord[]>(initialData);
  const [isPending, startTransition] = useTransition();

  const attendanceMap = useMemo(() => {
    return new Map<string, StudentAttendanceStatus>(
      attendanceData.map((record) => [record.attendance_date, record.status])
    );
  }, [attendanceData]);

  const handleMonthChange = (newDate: Date) => {
    const newMonthStart = startOfMonth(newDate);
    const month = getMonth(newMonthStart) + 1; // getMonth is 0-indexed
    const year = getYear(newMonthStart);

    if (newMonthStart.getTime() === startOfMonth(currentMonth).getTime()) return;

    setCurrentMonth(newMonthStart);
    startTransition(() => {
      getStudentMonthlyAttendanceAction(studentId, month, year)
        .then((data) => setAttendanceData(data))
        .catch(() => {
          setAttendanceData([]);
        });
    });
  };

  return (
    <Card>
      <CardHeader>
        <h3 className="text-lg font-semibold">Monthly Attendance</h3>
        {isPending && <p className="text-sm text-muted-foreground">Loading...</p>}
      </CardHeader>
      <CardContent className="flex justify-center">
        <Calendar
          month={currentMonth}
          onMonthChange={handleMonthChange}
          mode="single"
          className="p-0"
          classNames={{
            day_outside: "text-muted-foreground/30",
            day: "h-10 w-10 p-0 text-sm"
          }}
          components={{
            DayContent: ({ date }: { date: Date }) => {
              const dateString = format(date, 'yyyy-MM-dd');
              const status = attendanceMap.get(dateString);

              return (
                <div className="relative w-full h-full flex items-center justify-center">
                  {status && (
                    <span
                      className={cn(
                        "absolute top-0 right-0 h-full w-full rounded-md opacity-20",
                        statusBackgroundStyles[status]
                      )}
                    ></span>
                  )}
                  <span className="relative z-10">{format(date, 'd')}</span>
                </div>
              );
            },
          }}
        />
      </CardContent>
      <div className="p-4 border-t flex flex-wrap gap-x-4 gap-y-2 text-xs">
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-green-500"></span>Present</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-red-500"></span>Absent</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-yellow-500"></span>Late</div>
        <div className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-blue-500"></span>Excused</div>
      </div>
    </Card>
  );
}
