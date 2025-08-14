// src/app/[preschoolIdentifier]/(admin)/students/[studentId]/profile/hpc-tab-content.tsx

"use client";

import React from "react"; // Removed useState and useEffect
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { format, parseISO } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Printer, FileText, Smile, Zap, BookCopy, Palette, CheckSquare, Info } from "lucide-react";
import type { StudentHPCData } from "@/lib/types/hpcTypes";
import type { AcademicTermItem } from "@/lib/actions/academicYearActions";
import type { StudentProfileData } from "@/lib/types/studentTypes";

// --- PROPS INTERFACE (Unchanged) ---
interface HpcTabContentProps {
  preschoolIdentifier: string;
  studentId: string;
  academicTerms: AcademicTermItem[];
  initialSelectedTermId?: string;
  initialHpcData: StudentHPCData | null;
  studentProfile?: StudentProfileData;
}

// --- HELPER FUNCTIONS FOR ICONS ---
const domainIcons: Record<string, React.ElementType> = {
  "Physical Development": Zap,
  "Socio-emotional-ethical Development": Smile,
  "Cognitive Development": BookCopy,
  "Language and Literacy Development": FileText,
  "Aesthetic and Cultural Development": Palette,
  "Positive Learning Habits": CheckSquare,
  Default: Info,
};

function getDomainIcon(domainName?: string): React.ElementType {
  if (!domainName) return domainIcons.Default;
  // A more robust check that finds the key even if the domain name has extra words
  const matchedKey = Object.keys(domainIcons).find(key => domainName.includes(key));
  return matchedKey ? domainIcons[matchedKey] : domainIcons.Default;
}

// --- ASSESSMENT VIEW COMPONENT (Corrected & Complete) ---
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
        <div className="space-y-6 mt-4">
            {/* Card for the Summary */}
            <Card className="p-4">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="font-semibold text-lg">HPC Report: {hpcData.term} ({hpcData.academic_year_name})</h3>
                        <p className="text-sm"><strong>Status:</strong> <Badge variant={hpcData.hpc_status === 'Published' ? 'default' : 'outline'}>{hpcData.hpc_status}</Badge></p>
                    </div>
                    {termId ? (
                         <Button asChild variant="outline" size="sm">
                            <Link href={`/pdf/hpc/${preschoolId}/${studentId}/${termId}`} target="_blank">
                                <Printer className="mr-2 h-4 w-4"/> View & Manage Full HPC
                            </Link>
                        </Button>
                    ) : null}
                </div>
                {hpcData.summary && (
                    <div className="mt-4 p-3 border rounded-md dark:border-neutral-700 text-sm bg-muted/20 space-y-2">
                        <div><strong>Strengths:</strong> <p className="text-muted-foreground whitespace-pre-wrap">{hpcData.summary.overall_strengths || "N/A"}</p></div>
                        <div><strong>Areas for Development:</strong> <p className="text-muted-foreground whitespace-pre-wrap">{hpcData.summary.overall_areas_for_development || "N/A"}</p></div>
                        <div><strong>Teacher Comments:</strong> <p className="text-muted-foreground whitespace-pre-wrap">{hpcData.summary.overall_teacher_summary || "N/A"}</p></div>
                    </div>
                )}
            </Card>

            {/* ✅ FIX: Replaced the placeholder with the actual rendering logic */}
            {hpcData.assessment_data_by_area.map((area) => {
                const AreaIcon = getDomainIcon(area.domain || undefined);
                return (
                  <Card key={area.area_id}>
                    <CardHeader>
                      <CardTitle className="text-md flex items-center gap-2">
                        <AreaIcon className="h-5 w-5" /> {area.name}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 pl-8 pr-4 pb-4">
                      {(area.outcomes_with_assessments && area.outcomes_with_assessments.length > 0) ? (
                        area.outcomes_with_assessments.map((outcome) => (
                          <div key={outcome.outcome_id} className="pl-4 border-l-2 dark:border-neutral-600 py-1.5">
                            <p className="font-medium text-sm mb-2 text-foreground/90">{outcome.outcome_description}</p>
                            {(outcome.assessments && outcome.assessments.length > 0) ? (
                              <ul className="space-y-2">
                                {outcome.assessments.map((asm) => (
                                  <li key={asm.assessment_id} className="p-2.5 text-xs bg-muted/30 dark:bg-neutral-700/30 rounded-md">
                                    <div className="flex justify-between items-center mb-1">
                                      <span className="text-muted-foreground text-[0.7rem]">
                                        Observed: {format(parseISO(asm.assessment_date), "PP")}
                                      </span>
                                      {asm.rating_scale_value && (
                                        <Badge variant="secondary" className="text-xs">{asm.rating_scale_value}</Badge>
                                      )}
                                    </div>
                                    <p className="whitespace-pre-wrap text-foreground/80">{asm.qualitative_remarks}</p>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-xs text-muted-foreground italic py-1">No observations for this outcome.</p>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-muted-foreground italic pl-2 py-1">No outcomes defined for this area.</p>
                      )}
                    </CardContent>
                  </Card>
                );
            })}
        </div>
    );
}

// --- MAIN TAB COMPONENT (Refactored for simplicity) ---
export function HpcTabContent({
  preschoolIdentifier,
  studentId,
  academicTerms = [],
  initialSelectedTermId,
  initialHpcData,
}: HpcTabContentProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const getSafeSearchParams = () => searchParams ?? new URLSearchParams();


  // ✅ FIX: Removed unnecessary useState and useEffect. The props passed from the server 
  // component are now the single source of truth, making this component simpler and more reliable.

  const handleTermChange = (termId: string) => {
    if (!termId || termId === initialSelectedTermId) return;
    const current = new URLSearchParams(getSafeSearchParams().toString());
    current.set("tab", "hpc");
    current.set("termId", termId);
    router.push(`${pathname}?${current.toString()}`, { scroll: false });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Holistic Progress Card</h2>
        {academicTerms.length > 0 && (
          <Select value={initialSelectedTermId || ""} onValueChange={handleTermChange}>
            <SelectTrigger className="w-full sm:w-[300px]">
              <SelectValue placeholder="Select a reporting period..." />
            </SelectTrigger>
            <SelectContent>
              {academicTerms.map((term) => (
                <SelectItem key={term.term_id} value={term.term_id}>
                  {term.name}
                  {term.academic_year_name ? ` (${term.academic_year_name})` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <HpcAssessmentView
        hpcData={initialHpcData}
        preschoolId={preschoolIdentifier}
        studentId={studentId}
        termId={initialSelectedTermId}
      />
    </div>
  );
}