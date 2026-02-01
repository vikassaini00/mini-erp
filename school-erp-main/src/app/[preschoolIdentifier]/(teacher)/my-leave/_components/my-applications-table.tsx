"use client";

import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { type LeaveApplication } from '@/lib/types/hrTypes';

interface MyApplicationsTableProps {
  applications: LeaveApplication[];
}

export function MyApplicationsTable({ applications }: MyApplicationsTableProps) {
  const getStatusVariant = (status: string) => {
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
            <TableHead>Dates</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {applications.length > 0 ? (
            applications.map(app => (
              <TableRow key={app.id}>
                <TableCell>{format(new Date(app.start_date), 'dd/MM/yy')} - {format(new Date(app.end_date), 'dd/MM/yy')}</TableCell>
                <TableCell><Badge variant={getStatusVariant(app.status)}>{app.status}</Badge></TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow><TableCell colSpan={2} className="h-24 text-center">You have not submitted any leave applications.</TableCell></TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}