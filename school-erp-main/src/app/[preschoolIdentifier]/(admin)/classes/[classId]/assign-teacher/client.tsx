// Path: src/app/[preschoolIdentifier]/(admin)/classes/[classId]/assign-teacher/client.tsx

"use client";

import React, { useState, useTransition, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label";
import { Save, Loader2, Trash2, UserPlus } from 'lucide-react';
import type { AssignedTeacher, TeacherForSelection } from '@/lib/types/classTypes';
import { updateClassTeachersAction } from '@/lib/actions/class/classTeacherActions';

interface AssignTeacherClientProps {
  initialAssignedTeachers: AssignedTeacher[];
  availableTeachers: TeacherForSelection[];
  classId: string;
  preschoolId: string;
}

export default function AssignTeacherClientPage({
  initialAssignedTeachers,
  availableTeachers,
  classId,
  preschoolId,
}: AssignTeacherClientProps) {
  const router = useRouter();
  const [isSaving, startSavingTransition] = useTransition();
  const [assigned, setAssigned] = useState<AssignedTeacher[]>(initialAssignedTeachers);
  const [selectedTeacherToAdd, setSelectedTeacherToAdd] = useState<string>('');

  const availableTeachersForSelection = useMemo(() => {
    const assignedIds = new Set(assigned.map(t => t.staff_id));
    return availableTeachers.filter(t => !assignedIds.has(t.staff_id));
  }, [assigned, availableTeachers]);

  const handleAddTeacher = () => {
    if (!selectedTeacherToAdd) return;
    const teacherToAdd = availableTeachers.find(t => t.staff_id === selectedTeacherToAdd);
    if (teacherToAdd) {
      const newAssignment: AssignedTeacher = {
        class_teacher_id: `temp-${crypto.randomUUID()}`, // Temporary ID for React key
        staff_id: teacherToAdd.staff_id,
        first_name: teacherToAdd.first_name,
        last_name: teacherToAdd.last_name,
        is_primary_teacher: assigned.length === 0, // Make first teacher added the primary one
      };
      setAssigned(prev => [...prev, newAssignment]);
      setSelectedTeacherToAdd('');
    }
  };

  const handleRemoveTeacher = (staffIdToRemove: string) => {
    setAssigned(prev => prev.filter(t => t.staff_id !== staffIdToRemove));
  };

  const handleSetPrimary = (primaryStaffId: string) => {
    setAssigned(prev => prev.map(t => ({
      ...t,
      is_primary_teacher: t.staff_id === primaryStaffId,
    })));
  };

  const handleSaveChanges = () => {
    if (assigned.length > 0 && !assigned.some(t => t.is_primary_teacher)) {
      toast.error("Please select one teacher as the primary teacher.");
      return;
    }
    
    const payload = assigned.map(t => ({
      teacher_id: t.staff_id,
      is_primary_teacher: !!t.is_primary_teacher,
    }));
    
    startSavingTransition(async () => {
      const result = await updateClassTeachersAction(preschoolId, classId, payload);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error("Failed to save changes", { description: result.message });
      }
    });
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Assigned Teachers</CardTitle>
          <CardDescription>
            {assigned.length > 0 
              ? "Manage teachers assigned to this class. One must be primary."
              : "No teachers are currently assigned to this class."
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {assigned.length > 0 ? (
            <RadioGroup onValueChange={handleSetPrimary} value={assigned.find(t => t.is_primary_teacher)?.staff_id}>
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Name</TableHead><TableHead>Primary</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {assigned.map(teacher => (
                    <TableRow key={teacher.staff_id}>
                      <TableCell className="font-medium">{teacher.first_name} {teacher.last_name}</TableCell>
                      <TableCell><RadioGroupItem value={teacher.staff_id} /></TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveTeacher(teacher.staff_id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </RadioGroup>
          ) : (
             <div className="text-center py-10 text-sm text-muted-foreground">
                <p>Add teachers from the panel on the right.</p>
             </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Add Teacher</CardTitle>
            <CardDescription>Select a staff member to assign to this class.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Select value={selectedTeacherToAdd} onValueChange={setSelectedTeacherToAdd}>
              <SelectTrigger><SelectValue placeholder="Select a teacher to add..." /></SelectTrigger>
              <SelectContent>
                {availableTeachersForSelection.map(teacher => (
                  <SelectItem key={teacher.staff_id} value={teacher.staff_id}>
                    {teacher.first_name} {teacher.last_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleAddTeacher} disabled={!selectedTeacherToAdd}>
              <UserPlus className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => router.back()} disabled={isSaving}>Cancel</Button>
          <Button onClick={handleSaveChanges} disabled={isSaving}>
            {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
}