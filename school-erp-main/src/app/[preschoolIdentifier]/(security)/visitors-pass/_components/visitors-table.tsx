'use client';

import type { ActiveVisitor } from '@/lib/types/visitorType';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TimeDisplay } from './time-display';
import { LogOut } from 'lucide-react';
import type { RowSelectionState } from '@tanstack/react-table';

interface VisitorsTableProps {
  visitors: ActiveVisitor[];
  isCheckingOut: boolean;
  onCheckout: (visitorId: string) => void;
  rowSelection: RowSelectionState;
  setRowSelection: React.Dispatch<React.SetStateAction<RowSelectionState>>;
}

export function VisitorsTable({
  visitors,
  isCheckingOut,
  onCheckout,
  rowSelection,
  setRowSelection,
}: VisitorsTableProps) {
  const handleSelectAll = (checked: boolean | 'indeterminate') => {
    const newSelection: RowSelectionState = {};
    if (checked === true) { // Only select all if explicitly true
      visitors.forEach(v => { newSelection[v.id] = true; });
    }
    setRowSelection(newSelection);
  };

  const selectedCount = Object.keys(rowSelection).filter(id => rowSelection[id]).length;
  const isAllSelected = selectedCount === visitors.length && visitors.length > 0;
  const isSomeSelected = selectedCount > 0 && selectedCount < visitors.length;

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[50px]">
              <Checkbox
                // ✅ FIX: The 'checked' prop now handles the 'indeterminate' state
                // and defaults to false if isAllSelected is not true.
                checked={isAllSelected ? true : (isSomeSelected ? 'indeterminate' : false)}
                onCheckedChange={handleSelectAll}
                aria-label="Select all rows"
              />
            </TableHead>
            <TableHead>Visitor</TableHead>
            <TableHead>Meeting</TableHead>
            <TableHead>Check-in Time</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visitors.length > 0 ? (
            visitors.map(visitor => (
              <TableRow key={visitor.id} data-state={rowSelection[visitor.id] && 'selected'}>
                <TableCell>
                  <Checkbox
                    // ✅ FIX: Use the double-bang (!!) operator to guarantee a boolean.
                    // `!!undefined` becomes `false`. `!!true` remains `true`.
                    checked={!!rowSelection[visitor.id]}
                    onCheckedChange={(checked) => {
                      setRowSelection(prev => {
                        const newSelection = { ...prev };
                        if (checked) {
                          newSelection[visitor.id] = true;
                        } else {
                          delete newSelection[visitor.id]; // Clean up state
                        }
                        return newSelection;
                      });
                    }}
                    aria-label={`Select row for ${visitor.full_name}`}
                  />
                </TableCell>
                <TableCell>
                  <div className="font-medium">{visitor.full_name}</div>
                  <div className="text-sm text-muted-foreground">{visitor.phone_number}</div>
                </TableCell>
                <TableCell>{visitor.person_to_meet ? `${visitor.person_to_meet.first_name} ${visitor.person_to_meet.last_name}` : 'N/A'}</TableCell>
                <TableCell>
                  <TimeDisplay isoTime={visitor.check_in_time} />
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => onCheckout(visitor.id)} disabled={isCheckingOut}>
                      <LogOut className="mr-2 h-4 w-4"/> Check Out
                  </Button>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center">No visitors currently on-site.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}