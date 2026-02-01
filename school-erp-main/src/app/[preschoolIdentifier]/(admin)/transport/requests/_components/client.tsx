"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { type TransportRequestWithDetails } from '@/lib/types/transportTypes';

// Placeholder for the Review Modal, which would contain the approve/reject logic
const RequestReviewModal = ({ isOpen, request }: { isOpen: boolean, onClose: () => void, request: TransportRequestWithDetails | null }) => {
    if (!isOpen || !request) return null;
    // This modal would show all request details and have Approve/Reject buttons
    // that call the `reviewTransportRequest` server action.
    return <div>Review Modal for {request.student.first_name}</div>;
};

export function RequestsClient({ initialRequests }: { initialRequests: TransportRequestWithDetails[] }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeRequest, setActiveRequest] = useState<TransportRequestWithDetails | null>(null);

    const handleReview = (request: TransportRequestWithDetails) => {
        setActiveRequest(request);
        setIsModalOpen(true);
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'Pending': return 'secondary';
            case 'Approved': return 'default';
            case 'Rejected': return 'destructive';
            default: return 'outline';
        }
    };

    return (
        <>
            <RequestReviewModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} request={activeRequest} />
            <Card>
                <CardHeader><CardTitle>Pending Requests</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Student</TableHead>
                                <TableHead>Request Type</TableHead>
                                <TableHead>Details</TableHead>
                                <TableHead>Request Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {initialRequests.map(req => (
                                <TableRow key={req.request_id}>
                                    <TableCell className="font-medium">{req.student.first_name} {req.student.last_name}</TableCell>
                                    <TableCell><Badge variant="outline">{req.request_type}</Badge></TableCell>
                                    <TableCell>{req.request_type === 'Withdraw' ? 'N/A' : `${req.requested_route?.route_name} - ${req.requested_stop?.stop_name}`}</TableCell>
                                    <TableCell>{format(new Date(req.request_date), 'dd MMM yyyy')}</TableCell>
                                    <TableCell><Badge variant={getStatusVariant(req.status)}>{req.status}</Badge></TableCell>
                                    <TableCell className="text-right">
                                        {req.status === 'Pending' && <Button size="sm" onClick={() => handleReview(req)}>Review</Button>}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </>
    );
}