"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, UserX, Search, ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

import {
  assignStudentToClassAction,
  removeStudentFromClassAction,
  type StudentInRosterForAction,
  type UnassignedStudentForAction
} from "@/lib/actions/classRosterActions";
// ✅ IMPROVEMENT: Use standard 'date-fns' imports
import { format, parseISO } from 'date-fns';

// ✅ FIX: Use type aliases instead of empty interfaces to prevent linting errors.
export type StudentInRoster = StudentInRosterForAction;
export type UnassignedStudent = UnassignedStudentForAction;

interface ManageClassRosterClientProps {
  preschoolId: string;
  classId: string;
  classNameFromProps: string;
  initialRoster: StudentInRoster[];
  initialUnassignedStudents: UnassignedStudent[];
  fetchError?: string;
}

const UNASSIGNED_STUDENT_PLACEHOLDER_VALUE = "_SELECT_STUDENT_";

export default function ManageClassRosterClientPage({
  preschoolId, classId, classNameFromProps, initialRoster, initialUnassignedStudents, fetchError
}: ManageClassRosterClientProps) {
  const router = useRouter();

  const [roster, setRoster] = useState<StudentInRoster[]>(initialRoster);
  const [unassignedStudents, setUnassignedStudents] = useState<UnassignedStudent[]>(initialUnassignedStudents);
  const [selectedStudentToAdd, setSelectedStudentToAdd] = useState<string>(UNASSIGNED_STUDENT_PLACEHOLDER_VALUE);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState<{ add?: boolean; remove?: string | null }>({ add: false, remove: null });

  useEffect(() => {
    setRoster(initialRoster);
    setUnassignedStudents(initialUnassignedStudents);
  }, [initialRoster, initialUnassignedStudents]);

  const filteredUnassignedStudents = useMemo(() => {
    const availableToAdd = unassignedStudents.filter(s => !roster.some(r => r.student_id === s.student_id));
    if (!searchTerm.trim()) return availableToAdd;
    return availableToAdd.filter(s =>
      s.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.last_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, unassignedStudents, roster]);

  const handleAddStudent = async () => {
    if (!selectedStudentToAdd || selectedStudentToAdd === UNASSIGNED_STUDENT_PLACEHOLDER_VALUE) {
      toast.error("Please select a student to add.");
      return;
    }
    setIsLoading(prev => ({ ...prev, add: true }));

    const result = await assignStudentToClassAction(preschoolId, classId, selectedStudentToAdd);

    if (result.success && result.assignedStudent) {
      setRoster(prev => {
          const newRoster = [...prev, result.assignedStudent!];
          return newRoster.sort((a,b) => a.last_name.localeCompare(b.last_name) || a.first_name.localeCompare(b.first_name));
      });
      setUnassignedStudents(prev => prev.filter(s => s.student_id !== selectedStudentToAdd));
      setSelectedStudentToAdd(UNASSIGNED_STUDENT_PLACEHOLDER_VALUE);
      toast.success(`${result.assignedStudent.first_name} added to ${classNameFromProps}.`);
      router.refresh();
    } else {
      toast.error(result.error || "Failed to add student.");
    }
    setIsLoading(prev => ({ ...prev, add: false }));
  };

  const handleRemoveStudent = async (studentId: string, studentName: string) => {
    if (confirm(`Are you sure you want to remove ${studentName} from ${classNameFromProps}?`)) {
      setIsLoading(prev => ({ ...prev, remove: studentId }));

      const result = await removeStudentFromClassAction(preschoolId, classId, studentId);

      if (result.success) {
        setRoster(prev => prev.filter(s => s.student_id !== studentId));
        if (result.removedStudentInfo) {
            setUnassignedStudents(prev => {
                const newUnassigned = [...prev, result.removedStudentInfo!];
                return newUnassigned.sort((a,b) => a.last_name.localeCompare(b.last_name) || a.first_name.localeCompare(b.first_name));
            });
        }
        toast.success(`${studentName} removed from ${classNameFromProps}.`);
        router.refresh();
      } else {
        toast.error(result.error || "Failed to remove student.");
      }
      setIsLoading(prev => ({ ...prev, remove: null }));
    }
  };

  const calculateAge = (dob: string): number => {
    if (!dob) return 0;
    const birthDate = parseISO(dob); // Use parseISO for reliability
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age >= 0 ? age : 0;
  };

  if (fetchError) {
    return (
        <div className="p-6 text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-destructive mb-4"/>
            <h2 className="text-xl font-semibold text-destructive">Error Loading Roster Data</h2>
            <p className="text-muted-foreground">{fetchError}</p>
        </div>
    );
  }

  return (
    <div className="space-y-6">
       <Link href={`/${preschoolId}/classes`} className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-2">
            <ArrowLeft className="mr-1 h-4 w-4"/> Back to Classes List
       </Link>
      <div>
        <h1 className="text-2xl font-semibold md:text-3xl">Manage Roster: {classNameFromProps}</h1>
        <p className="text-muted-foreground">Assign or unassign students from this class section.</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-lg">Add Student to Class</CardTitle></CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-2 items-end">
          <div className="flex-grow space-y-1.5">
            <Label htmlFor="student-to-add">Select Unassigned Student</Label>
             <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground peer-focus:text-primary" />
                    <Input id="student-search-roster" placeholder="Search students by name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10 peer"/>
                </div>
                <Select value={selectedStudentToAdd} onValueChange={setSelectedStudentToAdd}>
                    <SelectTrigger className="w-full sm:w-[300px]">
                        <SelectValue placeholder="Select student to add..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={UNASSIGNED_STUDENT_PLACEHOLDER_VALUE} disabled>Select student...</SelectItem>
                        {filteredUnassignedStudents.length > 0 ?
                            filteredUnassignedStudents.map(s => (
                                <SelectItem key={s.student_id} value={s.student_id}>
                                    {s.first_name} {s.last_name} {s.current_class_name && s.current_class_name !== "Unassigned" && `(Currently in ${s.current_class_name})`}
                                </SelectItem>
                            )) :
                            <div className="p-2 text-sm text-muted-foreground text-center italic">No matching unassigned students.</div>
                        }
                    </SelectContent>
                </Select>
             </div>
          </div>
          <Button onClick={handleAddStudent} disabled={!selectedStudentToAdd || selectedStudentToAdd === UNASSIGNED_STUDENT_PLACEHOLDER_VALUE || isLoading.add} className="w-full sm:w-auto">
            {isLoading.add ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <UserPlus className="mr-2 h-4 w-4"/>}
            Add to Roster
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Current Roster ({roster.length} Student{roster.length !== 1 ? 's' : ''})</CardTitle></CardHeader>
        <CardContent>
            <div className="border rounded-lg overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="min-w-[200px]">Student Name</TableHead>
                            <TableHead>Date of Birth</TableHead>
                            <TableHead className="text-center">Age</TableHead>
                            <TableHead className="text-right w-[120px]">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {roster.length > 0 ? roster.map(s => (
                            <TableRow key={s.student_id}>
                                <TableCell className="font-medium">{s.last_name}, {s.first_name}</TableCell>
                                <TableCell>{s.date_of_birth ? format(parseISO(s.date_of_birth), "dd MMM, yyyy") : "N/A"}</TableCell>
                                <TableCell className="text-center">{s.date_of_birth ? calculateAge(s.date_of_birth) : "N/A"}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleRemoveStudent(s.student_id, `${s.first_name} ${s.last_name}`)} disabled={isLoading.remove === s.student_id}>
                                        {isLoading.remove === s.student_id ? <Loader2 className="mr-1 h-4 w-4 animate-spin"/> : <UserX className="mr-1 h-4 w-4"/>}
                                        Remove
                                    </Button>
                                </TableCell>
                            </TableRow>
                        )) : <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">This class currently has no students assigned.</TableCell></TableRow>}
                    </TableBody>
                </Table>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}