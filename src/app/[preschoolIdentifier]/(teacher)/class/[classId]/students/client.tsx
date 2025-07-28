// src/app/[preschoolIdentifier]/(teacher)/class/[classId]/students/client.tsx
"use client";

import React from "react";
import Link from "next/link";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ArrowRight, UserCircle } from "lucide-react";
import type { StudentRosterItem } from "@/lib/types/studentTypes";
import { Badge } from "@/components/ui/badge";

interface StudentRosterClientProps {
  preschoolIdentifier: string;
  classId: string;
  students: StudentRosterItem[];
}

// --- ADDITION 1: Helper function to style the status badge ---
const getStatusVariant = (status: string | null): "default" | "secondary" | "destructive" | "outline" => {
  switch (status?.toLowerCase()) {
    case 'enrolled':
      return 'default'; // This will be the primary color (often green/blue)
    case 'pending admission':
      return 'secondary';
    case 'on hold':
      return 'outline';
    case 'withdrawn':
    case 'inactive':
      return 'destructive';
    default:
      return 'secondary';
  }
};


export default function StudentRosterClientPage({
  preschoolIdentifier,
  classId,
  students,
}: StudentRosterClientProps) {

  const calculateAge = (dob: string | null): string => {
    if (!dob) return "N/A"; // Handle cases where DOB might be null
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return `${age} yrs`;
  };

  return (
    <div>
      {students.length > 0 ? (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Avatar</TableHead>
                <TableHead>Full Name</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>Gender</TableHead>
                {/* --- ADDITION 2: Add the "Status" column header --- */}
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.student_id}>
                  <TableCell>
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={student.profile_image_url || undefined} alt={`${student.first_name} ${student.last_name}`} />
                      <AvatarFallback>
                        {student.first_name?.[0]?.toUpperCase()}
                        {student.last_name?.[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell className="font-medium">
                    {student.last_name}, {student.first_name}
                  </TableCell>
                  <TableCell>{calculateAge(student.date_of_birth)}</TableCell>
                  <TableCell>{student.gender || "N/A"}</TableCell>
                  
                  {/* --- ADDITION 3: Add the cell to display the status badge --- */}
                  <TableCell>
                    {student.status ? (
                      <Badge variant={getStatusVariant(student.status)}>
                        {student.status}
                      </Badge>
                    ) : (
                      "N/A"
                    )}
                  </TableCell>
                  
                  <TableCell className="text-right">
                    <Link href={`/${preschoolIdentifier}/class/${classId}/students/${student.student_id}/profile`}>
                      <Button variant="outline" size="sm">
                        View Profile <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="text-center py-10 border rounded-lg bg-muted/20">
          <UserCircle className="mx-auto h-12 w-12 text-muted-foreground" />
          {/* Updated message to be more specific */}
          <h3 className="mt-2 text-lg font-medium">No Enrolled Students Found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            There are currently no students with an &quot;Enrolled&quot; status in this class.
          </p>
        </div>
      )}
    </div>
  );
}