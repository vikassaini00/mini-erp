"use client";

import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { type LeaveApplication } from '@/lib/types/hrTypes';

// Type for applications that includes the joined leave type name
type ApplicationWithTypeName = LeaveApplication & {
  leave_type: { name: string; };
};

interface MyApplicationsTableProps {
  applications: ApplicationWithTypeName[];
}

export function MyApplicationsTable({ applications }: MyApplicationsTableProps) {
  const getStatusVariant = (status: string | null): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'Pending': return 'secondary';
      case 'Approved': return 'default';
      case 'Rejected': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Leave Type</TableHead>
            <TableHead>Dates</TableHead>
            <TableHead>Days</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.length > 0 ? (
            applications.map(app => (
              <TableRow key={app.id}>
                <TableCell className="font-medium">{app.leave_type?.name || 'N/A'}</TableCell>
                <TableCell>{format(new Date(app.start_date), 'dd MMM yy')} - {format(new Date(app.end_date), 'dd MMM yy')}</TableCell>
                <TableCell>{(new Date(app.end_date).getTime() - new Date(app.start_date).getTime()) / (1000 * 3600 * 24) + 1}</TableCell>
                <TableCell><Badge variant={getStatusVariant(app.status)}>{app.status}</Badge></TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow><TableCell colSpan={4} className="h-24 text-center">You have not submitted any leave applications.</TableCell></TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}