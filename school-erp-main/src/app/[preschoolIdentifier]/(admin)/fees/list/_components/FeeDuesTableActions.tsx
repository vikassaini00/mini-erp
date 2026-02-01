// src/app/[preschoolIdentifier]/(admin)/fees/list/_components/FeeDuesTableActions.tsx
'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Receipt, User, Printer, Mail, X, Loader2 } from 'lucide-react';
import { sendFeeReminder } from '@/lib/actions/fees/dues/send-reminder';
import type { AdminFeeDueListItem } from '@/lib/types/feeTypes';

interface FeeDuesTableActionsProps {
  due: AdminFeeDueListItem;
  preschoolId: string;
}

export function FeeDuesTableActions({ due, preschoolId }: FeeDuesTableActionsProps) {
  const [isPending, startTransition] = useTransition();
  const isPayable = due.status === 'Due' || due.status === 'Overdue' || due.status === 'Partially Paid';

  const handleSendReminder = () => {
    startTransition(async () => {
      toast.info("Sending reminder...");
      const result = await sendFeeReminder(due.due_id);
      if (result.success) {
        toast.success(result.message);
      } else {
        // TypeScript now knows that if success is false, `result.error` must exist.
        toast.error("Failed to send reminder", { description: result.error });
      }
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem asChild><Link href={`/${preschoolId}/students/${due.student_id}/fees`}><User className="mr-2 h-4 w-4" /> View Student Ledger</Link></DropdownMenuItem>
        {isPayable && <DropdownMenuItem asChild><Link href={`/${preschoolId}/fees/payments/new?dueIds=${due.due_id}`}><Receipt className="mr-2 h-4 w-4" /> Record Payment</Link></DropdownMenuItem>}
        {due.status === 'Paid' && due.payment_id_for_receipt && <DropdownMenuItem asChild><Link href={`/${preschoolId}/fees/receipts/${due.payment_id_for_receipt}`}><Printer className="mr-2 h-4 w-4" /> View/Print Receipt</Link></DropdownMenuItem>}
        <DropdownMenuSeparator />
        {isPayable && (
          <DropdownMenuItem onClick={handleSendReminder} disabled={isPending}>
            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
            Send Reminder
          </DropdownMenuItem>
        )}
        {isPayable && <DropdownMenuItem className="text-destructive focus:text-destructive"><X className="mr-2 h-4 w-4" /> Waive This Due</DropdownMenuItem>}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}