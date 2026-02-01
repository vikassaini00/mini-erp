'use client';

import type { VisitorHistoryEntry } from '@/lib/types/visitorType';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TimeDisplay } from '../../visitors-pass/_components/time-display'; // Re-using the time component

interface HistoryTableProps {
  history: VisitorHistoryEntry[];
}

export function HistoryTable({ history }: HistoryTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Visitor</TableHead>
            <TableHead>Meeting</TableHead>
            <TableHead>Check-in</TableHead>
            <TableHead>Check-out</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {history.length > 0 ? (
            history.map(entry => (
              <TableRow key={entry.id}>
                <TableCell>
                  <div className="font-medium">{entry.full_name}</div>
                  <div className="text-sm text-muted-foreground">{entry.phone_number}</div>
                </TableCell>
                <TableCell>{entry.person_to_meet}</TableCell>
                <TableCell><TimeDisplay isoTime={entry.check_in_time} /></TableCell>
                <TableCell>
                  {entry.check_out_time ? <TimeDisplay isoTime={entry.check_out_time} /> : '—'}
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant={entry.status === 'CheckedIn' ? 'default' : 'secondary'}>
                    {entry.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center">No visitor history found.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}