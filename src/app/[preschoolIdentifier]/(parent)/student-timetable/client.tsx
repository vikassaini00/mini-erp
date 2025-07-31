"use client";

import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SingleTimetableGrid } from './_components/SingleTimetableGrid'; // Import the shared grid

// Define types for the props this component receives
interface ChildInfo {
  student_id: string;
  first_name: string;
}
interface TimetableData {
  studentId: string;
  entries: any[]; // Using `any` for simplicity, but a stricter type is better
}
interface ParentTimetableClientProps {
  children: ChildInfo[];
  timetables: TimetableData[];
}

export function ParentTimetableClient({ children, timetables }: ParentTimetableClientProps) {
  if (children.length === 0) {
    return <p className="text-center text-muted-foreground py-10">No students are currently linked to your account.</p>;
  }
  
  const defaultTab = children[0].student_id;

  return (
    <>
      {children.length > 1 ? (
        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:w-auto">
            {children.map((child) => (
              <TabsTrigger key={child.student_id} value={child.student_id}>
                {child.first_name}
              </TabsTrigger>
            ))}
          </TabsList>
          {children.map((child) => (
            <TabsContent key={child.student_id} value={child.student_id} className="mt-4">
              <SingleTimetableGrid entries={timetables.find(t => t.studentId === child.student_id)?.entries || []} />
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <SingleTimetableGrid entries={timetables[0]?.entries || []} />
      )}
    </>
  );
}