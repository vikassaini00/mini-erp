"use client";

import React from 'react';
import Link from 'next/link';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {FileText } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreHorizontal, AlertCircle, Bus, DollarSign, UserCircle } from "lucide-react";
import { parseISO } from 'date-fns';
import type { StudentListItem } from "@/lib/types/studentTypes";

// ====================================================================
// HELPER FUNCTIONS (Now fully type-safe)
// ====================================================================

const calculateAge = (dob: string | null): number => {
    if (!dob) return 0;
    try {
        const birthDate = parseISO(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age >= 0 ? age : 0;
    } catch (e) {
        console.warn("Error calculating age for DOB:", dob, e);
        return 0; // Ensure a return in the catch block
    }
};

const formatStudentStatus = (status: StudentListItem['status']): string => {
    if (!status) return "Unknown"; // Add a guard for null/undefined status
    return status.replace(/_/g, ' ').split(' ').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
};

const getStatusBadgeVariant = (status: StudentListItem['status']): "default" | "secondary" | "outline" | "destructive" => {
    switch (status) {
        case 'active':
        case 'Enrolled':
             return 'default';
        case 'pending_admission': return 'secondary';
        case 'inactive':
        case 'Withdrawn':
             return 'outline';
        case 'graduated': return 'secondary';
        // ✅ Add a default case to guarantee a return value
        default: 
             return 'outline';
    }
};

// ====================================================================
// COMPONENT
// ====================================================================

interface StudentTableProps {
  preschoolId: string;
  students: StudentListItem[];
  selectedRows: Set<string>;
  onSelectAll: (checked: boolean) => void;
  onRowSelect: (studentId: string, checked: boolean) => void;
  hasActiveFilters: boolean;
  onClearAllFilters: () => void;
}

export function StudentTable({
  preschoolId, students, selectedRows,
  onSelectAll, onRowSelect,
  hasActiveFilters, onClearAllFilters
}: StudentTableProps) {
  const isAllSelected = students.length > 0 && selectedRows.size === students.length;

  return (
    <div className="border rounded-lg overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={onSelectAll}
                  aria-label="Select all rows"
                />
              </TableHead>
              {/* ✅ The Avatar column header is removed */}
              <TableHead className="min-w-[200px]">Name (Last, First)</TableHead>
              <TableHead>Age</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right w-[100px]">Actions</TableHead>
            </TableRow>
        </TableHeader>
        <TableBody>
          {students.length > 0 ? (
            students.map((student) => (
              <TableRow key={student.student_id} data-state={selectedRows.has(student.student_id) && "selected"}>
                <TableCell>
                  <Checkbox checked={selectedRows.has(student.student_id)} onCheckedChange={(checked) => onRowSelect(student.student_id, !!checked)} />
                </TableCell>
                <TableCell className="font-medium">{student.last_name}, {student.first_name}</TableCell>
                <TableCell>{calculateAge(student.date_of_birth)} yrs</TableCell>
                <TableCell>{student.class_name || <span className="text-xs italic">N/A</span>}</TableCell>
                <TableCell>
                  {/* ✅ This line is now error-free because the function always returns a valid variant */}
                  <Badge variant={getStatusBadgeVariant(student.status)}>
                    {formatStudentStatus(student.status)}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem asChild><Link href={`/${preschoolId}/students/${student.student_id}/profile`}><UserCircle className="mr-2 h-4 w-4"/> View/Edit Profile</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild><Link href={`/${preschoolId}/students/${student.student_id}/transportation`}><Bus className="mr-2 h-4 w-4"/> Manage Transport</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild><Link href={`/${preschoolId}/students/${student.student_id}/fees`}><DollarSign className="mr-2 h-4 w-4"/> Manage Fees</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild><Link href={`/${preschoolId}/students/${student.student_id}/hpc`}><FileText className="mr-2 h-4 w-4" />Manage HPC</Link></DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow><TableCell colSpan={6} className="h-24 text-center">
                <div className="flex flex-col items-center justify-center gap-2">
                    <AlertCircle className="w-10 h-10 text-muted-foreground/50"/>
                    No students found matching your criteria.
                    {hasActiveFilters && <Button variant="link" size="sm" onClick={onClearAllFilters}>Clear filters</Button>}
                </div>
            </TableCell></TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}