"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Printer } from "lucide-react";
import type { StudentHPCData } from "@/lib/types/hpcTypes";
import type { AcademicTermItem } from "@/lib/actions/academicYearActions";
import type { StudentProfileData } from "@/lib/types/studentTypes";

interface HpcTabContentProps {
  preschoolIdentifier: string;
  studentId: string;
  academicTerms: AcademicTermItem[];
  initialSelectedTermId?: string;
  initialHpcData: StudentHPCData | null;
  studentProfile?: StudentProfileData; // Optional, add if you want to use it
}

function HpcAssessmentView({ hpcData, preschoolId, studentId, termId }: { 
    hpcData: StudentHPCData | null,
    preschoolId: string,
    studentId: string,
    termId: string | undefined
}) {
    if (!hpcData) {
        return (
            <Card className="text-muted-foreground p-6 text-center border-dashed mt-4">
                <p>No HPC data available for the selected term.</p>
                <p className="text-xs">Observations may not have been recorded or compiled yet.</p>
            </Card>
        );
    }
    return (
        <Card className="space-y-4 mt-4 p-4">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-semibold text-lg">HPC Report: {hpcData.term} ({hpcData.academic_year_name})</h3>
                    <p className="text-sm"><strong>Status:</strong> <Badge variant={hpcData.hpc_status === 'Published' ? 'default' : 'outline'}>{hpcData.hpc_status}</Badge></p>
                </div>
                {hpcData.hpc_status === 'Published' && termId ? (
                     <Button asChild variant="outline" size="sm">
                        <Link href={`/api/hpc/${preschoolId}/${studentId}/${termId}/download`} target="_blank">
                            <Printer className="mr-2 h-4 w-4"/> Download PDF
                        </Link>
                    </Button>
                ) : null}
            </div>
            {hpcData.summary && (
                <div className="p-3 border rounded-md dark:border-neutral-700 text-sm bg-muted/20 space-y-2">
                    <div><strong>Strengths:</strong> <p className="text-muted-foreground whitespace-pre-wrap">{hpcData.summary.overall_strengths || "N/A"}</p></div>
                    <div><strong>Areas for Development:</strong> <p className="text-muted-foreground whitespace-pre-wrap">{hpcData.summary.overall_areas_for_development || "N/A"}</p></div>
                    <div><strong>Teacher Comments:</strong> <p className="text-muted-foreground whitespace-pre-wrap">{hpcData.summary.overall_teacher_summary || "N/A"}</p></div>
                </div>
            )}
             <p className="text-xs text-muted-foreground pt-2">Detailed observations would be listed here.</p>
        </Card>
    );
}


export function HpcTabContent({
  preschoolIdentifier,
  studentId,
  academicTerms = [],
  initialSelectedTermId,
  initialHpcData,
  studentProfile, // Optional usage inside component
}: HpcTabContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedTermId, setSelectedTermId] = useState(initialSelectedTermId);
  const [hpcData, setHpcData] = useState(initialHpcData);

  useEffect(() => {
    setSelectedTermId(initialSelectedTermId);
    setHpcData(initialHpcData);
  }, [initialSelectedTermId, initialHpcData]);

  const handleTermChange = (termId: string) => {
    if (!termId || termId === selectedTermId) return;
    const current = new URLSearchParams(searchParams.toString());
    current.set("tab", "hpc");
    current.set("termId", termId);
    router.push(`${pathname}?${current.toString()}`, { scroll: false });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Holistic Progress Card</h2>
        {academicTerms.length > 0 && (
          <Select value={selectedTermId || ""} onValueChange={handleTermChange}>
            <SelectTrigger className="w-full sm:w-[300px]">
              <SelectValue placeholder="Select a reporting period..." />
            </SelectTrigger>
            <SelectContent>
              {academicTerms.map((term) => (
                <SelectItem key={term.term_id} value={term.term_id}>
                  {term.name} {/* Use term.name here, not term.term_name */}
                  {term.academic_year_name ? ` (${term.academic_year_name})` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <HpcAssessmentView
        hpcData={hpcData}
        preschoolId={preschoolIdentifier}
        studentId={studentId}
        termId={selectedTermId}
      />

      {/* Example usage of studentProfile, if passed */}
      {studentProfile && (
        <div className="mt-4 p-4 border rounded bg-muted">
          <h3 className="font-semibold">Student Info</h3>
          <p>
            Name: {studentProfile.student.first_name} {studentProfile.student.last_name}
          </p>
          <p>Status: {studentProfile.student.status}</p>
          {/* Add more fields as needed */}
        </div>
      )}
    </div>
  );
}
