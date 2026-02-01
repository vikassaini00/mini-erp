// src/app/[...]/fees/payments/_components/PaymentHistoryTable.tsx
'use client';
import Link from 'next/link';
import { format } from 'date-fns';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from '@/components/ui/checkbox';
import { MoreHorizontal } from "lucide-react";
import type { PaymentHistoryItem } from '../client';

interface PaymentHistoryTableProps {
  preschoolId: string;
  payments: PaymentHistoryItem[];
  selectedRows: string[];
  onRowSelect: (id: string) => void;
  onSelectAll: (checked: boolean) => void;
}

const formatDate = (dateString: string) => format(new Date(dateString), "dd MMM yyyy");

export function PaymentHistoryTable({ 
  preschoolId, payments, selectedRows, onRowSelect, onSelectAll 
}: PaymentHistoryTableProps) {
  const isAllSelected = payments.length > 0 && selectedRows.length === payments.length;

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="border rounded-lg overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]"><Checkbox checked={isAllSelected} onCheckedChange={onSelectAll} /></TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Receipt #</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Mode</TableHead>
                <TableHead>Recorded By</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.length > 0 ? (
                payments.map((p) => (
                  <TableRow key={p.payment_id} data-state={selectedRows.includes(p.payment_id) ? "selected" : undefined}>
                    <TableCell><Checkbox checked={selectedRows.includes(p.payment_id)} onCheckedChange={() => onRowSelect(p.payment_id)} /></TableCell>
                    <TableCell>{formatDate(p.payment_date)}</TableCell>
                    <TableCell className="font-mono text-xs">{p.receipt_number || "N/A"}</TableCell>
                    <TableCell className="font-medium">{p.student_name}</TableCell>
                    <TableCell>{p.class_name || "N/A"}</TableCell>
                    <TableCell>₹{((p.amount_paid_paisa ?? 0) / 100).toFixed(2)}</TableCell>
                    <TableCell>{p.payment_mode}</TableCell>
                    <TableCell>{p.recorded_by}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent>
                          {p.receipt_number ? (<DropdownMenuItem asChild><Link href={`/${preschoolId}/fees/receipts/${p.receipt_number}`}>View Receipt</Link></DropdownMenuItem>) : (<DropdownMenuItem disabled>No Receipt</DropdownMenuItem>)}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={9} className="h-24 text-center">No payments found matching criteria.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}