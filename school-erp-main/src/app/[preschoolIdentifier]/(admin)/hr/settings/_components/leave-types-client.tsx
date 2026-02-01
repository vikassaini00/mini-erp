"use client";

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { DataTable } from '@/components/ui/data-table';
import { type LeaveType } from '@/lib/types/hrTypes'; // We'll create this type
import { LeaveTypeFormModal } from './leave-type-form-modal';
import { columns } from './leave-type-columns';

interface LeaveTypesClientProps {
    initialData: LeaveType[];
    preschoolId: string;
}

export function LeaveTypesClient({ initialData, preschoolId }: LeaveTypesClientProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeType, setActiveType] = useState<LeaveType | null>(null);

    const openModal = (type?: LeaveType) => {
        setActiveType(type || null);
        setIsModalOpen(true);
    };

    return (
        <>
            <LeaveTypeFormModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialData={activeType}
                preschoolId={preschoolId}
            />
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Leave Policies</CardTitle>
                    <Button size="sm" onClick={() => openModal()}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add Leave Type
                    </Button>
                </CardHeader>
                <CardContent>
                    <DataTable columns={columns({ onEdit: openModal })} data={initialData} />
                </CardContent>
            </Card>
        </>
    );
}