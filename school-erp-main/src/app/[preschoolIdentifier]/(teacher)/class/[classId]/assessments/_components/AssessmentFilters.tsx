"use client";

import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { User, Calendar } from "lucide-react";
import type { StudentRosterItem } from "@/lib/types/studentTypes";

interface AcademicTermClient { id: string; name: string; }

interface AssessmentFiltersProps {
  students: StudentRosterItem[];
  academicTerms: AcademicTermClient[];
  selectedStudentId?: string;
  selectedTermId?: string;
  onStudentChange: (studentId: string) => void;
  onTermChange: (termId: string) => void;
}

export function AssessmentFilters({
  students, academicTerms, selectedStudentId, selectedTermId,
  onStudentChange, onTermChange
}: AssessmentFiltersProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Select Student & Term</CardTitle>
        <CardDescription>Choose a student and academic term to work on their HPC.</CardDescription>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="student-select"><User className="inline h-4 w-4 mr-1 mb-0.5"/>Select Student</Label>
          <Select value={selectedStudentId || ""} onValueChange={onStudentChange}>
            <SelectTrigger id="student-select" className="mt-1"><SelectValue placeholder="Select a student..." /></SelectTrigger>
            <SelectContent>{students.map(student => (<SelectItem key={student.student_id} value={student.student_id}>{student.first_name} {student.last_name}</SelectItem>))}</SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="term-select"><Calendar className="inline h-4 w-4 mr-1 mb-0.5"/>Select Academic Term</Label>
          <Select value={selectedTermId || ""} onValueChange={onTermChange} disabled={!selectedStudentId}>
            <SelectTrigger id="term-select" className="mt-1"><SelectValue placeholder="Select a term..." /></SelectTrigger>
            <SelectContent>{academicTerms.map(term => (<SelectItem key={term.id} value={term.id}>{term.name}</SelectItem>))}</SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}