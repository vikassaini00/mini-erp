"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import StatusBadge from "@/components/shared/StatusBadge"; // Assuming you have this shared component
import { format } from "date-fns";
import type { AttendanceRecord } from "@/lib/types/attendanceTypes";

interface AttendanceHistoryClientProps {
  records: AttendanceRecord[];
}

export default function AttendanceHistoryClient({ records }: AttendanceHistoryClientProps) {
  if (records.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          No attendance records found.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Full Attendance History</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Check-in</TableHead>
                <TableHead>Check-out</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((record) => (
                <TableRow key={record.attendance_id}>
                  <TableCell className="font-medium">
                    {format(new Date(record.attendance_date + 'T00:00:00Z'), 'dd MMM, yyyy')}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={record.status} />
                  </TableCell>
                  <TableCell>{record.check_in_time || 'N/A'}</TableCell>
                  <TableCell>{record.check_out_time || 'N/A'}</TableCell>
                  <TableCell className="text-muted-foreground">{record.notes || '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}