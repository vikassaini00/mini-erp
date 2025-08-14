"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AlertCircle } from "lucide-react";
import type { HpcDomain, HpcObservationScale, HpcIndicator, StudentHpcObservationData, HpcReport } from "@/lib/types/hpcTypes";
import type { StudentRosterItem } from "@/lib/types/studentTypes";
import { AssessmentFilters } from "./_components/AssessmentFilters";
import { AssessmentSummary } from "./_components/AssessmentSummary";
import { SingleIndicatorObservationForm } from "./_components/SingleIndicatorObservationForm";

interface HpcAssessmentClientProps {
  preschoolId: string;
  classId: string;
  currentStaffId: string;
  students: StudentRosterItem[];
  academicTerms: { id: string; name: string }[];
  hpcStructure: HpcDomain[];
  observationScales: HpcObservationScale[];
  initialSelectedStudentId?: string;
  initialSelectedTermId?: string;
  initialObservations: StudentHpcObservationData[];
  initialHpcSummary: HpcReport | null;
}

export default function AssessmentsClientPage({
  preschoolId, classId, currentStaffId, students, academicTerms, hpcStructure, observationScales,
  initialSelectedStudentId, initialSelectedTermId, initialObservations, initialHpcSummary
}: HpcAssessmentClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const getSafeSearchParams = () => searchParams ?? new URLSearchParams();


  const [observationsMap, setObservationsMap] = useState<Record<string, StudentHpcObservationData>>({});
  // ✅ ADDED: State to manage the summary data locally on the client.
  const [hpcSummary, setHpcSummary] = useState<HpcReport | null>(initialHpcSummary);

  useEffect(() => {
    // This effect now syncs both the observations and the summary when props change.
    const newMap: Record<string, StudentHpcObservationData> = {};
    initialObservations.forEach(obs => { if (obs.indicator_id) newMap[obs.indicator_id] = obs; });
    setObservationsMap(newMap);
    setHpcSummary(initialHpcSummary);
  }, [initialObservations, initialHpcSummary]);

  const handleFilterChange = useCallback((studentIdToSet?: string, termIdToSet?: string) => {
    const current = new URLSearchParams(Array.from(getSafeSearchParams().entries()));
    if (studentIdToSet) current.set("studentId", studentIdToSet);
    if (termIdToSet) current.set("termId", termIdToSet);
    router.push(`${pathname}?${current.toString()}`, { scroll: false });
  }, [router, pathname, searchParams]);

  const handleObservationSaveSuccess = useCallback((updatedObservation: StudentHpcObservationData) => {
    setObservationsMap(prevMap => ({
      ...prevMap,
      [updatedObservation.indicator_id]: updatedObservation,
    }));
  }, []);

  // ✅ ADDED: The callback function that will be passed to the AssessmentSummary component.
  const handleSummarySaveSuccess = useCallback((updatedSummary: HpcReport) => {
    // When the child component reports a successful save, update our local state.
    // This will cause a re-render and show the new data instantly.
    setHpcSummary(updatedSummary);
  }, []);

  const selectionMade = initialSelectedStudentId && initialSelectedTermId;

  return (
    <div className="space-y-6">
      <AssessmentFilters
        students={students}
        academicTerms={academicTerms}
        selectedStudentId={initialSelectedStudentId}
        selectedTermId={initialSelectedTermId}
        onStudentChange={(id) => handleFilterChange(id, initialSelectedTermId || academicTerms[0]?.id)}
        onTermChange={(id) => handleFilterChange(initialSelectedStudentId, id)}
      />

      {selectionMade ? (
        <>
          <AssessmentSummary
            preschoolId={preschoolId}
            studentId={initialSelectedStudentId}
            termId={initialSelectedTermId}
            // ✅ PASSING THE PROPS: Pass the local state and the callback function.
            initialSummary={hpcSummary}
            onSummarySaveSuccess={handleSummarySaveSuccess}
          />

          <Accordion type="multiple" className="w-full space-y-2" defaultValue={hpcStructure.map(d => d.domain_id)}>
            {hpcStructure.map(domain => (
              <AccordionItem value={domain.domain_id} key={domain.domain_id} className="border dark:border-neutral-700 rounded-lg bg-card shadow-sm">
                <AccordionTrigger className="px-4 py-3 text-md font-semibold hover:no-underline text-primary">{domain.name}</AccordionTrigger>
                <AccordionContent className="px-4 pt-0 pb-3 space-y-4">
                  {domain.indicators.map((indicator: HpcIndicator) => (
                    <SingleIndicatorObservationForm
                      key={`${initialSelectedStudentId}-${initialSelectedTermId}-${indicator.indicator_id}`}
                      preschoolId={preschoolId}
                      classId={classId}
                      studentId={initialSelectedStudentId}
                      academicTermId={initialSelectedTermId}  
                      indicator={indicator}
                      currentStaffId={currentStaffId}
                      scales={observationScales}
                      existingObservation={observationsMap[indicator.indicator_id] || null}
                      onSaveSuccess={handleObservationSaveSuccess}
                    />
                  ))}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </>
      ) : (
        <Card>
          <CardContent className="p-10 text-center">
            <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Please select a student and an academic term to begin.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
} 