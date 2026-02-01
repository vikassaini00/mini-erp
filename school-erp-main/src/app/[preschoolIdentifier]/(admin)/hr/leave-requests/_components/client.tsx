"use client";

import React, { useState, useTransition, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { type LeaveRequestWithDetails } from '@/lib/types/hrTypes';
import { reviewLeaveApplication } from '@/lib/actions/staff/leave';
import { ReviewLeaveModal } from './ReviewLeaveModal';

interface LeaveRequestsClientProps {
    preschoolId: string; 
    initialRequests: LeaveRequestWithDetails[];
    reviewingStaffId: string;
}

type BadgeVariant = React.ComponentProps<typeof Badge>['variant'];

export function LeaveRequestsClient({ preschoolId, initialRequests, reviewingStaffId }: LeaveRequestsClientProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeRequest, setActiveRequest] = useState<LeaveRequestWithDetails | null>(null);
    const [isPending, startTransition] = useTransition();

    // 🔍 Log raw initialRequests for debugging
    useEffect(() => {
        console.log("[LeaveRequestsClient] Raw initialRequests:", initialRequests);
    }, [initialRequests]);

    const handleReviewClick = (request: LeaveRequestWithDetails) => {
        setActiveRequest(request);
        setIsModalOpen(true);
    };

    const handleConfirmReview = (isApproved: boolean) => {
        if (!activeRequest) return;

        startTransition(async () => {
            const result = await reviewLeaveApplication(preschoolId, activeRequest.id, isApproved, reviewingStaffId);
            if (result.success) {
                toast.success(`Application has been ${isApproved ? 'approved' : 'rejected'}.`);
            } else {
                toast.error("Failed to process request", { description: result.message });
            }
            setIsModalOpen(false);
        });
    };

    const getStatusVariant = (status: string | null): BadgeVariant => {
        switch (status?.toLowerCase()) {
            case 'pending': return 'secondary';
            case 'approved': return 'default';
            case 'rejected': return 'destructive';
            default: return 'outline';
        }
    };

    return (
        <>
            <ReviewLeaveModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                request={activeRequest}
                onConfirm={handleConfirmReview}
                isPending={isPending}
            />
            <Card>
                <CardHeader><CardTitle>Leave Applications</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Staff Member</TableHead>
                                <TableHead>Leave Type</TableHead>
                                <TableHead>Dates</TableHead>
                                <TableHead>Reason</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {initialRequests.length > 0 ? (
                                initialRequests.map(req => (
                                    <TableRow key={req.id}>
                                        <TableCell>
                                            {req.staff
                                                ? `${req.staff.first_name} ${req.staff.last_name}`
                                                : <span className="text-muted-foreground">Unknown Staff</span>}
                                        </TableCell>
                                        <TableCell>{req.leave_type?.name ?? <span className="text-muted-foreground">N/A</span>}</TableCell>
                                        <TableCell>
                                            {format(new Date(req.start_date), 'dd/MM/yy')} - {format(new Date(req.end_date), 'dd/MM/yy')}
                                        </TableCell>
                                        <TableCell className="max-w-[200px] truncate">
                                            {req.reason || <span className="text-muted-foreground">No reason provided</span>}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={getStatusVariant(req.status)}>{req.status}</Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {req.status === 'Pending' && (
                                                <Button size="sm" onClick={() => handleReviewClick(req)}>
                                                    Review
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        No leave applications found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </>
    );
}
