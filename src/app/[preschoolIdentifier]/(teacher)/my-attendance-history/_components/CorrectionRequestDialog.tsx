"use client";

import React, { useTransition } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { submitCorrectionRequestAction } from '@/lib/actions/staff/get_monthly_attendance';
import type { MonthlyAttendanceRecord } from '@/lib/types/attendanceTypes';

interface DialogProps {
    record: MonthlyAttendanceRecord;
    onOpenChange: () => void;
    preschoolId: string;
    staffId: string;
}

export function CorrectionRequestDialog({ record, onOpenChange, preschoolId, staffId }: DialogProps) {
    const [isPending, startTransition] = useTransition();

    const handleSubmit = (formData: FormData) => {
        formData.append('date', record.attendance_date);

        startTransition(async () => {
            const result = await submitCorrectionRequestAction(preschoolId, staffId, formData);
            if (result.success) {
                toast.success(result.message);
                onOpenChange(); // Close the dialog
            } else {
                toast.error("Submission Failed", { description: result.message });
            }
        });
    };

    return (
        <Dialog open={true} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Request Correction</DialogTitle>
                    <DialogDescription>
                        Requesting a correction for {format(new Date(record.attendance_date), "PPP")}. 
                        Please provide a clear reason for the change.
                    </DialogDescription>
                </DialogHeader>
                <form action={handleSubmit} className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="reason">Reason for Correction</Label>
                        <Textarea 
                            id="reason" 
                            name="reason"
                            placeholder="e.g., Forgot to check out, system error, etc." 
                            required 
                            minLength={10}
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={onOpenChange}>Cancel</Button>
                        <Button type="submit" disabled={isPending}>
                            {isPending ? "Submitting..." : "Submit Request"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}