"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Printer,
  CheckCircle,
  Loader2,
  Info,
  BookCopy,
  Smile,
  Zap,
  Palette,
  CheckSquare2Icon as CheckSquare,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";

// Import the action and the unified state type
import { finalizeAndPublishHPCAction } from "@/lib/actions/hpcAdminActions";
import type { FinalizeHPCFormState, HPCPeriodOption, StudentHPCData } from '@/lib/types/hpcTypes';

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
  const lowerDomainName = domainName.toLowerCase();
  const matchedKey = Object.keys(domainIcons).find((key) =>
    lowerDomainName.includes(key.toLowerCase().split(" ")[0])
  );
  return matchedKey ? domainIcons[matchedKey] : domainIcons.Default;
}

export default function StudentHPCClientPage({
  preschoolId,
  adminStaffId,
  studentId,
  studentName,
  studentClassName,
  studentClassId,
  availablePeriods,
  initialHPCData,
  initialSelectedPeriodId,
}: StudentHPCClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedPeriodId, setSelectedPeriodId] = useState<string | undefined>(initialSelectedPeriodId);
  const [hpcData, setHpcData] = useState<StudentHPCData | null>(initialHPCData);

  const [overallSummary, setOverallSummary] = useState(initialHPCData?.summary?.overall_teacher_summary ?? "");
  const [strengths, setStrengths] = useState(initialHPCData?.summary?.overall_strengths ?? "");
  const [areasForDevelopment, setAreasForDevelopment] = useState(initialHPCData?.summary?.overall_areas_for_development ?? "");

  // FIX 1: Define the initial state that matches the unified FinalizeHPCFormState type.
  const initialFinalizeState: FinalizeHPCFormState = { 
    success: false, 
    message: undefined, 
    errors: undefined 
  };
  
  // FIX 2: Use useActionState correctly by passing the server action directly.
  const [finalizeState, formAction, isFinalizing] = useActionState(
    finalizeAndPublishHPCAction,
    initialFinalizeState
  );

  // Effect to show toast notifications based on the form action's result
  useEffect(() => {
    if (finalizeState.message) {
      if (finalizeState.success) {
        toast.success(finalizeState.message);
        router.refresh(); // Refresh server-side data on success
      } else {
        const description = finalizeState.errors 
          ? Object.values(finalizeState.errors).flat().join(' ') 
          : "Please review the form and try again.";
        toast.error(finalizeState.message, { description, duration: 7000 });
      }
    }
  }, [finalizeState, router]);

  // Effect to sync local state when props change (e.g., when period changes)
  useEffect(() => {
    setSelectedPeriodId(initialSelectedPeriodId);
    setHpcData(initialHPCData);
    setOverallSummary(initialHPCData?.summary?.overall_teacher_summary || "");
    setStrengths(initialHPCData?.summary?.overall_strengths || "");
    setAreasForDevelopment(initialHPCData?.summary?.overall_areas_for_development || "");
  }, [initialSelectedPeriodId, initialHPCData]);

  const handlePeriodChange = (newPeriodId: string) => {
    if (newPeriodId === selectedPeriodId) return;
    const current = new URLSearchParams(searchParams.toString());
    current.set("periodId", newPeriodId);
    router.push(`${pathname}?${current.toString()}`, { scroll: false });
  };

  if (availablePeriods.length === 0) {
    return (
      <Card className="mt-6">
        <CardContent className="p-6 text-center text-muted-foreground">
          No academic periods found for HPC generation.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold md:text-3xl">Holistic Progress Card: {studentName}</h1>
          <p className="text-muted-foreground">
            Class: {studentClassName} | Review observations and compile the final HPC.
          </p>
        </div>
        <div className="w-full sm:w-auto">
          <Label htmlFor="hpcPeriodSelect">Select Reporting Period</Label>
          <Select
            value={selectedPeriodId || ""}
            onValueChange={handlePeriodChange}
            disabled={availablePeriods.length === 0}
          >
            <SelectTrigger id="hpcPeriodSelect" className="w-full sm:w-[280px] mt-1">
              <SelectValue placeholder="Select period..." />
            </SelectTrigger>
            <SelectContent>
              {availablePeriods.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
              {availablePeriods.length === 0 && (
                <SelectItem value="no_periods_available" disabled>
                  No periods
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      {!hpcData && selectedPeriodId && (
        <Card className="text-center">
          <CardHeader><CardTitle>No HPC Data</CardTitle></CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              No HPC data found for {studentName} for the selected period. Teacher observations may need to be completed.
            </p>
          </CardContent>
        </Card>
      )}
      {!selectedPeriodId && availablePeriods.length > 0 && (
        <Card className="text-center">
          <CardContent className="p-10">
            <Info className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Please select an academic period to view or compile the HPC.</p>
          </CardContent>
        </Card>
      )}

      {hpcData && selectedPeriodId && (
        <form action={formAction} className="space-y-8">
          {/* FIX 3: Add hidden inputs to pass necessary IDs to the server action. */}
          <input type="hidden" name="preschool_id" value={preschoolId} />
          <input type="hidden" name="student_id" value={studentId} />
          <input type="hidden" name="academic_term_id" value={selectedPeriodId} />
          <input type="hidden" name="admin_staff_id" value={adminStaffId} />
          <input type="hidden" name="class_id" value={studentClassId} />

          <Card className="bg-primary/5 border-primary/20 dark:bg-sky-900/20 dark:border-sky-700">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>HPC - {hpcData.term} ({hpcData.academic_year_name})</CardTitle>
                <Badge
                  variant={hpcData.hpc_status === "Published" ? "default" : "outline"}
                  className={cn(
                    "text-xs",
                    hpcData.hpc_status === "Published" && "bg-green-600 hover:bg-green-700 text-white border-green-700",
                    hpcData.hpc_status === "Draft" && "border-yellow-500 text-yellow-700"
                  )}
                >
                  Status: {hpcData.hpc_status}
                </Badge>
              </div>
              {hpcData.generated_date && (
                <CardDescription>Last updated/generated: {format(parseISO(hpcData.generated_date), "PP")}</CardDescription>
              )}
            </CardHeader>
          </Card>

          {hpcData.assessment_data_by_area.map((area) => {
            const domainName = area.domain ?? "";
            const AreaIcon = getDomainIcon(domainName);
            return (
              <Card key={area.area_id} className="dark:bg-neutral-800/30">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <AreaIcon /> {area.name}
                  </CardTitle>
                  <CardDescription>Domain: {domainName}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pl-6 pr-4">
                  {(area.outcomes_with_assessments || []).map((outcome) => (
                    <div key={outcome.outcome_id} className="ml-2 pl-4 border-l-2 dark:border-neutral-700 py-1.5">
                      <h4 className="font-semibold text-sm mb-1 text-foreground/90">{outcome.outcome_description}</h4>
                      {(outcome.assessments || []).length > 0 ? (
                        <ul className="space-y-2">
                          {outcome.assessments.map((asm) => (
                            <li
                              key={asm.assessment_id}
                              className="p-2.5 text-xs bg-muted/30 dark:bg-neutral-700/30 rounded-md shadow-sm"
                            >
                              <div className="flex justify-between items-center mb-1">
                                <span className="text-muted-foreground text-[0.7rem]">
                                  Observed: {format(parseISO(asm.assessment_date), "PP")}
                                </span>
                                {asm.rating_scale_value && (
                                  <Badge variant="secondary" className="text-xs">
                                    {asm.rating_scale_value}
                                  </Badge>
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
                  ))}
                  {(area.outcomes_with_assessments || []).length === 0 && (
                    <p className="text-xs text-muted-foreground italic pl-2 py-1">No outcomes for this area.</p>
                  )}
                </CardContent>
              </Card>
            );
          })}
          {hpcData.assessment_data_by_area.length === 0 && (
            <p className="text-muted-foreground p-4 text-center">No detailed assessment data found.</p>
          )}

          <Card className="dark:bg-neutral-800/30">
            <CardHeader>
              <CardTitle>Overall Summary & Remarks by Admin/School</CardTitle>
              <CardDescription>
                This will appear on the final HPC. {hpcData.hpc_status === "Published" && "(Read Only)"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="overallStrengths">Identified Strengths</Label>
                <Textarea
                  id="overallStrengths"
                  name="overall_strengths"
                  value={strengths}
                  onChange={(e) => setStrengths(e.target.value)}
                  rows={3}
                  placeholder="Key strengths observed..."
                  disabled={isFinalizing || hpcData.hpc_status === "Published"}
                  className="mt-1 dark:bg-neutral-700/50"
                />
              </div>
              <div>
                <Label htmlFor="overallAreasForDevelopment">Areas for Development / Next Steps</Label>
                <Textarea
                  id="overallAreasForDevelopment"
                  name="overall_areas_for_development"
                  value={areasForDevelopment}
                  onChange={(e) => setAreasForDevelopment(e.target.value)}
                  rows={3}
                  placeholder="Suggestions for support and growth..."
                  disabled={isFinalizing || hpcData.hpc_status === "Published"}
                  className="mt-1 dark:bg-neutral-700/50"
                />
              </div>
              <div>
                <Label htmlFor="overallTeacherSummary">Overall Teacher/School Summary</Label>
                <Textarea
                  id="overallTeacherSummary"
                  name="overall_teacher_summary"
                  value={overallSummary}
                  onChange={(e) => setOverallSummary(e.target.value)}
                  rows={4}
                  placeholder="Overall summary..."
                  disabled={isFinalizing || hpcData.hpc_status === "Published"}
                  className="mt-1 dark:bg-neutral-700/50"
                />
                 {/* Display Zod validation error for this specific field */}
                {finalizeState.errors?.overall_teacher_summary && (
                  <p className="text-sm font-medium text-red-500 mt-1">{finalizeState.errors.overall_teacher_summary[0]}</p>
                )}
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-col sm:flex-row justify-end items-center gap-3 mt-6 pt-6 border-t dark:border-neutral-700">
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                window.open(`/api/hpc/${preschoolId}/${studentId}/${selectedPeriodId}/download`, "_blank")
              }
              disabled={!selectedPeriodId || isFinalizing || hpcData.hpc_status !== "Published"}
            >
              <Printer className="mr-2 h-4 w-4" /> Download Published PDF
            </Button>
            {hpcData.hpc_status === "Draft" && (
              <Button type="submit" disabled={isFinalizing}>
                {isFinalizing ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                Save Summary & Publish HPC
              </Button>
            )}
            {hpcData.hpc_status === "Published" && (
              <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 font-medium p-2 rounded-md bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-700">
                <CheckCircle className="h-5 w-5" /> HPC is Published
              </div>
            )}
          </div>
        </form>
      )}
    </div>
  );
}