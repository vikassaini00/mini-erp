"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Info } from "lucide-react";
import type { HPCPeriodOption, StudentHPCData } from '@/lib/types/hpcTypes';

// Import the new, smaller components
import { HpcHeader } from "./_components/HpcHeader";
import { HpcAssessmentList } from "./_components/HpcAssessmentList";
import { HpcSummaryForm } from "./_components/HpcSummaryForm";

interface StudentHPCClientProps {
  preschoolId: string;
  adminStaffId: string;
  studentId: string;
  studentName: string;
  studentClassName: string;
  studentClassId: string;
  availablePeriods: HPCPeriodOption[];
  initialHPCData: StudentHPCData | null;
  initialSelectedPeriodId?: string;
}

export default function StudentHPCClientPage({
  preschoolId, adminStaffId, studentId, studentName, studentClassName, studentClassId,
  availablePeriods, initialHPCData, initialSelectedPeriodId,
}: StudentHPCClientProps) {
  const router = useRouter();
  const getSafeSearchParams = () => searchParams ?? new URLSearchParams();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // State is now minimal, just managing the currently loaded data.
  const [selectedPeriodId, setSelectedPeriodId] = useState<string | undefined>(initialSelectedPeriodId);
  const [hpcData, setHpcData] = useState<StudentHPCData | null>(initialHPCData);

  // Sync state with props when the page re-renders (e.g., after period change)
  useEffect(() => {
    setSelectedPeriodId(initialSelectedPeriodId);
    setHpcData(initialHPCData);
  }, [initialSelectedPeriodId, initialHPCData]);

  const handlePeriodChange = (newPeriodId: string) => {
    if (newPeriodId === selectedPeriodId) return;
    const current = new URLSearchParams(getSafeSearchParams().toString());
    current.set("periodId", newPeriodId);
    router.push(`${pathname}?${current.toString()}`, { scroll: false });
  };

  if (availablePeriods.length === 0) {
    return <Card className="mt-6"><CardContent className="p-6 text-center text-muted-foreground">No academic periods found for HPC generation.</CardContent></Card>;
  }

  return (
    <div className="space-y-6">
      <HpcHeader
        studentName={studentName}
        studentClassName={studentClassName}
        availablePeriods={availablePeriods}
        selectedPeriodId={selectedPeriodId}
        onPeriodChange={handlePeriodChange}
      />

      {!hpcData && selectedPeriodId && (
        <Card className="text-center"><CardContent className="p-10">No HPC data found for this period.</CardContent></Card>
      )}
      
      {!selectedPeriodId && (
        <Card className="text-center"><CardContent className="p-10"><Info className="mx-auto h-12 w-12 mb-4" />Please select an academic period.</CardContent></Card>
      )}

      {hpcData && selectedPeriodId && (
        <div className="space-y-8">
          <HpcAssessmentList hpcData={hpcData} />
          <HpcSummaryForm
            preschoolId={preschoolId}
            studentId={studentId}
            adminStaffId={adminStaffId}
            studentClassId={studentClassId}
            selectedPeriodId={selectedPeriodId}
            initialHPCData={hpcData}
          />
        </div>
      )}
    </div>
  );
}