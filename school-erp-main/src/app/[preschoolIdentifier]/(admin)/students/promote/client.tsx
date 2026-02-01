"use client";

import React, { useState, useTransition } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { promoteStudentsBatchAction } from '@/lib/actions/promotionActions';
import type { StudentPromotionDecision, PromotionPageData } from '@/lib/types/promotionTypes';

type PromoteClientProps = {
    preschoolId: string;
    pageData: PromotionPageData;
    currentFilters: { fromClass?: string };
};

export default function PromoteStudentsClientPage({
    preschoolId,
    pageData,
    currentFilters,
}: PromoteClientProps) {
    const { students, allClasses, allAcademicYears } = pageData;
    const router = useRouter();
    const pathname = usePathname();
    const [isPending, startTransition] = useTransition();

    const [selectedClass, setSelectedClass] = useState(currentFilters.fromClass || '');
    const [nextYear, setNextYear] = useState('');
    const [decisions, setDecisions] = useState<Record<string, Partial<StudentPromotionDecision>>>({});

    const handleApplyFilter = () => {
        if (selectedClass) {
            router.push(`${pathname}?fromClass=${selectedClass}`);
        }
    };
    
    const handleDecisionChange = (studentId: string, field: keyof StudentPromotionDecision, value: string | null) => {
        setDecisions(prev => ({ ...prev, [studentId]: { ...prev[studentId], [field]: value } }));
    };

    const handleConfirmPromotions = () => {
        if (!nextYear) {
            toast.error("Please select the 'Next Academic Year' to promote students into.");
            return;
        }

        const payload: StudentPromotionDecision[] = students.map(s => ({
            student_id: s.student_id,
            from_class_id: selectedClass,
            action: decisions[s.student_id]?.action || 'Promote',
            to_class_id: decisions[s.student_id]?.to_class_id || null,
        }));
        
        const invalidDecisions = payload.filter(p => p.action === 'Promote' && !p.to_class_id);
        if (invalidDecisions.length > 0) {
            toast.error(`Please select a 'Promote to Class' for all students being promoted.`);
            return;
        }

        startTransition(async () => {
            const result = await promoteStudentsBatchAction({
                preschoolId, 
                decisions: payload,
                nextAcademicYearId: nextYear
            });
            if (result.success) {
                toast.success(result.message);
                router.push(pathname ?? "/"); // Reset page to clear the list
            } else {
                toast.error("Promotion failed", { description: result.message });
            }
        });
    };
    
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>1. Select Class to Promote From</CardTitle>
                </CardHeader>
                <CardContent className="flex items-center gap-4">
                    <Select value={selectedClass} onValueChange={setSelectedClass}>
                        <SelectTrigger className="w-[300px]"><SelectValue placeholder="Select a class..." /></SelectTrigger>
                        <SelectContent>{allClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                    </Select>
                    <Button onClick={handleApplyFilter} disabled={!selectedClass}>Load Students</Button>
                </CardContent>
            </Card>

            {students.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>2. Make Promotion Decisions</CardTitle>
                        <div className="flex items-center gap-4 pt-4">
                            <label className="text-sm font-medium">Promote into Academic Year:</label>
                            <Select value={nextYear} onValueChange={setNextYear}>
                                <SelectTrigger className="w-[300px]"><SelectValue placeholder="Select next year..." /></SelectTrigger>
                                <SelectContent>{allAcademicYears.map(y => <SelectItem key={y.id} value={y.id}>{y.name}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                           <TableHeader>
                                <TableRow>
                                    <TableHead>Student</TableHead>
                                    <TableHead>Decision</TableHead>
                                    <TableHead>New Class</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {students.map(s => {
                                    const studentDecision = decisions[s.student_id] || {};
                                    const isWithdrawn = studentDecision.action === 'Withdraw';
                                    return (
                                        <TableRow key={s.student_id}>
                                            <TableCell>{s.first_name} {s.last_name}</TableCell>
                                            <TableCell>
                                                <Select onValueChange={(val) => handleDecisionChange(s.student_id, 'action', val)} defaultValue="Promote">
                                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Promote">Promote</SelectItem>
                                                        <SelectItem value="Repeat">Repeat</SelectItem>
                                                        <SelectItem value="Withdraw">Withdraw</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </TableCell>
                                            <TableCell>
                                                <Select onValueChange={(val) => handleDecisionChange(s.student_id, 'to_class_id', val)} disabled={isWithdrawn}>
                                                    <SelectTrigger><SelectValue placeholder="Select new class..." /></SelectTrigger>
                                                    <SelectContent>{allClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                                                </Select>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                        <div className="mt-6 flex justify-end">
                            <Button onClick={handleConfirmPromotions} disabled={isPending || !nextYear}>
                                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                Confirm & Process Promotions
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}