'use client';

import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import type { ActiveVisitor } from '@/lib/types/visitorType';
import type { RowSelectionState } from '@tanstack/react-table';

interface TableToolbarProps {
  allVisitors: ActiveVisitor[];
  rowSelection: RowSelectionState;
}

export function TableToolbar({ allVisitors, rowSelection }: TableToolbarProps) {
  const selectedVisitorIds = Object.keys(rowSelection).filter(id => rowSelection[id]);

  const handleExport = () => {
    if (selectedVisitorIds.length === 0) return;

    const selectedVisitors = allVisitors.filter(v => selectedVisitorIds.includes(v.id));

    const headers = ['Name', 'Phone', 'Check-in Time', 'Meeting Person'];
    const csvContent = [
      headers.join(','),
      ...selectedVisitors.map(v => [
        `"${v.full_name}"`,
        `"${v.phone_number}"`,
        `"${new Date(v.check_in_time).toLocaleString()}"`,
        `"${v.person_to_meet ? `${v.person_to_meet.first_name} ${v.person_to_meet.last_name}` : 'N/A'}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `visitor_export_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex-1 text-sm text-muted-foreground">
        {selectedVisitorIds.length} of {allVisitors.length} row(s) selected.
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={handleExport}
        disabled={selectedVisitorIds.length === 0}
      >
        <Download className="mr-2 h-4 w-4" />
        Export Selected
      </Button>
    </div>
  );
}