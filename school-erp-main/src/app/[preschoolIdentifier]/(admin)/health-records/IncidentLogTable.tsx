"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import type { IncidentReport } from "@/lib/types/healthTypes";

interface IncidentLogTableProps {
  data: IncidentReport[];
  preschoolIdentifier: string;
}

export function IncidentLogTable({ data, preschoolIdentifier }: IncidentLogTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Student</TableHead>
          <TableHead>Incident / Record</TableHead>
          <TableHead>Type</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.length > 0 ? (
          data.map((log) => (
            <TableRow key={log.health_record_id}>
              <TableCell>{new Date(log.record_date).toLocaleDateString()}</TableCell>
              <TableCell className="font-medium">
                <Link
                  href={`/${preschoolIdentifier}/students/${log.student_id}/profile?tab=health`}
                  className="hover:underline"
                >
                  {log.student_name}
                </Link>
              </TableCell>
              <TableCell>{log.title}</TableCell>
              <TableCell>{log.record_type}</TableCell>
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={4} className="h-24 text-center">
              No incidents have been logged.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
