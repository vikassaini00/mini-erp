'use client';
import Link from 'next/link';
import { format } from 'date-fns';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FeeDuesTableActions } from './FeeDuesTableActions';
import type { AdminFeeDueListItem } from "@/lib/types/feeTypes";

type DueStatus = AdminFeeDueListItem['status'];

const getStatusBadgeVariant = (status: DueStatus): "default" | "secondary" | "destructive" | "outline" => {
  switch (status) {
    case 'Paid': return "default";
    case 'Partially Paid': return 'outline';
    case 'Due': return "secondary";
    case 'Overdue': return "destructive";
    case 'Waived': return "outline";
    default: return "secondary";
  }
};

const formatCurrency = (paisa: number | null | undefined): string => {
  if (paisa === null || paisa === undefined) return "₹0.00";
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(paisa / 100);
};

interface FeeDuesTableProps {
  dues: AdminFeeDueListItem[];
  preschoolId: string;
  totalCount: number;
  currentPage: number;
  selectedRows: string[];
  onRowSelect: (dueId: string) => void;
  onSelectAll: (checked: boolean | 'indeterminate') => void;
}

const RECORDS_PER_PAGE = 10;

export function FeeDuesTable({
  dues,
  preschoolId,
  totalCount,
  currentPage,
  selectedRows,
  onRowSelect,
  onSelectAll,
}: FeeDuesTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Fee Dues ({totalCount} records found)</CardTitle>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="border-t">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">
                  <Checkbox 
                    checked={selectedRows.length > 0 && selectedRows.length === dues.length}
                    onCheckedChange={(checked) => onSelectAll(!!checked)}
                    aria-label="Select all rows on this page"
                  />
                </TableHead>
                <TableHead className="w-[60px]">S.No.</TableHead>
                <TableHead>Student / Class</TableHead>
                <TableHead>Fee Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dues.length > 0 ? (
                dues.map((due, index) => (
                  <TableRow key={due.due_id} data-state={selectedRows.includes(due.due_id) ? "selected" : undefined}>
                    <TableCell>
                      <Checkbox 
                        checked={selectedRows.includes(due.due_id)}
                        onCheckedChange={() => onRowSelect(due.due_id)}
                        aria-label={`Select row for ${due.student_name}`}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{(currentPage - 1) * RECORDS_PER_PAGE + index + 1}</TableCell>
                    <TableCell className="font-medium">
                      <Link href={`/${preschoolId}/students/${due.student_id}/fees`} className="hover:underline">{due.student_name}</Link>
                      <div className="text-xs text-muted-foreground">{due.class_name || 'N/A'}</div>
                    </TableCell>
                    <TableCell>{due.fee_component_name}</TableCell>
                    <TableCell className="text-right font-semibold">{formatCurrency(due.total_amount_payable)}</TableCell>
                    <TableCell>{format(new Date(due.due_date), "dd MMM yyyy")}</TableCell>
                    <TableCell><Badge variant={getStatusBadgeVariant(due.status)}>{due.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <FeeDuesTableActions due={due} preschoolId={preschoolId} />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">No fee dues found for the selected filters.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}