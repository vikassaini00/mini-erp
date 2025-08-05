"use client";

import React, { useState, useEffect, useMemo, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Combobox, type ComboboxOption } from '@/components/ui/combobox';
import { searchStudentsAction} from '@/lib/actions/admission/certificate/transfer-certificate';
import { debounce } from 'lodash';
import { type StudentSearchResult,StudentSelectorProps } from '@/lib/types/certificateTypes'



export function StudentSelector({ onStudentSelect, selectedStudent }: StudentSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [options, setOptions] = useState<ComboboxOption[]>([]);
  const [isSearching, startSearchTransition] = useTransition();

  const handleSearch = useMemo(
    () => debounce((query: string) => {
      startSearchTransition(async () => {
        const students = await searchStudentsAction(query);
        if (students) {
          const studentOptions = students.map((s: StudentSearchResult) => ({
            value: s.student_id,
            label: `${s.first_name || ''} ${s.last_name || ''}`.trim(),
          }));
          setOptions(studentOptions);
        }
      });
    }, 300), // 300ms debounce delay
    []
  );

  useEffect(() => {
    handleSearch(searchTerm);
  }, [searchTerm, handleSearch]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>1. Select Student</CardTitle>
        <CardDescription>Search for the student to begin.</CardDescription>
      </CardHeader>
      <CardContent>
        <Combobox
          options={options}
          value={selectedStudent?.id || ''}
          onChange={(value) => onStudentSelect(value || null)}
          placeholder="Search student by name..."
          searchPlaceholder="Type a name to search..."
          emptyText={isSearching ? "Searching..." : "No student found."}
        />
        {selectedStudent && (
          <div className="flex items-center gap-3 mt-4 p-3 bg-muted/50 rounded-md">
            <div>
              <p className="font-semibold">{selectedStudent.fullName}</p>
              <p className="text-xs text-muted-foreground">Class: {selectedStudent.className || 'N/A'}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}