"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getStudentMonthlyAttendanceAction } from '@/lib/actions/attendance';
import { type ChildInfoForLayout } from '@/lib/types/parentDashboardTypes';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';

const statusStyles: Record<string, string> = {
  Present: "bg-green-500",
  Absent: "bg-red-500",
  Late: "bg-yellow-500",
};

function AttendanceCalendar({ studentId }: { studentId: string }) {
  const [displayMonth, setDisplayMonth] = useState(new Date());
  const [records, setRecords] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchAttendance = async () => {
      const year = displayMonth.getFullYear();
      const month = displayMonth.getMonth() + 1;

      const data = await getStudentMonthlyAttendanceAction(studentId, month, year);

      // Assuming data is an array of { attendance_date: string; status: string }
      const recordMap: Record<string, string> = {};
      data.forEach((record: { attendance_date: string; status: string }) => {
        recordMap[record.attendance_date] = record.status;
      });

      setRecords(recordMap);
    };

    fetchAttendance();
  }, [studentId, displayMonth]);

  return (
    <Card>
      <CardContent className="p-2 sm:p-4">
        <Calendar
          month={displayMonth}
          onMonthChange={setDisplayMonth}
          components={{
            DayContent: ({ date }) => {
              const dateString = format(date, 'yyyy-MM-dd');
              const status = records[dateString];
              return (
                <div className="relative h-full w-full flex items-center justify-center">
                  {date.getDate()}
                  {status && (
                    <span
                      className={`absolute bottom-1 h-1.5 w-1.5 rounded-full ${
                        statusStyles[status] || 'bg-gray-400'
                      }`}
                    />
                  )}
                </div>
              );
            },
            CaptionLabel: () => (
              <div className="text-lg font-medium">
                {format(displayMonth, 'MMMM yyyy')}
              </div>
            ),
          }}
          className="w-full"
        />
      </CardContent>
    </Card>
  );
}

export default function AttendanceClientPage({
  childrenInfo,
}: {
  childrenInfo: ChildInfoForLayout[];
}) {
  const defaultTab = childrenInfo[0]?.student_id;
  const hasMultipleChildren = childrenInfo.length > 1;

  if (childrenInfo.length === 0) return <p>No students found.</p>;

  return (
    <>
      {hasMultipleChildren ? (
        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            {childrenInfo.map((child) => (
              <TabsTrigger key={child.student_id} value={child.student_id} className="gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarImage src={child.profile_image_url || ''} />
                  <AvatarFallback>{child.first_name?.[0]}</AvatarFallback>
                </Avatar>
                {child.first_name}
              </TabsTrigger>
            ))}
          </TabsList>

          {childrenInfo.map((child) => (
            <TabsContent key={child.student_id} value={child.student_id} className="mt-4">
              <AttendanceCalendar studentId={child.student_id} />
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <AttendanceCalendar studentId={childrenInfo[0].student_id} />
      )}
    </>
  );
}
