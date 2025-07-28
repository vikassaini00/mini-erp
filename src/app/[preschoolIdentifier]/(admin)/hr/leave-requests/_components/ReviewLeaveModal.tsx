"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { format, differenceInDays } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { type LeaveRequestWithDetails } from '@/lib/types/hrTypes';

// Define the precise props for this component
interface ReviewLeaveModalProps {
    isOpen: boolean;
    onClose: () => void;
    request: LeaveRequestWithDetails | null;
    onConfirm: (isApproved: boolean) => void;
    isPending: boolean;
}

export function ReviewLeaveModal({
    isOpen,
    onClose,
    request,
    onConfirm,
    isPending
}: ReviewLeaveModalProps) {
    // If there's no active request, render nothing.
    if (!isOpen || !request) {
        return null;
    }

    // Safely access properties with optional chaining and nullish coalescing for display
    const staffName = `${request.staff?.first_name ?? 'Unknown'} ${request.staff?.last_name ?? 'Staff'}`;
    const leaveTypeName = request.leave_type?.name ?? 'Unknown Leave';

    // Calculate the duration of the leave request
    const startDate = new Date(request.start_date);
    const endDate = new Date(request.end_date);
    const durationInDays = differenceInDays(endDate, startDate) + 1;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Review Leave: {staffName}</DialogTitle>
                    <DialogDescription>
                        Please review the details below and approve or reject the application.
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4 space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="font-medium text-muted-foreground">Leave Type</p>
                            <p className="font-semibold">{leaveTypeName}</p>
                        </div>
                        <div>
                            <p className="font-medium text-muted-foreground">Duration</p>
                            <p className="font-semibold">{durationInDays} day{durationInDays > 1 ? 's' : ''}</p>
                        </div>
                        <div>
                            <p className="font-medium text-muted-foreground">Start Date</p>
                            <p className="font-semibold">{format(startDate, 'dd MMM, yyyy')}</p>
                        </div>
                        <div>
                            <p className="font-medium text-muted-foreground">End Date</p>
                            <p className="font-semibold">{format(endDate, 'dd MMM, yyyy')}</p>
                        </div>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Reason Provided:</p>
                        <p className="text-sm p-3 border rounded-md min-h-[80px] bg-muted/50 whitespace-pre-wrap">
                            {request.reason || 'No reason was provided.'}
                        </p>
                    </div>
                </div>

                <DialogFooter className="gap-2 sm:justify-end">
                    <DialogClose asChild>
                        <Button variant="outline" disabled={isPending}>
                            Cancel
                        </Button>
                    </DialogClose>
                    <Button onClick={() => onConfirm(false)} variant="destructive" disabled={isPending}>
                        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Reject
                    </Button>
                    <Button onClick={() => onConfirm(true)} disabled={isPending}>
                        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Approve
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};